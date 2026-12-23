"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Traffic } from "@/components/cms/Traffic";
import { PAGES } from "@/lib/cms/pages";
import { downloadExport } from "@/lib/cms/export";
import { ApiError, api, sessionName, useIsClient } from "@/lib/cms/session";

type Stat = { key: string; label: string; value: number; hint: string; resource: string };
type Recent = { resource: string; label: string; title: string; updated_at: string };
type Summary = { stats: Stat[]; recent: Recent[] };

/** Start page of the panel: what is in the site, what changed lately, and shortcuts into every section. */
export function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const name = useIsClient() ? sessionName() : "";

  useEffect(() => {
    api
      .get<Summary>("/admin/dashboard")
      .then(setSummary)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : "Could not load the dashboard."));
  }, []);

  async function onExport() {
    setExporting(true);
    setError("");
    try {
      await downloadExport();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Export failed.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <div className="heading dash-head">
        <div>
          <h1>Dashboard</h1>
          <p>
            Welcome back{name ? `, ${name}` : ""}. Edit the website from here: changes appear on the site within about a minute.
          </p>
        </div>
        <div className="dash-actions">
          <Link className="button secondary" href="/cms/r/blog/articles">
            Write an article ↗
          </Link>
          <Link className="button secondary" href="/cms/page/home">
            Manage website pages ↗
          </Link>
          <button type="button" className="button" onClick={onExport} disabled={exporting}>
            {exporting ? "Exporting…" : "↓ Export content"}
          </button>
        </div>
      </div>

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      <div className="stats">
        {(summary?.stats ?? []).map((s) => (
          <Link key={s.key} href={`/cms/r/${s.resource}`} className="stat">
            <div>
              {s.label}
              <span>↗</span>
            </div>
            <strong>{s.value}</strong>
            <small>{s.hint}</small>
          </Link>
        ))}
      </div>

      <Traffic />

      <div className="dash-main">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Manage content</h2>
              <p>Everything on the website, in one place.</p>
            </div>
            <span className="badge">{PAGES.length} pages</span>
          </div>
          <div className="collection-grid">
            {PAGES.map((page) => (
              <Link key={page.key} href={`/cms/page/${page.key}`}>
                <span className="collection-icon">{page.icon}</span>
                <div>
                  <strong>{page.label}</strong>
                  <small>{page.sections.length} sections</small>
                </div>
                <span className="arrow">↗</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Recently updated</h2>
              <p>The newest changes in your workspace.</p>
            </div>
          </div>
          {summary && summary.recent.length === 0 && (
            <p className="empty">No content yet. Run the seeder to import the starting data.</p>
          )}
          {(summary?.recent ?? []).map((r) => (
            <Link key={`${r.resource}-${r.updated_at}-${r.title}`} href={`/cms/r/${r.resource}`} className="recent">
              <span className="recent-dot" />
              <div>
                <strong>{r.title}</strong>
                <small>
                  {r.label} · {new Date(r.updated_at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                </small>
              </div>
              <span>›</span>
            </Link>
          ))}
          <div className="tip">
            <strong>The website and the CMS are connected</strong>
            <p>Edit a section here, then open the website to see the result.</p>
          </div>
        </section>
      </div>
    </>
  );
}
