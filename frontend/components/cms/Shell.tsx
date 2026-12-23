"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { PAGES } from "@/lib/cms/pages";
import { downloadExport } from "@/lib/cms/export";
import { AUTH_DISABLED, CENTER_URL, getToken, goToLogin, sessionName, setToken, useIsClient } from "@/lib/cms/session";

const THEME_KEY = "cms-theme";

/** Login guard, sidebar, and top bar of the panel. Same layout as the Bakul CMS (see cms.css, cms-parity.css). */
export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isClient = useIsClient();
  const signedIn = isClient && (AUTH_DISABLED || !!getToken());
  const name = signedIn ? sessionName() || (AUTH_DISABLED ? "Local test (login off)" : "") : "";
  const [query, setQuery] = useState("");
  // The theme lives on <html data-theme> (set before first paint by app/cms/layout.tsx); this only forces a re-render on toggle.
  const [, setThemeTick] = useState(0);
  const dark = isClient && document.documentElement.dataset.theme === "dark";

  useEffect(() => {
    if (isClient && !AUTH_DISABLED && !getToken()) goToLogin();
  }, [isClient]);

  if (!signedIn) return null;

  function toggleTheme() {
    const root = document.documentElement;
    if (dark) delete root.dataset.theme;
    else root.dataset.theme = "dark";
    try {
      localStorage.setItem(THEME_KEY, dark ? "light" : "dark");
    } catch {
      // Private mode: the choice just is not remembered.
    }
    setThemeTick((n) => n + 1);
  }

  async function onExport(e: React.MouseEvent) {
    e.preventDefault();
    try {
      await downloadExport();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Export failed.");
    }
  }

  // The search box hides the sidebar links that do not match what was typed.
  const shown = (label: string) => query.trim() === "" || label.toLowerCase().includes(query.trim().toLowerCase());

  const link = (href: string, label: string, icon: string) => {
    if (!shown(label)) return null;
    const active = pathname === href || (href !== "/cms" && pathname.startsWith(`${href}/`));
    return (
      <Link key={href} href={href} aria-current={active ? "page" : undefined} className={active ? "selected" : undefined}>
        <span>{icon}</span>
        {label}
      </Link>
    );
  };

  return (
    <div className="workspace">
      <aside className="sidebar">
        <Link href="/cms" className="brand" aria-label="Savana Spa & Salon CMS">
          <Logo className="w-[190px]" priority />
          <small>SPA &amp; SALON · CMS</small>
        </Link>

        <nav>
          <div className="nav-caption">Workspace</div>
          {link("/cms", "Dashboard", "◈")}

          <div className="nav-caption">Website pages</div>
          {PAGES.map((page) => link(`/cms/page/${page.key}`, page.label, page.icon))}

          <div className="nav-caption">Media</div>
          {link("/cms/media", "Media library", "▣")}

          <div className="nav-caption">Site</div>
          {shown("View website") && (
            <a href="/" target="_blank" rel="noopener">
              <span>↗</span>
              View website
            </a>
          )}
          {shown("Export content") && (
            <a href="#export" onClick={onExport}>
              <span>↓</span>
              Export content
            </a>
          )}
          {shown("Center CMS") && (
            <a href={CENTER_URL}>
              <span>←</span>
              Center CMS
            </a>
          )}
        </nav>

        <div className="sidebar-note">
          <span className="dot" />
          Website connected
          <small>
            Changes saved here are read by the website
            <br />
            within about a minute.
          </small>
        </div>
      </aside>

      <div className="main-wrap">
        <header className="topbar">
          <label className="topbar-search">
            <span aria-hidden="true">⌕</span>
            <input type="search" placeholder="Search CMS menu" aria-label="Search CMS menu" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <div className="account">
            <div className="topbar-tools">
              <button
                type="button"
                className="topbar-icon"
                onClick={toggleTheme}
                title={dark ? "Light mode" : "Dark mode"}
                aria-label={dark ? "Light mode" : "Dark mode"}
                aria-pressed={dark}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
                </svg>
              </button>
              <button type="button" className="topbar-icon" disabled title="Not available yet" aria-label="Messages">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3.5 6.5 12 13l8.5-6.5" />
                </svg>
              </button>
              <button type="button" className="topbar-icon" disabled title="Not available yet" aria-label="Notifications">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" />
                  <path d="M10 20a2 2 0 0 0 4 0" />
                </svg>
              </button>
            </div>
            <span className="avatar">{(name || "S").charAt(0).toUpperCase()}</span>
            <span className="account-name">
              {name}
              <small>Administrator</small>
            </span>
            <span className="caret" aria-hidden="true">
              ▾
            </span>
            <button
              type="button"
              className="logout"
              title="Log out"
              onClick={() => {
                setToken(null);
                window.location.href = CENTER_URL;
              }}
            >
              Log out ↗
            </button>
          </div>
        </header>

        <main>{children}</main>

        <footer className="workspace-footer">
          SAVANA SPA &amp; SALON <span>Content Management System · {new Date().getFullYear()}</span>
        </footer>
      </div>
    </div>
  );
}
