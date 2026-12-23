"use client";

import { useEffect, useState } from "react";
import { type ArticleForm, type Row, formFromRow, payloadFromForm } from "@/lib/cms/article";
import { ApiError, api, type MediaAsset } from "@/lib/cms/session";
import { MediaPicker } from "./MediaPicker";
import { SeoPanel } from "./SeoPanel";
import { StoryBuilder } from "./StoryBuilder";

type Tab = "details" | "story" | "discovery" | "seo";
type Taxonomy = { categories: string[]; tags: string[]; authors: string[] };

const TABS: [Tab, string][] = [
  ["details", "Details"],
  ["story", "Story"],
  ["discovery", "Discovery"],
  ["seo", "SEO & social"],
];

/** Chips with a text box: type a value and press Enter (or pick a suggestion). */
function Chips({
  label,
  help,
  values,
  options,
  limit,
  max,
  placeholder,
  onChange,
}: {
  label: string;
  help: string;
  values: string[];
  options: string[];
  limit: number;
  max: number;
  placeholder: string;
  onChange: (values: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  const listId = `options-${label}`;

  function add() {
    const value = draft.trim().slice(0, max);
    if (value && !values.includes(value) && values.length < limit) onChange([...values, value]);
    setDraft("");
  }

  return (
    <div className="pe-box pe-field">
      <label className="l" htmlFor={`add-${label}`}>
        {label}
      </label>
      <div className="pe-chips">
        {values.map((v) => (
          <span key={v} className="pe-chip">
            {v}
            <button type="button" aria-label={`Remove ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        id={`add-${label}`}
        type="text"
        list={listId}
        value={draft}
        maxLength={max}
        placeholder={placeholder}
        onChange={(e) => {
          setDraft(e.target.value);
          // Picking a suggestion from the list fires a change with exactly that value.
          if (options.includes(e.target.value)) {
            if (!values.includes(e.target.value) && values.length < limit) onChange([...values, e.target.value]);
            setDraft("");
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === ",") {
            e.preventDefault();
            add();
          }
        }}
        onBlur={add}
      />
      <datalist id={listId}>
        {options
          .filter((o) => !values.includes(o))
          .map((o) => (
            <option key={o} value={o} />
          ))}
      </datalist>
      <small>{help}</small>
    </div>
  );
}

/**
 * The article editor: four tabs (details, story, discovery, SEO & social), the same as the Bakul CMS.
 * It saves through the admin articles API itself and tells its parent when it is done.
 */
export function ArticleEditor({
  row,
  media,
  onUploaded,
  onSaved,
  onCancel,
}: {
  row?: Row;
  media: MediaAsset[];
  onUploaded: (asset: MediaAsset) => void;
  /** `keepOpen` is set by "Create & create another": the editor stays on screen with an empty form. */
  onSaved: (message: string, keepOpen: boolean) => void | Promise<void>;
  onCancel: () => void;
}) {
  const [form, setForm] = useState<ArticleForm>(() => formFromRow(row));
  const [tab, setTab] = useState<Tab>("details");
  const [taxonomy, setTaxonomy] = useState<Taxonomy>({ categories: [], tags: [], authors: [] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);

  const creating = !row;
  const locked = row?.status === "published";

  useEffect(() => {
    api
      .get<Taxonomy>("/admin/blog/taxonomy")
      .then(setTaxonomy)
      .catch(() => {
        // Suggestions only: the editor works without them.
      });
  }, []);

  // Like the Bakul CMS: warn before leaving the page with unsaved edits.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function set<K extends keyof ArticleForm>(key: K, value: ArticleForm[K]) {
    setForm((cur) => ({ ...cur, [key]: value }));
    setDirty(true);
  }

  async function save(another: boolean) {
    if (!form.title.trim()) {
      setError("Title is required");
      setTab("details");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (row) await api.send("PATCH", `/admin/blog/articles/${row.id}`, payloadFromForm(form));
      else await api.send("POST", "/admin/blog/articles", payloadFromForm(form));
      setDirty(false);
      const keepOpen = another && creating;
      if (keepOpen) {
        setForm(formFromRow());
        setTab("details");
      }
      await onSaved(creating ? "Article created." : "Saved. The website shows the change within about a minute.", keepOpen);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : (e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(false);
      }}
    >
      <div className="pe-tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} type="button" className="pe-tab" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>

      <div className="pe-body">
        {tab === "details" && (
          <div className="pe-grid">
            <section className="pe-card">
              <header>
                <h2>Article details</h2>
                <p>The public title, URL, summary, and cover used on the blog listing.</p>
              </header>
              <div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-title">
                    Title <span className="required">*</span>
                  </label>
                  <input type="text" id="f-title" value={form.title} maxLength={255} required onChange={(e) => set("title", e.target.value)} />
                </div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-slug">
                    Slug
                  </label>
                  <div className="pe-slug">
                    <span>/blog/</span>
                    <input type="text" id="f-slug" value={form.slug} maxLength={255} readOnly={locked} onChange={(e) => set("slug", e.target.value)} />
                  </div>
                  <small>{locked ? "Locked after publication so existing links remain valid." : "Leave blank to generate from the title. Locked after publication so existing links remain valid."}</small>
                </div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-excerpt">
                    Excerpt
                  </label>
                  <textarea id="f-excerpt" rows={4} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} />
                  <small>A concise introduction for cards, search results, and social sharing.</small>
                </div>
                <div className="pe-field">
                  <span className="l" style={{ display: "block", fontWeight: 700, fontSize: 12, marginBottom: 7 }}>
                    Cover image
                  </span>
                  <MediaPicker value={form.thumbnail_image_id} onChange={(id) => set("thumbnail_image_id", id)} media={media} onUploaded={onUploaded} />
                </div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-alt">
                    Cover alt text
                  </label>
                  <input type="text" id="f-alt" value={form.thumbnail_alt} maxLength={255} onChange={(e) => set("thumbnail_alt", e.target.value)} />
                  <small>Describe the image for accessibility; do not repeat the article title.</small>
                </div>
              </div>
            </section>

            <section className="pe-card">
              <header>
                <h2>Publishing</h2>
                <p>Control the editorial state and publish timing.</p>
              </header>
              <div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-status">
                    Status <span className="required">*</span>
                  </label>
                  <select id="f-status" value={form.status} onChange={(e) => set("status", e.target.value as ArticleForm["status"])}>
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-date">
                    Publish date
                  </label>
                  <input type="date" id="f-date" value={form.published_at} onChange={(e) => set("published_at", e.target.value)} />
                  <small>A future date keeps a published article hidden until that day.</small>
                </div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-author">
                    Author
                  </label>
                  <input type="text" id="f-author" value={form.author_name} maxLength={120} list="author-options" placeholder="Select or type a name" onChange={(e) => set("author_name", e.target.value)} />
                  <datalist id="author-options">
                    {taxonomy.authors.map((a) => (
                      <option key={a} value={a} />
                    ))}
                  </datalist>
                </div>
                <div className="pe-field">
                  <label className="l" htmlFor="f-reading">
                    Reading time
                  </label>
                  <input type="number" id="f-reading" value={form.reading_time_min} min={0} max={999} placeholder="minutes" onChange={(e) => set("reading_time_min", e.target.value)} />
                  <small>Leave blank to calculate it from the story.</small>
                </div>
                <div className="pe-field">
                  <label className="pe-switch checkbox-line">
                    <input type="checkbox" className="switch-input" role="switch" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured article
                  </label>
                  <small>Shown first on the blog page. With none featured, the newest article leads.</small>
                </div>
              </div>
            </section>
          </div>
        )}

        {tab === "story" && (
          <StoryBuilder blocks={form.blocks} onChange={(blocks) => set("blocks", blocks)} media={media} onUploaded={onUploaded} />
        )}

        {tab === "discovery" && (
          <section className="pe-card">
            <header>
              <h2>Taxonomy</h2>
              <p>Organize articles for discovery and related content.</p>
            </header>
            <div className="pe-two">
              <Chips
                label="Categories"
                help="The main topics visitors use to find this article. The first one is the primary category."
                values={form.categories}
                options={taxonomy.categories}
                limit={10}
                max={120}
                placeholder="Choose or type a category, then press Enter"
                onChange={(v) => set("categories", v)}
              />
              <Chips
                label="Tags"
                help="Add specific themes, treatments, or places when relevant."
                values={form.tags}
                options={taxonomy.tags}
                limit={20}
                max={40}
                placeholder="Choose or type a tag, then press Enter"
                onChange={(v) => set("tags", v)}
              />
            </div>
          </section>
        )}

        {tab === "seo" && <SeoPanel form={form} set={set} media={media} onUploaded={onUploaded} />}
      </div>

      {error && (
        <div className="error" role="alert" style={{ marginTop: 16 }}>
          {error}
        </div>
      )}

      <div className="pe-actions">
        <button type="button" className="button secondary" disabled={saving} onClick={onCancel}>
          Cancel
        </button>
        {creating && (
          <button type="button" className="button secondary" disabled={saving} onClick={() => void save(true)}>
            Create &amp; create another
          </button>
        )}
        <button type="submit" className="button" disabled={saving}>
          {saving ? "Saving…" : creating ? "Create" : "Save changes"}
        </button>
      </div>
    </form>
  );
}
