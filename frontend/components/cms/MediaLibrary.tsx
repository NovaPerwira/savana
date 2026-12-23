"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { api, fileUrl, type MediaAsset } from "@/lib/cms/session";

type Usage = { place: string; resource: string; count: number };
type Filter = "all" | "used" | "unused";

const PAGE_SIZE = 12;

/** Upload, describe and delete the photos every section picks from (media_assets), with where each one is used. */
export function MediaLibrary() {
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [usage, setUsage] = useState<Record<number, Usage[]>>({});
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [pageNo, setPageNo] = useState(1);

  const load = useCallback(async () => {
    try {
      const [list, used] = await Promise.all([
        api.get<MediaAsset[]>("/admin/media-assets"),
        api.get<Record<number, Usage[]>>("/admin/media-assets/usage"),
      ]);
      setItems(list);
      setUsage(used);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  // First load. Later reloads (after an upload, delete or gallery switch) call `load` directly.
  useEffect(() => {
    Promise.all([api.get<MediaAsset[]>("/admin/media-assets"), api.get<Record<number, Usage[]>>("/admin/media-assets/usage")])
      .then(([list, used]) => {
        setItems(list);
        setUsage(used);
      })
      .catch((e: unknown) => setError((e as Error).message));
  }, []);

  async function upload(files: FileList) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      for (const file of Array.from(files)) {
        await api.upload<MediaAsset>(file, { alt_text: file.name.replace(/\.[^.]+$/, "") });
      }
      setNotice(`Uploaded ${files.length} file(s).`);
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function update(asset: MediaAsset, patch: Partial<MediaAsset>) {
    setError("");
    try {
      const saved = await api.send<MediaAsset>("PATCH", `/admin/media-assets/${asset.id}`, patch);
      setItems((cur) => cur.map((m) => (m.id === asset.id ? saved : m)));
      // The gallery switch is a use of its own, so the places list changes with it.
      if ("show_in_gallery" in patch) await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function remove(asset: MediaAsset) {
    const places = usage[asset.id] ?? [];
    const warning = places.length > 0 ? ` It is used in ${places.map((p) => p.place).join(", ")}: those sections will lose the photo.` : "";
    if (!window.confirm(`Delete this photo (#${asset.id})?${warning} This cannot be undone.`)) return;
    setError("");
    try {
      await api.send("DELETE", `/admin/media-assets/${asset.id}`);
      setItems((cur) => cur.filter((m) => m.id !== asset.id));
      setNotice("Deleted.");
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const isUsed = useCallback((m: MediaAsset) => (usage[m.id] ?? []).length > 0, [usage]);
  const counts = { all: items.length, used: items.filter(isUsed).length, unused: items.filter((m) => !isUsed(m)).length };

  const shown = useMemo(
    () =>
      items.filter((m) => {
        if (filter === "used" && !isUsed(m)) return false;
        if (filter === "unused" && isUsed(m)) return false;
        return `${m.alt_text ?? ""} ${m.tag ?? ""} ${m.file_path}`.toLowerCase().includes(query.trim().toLowerCase());
      }),
    [items, isUsed, filter, query],
  );

  const pageCount = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const currentPage = Math.min(pageNo, pageCount);
  const pageItems = shown.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const chip = (key: Filter, label: string) => (
    <button
      key={key}
      type="button"
      className={filter === key ? "active" : undefined}
      aria-pressed={filter === key}
      onClick={() => {
        setFilter(key);
        setPageNo(1);
      }}
    >
      {label}
      <small>{counts[key]}</small>
    </button>
  );

  return (
    <>
      <div className="heading">
        <div>
          <p className="eyebrow">IMAGE LIBRARY</p>
          <h1>
            Media library<span>.</span>
          </h1>
          <p>All photos used on the website, with the places that use them. Tick “gallery” and set a tag to show a photo in the Sanctuary gallery.</p>
        </div>
      </div>

      {notice && (
        <div className="notice" role="status">
          ✓ {notice}
        </div>
      )}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      <section className="panel">
        <div className="media-tools">
          <label className="button" style={{ cursor: busy ? "wait" : "pointer" }}>
            {busy ? "Uploading…" : "＋ Upload photos"}
            <input
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.gif,.svg,.pdf"
              disabled={busy}
              style={{ display: "none" }}
              onChange={(e) => e.target.files && upload(e.target.files)}
            />
          </label>
          <div className="search">
            <div className="search-row">
              <input
                aria-label="Search photos"
                placeholder="Search description, tag or path…"
                value={query}
                autoComplete="off"
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPageNo(1);
                }}
              />
              {query && (
                <a
                  href="#reset"
                  onClick={(e) => {
                    e.preventDefault();
                    setQuery("");
                  }}
                >
                  Reset
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="media-tools" style={{ paddingTop: 0 }}>
          <nav className="media-filters" aria-label="Filter photos">
            {chip("all", "All")}
            {chip("used", "Used")}
            {chip("unused", "Unused")}
          </nav>
          <strong>{shown.length} photos</strong>
        </div>

        {pageItems.length === 0 ? (
          <p className="media-empty">No photos match.</p>
        ) : (
          <div className="media-grid">
            {pageItems.map((m) => {
              const places = usage[m.id] ?? [];
              return (
                <article key={m.id} className="media-card">
                  <div className="media-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fileUrl(m.file_path)} alt={m.alt_text ?? ""} loading="lazy" />
                  </div>
                  <div className="media-body">
                    <p className="media-name" title={m.file_path}>
                      {m.file_path}
                    </p>
                    <p className="media-meta">#{m.id}</p>
                    <div className="media-tags">
                      <span className={`media-tag ${places.length > 0 ? "ok" : "warn"}`}>{places.length > 0 ? `Used in ${places.length} place${places.length > 1 ? "s" : ""}` : "Unused"}</span>
                      {m.tag && <span className="media-tag">{m.tag}</span>}
                    </div>
                    {places.length > 0 && (
                      <details className="media-places">
                        <summary>Where it is used</summary>
                        <ul>
                          {places.map((p) => (
                            <li key={`${p.resource}-${p.place}`}>
                              <Link href={`/cms/r/${p.resource}`}>{p.place}</Link>
                              {p.count > 1 && ` ×${p.count}`}
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                    <input
                      defaultValue={m.alt_text ?? ""}
                      placeholder="Description"
                      aria-label="Description"
                      onBlur={(e) => e.target.value !== (m.alt_text ?? "") && update(m, { alt_text: e.target.value || null })}
                    />
                    <input
                      defaultValue={m.tag ?? ""}
                      placeholder="Tag (e.g. treatments)"
                      aria-label="Tag"
                      onBlur={(e) => e.target.value !== (m.tag ?? "") && update(m, { tag: e.target.value || null })}
                    />
                    <div className="media-actions">
                      <button
                        type="button"
                        className="switch"
                        role="switch"
                        aria-checked={m.show_in_gallery}
                        title="Show in the Sanctuary gallery"
                        onClick={() => update(m, { show_in_gallery: !m.show_in_gallery })}
                      >
                        <span className="switch-track" />
                        <span className="switch-label">Gallery</span>
                      </button>
                      <button type="button" className="danger-link" onClick={() => remove(m)}>
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <div className="pagination">
          <span>
            Page {currentPage} of {pageCount}
          </span>
          <div>
            {currentPage > 1 && (
              <button type="button" className="button secondary" onClick={() => setPageNo(currentPage - 1)}>
                ← Previous
              </button>
            )}
            {currentPage < pageCount && (
              <button type="button" className="button secondary" onClick={() => setPageNo(currentPage + 1)}>
                Next →
              </button>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
