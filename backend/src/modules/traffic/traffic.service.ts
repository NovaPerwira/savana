import { createPrivateKey, createSign } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { BadRequestException, Injectable } from '@nestjs/common';
import { appConfig } from '../../config/app.config.js';

/**
 * Website traffic from Google Analytics 4 (Data API) and Search Console, read with a service account,
 * so the CMS needs no Google login. Same approach as the Bakul CMS (app/Services/GoogleTraffic.php).
 *
 * Setup values come from the CMS (saved in the private data folder, never served) or from the environment:
 * `GOOGLE_SERVICE_ACCOUNT_JSON` (path) or `GOOGLE_SERVICE_ACCOUNT_B64` (base64 of the key file), `GA_PROPERTY_ID`, `GSC_SITE`.
 * Values saved from the CMS win over the environment.
 */

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPES = ['https://www.googleapis.com/auth/analytics.readonly', 'https://www.googleapis.com/auth/webmasters.readonly'];
const CACHE_MS = 30 * 60 * 1000;
/** Preset lengths in days (3d, 7d, 14d, 28d, 90d, 6m, 1y); anything else means 28. */
const RANGES = [3, 7, 14, 28, 90, 180, 365];
/** Longest custom period (GA4 and Search Console both keep about 16 months). */
const MAX_DAYS = 480;
const DAY_MS = 86_400_000;

type ServiceKey = { client_email: string; private_key: string };
type SavedSettings = { ga_property_id?: string | null; gsc_site?: string | null };
type Row = Record<string, unknown>;

export type TrafficSettings = { ga_property_id: string | null; gsc_site: string | null; client_email: string | null };
export type TrafficReport = {
  from: string;
  to: string;
  analytics: Row | null;
  search: Row | null;
  errors: { analytics?: string; search?: string };
};

const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * DAY_MS);
const utcMidnight = (d = new Date()) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
const b64url = (data: string | Buffer) => Buffer.from(data).toString('base64url');

/**
 * A URL-prefix Search Console property is identified by its address WITH the trailing slash (`https://example.com/`);
 * without it Google answers "insufficient permission" even when access was granted. Domain properties
 * (`sc-domain:example.com`) are left alone.
 */
const normalizeSite = (site: string) => (/^https?:\/\//.test(site) && !site.endsWith('/') ? `${site}/` : site);

/** `YYYY-MM-DD` that is a real calendar date, or null. */
function parseDay(text: string | undefined): Date | null {
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null;
  const d = new Date(`${text}T00:00:00Z`);
  return Number.isNaN(d.getTime()) || iso(d) !== text ? null : d;
}

@Injectable()
export class TrafficService {
  private readonly cache = new Map<string, { at: number; report: TrafficReport }>();
  private token: { value: string; expires: number } | null = null;

  // ---- Setup ----

  /** Private folder for the settings and the uploaded key. Not the uploads folder, which is served at /storage. */
  private dataDir(): string {
    const dir = resolve(appConfig().dataDir);
    mkdirSync(dir, { recursive: true });
    return dir;
  }
  private settingsFile = () => join(this.dataDir(), 'traffic-settings.json');
  private keyFile = () => join(this.dataDir(), 'google-service-account.json');

  private saved(): SavedSettings {
    try {
      return existsSync(this.settingsFile()) ? (JSON.parse(readFileSync(this.settingsFile(), 'utf8')) as SavedSettings) : {};
    } catch {
      return {};
    }
  }

  private setting(name: 'ga_property_id' | 'gsc_site'): string | null {
    const fromEnv = name === 'ga_property_id' ? process.env.GA_PROPERTY_ID : process.env.GSC_SITE;
    const value = String(this.saved()[name] ?? fromEnv ?? '').trim();
    if (value === '') return null;
    return name === 'gsc_site' ? normalizeSite(value) : value;
  }

  private serviceKey(): ServiceKey | null {
    try {
      let raw: string | null = null;
      if (existsSync(this.keyFile())) raw = readFileSync(this.keyFile(), 'utf8');
      else if (process.env.GOOGLE_SERVICE_ACCOUNT_B64) raw = Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_B64, 'base64').toString('utf8');
      else if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON && existsSync(resolve(process.env.GOOGLE_SERVICE_ACCOUNT_JSON))) {
        raw = readFileSync(resolve(process.env.GOOGLE_SERVICE_ACCOUNT_JSON), 'utf8');
      }
      if (!raw) return null;
      const key = JSON.parse(raw) as Partial<ServiceKey>;
      return key.client_email && key.private_key ? { client_email: key.client_email, private_key: key.private_key } : null;
    } catch {
      return null;
    }
  }

  configured(): boolean {
    return this.serviceKey() !== null && Boolean(this.setting('ga_property_id') || this.setting('gsc_site'));
  }

  /** What the CMS shows. Never includes the private key. */
  settings(): TrafficSettings {
    return { ga_property_id: this.setting('ga_property_id'), gsc_site: this.setting('gsc_site'), client_email: this.serviceKey()?.client_email ?? null };
  }

  /** Parses and checks a service account key file; returns the minimal JSON to store. */
  validateKey(raw: string): string {
    let key: Record<string, unknown>;
    try {
      key = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      throw new BadRequestException('That file is not a valid Google service account key (it is not JSON).');
    }
    if (key.type !== 'service_account' || typeof key.client_email !== 'string' || typeof key.private_key !== 'string') {
      throw new BadRequestException('That file is not a Google service account key. Download the JSON key from Google Cloud → IAM → Service Accounts → Keys.');
    }
    try {
      createPrivateKey(key.private_key);
    } catch {
      throw new BadRequestException('The private key in that file cannot be read.');
    }
    return JSON.stringify({ type: 'service_account', client_email: key.client_email, private_key: key.private_key });
  }

  save(input: { ga_property_id?: string | null; gsc_site?: string | null; key_json?: string | null }): void {
    const keyJson = input.key_json ? this.validateKey(input.key_json) : null;
    const ga = input.ga_property_id ? input.ga_property_id.replace(/\D/g, '') : null;
    writeFileSync(this.settingsFile(), JSON.stringify({ ga_property_id: ga, gsc_site: input.gsc_site?.trim() ? normalizeSite(input.gsc_site.trim()) : null }), { mode: 0o600 });
    if (keyJson) {
      writeFileSync(this.keyFile(), keyJson, { mode: 0o600 });
      this.token = null;
    }
    this.flush();
  }

  /** Forgets the saved settings and the uploaded key (values from the environment stay). */
  disconnect(): void {
    rmSync(this.settingsFile(), { force: true });
    rmSync(this.keyFile(), { force: true });
    this.token = null;
    this.flush();
  }

  flush(): void {
    this.cache.clear();
  }

  // ---- Period ----

  /**
   * Normalises a requested period. A custom from/to wins over a preset of `days`; anything invalid, in the future
   * or longer than MAX_DAYS falls back to the last 28 days. The period always ends yesterday at the latest.
   */
  period(from?: string, to?: string, days = 28, now = new Date()): { from: string; to: string } {
    const yesterday = addDays(utcMidnight(now), -1);
    const start = parseDay(from);
    const end = parseDay(to);
    if (start && end && start <= end && end <= yesterday && (end.getTime() - start.getTime()) / DAY_MS < MAX_DAYS) {
      return { from: iso(start), to: iso(end) };
    }
    const length = RANGES.includes(days) ? days : 28;
    return { from: iso(addDays(yesterday, -(length - 1))), to: iso(yesterday) };
  }

  // ---- Report ----

  async report(from: string, to: string): Promise<TrafficReport> {
    const key = `${from}|${to}`;
    const hit = this.cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.report;

    const errors: TrafficReport['errors'] = {};
    let analytics: Row | null = null;
    let search: Row | null = null;

    const property = this.setting('ga_property_id');
    if (property) {
      try {
        analytics = await this.analytics(property, from, to);
      } catch (e) {
        errors.analytics = e instanceof Error ? e.message : 'Google Analytics failed.';
      }
    }
    const site = this.setting('gsc_site');
    if (site) {
      try {
        search = await this.searchConsole(site, from, to);
      } catch (e) {
        errors.search = e instanceof Error ? e.message : 'Search Console failed.';
      }
    }

    const report = { from, to, analytics, search, errors };
    // A failed call (missing access, wrong id) must not stick for 30 minutes after the admin fixes it.
    if (!errors.analytics && !errors.search) this.cache.set(key, { at: Date.now(), report });
    return report;
  }

  /** One row per calendar day (zeros where Google returned nothing), so a chart never skips a date. */
  private fillDays<T extends { date: string }>(rows: T[], from: string, to: string, zero: Omit<T, 'date'>): T[] {
    const byDate = new Map(rows.map((r) => [r.date, r]));
    const out: T[] = [];
    for (let d = parseDay(from)!; d <= parseDay(to)!; d = addDays(d, 1)) {
      out.push(byDate.get(iso(d)) ?? ({ date: iso(d), ...zero } as T));
    }
    return out;
  }

  private async analytics(propertyId: string, from: string, to: string): Promise<Row> {
    type GaRow = { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] };
    const url = `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId.replace(/\D/g, '')}:runReport`;
    const run = async (body: Row): Promise<GaRow[]> => ((await this.post(url, { ...body, dateRanges: [{ startDate: from, endDate: to }] })) as { rows?: GaRow[] }).rows ?? [];
    const metric = (row: GaRow | undefined, i: number) => Number(row?.metricValues?.[i]?.value ?? 0);
    const dim = (row: GaRow) => row.dimensionValues?.[0]?.value ?? '';

    const [totals, daily, sources, pages] = await Promise.all([
      run({ metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }, { name: 'engagementRate' }] }),
      run({ dimensions: [{ name: 'date' }], metrics: [{ name: 'sessions' }, { name: 'activeUsers' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }),
      run({ dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 6 }),
      run({ dimensions: [{ name: 'pagePath' }], metrics: [{ name: 'screenPageViews' }], orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 8 }),
    ]);

    const t = totals[0];
    return {
      totals: { users: metric(t, 0), sessions: metric(t, 1), views: metric(t, 2), engagement: Math.round(metric(t, 3) * 1000) / 10 },
      daily: this.fillDays(
        daily.map((r) => ({ date: dim(r).replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3'), sessions: metric(r, 0), users: metric(r, 1) })),
        from,
        to,
        { sessions: 0, users: 0 },
      ),
      sources: sources.map((r) => ({ label: dim(r), sessions: metric(r, 0) })),
      pages: pages.map((r) => ({ label: dim(r), views: metric(r, 0) })),
    };
  }

  private async searchConsole(site: string, from: string, to: string): Promise<Row> {
    type ScRow = { keys?: string[]; clicks: number; impressions: number; ctr: number; position: number };
    // Search Console data lags about two days, so the window cannot end later than two days ago.
    const end = to < iso(addDays(utcMidnight(), -2)) ? to : iso(addDays(utcMidnight(), -2));
    if (from > end) throw new Error('Search Console data is delayed by about 2 days. Pick a period that ends at least 2 days ago.');
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`;
    const query = async (body: Row): Promise<ScRow[]> => ((await this.post(url, { startDate: from, endDate: end, ...body })) as { rows?: ScRow[] }).rows ?? [];
    const top = (rows: ScRow[]) =>
      rows.map((r) => ({
        label: r.keys?.[0] ?? '',
        clicks: Math.round(r.clicks),
        impressions: Math.round(r.impressions),
        ctr: Math.round(r.ctr * 1000) / 10,
        position: Math.round(r.position * 10) / 10,
      }));

    // Without dimensions Google returns one aggregate row, with the impression-weighted average position.
    const [total, daily, queries, pages] = await Promise.all([
      query({}),
      query({ dimensions: ['date'] }),
      query({ dimensions: ['query'], rowLimit: 8 }),
      query({ dimensions: ['page'], rowLimit: 8 }),
    ]);
    const t = total[0] ?? { clicks: 0, impressions: 0, ctr: 0, position: 0 };
    return {
      totals: { clicks: Math.round(t.clicks), impressions: Math.round(t.impressions), ctr: Math.round(t.ctr * 1000) / 10, position: Math.round(t.position * 10) / 10 },
      through: end,
      daily: this.fillDays(
        daily.map((r) => ({ date: r.keys?.[0] ?? '', clicks: Math.round(r.clicks), impressions: Math.round(r.impressions) })),
        from,
        end,
        { clicks: 0, impressions: 0 },
      ),
      queries: top(queries),
      pages: top(pages),
    };
  }

  // ---- Google calls ----

  private async post(url: string, body: Row): Promise<unknown> {
    const res = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await this.accessToken()}`, 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20_000),
    });
    const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    if (!res.ok) {
      // A rejected token (key rotated, access removed) must not be reused for the rest of its hour.
      if (res.status === 401) this.token = null;
      throw new Error(json?.error?.message ?? `Google API error ${res.status}`);
    }
    return json ?? {};
  }

  /** OAuth access token for the service account (signed JWT exchanged at Google), kept for a bit under an hour. */
  private async accessToken(): Promise<string> {
    if (this.token && this.token.expires > Date.now()) return this.token.value;
    const key = this.serviceKey();
    if (!key) throw new Error('The Google service account key is missing. Upload it in the traffic settings.');

    const now = Math.floor(Date.now() / 1000);
    const unsigned = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify({ iss: key.client_email, scope: SCOPES.join(' '), aud: TOKEN_URL, iat: now, exp: now + 3600 }))}`;
    let signature: Buffer;
    try {
      signature = createSign('RSA-SHA256').update(unsigned).sign(key.private_key);
    } catch {
      throw new Error('Could not sign the Google token with the service account key.');
    }

    const res = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${unsigned}.${b64url(signature)}` }),
      signal: AbortSignal.timeout(20_000),
    });
    const json = (await res.json().catch(() => null)) as { access_token?: string; error_description?: string } | null;
    if (!res.ok || !json?.access_token) throw new Error(json?.error_description ?? 'Could not sign in to Google.');
    this.token = { value: json.access_token, expires: Date.now() + 50 * 60 * 1000 };
    return json.access_token;
  }
}
