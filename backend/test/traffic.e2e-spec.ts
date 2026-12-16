import { createVerify, generateKeyPairSync } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { vi } from 'vitest';
import { mintToken } from './keys.js';

// The traffic dashboard against a pretend Google: the service account sign-in, Analytics Data API and Search Console
// answers are faked, so nothing leaves the machine and no real credentials are needed.
let app: INestApplication;
const dataDir = mkdtempSync(join(tmpdir(), 'savana-e2e-data-'));
process.env.DATA_DIR = dataDir;

const pair = generateKeyPairSync('rsa', { modulusLength: 2048 });
const privatePem = pair.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const publicPem = pair.publicKey.export({ type: 'spki', format: 'pem' }).toString();
const keyFile = JSON.stringify({ type: 'service_account', project_id: 'demo', client_email: 'reader@demo.iam.gserviceaccount.com', private_key: privatePem, client_id: '1' });

const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

type Call = { url: string; body: unknown };
let calls: Call[] = [];
let analyticsFails = false;
const realFetch = globalThis.fetch;

const urlOf = (input: string | URL | Request) => (typeof input === 'string' ? input : input instanceof URL ? input.href : input.url);
const bodyOf = (init?: RequestInit) => (typeof init?.body === 'string' ? init.body : init?.body instanceof URLSearchParams ? init.body.toString() : '');

function fakeGoogle(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const url = urlOf(input);
  const json = (data: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json' } }));
  if (url === 'https://oauth2.googleapis.com/token') {
    const assertion = new URLSearchParams(bodyOf(init)).get('assertion') ?? '';
    const [header, payload, signature] = assertion.split('.');
    const ok = createVerify('RSA-SHA256').update(`${header}.${payload}`).verify(publicPem, Buffer.from(signature ?? '', 'base64url'));
    const claims = JSON.parse(Buffer.from(payload ?? '', 'base64url').toString() || '{}') as { iss?: string; scope?: string };
    calls.push({ url, body: { signedOk: ok, iss: claims.iss, scope: claims.scope } });
    return ok ? json({ access_token: 'fake-token', expires_in: 3600 }) : json({ error_description: 'bad signature' }, 400);
  }
  const body = JSON.parse(bodyOf(init) || '{}') as Record<string, unknown>;
  calls.push({ url, body });
  expect(((init?.headers ?? {}) as Record<string, string>).Authorization).toBe('Bearer fake-token');

  if (url.startsWith('https://analyticsdata.googleapis.com/v1beta/properties/123456789:runReport')) {
    if (analyticsFails) return json({ error: { message: 'User does not have access to this property.' } }, 403);
    const dims = (body.dimensions as { name: string }[] | undefined)?.[0]?.name;
    if (!dims) return json({ rows: [{ metricValues: [{ value: '120' }, { value: '150' }, { value: '480' }, { value: '0.634' }] }] });
    if (dims === 'date') return json({ rows: [{ dimensionValues: [{ value: day(-2).replaceAll('-', '') }], metricValues: [{ value: '30' }, { value: '25' }] }] });
    if (dims === 'sessionDefaultChannelGroup') return json({ rows: [{ dimensionValues: [{ value: 'Organic Search' }], metricValues: [{ value: '90' }] }] });
    return json({ rows: [{ dimensionValues: [{ value: '/spa-treatments' }], metricValues: [{ value: '200' }] }] });
  }
  if (url.startsWith('https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Aexample.com/searchAnalytics/query')) {
    const dimensions = body.dimensions as string[] | undefined;
    const row = { clicks: 40, impressions: 1000, ctr: 0.04, position: 8.26 };
    if (!dimensions) return json({ rows: [row] });
    if (dimensions[0] === 'date') return json({ rows: [{ keys: [day(-3)], ...row }] });
    return json({ rows: [{ keys: [dimensions[0] === 'query' ? 'spa nusa lembongan' : 'https://example.com/spa-treatments'], ...row }] });
  }
  return realFetch(input, init);
}

beforeAll(async () => {
  const { AppModule } = await import('../src/app.module.js');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  calls = [];
  analyticsFails = false;
  vi.stubGlobal('fetch', fakeGoogle);
});
afterEach(() => vi.unstubAllGlobals());

const http = () => request(app.getHttpServer());
const bearer = () => ({ Authorization: `Bearer ${mintToken()}` });

describe('traffic: access and setup', () => {
  it('needs a token', async () => {
    await http().get('/admin/traffic').expect(401);
    await http().post('/admin/traffic/settings').send({}).expect(401);
    await http().delete('/admin/traffic/settings').expect(401);
  });

  it('says it is not connected yet', async () => {
    const res = await http().get('/admin/traffic').set(bearer()).expect(200);
    expect(res.body).toEqual({ configured: false, settings: { ga_property_id: null, gsc_site: null, client_email: null } });
  });

  it('rejects bad ids, a key that is not a service account, and unknown fields', async () => {
    await http().post('/admin/traffic/settings').set(bearer()).send({ ga_property_id: 'abc' }).expect(400);
    await http().post('/admin/traffic/settings').set(bearer()).send({ gsc_site: 'javascript:alert(1)' }).expect(400);
    await http().post('/admin/traffic/settings').set(bearer()).send({ surprise: 1 }).expect(400);
    const notJson = await http().post('/admin/traffic/settings').set(bearer()).send({ key_json: 'nope' }).expect(400);
    expect(notJson.body.message).toMatch(/not JSON|valid/);
    await http().post('/admin/traffic/settings').set(bearer()).send({ key_json: JSON.stringify({ type: 'authorized_user' }) }).expect(400);
    await http().post('/admin/traffic/settings').set(bearer()).send({ key_json: JSON.stringify({ type: 'service_account', client_email: 'a@b.c', private_key: 'not a key' }) }).expect(400);
    expect(readdirSync(dataDir)).toEqual([]); // nothing was stored by the failed attempts
  });

  it('stores the key privately and never gives the private key back', async () => {
    const res = await http().post('/admin/traffic/settings').set(bearer()).send({ ga_property_id: 'properties/123456789', gsc_site: 'sc-domain:example.com', key_json: keyFile }).expect(200);
    expect(res.body.settings).toEqual({ ga_property_id: '123456789', gsc_site: 'sc-domain:example.com', client_email: 'reader@demo.iam.gserviceaccount.com' });
    expect(JSON.stringify(res.body)).not.toContain('PRIVATE KEY');
    const stored = JSON.parse(readFileSync(join(dataDir, 'google-service-account.json'), 'utf8')) as Record<string, string>;
    expect(Object.keys(stored).sort()).toEqual(['client_email', 'private_key', 'type']); // extras such as project_id are dropped
    const got = await http().get('/admin/traffic').set(bearer()).expect(200);
    expect(JSON.stringify(got.body)).not.toContain('PRIVATE KEY');
    // The key must not be reachable from the public uploads folder.
    await http().get('/storage/google-service-account.json').expect(404);
  });

  it('adds the trailing slash Search Console needs to a URL-prefix property, and leaves domain properties alone', async () => {
    const url = await http().post('/admin/traffic/settings').set(bearer()).send({ ga_property_id: '123456789', gsc_site: 'https://www.example.com' }).expect(200);
    expect(url.body.settings.gsc_site).toBe('https://www.example.com/');
    const domain = await http().post('/admin/traffic/settings').set(bearer()).send({ ga_property_id: '123456789', gsc_site: 'sc-domain:example.com' }).expect(200);
    expect(domain.body.settings.gsc_site).toBe('sc-domain:example.com');
  });
});

describe('traffic: report (Google faked)', () => {
  it('signs in with a valid signed token, then reads Analytics and Search Console', async () => {
    // Uploading the key again drops the access token kept from earlier requests, so this one signs in afresh.
    await http().post('/admin/traffic/settings').set(bearer()).send({ ga_property_id: '123456789', gsc_site: 'sc-domain:example.com', key_json: keyFile }).expect(200);
    const res = await http().get('/admin/traffic?days=7&refresh=true').set(bearer()).expect(200);
    const signIn = calls.find((c) => c.url.endsWith('/token'))?.body as { signedOk: boolean; iss: string; scope: string };
    expect(signIn).toMatchObject({ signedOk: true, iss: 'reader@demo.iam.gserviceaccount.com' });
    expect(signIn.scope).toContain('analytics.readonly');
    expect(signIn.scope).toContain('webmasters.readonly');

    expect(res.body.configured).toBe(true);
    expect(res.body.to).toBe(day(-1));
    expect(res.body.from).toBe(day(-7));
    expect(res.body.errors).toEqual({});
    expect(res.body.analytics.totals).toEqual({ users: 120, sessions: 150, views: 480, engagement: 63.4 });
    expect(res.body.analytics.daily).toHaveLength(7); // a row for every day, zeros where Google sent nothing
    expect(res.body.analytics.daily.find((d: { date: string }) => d.date === day(-2))).toEqual({ date: day(-2), sessions: 30, users: 25 });
    expect(res.body.analytics.sources).toEqual([{ label: 'Organic Search', sessions: 90 }]);
    expect(res.body.analytics.pages).toEqual([{ label: '/spa-treatments', views: 200 }]);

    expect(res.body.search.totals).toEqual({ clicks: 40, impressions: 1000, ctr: 4, position: 8.3 });
    expect(res.body.search.through).toBe(day(-2)); // Search Console lags about two days
    expect(res.body.search.queries[0]).toMatchObject({ label: 'spa nusa lembongan', clicks: 40, ctr: 4 });
    expect(res.body.search.pages[0].label).toBe('https://example.com/spa-treatments');
  });

  it('caches a period for 30 minutes and refresh asks Google again', async () => {
    await http().get('/admin/traffic?days=14&refresh=true').set(bearer()).expect(200);
    const first = calls.length;
    expect(first).toBeGreaterThan(0);
    await http().get('/admin/traffic?days=14').set(bearer()).expect(200);
    expect(calls.length).toBe(first); // answered from the cache
    await http().get('/admin/traffic?days=14&refresh=true').set(bearer()).expect(200);
    expect(calls.length).toBeGreaterThan(first);
  });

  it('falls back to 28 days for unusual lengths and bad or future dates, and accepts a valid custom period', async () => {
    const fallback = async (qs: string) => (await http().get(`/admin/traffic?${qs}`).set(bearer()).expect(200)).body as { from: string; to: string };
    expect((await fallback('days=5')).from).toBe(day(-28));
    expect((await fallback('days=90')).from).toBe(day(-90));
    expect((await fallback(`from=nonsense&to=${day(-1)}`)).from).toBe(day(-28));
    expect((await fallback(`from=${day(-3)}&to=${day(5)}`)).to).toBe(day(-1)); // future end is refused
    expect((await fallback(`from=${day(-1)}&to=${day(-5)}`)).from).toBe(day(-28)); // backwards range is refused
    expect(await fallback(`from=${day(-10)}&to=${day(-4)}`)).toMatchObject({ from: day(-10), to: day(-4) });
    await http().get('/admin/traffic?days=abc').set(bearer()).expect(400);
  });

  it('reports one source failing without hiding the other, and does not cache the failure', async () => {
    analyticsFails = true;
    const res = await http().get('/admin/traffic?days=3&refresh=true').set(bearer()).expect(200);
    expect(res.body.analytics).toBeNull();
    expect(res.body.errors.analytics).toBe('User does not have access to this property.');
    expect(res.body.search.totals.clicks).toBe(40);

    analyticsFails = false; // the admin fixed the access: the next request must ask Google again, not replay the error
    const fixed = await http().get('/admin/traffic?days=3').set(bearer()).expect(200);
    expect(fixed.body.errors).toEqual({});
    expect(fixed.body.analytics.totals.users).toBe(120);
  });

  it('reports a sign-in failure as an error, not a crash', async () => {
    vi.stubGlobal('fetch', (input: string | URL | Request, init?: RequestInit) =>
      urlOf(input) === 'https://oauth2.googleapis.com/token'
        ? Promise.resolve(new Response(JSON.stringify({ error_description: 'Invalid JWT Signature.' }), { status: 400 }))
        : fakeGoogle(input, init),
    );
    await http().post('/admin/traffic/settings').set(bearer()).send({ ga_property_id: '123456789', gsc_site: 'sc-domain:example.com', key_json: keyFile }).expect(200); // drops the kept token and the cache
    const res = await http().get('/admin/traffic?days=3').set(bearer()).expect(200);
    expect(res.body.errors.analytics).toBe('Invalid JWT Signature.');
    expect(res.body.errors.search).toBe('Invalid JWT Signature.');
  });
});

describe('traffic: disconnect', () => {
  it('forgets the settings and the key', async () => {
    const res = await http().delete('/admin/traffic/settings').set(bearer()).expect(200);
    expect(res.body.settings).toEqual({ ga_property_id: null, gsc_site: null, client_email: null });
    expect(readdirSync(dataDir)).toEqual([]);
    expect((await http().get('/admin/traffic').set(bearer()).expect(200)).body.configured).toBe(false);
  });
});
