import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { mintToken } from './keys.js';

let app: INestApplication;

beforeAll(async () => {
  // Imported late so setup-env.ts has already pointed the app at the test database and key.
  const { AppModule } = await import('../src/app.module.js');
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = moduleRef.createNestApplication();
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  await app.init();
});

afterAll(async () => {
  await app.close();
});

const http = () => request(app.getHttpServer());
const bearer = (token = mintToken()) => ({ Authorization: `Bearer ${token}` });

describe('public routes', () => {
  it('describes itself at / and answers /health', async () => {
    expect((await http().get('/')).body).toMatchObject({ name: 'Savana CMS API', status: 'ok' });
    expect((await http().get('/health')).body).toEqual({ status: 'ok' });
  });

  it('serves the page payloads without a token', async () => {
    for (const path of ['/home', '/about', '/blog', '/navigation', '/salon/pages', '/savana-info', '/social-links']) {
      expect((await http().get(path)).status, path).toBe(200);
    }
  });

  it('returns 404 for an unknown service page', async () => {
    await http().get('/salon/pages/does-not-exist').expect(404);
  });
});

describe('admin routes need a center-cms token for Savana', () => {
  const cases: [string, string][] = [
    ['no token', ''],
    ['garbage', 'abc.def.ghi'],
    ['token for another brand', mintToken({ aud: 'sadali', brands: ['sadali'] })],
    ['brands claim without savana', mintToken({ brands: ['sadali'] })],
    ['wrong issuer', mintToken({ iss: 'evil' })],
    ['expired', mintToken({ expiresInSeconds: -60 })],
  ];

  it.each(cases)('rejects: %s', async (_name, token) => {
    const req = http().get('/admin/home/hero');
    await (token ? req.set(bearer(token)) : req).expect(401);
  });

  it('accepts a valid token and reports who it is', async () => {
    await http().get('/admin/home/hero').set(bearer()).expect(200);
    expect((await http().get('/auth/me').set(bearer())).body).toMatchObject({ email: 'tester@example.com', brands: ['savana'] });
  });
});

describe('admin CRUD (buttons)', () => {
  it('creates, edits and deletes a button, validating input', async () => {
    const created = await http()
      .post('/admin/buttons')
      .set(bearer())
      .send({ name: 'e2e button', default_label: 'Click me', url: '/e2e' })
      .expect(201);
    const id = created.body.id as number;
    expect(created.body).toMatchObject({ category: 'primary', is_active: true });

    expect((await http().get('/buttons')).body.some((b: { id: number }) => b.id === id)).toBe(true);

    await http().patch(`/admin/buttons/${id}`).set(bearer()).send({ default_label: 'Renamed' }).expect(200);
    expect((await http().get(`/buttons/${id}`)).body.default_label).toBe('Renamed');

    // Unknown fields, missing required fields and a bad id are all refused.
    await http().patch(`/admin/buttons/${id}`).set(bearer()).send({ bogus: 1 }).expect(400);
    await http().post('/admin/buttons').set(bearer()).send({ name: 'no url' }).expect(400);
    await http().get('/admin/buttons/abc').set(bearer()).expect(400);

    await http().delete(`/admin/buttons/${id}`).set(bearer()).expect(200);
    await http().get(`/buttons/${id}`).expect(404);
  });

  it('hides inactive buttons from visitors but not from admins', async () => {
    const { body } = await http().post('/admin/buttons').set(bearer()).send({ name: 'hidden', default_label: 'Hidden', url: '/h', is_active: false }).expect(201);
    expect((await http().get('/buttons')).body.some((b: { id: number }) => b.id === body.id)).toBe(false);
    expect((await http().get(`/admin/buttons/${body.id}`).set(bearer())).status).toBe(200);
    await http().delete(`/admin/buttons/${body.id}`).set(bearer()).expect(200);
  });
});

describe('media upload', () => {
  it('stores an image, serves its record, and rejects other file types', async () => {
    const ok = await http().post('/admin/media-assets/upload').set(bearer()).attach('file', Buffer.from('GIF89a'), 'pixel.gif').field('alt_text', 'pixel').expect(201);
    expect(ok.body.file_path).toMatch(/^\/storage\/[0-9a-f-]+\.gif$/);
    await http().delete(`/admin/media-assets/${ok.body.id}`).set(bearer()).expect(200);

    await http().post('/admin/media-assets/upload').set(bearer()).attach('file', Buffer.from('hi'), 'notes.txt').expect(400);
    await http().post('/admin/media-assets/upload').set(bearer()).expect(400);
    await http().post('/admin/media-assets/upload').attach('file', Buffer.from('GIF89a'), 'pixel.gif').expect(401);
  });
});

describe('routes backed by center-cms', () => {
  it('validates the login body before calling center-cms', async () => {
    await http().post('/auth/login').send({ email: 'not-an-email', password: '' }).expect(400);
  });

  it('reports 503 when center-cms cannot be reached', async () => {
    await http().post('/auth/login').send({ email: 'a@b.co', password: 'secret-pass' }).expect(503);
    await http().get('/admin/users').set(bearer()).expect(503);
  });

  it('keeps the user routes behind the token', async () => {
    await http().get('/admin/users').expect(401);
    await http().patch('/admin/users/1').set(bearer()).send({ name: '' }).expect(400);
  });
});
