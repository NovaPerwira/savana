"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { locate } from "@/lib/cms/pages";
import { findResource, SINGLE_ROW_KEYS, type Field, type Resource } from "@/lib/cms/resources";
import { api, type MediaAsset } from "@/lib/cms/session";
import { ArticleEditor } from "./ArticleEditor";
import { Breadcrumb } from "./Breadcrumb";
import { MediaPicker, Thumb } from "./MediaPicker";

type Row = Record<string, unknown> & { id: number };
type Values = Record<string, string | boolean>;
type Sort = "default" | "newest" | "az";

const MUTED = { color: "rgba(20,16,12,.4)" } as const;
const PAGE_SIZE = 10;
const TITLE_KEYS = ["name", "title", "label", "default_label", "page_key", "social_media"];
/** Labels of the on/off switch shown in lists for these yes/no fields. */
const SWITCH_LABELS: Record<string, [string, string]> = {
  is_active: ["Active", "Inactive"],
  is_primary: ["Primary", "Not primary"],
  is_default_open: ["Open", "Closed"],
  open_new_tab: ["New tab", "Same tab"],
  open_in_new_tab: ["New tab", "Same tab"],
};
const SWITCH_TEXT: Record<string, string> = {
  is_active: "Show this on the website",
  is_primary: "Use this as the primary one",
  is_default_open: "Open by default",
  open_new_tab: "Open the link in a new tab",
  open_in_new_tab: "Open the link in a new tab",
};

const optionLabel = (row: Row, field: Field) => {
  const key = field.refLabel ?? ["name", "title", "label", "email"].find((k) => typeof row[k] === "string") ?? "id";
  return `${String(row[key])} (#${row.id})`;
};

function initialValues(fields: Field[], row?: Row): Values {
  const values: Values = {};
  for (const f of fields) {
    const raw = row?.[f.name];
    if (f.type === "bool") values[f.name] = row ? Boolean(raw) : Boolean(f.default ?? true);
    else if (f.type === "password") values[f.name] = "";
    else if (f.type === "datetime") values[f.name] = typeof raw === "string" ? raw.slice(0, 16) : "";
    else if (f.type === "time") values[f.name] = typeof raw === "string" ? raw.slice(0, 5) : "";
    else if (raw === null || raw === undefined) values[f.name] = row ? "" : f.type === "select" ? String(f.default ?? f.options?.[0] ?? "") : String(f.default ?? "");
    else values[f.name] = String(raw);
  }
  return values;
}

/** Turns form strings into the JSON the API's DTOs expect. Returns an error text for a missing required field. */
function toPayload(fields: Field[], values: Values, creating: boolean): { body: Record<string, unknown> } | { error: string } {
  const body: Record<string, unknown> = {};
  for (const f of fields) {
    const v = values[f.name];
    if (f.type === "bool") {
      body[f.name] = Boolean(v);
      continue;
    }
    const text = String(v ?? "");
    const empty = text.trim() === "";
    const required = f.type === "password" ? creating : Boolean(f.required);
    if (empty && required) return { error: `${f.label} is required` };
    if (empty) {
      // Clearing an optional reference or text on edit sets it to null; empty numbers keep their value.
      if (!creating && f.type !== "number" && f.type !== "password") body[f.name] = null;
      continue;
    }
    if (f.type === "number" || f.type === "media" || f.type === "ref") body[f.name] = Number(text);
    else if (f.type === "datetime") body[f.name] = new Date(`${text}:00Z`).toISOString();
    else body[f.name] = f.type === "textarea" ? text : text.trim();
  }
  return { body };
}

/** `embedded`: shown inside a page's section, so the title is a sub-heading (the page has the h1). */
export function ResourceManager({
  resource,
  embedded = false,
  context,
}: {
  resource: Resource;
  embedded?: boolean;
  /** The page and section the editor is open in. Some resources (the rating, the call-to-action) live on several pages. */
  context?: { page: string; section: string };
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [media, setMedia] = useState<MediaAsset[]>([]);
  const [refs, setRefs] = useState<Record<string, Row[]>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<{ id?: number; values: Values } | null>(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("default");
  const [pageNo, setPageNo] = useState(1);

  const needsMedia = resource.fields.some((f) => f.type === "media");
  const refKeys = useMemo(() => [...new Set(resource.fields.filter((f) => f.type === "ref").map((f) => f.ref!))], [resource]);
  const where = locate(resource.key);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [list, mediaList, ...refLists] = await Promise.all([
        api.get<Row[]>(`/${resource.endpoint}`),
        needsMedia ? api.get<MediaAsset[]>("/admin/media-assets") : Promise.resolve([] as MediaAsset[]),
        ...refKeys.map((key) =>
          key === resource.key ? Promise.resolve(null) : api.get<Row[]>(`/${findResource(key)!.endpoint}`),
        ),
      ]);
      setRows(list);
      setMedia(mediaList);
      setRefs(Object.fromEntries(refKeys.map((key, i) => [key, key === resource.key ? list : (refLists[i] ?? [])])));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [resource, needsMedia, refKeys]);

  useEffect(() => {
    void load();
  }, [load]);

  // Single-block resources: the editor is always open on the one row (or on an empty form when none exists yet).
  const inline = SINGLE_ROW_KEYS.has(resource.key) && rows.length <= 1;
  useEffect(() => {
    if (!inline || loading) return;
    const row = rows[0];
    setEditing(row ? { id: row.id, values: initialValues(resource.fields, row) } : { values: initialValues(resource.fields) });
  }, [inline, loading, rows, resource.fields]);

  // The title and the first photo share the first column, like the Bakul list.
  const titleField = resource.fields.find((f) => TITLE_KEYS.includes(f.name) && f.type === "text");
  const thumbField = resource.fields.find((f) => f.type === "media");

  const columns = useMemo(() => {
    const names = resource.columns ?? resource.fields.filter((f) => f.type !== "textarea" && f.type !== "password").slice(0, 4).map((f) => f.name);
    return names
      .map((n) => resource.fields.find((f) => f.name === n)!)
      .filter(Boolean)
      .filter((f) => f.name !== titleField?.name && f.name !== thumbField?.name);
  }, [resource, titleField, thumbField]);

  const rowTitle = (row: Row) => (titleField && typeof row[titleField.name] === "string" && row[titleField.name]) || `#${row.id}`;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows.filter((row) => {
      if (!q) return true;
      return resource.fields.some((f) => (f.type === "text" || f.type === "textarea" || f.type === "select") && String(row[f.name] ?? "").toLowerCase().includes(q));
    });
    if (sort === "newest") list = [...list].sort((a, b) => b.id - a.id);
    if (sort === "az" && titleField) list = [...list].sort((a, b) => String(a[titleField.name] ?? "").localeCompare(String(b[titleField.name] ?? "")));
    return list;
  }, [rows, query, sort, resource.fields, titleField]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(pageNo, pageCount);
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function cell(row: Row, f: Field) {
    const v = row[f.name];
    if (f.type === "media") return <Thumb id={v} media={media} />;
    if (f.type === "bool") return <Switch row={row} field={f} onToggle={toggle} />;
    if (f.type === "tags") {
      const list = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
      return list.length === 0 ? <span style={MUTED}>–</span> : `${list[0]}${list.length > 1 ? ` +${list.length - 1}` : ""}`;
    }
    // An article's status switches between published and draft right in the list, like the Bakul list.
    if (f.name === "status" && f.options?.includes("published") && v !== "archived") {
      const on = v === "published";
      return (
        <button type="button" className="switch" role="switch" aria-checked={on} title="Click to change" onClick={() => void setStatus(row, on ? "draft" : "published")}>
          <span className="switch-track" />
          <span className="switch-label">{on ? "Published" : "Draft"}</span>
        </button>
      );
    }
    if (v === null || v === undefined || v === "") return <span style={MUTED}>–</span>;
    if (f.type === "ref") {
      const target = refs[f.ref!]?.find((r) => r.id === Number(v));
      return target ? optionLabel(target, f) : `#${String(v)}`;
    }
    if (f.type === "datetime") return new Date(String(v)).toLocaleString();
    const s = String(v);
    return s.length > 60 ? `${s.slice(0, 60)}…` : s;
  }

  /** Flips a yes/no field straight from the list (the status switch). */
  async function toggle(row: Row, name: string) {
    setError("");
    try {
      await api.send("PATCH", `/${resource.endpoint}/${row.id}`, { [name]: !row[name] });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  /** Publishes or unpublishes a row from the list. */
  async function setStatus(row: Row, status: string) {
    setError("");
    try {
      await api.send("PATCH", `/${resource.endpoint}/${row.id}`, { status });
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function save() {
    if (!editing) return;
    const creating = editing.id === undefined;
    const result = toPayload(resource.fields, editing.values, creating);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (creating) await api.send("POST", `/${resource.endpoint}`, result.body);
      else await api.send("PATCH", `/${resource.endpoint}/${editing.id}`, result.body);
      // A single-block editor stays open; the reload below refills it with the saved values.
      if (!inline) setEditing(null);
      setNotice(creating ? "Created." : "Saved. The website shows the change within about a minute.");
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(row: Row) {
    if (!window.confirm(`Delete “${String(rowTitle(row))}”? This cannot be undone.`)) return;
    setError("");
    try {
      await api.send("DELETE", `/${resource.endpoint}/${row.id}`);
      setNotice("Deleted.");
      await load();
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const set = (name: string, value: string | boolean) =>
    setEditing((cur) => (cur ? { ...cur, values: { ...cur.values, [name]: value } } : cur));

  function input(f: Field) {
    const value = editing!.values[f.name];
    switch (f.type) {
      case "bool":
        return (
          <div className="checkbox-line">
            <input type="checkbox" className="switch-input" role="switch" checked={Boolean(value)} onChange={(e) => set(f.name, e.target.checked)} />
            <span>{SWITCH_TEXT[f.name] ?? "Yes"}</span>
          </div>
        );
      case "textarea":
        return <textarea rows={4} value={String(value)} onChange={(e) => set(f.name, e.target.value)} />;
      case "select":
        return (
          <select value={String(value)} onChange={(e) => set(f.name, e.target.value)}>
            {f.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        );
      case "ref":
        return (
          <select value={String(value)} onChange={(e) => set(f.name, e.target.value)}>
            <option value="">— none —</option>
            {(refs[f.ref!] ?? [])
              .filter((r) => !(f.ref === resource.key && r.id === editing!.id))
              .map((r) => (
                <option key={r.id} value={r.id}>
                  {optionLabel(r, f)}
                </option>
              ))}
          </select>
        );
      case "media":
        return <MediaPicker value={String(value)} onChange={(id) => set(f.name, id)} media={media} onUploaded={(a) => setMedia((cur) => [a, ...cur])} />;
      case "number":
        return <input type="number" value={String(value)} onChange={(e) => set(f.name, e.target.value)} />;
      case "time":
        return <input type="time" value={String(value)} onChange={(e) => set(f.name, e.target.value)} />;
      case "datetime":
        return <input type="datetime-local" value={String(value)} onChange={(e) => set(f.name, e.target.value)} />;
      case "password":
        return <input type="password" autoComplete="new-password" value={String(value)} onChange={(e) => set(f.name, e.target.value)} />;
      default:
        return <input type="text" value={String(value)} onChange={(e) => set(f.name, e.target.value)} />;
    }
  }

  const fieldGrid = editing && (
    <div className="form-grid">
      {resource.fields.map((f) => (
        <div key={f.name} className={`field${f.type === "textarea" || f.type === "media" ? " wide" : ""}`}>
          <label>
            {f.label}
            {(f.required || (f.type === "password" && editing.id === undefined)) && <span className="required"> *</span>}
          </label>
          {input(f)}
          {f.help && <small>{f.help}</small>}
        </div>
      ))}
    </div>
  );

  const heading = (
    <div className="heading">
      <div>
        <p className="eyebrow">{inline ? resource.group.toUpperCase() : "CONTENT LIBRARY"}</p>
        {embedded ? <h2>{resource.label}</h2> : <h1>{resource.label}</h1>}
        <p>{resource.hint}</p>
      </div>
      {!inline && !editing && (
        <button
          type="button"
          className="button"
          onClick={() => {
            setError("");
            setNotice("");
            setEditing({ values: initialValues(resource.fields) });
          }}
        >
          ＋ Add content
        </button>
      )}
    </div>
  );

  const flash = (
    <>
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
    </>
  );

  // ---- A single block of content (a hero, a heading): the form is always open. ----
  if (inline) {
    return (
      <>
        {heading}
        {notice && (
          <div className="notice" role="status">
            ✓ {notice}
          </div>
        )}
        {editing && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <section className="panel form-panel">
              <div className="panel-heading">
                <div>
                  <h2>{resource.label} — text &amp; photos</h2>
                  <p>Save the changes for this block.</p>
                </div>
              </div>
              {fieldGrid}
            </section>
            {error && (
              <div className="error" role="alert" style={{ marginTop: 16 }}>
                {error}
              </div>
            )}
            <div className="save-bar" style={embedded ? { position: "static" } : undefined}>
              <span>{context ? `${context.page} / ${context.section}` : where ? `${where.page.label} / ${where.section.label}` : resource.label}</span>
              <button type="submit" className="button" disabled={saving}>
                {saving ? "Saving…" : "Save changes ✓"}
              </button>
            </div>
          </form>
        )}
      </>
    );
  }

  // ---- The editor of one row of a list: its own screen, with a help panel and a sticky save bar. ----
  if (editing) {
    const creating = editing.id === undefined;

    // Articles have their own editor: tabs for details, story blocks, categories & tags, and SEO.
    if (resource.key === "blog/articles") {
      return (
        <>
          {!embedded && <Breadcrumb resourceKey={resource.key} label={resource.label} />}
          <a
            className="back"
            href="#list"
            onClick={(e) => {
              e.preventDefault();
              setEditing(null);
            }}
          >
            ← Back to {resource.label}
          </a>
          <div className="heading">
            <div>
              <p className="eyebrow">ARTICLE EDITOR</p>
              <h2>{creating ? "Add article" : "Edit article"}</h2>
              <p>{resource.label} · Fields marked * are required.</p>
            </div>
            <span className="badge">{creating ? "New article" : `Saved in the CMS · #${editing.id}`}</span>
          </div>
          {notice && (
            <div className="notice" role="status">
              ✓ {notice}
            </div>
          )}
          <ArticleEditor
            key={editing.id ?? "new"}
            row={rows.find((r) => r.id === editing.id)}
            media={media}
            onUploaded={(a) => setMedia((cur) => [a, ...cur])}
            onSaved={async (message, keepOpen) => {
              setNotice(message);
              if (!keepOpen) setEditing(null);
              await load();
            }}
            onCancel={() => setEditing(null)}
          />
        </>
      );
    }

    return (
      <>
        {!embedded && <Breadcrumb resourceKey={resource.key} label={resource.label} />}
        <a
          className="back"
          href="#list"
          onClick={(e) => {
            e.preventDefault();
            setEditing(null);
            setError("");
          }}
        >
          ← Back to {resource.label}
        </a>
        <div className="heading">
          <div>
            <p className="eyebrow">CONTENT EDITOR</p>
            <h2>{creating ? "Add content" : "Edit content"}</h2>
            <p>{resource.label} · Fields marked * are required.</p>
          </div>
          <span className="badge">{creating ? "New content" : `Saved in the CMS · #${editing.id}`}</span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div className="editor-layout">
            <section className="panel form-panel">{fieldGrid}</section>
            <aside className="panel editor-help">
              <span className="eyebrow">EDITOR GUIDE</span>
              <h2>
                Small details,
                <br />
                a story that matters.
              </h2>
              <p>{resource.hint}</p>
              <hr />
              <p>A smaller order number appears first. Inactive or draft content is not shown on the website.</p>
              <p>Saved changes are read by the website within about a minute. Reload the website page to see the result.</p>
            </aside>
          </div>
          {error && (
            <div className="error" role="alert" style={{ marginTop: 16 }}>
              {error}
            </div>
          )}
          <div className="save-bar">
            <span>Check the content before saving.</span>
            <div>
              <button type="button" className="button secondary" disabled={saving} onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" className="button" disabled={saving}>
                {saving ? "Saving…" : "Save content ✓"}
              </button>
            </div>
          </div>
        </form>
      </>
    );
  }

  // ---- The list: search, sort, status switches, row actions, pages. ----
  return (
    <>
      {!embedded && <Breadcrumb resourceKey={resource.key} label={resource.label} />}
      {heading}
      {flash}

      <section className="panel">
        <div className="list-toolbar">
          <strong>{visible.length} items</strong>
          <div className="search">
            <div className="search-row">
              <input
                aria-label="Search content"
                placeholder="Search content…"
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
            <label className="sort-by">
              Sort by
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="default">Default order</option>
                <option value="newest">Newest first</option>
                {titleField && <option value="az">Name A–Z</option>}
              </select>
            </label>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Content</th>
                {columns.map((c) => (
                  <th key={c.name}>{c.label}</th>
                ))}
                <th className="right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="empty" colSpan={columns.length + 2}>
                    Loading…
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2}>
                    <div className="empty">
                      <h2>No content{query ? " matches" : " yet"}.</h2>
                      <p>{query ? "Try another search." : "Start by adding the first item."}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                pageRows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <a
                        className="content-title"
                        href="#edit"
                        onClick={(e) => {
                          e.preventDefault();
                          setError("");
                          setNotice("");
                          setEditing({ id: row.id, values: initialValues(resource.fields, row) });
                        }}
                      >
                        {thumbField ? <Thumb id={row[thumbField.name]} media={media} size={48} /> : <span className="thumbnail-placeholder">{String(rowTitle(row)).charAt(0).toUpperCase()}</span>}
                        <div>
                          <strong>{String(rowTitle(row))}</strong>
                          <small>
                            #{row.id}
                            {typeof row.updated_at === "string" && ` · Updated ${new Date(row.updated_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`}
                          </small>
                        </div>
                      </a>
                    </td>
                    {columns.map((c) => (
                      <td key={c.name}>{cell(row, c)}</td>
                    ))}
                    <td>
                      <div className="row-actions">
                        <a
                          href="#edit"
                          onClick={(e) => {
                            e.preventDefault();
                            setError("");
                            setNotice("");
                            setEditing({ id: row.id, values: initialValues(resource.fields, row) });
                          }}
                        >
                          Edit ↗
                        </a>
                        <button type="button" className="danger-link" onClick={() => remove(row)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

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

/** Yes/no field as an on/off switch in the list. Clicking it saves right away. */
function Switch({ row, field, onToggle }: { row: Row; field: Field; onToggle: (row: Row, name: string) => void }) {
  const on = Boolean(row[field.name]);
  const [onLabel, offLabel] = SWITCH_LABELS[field.name] ?? ["On", "Off"];
  return (
    <button type="button" className="switch" role="switch" aria-checked={on} title="Click to change" onClick={() => onToggle(row, field.name)}>
      <span className="switch-track" />
      <span className="switch-label">{on ? onLabel : offLabel}</span>
    </button>
  );
}
