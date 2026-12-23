"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, api } from "@/lib/cms/session";

type Settings = { ga_property_id: string | null; gsc_site: string | null; client_email: string | null };
type Analytics = {
  totals: { users: number; sessions: number; views: number; engagement: number };
  daily: { date: string; sessions: number; users: number }[];
  sources: { label: string; sessions: number }[];
  pages: { label: string; views: number }[];
};
type QueryRow = { label: string; clicks: number; impressions: number; ctr: number; position: number };
type Search = {
  totals: { clicks: number; impressions: number; ctr: number; position: number };
  through: string;
  daily: { date: string; clicks: number; impressions: number }[];
  queries: QueryRow[];
  pages: QueryRow[];
};
type Response = {
  configured: boolean;
  settings: Settings;
  from?: string;
  to?: string;
  analytics?: Analytics | null;
  search?: Search | null;
  errors?: { analytics?: string; search?: string };
};

const PRESETS: [number, string, string][] = [
  [3, "3d", "Last 3 days"],
  [7, "7d", "Last 7 days"],
  [14, "14d", "Last 14 days"],
  [28, "28d", "Last 28 days"],
  [90, "90d", "Last 90 days"],
  [180, "6m", "Last 6 months"],
  [365, "1y", "Last year"],
];
const AMBER = "#e99b0b";
const BROWN = "#672c04";
const TAN = "#c4a682";

const number = new Intl.NumberFormat("en-US");
const dayText = (iso: string, long = false) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", long ? { weekday: "long", day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" });
const yesterday = () => new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);

/** Search Console returns full URLs; the path is what matters here (the full URL stays in the hover title). */
const pretty = (label: string) => {
  try {
    const u = new URL(label);
    return `${u.pathname}${u.search}` || "/";
  } catch {
    return label;
  }
};

/** What to do about the usual Google errors, in plain words (shown under the raw message). */
function fixFor(source: "analytics" | "search", message: string, settings: Settings) {
  const who = <b>{settings.client_email ?? "the service account email"}</b>;
  if (/has not been used|is disabled|SERVICE_DISABLED/i.test(message)) {
    return (
      <span className="tr-fix">
        Turn the API on in Google Cloud: {source === "analytics" ? "Google Analytics Data API" : "Search Console API"}, in the same project as the service account. Then press ↻.
      </span>
    );
  }
  if (/permission|forbidden|not have access|403/i.test(message)) {
    return source === "analytics" ? (
      <span className="tr-fix">
        Fix: in Google Analytics open Admin → Property access management and add {who} with the <b>Viewer</b> role on property <b>{settings.ga_property_id}</b>. Check that the number is the GA4 Property ID (Admin → Property details). Then press ↻.
      </span>
    ) : (
      <span className="tr-fix">
        Fix: in Search Console open Settings → Users and permissions of <b>{settings.gsc_site}</b> and add {who}. The property must be exactly the one listed in Search Console (a URL-prefix property ends with “/”, a domain property starts with “sc-domain:”). Then press ↻.
      </span>
    );
  }
  return null;
}

type Series = { key: string; label: string; color: string };

/**
 * Line chart of one value per day. Series that share a scale (visits and visitors) use one peak; with
 * `ownScale` each line is drawn against its own peak, so small numbers (clicks) are not flattened by big ones (impressions).
 */
function LineChart({ rows, series, ownScale = false, note }: { rows: Record<string, number | string>[]; series: Series[]; ownScale?: boolean; note?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = 170;
  const n = rows.length;
  const peak = (key: string) => Math.max(1, ...rows.map((r) => Number(r[key])));
  const sharedPeak = Math.max(1, ...series.map((s) => peak(s.key)));
  const y = (s: Series, value: number) => H - 6 - (value / (ownScale ? peak(s.key) : sharedPeak)) * (H - 18);
  const x = (i: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const percent = (i: number) => (n === 1 ? 50 : (i / (n - 1)) * 100);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - box.left) / box.width));
    setHover(n === 1 ? 0 : Math.round(ratio * (n - 1)));
  };

  return (
    <div className="tr-chart">
      <div className="tr-plot" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={series.map((s) => s.label).join(" and ")}>
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="tr-grid" />
          ))}
          {series.map((s) => {
            const line = rows.map((r, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(s, Number(r[s.key])).toFixed(1)}`).join(" ");
            return (
              <g key={s.key}>
                {series.length === 1 && <path d={`${line} L${x(n - 1)} ${H} L${x(0)} ${H} Z`} fill={s.color} opacity="0.12" />}
                <path d={line} fill="none" stroke={s.color} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </svg>
        {!ownScale && <span className="tr-ymax">{number.format(sharedPeak)}</span>}
        {hover !== null && rows[hover] && (
          <>
            <span className="tr-guide" style={{ left: `${percent(hover)}%` }} />
            {series.map((s) => (
              <span key={s.key} className="tr-dot" style={{ left: `${percent(hover)}%`, top: `${(y(s, Number(rows[hover][s.key])) / H) * 100}%`, background: s.color }} />
            ))}
            <div className="tr-tip" style={percent(hover) > 60 ? { right: `${100 - percent(hover) + 2}%` } : { left: `${percent(hover) + 2}%` }}>
              <b>{dayText(String(rows[hover].date), true)}</b>
              {series.map((s) => (
                <span key={s.key}>
                  <i style={{ background: s.color }} />
                  {s.label}
                  <strong>{number.format(Number(rows[hover][s.key]))}</strong>
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="tr-legend">
        {series.map((s) => (
          <span key={s.key}>
            <i style={{ background: s.color }} />
            {s.label}
          </span>
        ))}
        {note && <span className="tr-note">{note}</span>}
      </div>
    </div>
  );
}

function Kpis({ items }: { items: { label: string; value: string; hint: string; color: string }[] }) {
  return (
    <div className="tr-kpis">
      {items.map((k) => (
        <div key={k.label} className="tr-kpi">
          <div className="tr-kpi-label">
            <i style={{ background: k.color }} />
            {k.label}
          </div>
          <strong>{k.value}</strong>
          <small>{k.hint}</small>
        </div>
      ))}
    </div>
  );
}

/** A top list: the first column's background is a bar sized by the first number, so the biggest row stands out. */
function TopTable({ title, head, rows }: { title: string; head: string[]; rows: { label: string; title?: string; cells: string[]; weight: number }[] }) {
  const peak = Math.max(1, ...rows.map((r) => r.weight));
  return (
    <div className="tr-table">
      <h4>{title}</h4>
      <table>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} className={i === 0 ? undefined : "num"}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={head.length} className="tr-empty-row">
                No data for this period.
              </td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={r.label}>
              <td>
                <span className="tr-cell" title={r.title ?? r.label} style={{ ["--p" as string]: `${Math.round((r.weight / peak) * 100)}%` }}>
                  {r.label}
                </span>
              </td>
              {r.cells.map((c, i) => (
                <td key={i} className="num">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Website traffic from Google Analytics and Search Console, with the setup to connect them (like the Bakul CMS). */
export function Traffic() {
  const [data, setData] = useState<Response | null>(null);
  const [days, setDays] = useState<number | "custom">(28);
  const [custom, setCustom] = useState({ from: "", to: "" });
  const [showDates, setShowDates] = useState(false);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [setupOpen, setSetupOpen] = useState(false);
  const [form, setForm] = useState({ ga: "", gsc: "", key: "", keyName: "" });
  const [setupError, setSetupError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async (query: Record<string, string | number | boolean>) => {
    setBusy(true);
    setError("");
    try {
      const qs = new URLSearchParams(Object.entries(query).map(([k, v]) => [k, String(v)])).toString();
      const result = await api.get<Response>(`/admin/traffic${qs ? `?${qs}` : ""}`);
      setData(result);
      setForm((f) => ({ ...f, ga: result.settings.ga_property_id ?? "", gsc: result.settings.gsc_site ?? "" }));
      if (!result.configured) setSetupOpen(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not load the traffic.");
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    // Loads from the API on mount; the state is only set after the request resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load({ days: 28 });
  }, [load]);

  const choose = (d: number) => {
    setDays(d);
    setShowDates(false);
    void load({ days: d });
  };
  const applyCustom = () => {
    if (!custom.from || !custom.to) return setError("Pick both dates.");
    setDays("custom");
    void load({ from: custom.from, to: custom.to });
  };
  const current = (extra: Record<string, boolean> = {}) => (days === "custom" ? { from: custom.from, to: custom.to, ...extra } : { days, ...extra });

  async function saveSetup(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSetupError("");
    try {
      await api.send("POST", "/admin/traffic/settings", {
        ga_property_id: form.ga.trim() || null,
        gsc_site: form.gsc.trim() || null,
        ...(form.key ? { key_json: form.key } : {}),
      });
      setForm((f) => ({ ...f, key: "", keyName: "" }));
      setSetupOpen(false);
      await load(current({ refresh: true }));
    } catch (err) {
      setSetupError(err instanceof ApiError ? err.message : "Could not save the settings.");
    } finally {
      setSaving(false);
    }
  }

  async function disconnect() {
    if (!window.confirm("Disconnect Google? The saved property ids and the service account key are removed from this server.")) return;
    try {
      await api.send("DELETE", "/admin/traffic/settings");
      setForm({ ga: "", gsc: "", key: "", keyName: "" });
      await load({ days: 28 });
    } catch (err) {
      setSetupError(err instanceof ApiError ? err.message : "Could not disconnect.");
    }
  }

  async function onKeyFile(file: File | undefined) {
    if (!file) return setForm((f) => ({ ...f, key: "", keyName: "" }));
    if (file.size > 64 * 1024) return setSetupError("That file is too large to be a service account key.");
    setSetupError("");
    setForm((f) => ({ ...f, key: "", keyName: file.name }));
    const text = await file.text();
    setForm((f) => ({ ...f, key: text }));
  }

  const ga = data?.analytics;
  const sc = data?.search;
  const hasKey = Boolean(data?.settings.client_email);
  const period = data?.from && data?.to ? `${dayText(data.from)} – ${dayText(data.to)}` : "";

  return (
    <section className="panel traffic" id="traffic">
      <div className="panel-heading">
        <div>
          <h2>Website traffic</h2>
          <p>From Google Analytics and Google Search Console · refreshed every 30 minutes.</p>
        </div>
        <div className="tr-tools">
          <button type="button" className="tr-icon" title="Fetch the latest data" aria-label="Refresh" onClick={() => void load(current({ refresh: true }))} disabled={busy || !data?.configured}>
            ↻
          </button>
          <button type="button" className="tr-icon" title="Connect Google" aria-label="Google settings" aria-expanded={setupOpen} onClick={() => setSetupOpen((o) => !o)}>
            ⚙
          </button>
        </div>
      </div>

      <div className="tr-filter">
        <div className="tr-seg" role="group" aria-label="Period">
          {PRESETS.map(([d, short, long]) => (
            <button key={d} type="button" title={long} className={days === d ? "on" : undefined} aria-pressed={days === d} onClick={() => choose(d)}>
              {short}
            </button>
          ))}
          <button type="button" title="Pick your own dates" className={days === "custom" ? "on" : undefined} aria-pressed={days === "custom"} onClick={() => setShowDates((s) => !s)}>
            Custom
          </button>
        </div>
        {period && <span className="tr-period">{period}</span>}
        {showDates && (
          <div className="tr-dates">
            <label>
              From <input type="date" value={custom.from} max={yesterday()} onChange={(e) => setCustom((c) => ({ ...c, from: e.target.value }))} />
            </label>
            <label>
              To <input type="date" value={custom.to} max={yesterday()} onChange={(e) => setCustom((c) => ({ ...c, to: e.target.value }))} />
            </label>
            <button type="button" className="button" onClick={applyCustom}>
              Apply
            </button>
          </div>
        )}
      </div>

      {setupOpen && (
        <form className="tr-setup" onSubmit={saveSetup}>
          <div className="field">
            <label htmlFor="tr-ga">Google Analytics property ID (GA4)</label>
            <input id="tr-ga" inputMode="numeric" placeholder="123456789" value={form.ga} onChange={(e) => setForm((f) => ({ ...f, ga: e.target.value }))} />
            <small>GA4: Admin → Property details → Property ID.</small>
          </div>
          <div className="field">
            <label htmlFor="tr-gsc">Search Console property</label>
            <input id="tr-gsc" placeholder="sc-domain:savana.com" value={form.gsc} onChange={(e) => setForm((f) => ({ ...f, gsc: e.target.value }))} />
            <small>
              Domain property: <code>sc-domain:example.com</code>. URL-prefix property: <code>https://example.com/</code>.
            </small>
          </div>
          <div className="field wide">
            <label htmlFor="tr-key">Service account key (JSON file)</label>
            <input id="tr-key" type="file" accept=".json,application/json" onChange={(e) => void onKeyFile(e.target.files?.[0])} />
            <small>
              {form.keyName
                ? `Selected: ${form.keyName}`
                : hasKey
                  ? `A key is saved for ${data?.settings.client_email}. Choose a file only to replace it.`
                  : "No key yet. Download it from Google Cloud → IAM → Service Accounts → Keys."}
            </small>
          </div>
          <div className="field wide">
            <small>
              Give <b>{data?.settings.client_email ?? "the service account email"}</b> the <b>Viewer</b> role in GA4 (Property access management) and in Search Console (Settings → Users and permissions). Also enable the Google Analytics Data API and the Search Console API in Google Cloud. The key is stored privately on this server and is never shown again.
            </small>
          </div>
          {setupError && (
            <div className="field wide">
              <span className="tr-error" role="alert">
                {setupError}
              </span>
            </div>
          )}
          <div className="field wide tr-setup-actions">
            <button className="button" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save & connect"}
            </button>
            {(hasKey || data?.settings.ga_property_id || data?.settings.gsc_site) && (
              <button className="tr-disconnect" type="button" onClick={() => void disconnect()}>
                Disconnect
              </button>
            )}
          </div>
        </form>
      )}

      {error && (
        <div className="tr-alert" role="alert">
          {error}
        </div>
      )}
      {busy && !data && <p className="tr-state">Loading traffic…</p>}
      {data && !data.configured && !setupOpen && <p className="tr-state">Google is not connected yet. Open the settings (⚙) to connect Analytics and Search Console.</p>}
      {data && !data.configured && setupOpen && <p className="tr-state">Connect Google to see visitors and search performance here.</p>}
      {data?.errors?.analytics && (
        <div className="tr-alert" role="alert">
          <b>Google Analytics:</b> {data.errors.analytics}
          {fixFor("analytics", data.errors.analytics, data.settings)}
        </div>
      )}
      {data?.errors?.search && (
        <div className="tr-alert" role="alert">
          <b>Search Console:</b> {data.errors.search}
          {fixFor("search", data.errors.search, data.settings)}
        </div>
      )}

      <div className={busy && data ? "tr-body tr-busy" : "tr-body"} aria-busy={busy}>
        {ga && (
          <div className="tr-block">
            <div className="tr-head">
              <span className="tr-ico">▥</span>
              <div>
                <h3>Google Analytics</h3>
                <p>Who visits the website and which pages they open.</p>
              </div>
            </div>
            <Kpis
              items={[
                { label: "Visitors", value: number.format(ga.totals.users), hint: "People who used the site (active users).", color: AMBER },
                { label: "Visits", value: number.format(ga.totals.sessions), hint: "Times the site was opened (sessions).", color: BROWN },
                { label: "Page views", value: number.format(ga.totals.views), hint: "Pages opened in total.", color: TAN },
                { label: "Engagement", value: `${ga.totals.engagement}%`, hint: "Visits that lasted, scrolled or converted.", color: "#8a7660" },
              ]}
            />
            <LineChart
              rows={ga.daily}
              series={[
                { key: "sessions", label: "Visits", color: BROWN },
                { key: "users", label: "Visitors", color: AMBER },
              ]}
            />
            <div className="tr-cols">
              <TopTable title="WHERE VISITORS COME FROM" head={["Channel", "Visits"]} rows={ga.sources.map((s) => ({ label: s.label, cells: [number.format(s.sessions)], weight: s.sessions }))} />
              <TopTable title="MOST VIEWED PAGES" head={["Page", "Views"]} rows={ga.pages.map((p) => ({ label: p.label, cells: [number.format(p.views)], weight: p.views }))} />
            </div>
          </div>
        )}

        {sc && (
          <div className="tr-block">
            <div className="tr-head">
              <span className="tr-ico">⌕</span>
              <div>
                <h3>Google Search Console</h3>
                <p>How the website appears and gets clicked in Google search{sc.through !== data?.to ? ` · data through ${dayText(sc.through)}` : ""}.</p>
              </div>
            </div>
            <Kpis
              items={[
                { label: "Clicks", value: number.format(sc.totals.clicks), hint: "Visits from Google search results.", color: BROWN },
                { label: "Impressions", value: number.format(sc.totals.impressions), hint: "Times the site showed in search results.", color: AMBER },
                { label: "Click rate (CTR)", value: `${sc.totals.ctr}%`, hint: "Clicks divided by impressions.", color: TAN },
                { label: "Average position", value: String(sc.totals.position), hint: "Where the site ranks on average (1 is the top).", color: "#8a7660" },
              ]}
            />
            <LineChart
              rows={sc.daily}
              ownScale
              note="Each line is drawn against its own peak. Hover for the real numbers."
              series={[
                { key: "clicks", label: "Clicks", color: BROWN },
                { key: "impressions", label: "Impressions", color: AMBER },
              ]}
            />
            <div className="tr-cols">
              <TopTable
                title="TOP SEARCHES"
                head={["Search", "Clicks", "Impr.", "CTR", "Pos."]}
                rows={sc.queries.map((q) => ({ label: q.label, cells: [number.format(q.clicks), number.format(q.impressions), `${q.ctr}%`, String(q.position)], weight: q.clicks }))}
              />
              <TopTable
                title="TOP PAGES IN SEARCH"
                head={["Page", "Clicks", "Impr.", "CTR", "Pos."]}
                rows={sc.pages.map((q) => ({ label: pretty(q.label), title: q.label, cells: [number.format(q.clicks), number.format(q.impressions), `${q.ctr}%`, String(q.position)], weight: q.clicks }))}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
