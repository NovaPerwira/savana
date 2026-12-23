"use client";

import { useMemo } from "react";
import { type ArticleForm, clip, level, seoChecks, seoScore, slugify } from "@/lib/cms/article";
import { fileUrl, type MediaAsset } from "@/lib/cms/session";
import { MediaPicker } from "./MediaPicker";

const SITE = "Savana Spa & Salon";
const HOST = "savana";

const COUNTS = {
  meta_title: [50, 60, 70],
  meta_description: [120, 160, 170],
  social_title: [30, 70, 120],
  social_description: [60, 200, 300],
} as const;

/** "SEO & social" tab: live Google and social previews, character counters and the focus-keyword checklist. */
export function SeoPanel({
  form,
  set,
  media,
  onUploaded,
}: {
  form: ArticleForm;
  set: <K extends keyof ArticleForm>(key: K, value: ArticleForm[K]) => void;
  media: MediaAsset[];
  onUploaded: (asset: MediaAsset) => void;
}) {
  const checks = useMemo(() => seoChecks(form), [form]);
  const score = seoScore(checks);
  const sorted = [...checks].sort((a, b) => ["bad", "warn", "ok"].indexOf(a.s) - ["bad", "warn", "ok"].indexOf(b.s));

  const title = form.title.trim();
  const slug = form.slug.trim() || slugify(title);
  const seoTitle = form.meta_title.trim() || (title ? `${title} · ${SITE}` : `Article title · ${SITE}`);
  const desc = form.meta_description.trim() || form.excerpt.trim() || "Add an excerpt or SEO description to control what appears here.";
  const socialAsset = media.find((m) => String(m.id) === (form.social_image_id || form.thumbnail_image_id));

  const counter = (key: keyof typeof COUNTS) => {
    const n = form[key].length;
    const [min, good, max] = COUNTS[key];
    return (
      <span className="pe-count" data-s={level(n, [min, good, max])}>
        {n}/{max}
      </span>
    );
  };

  return (
    <section className="pe-card">
      <header>
        <h2>Search &amp; social preview</h2>
        <p>Optional overrides. Empty values fall back to the article title, excerpt, and cover.</p>
      </header>
      <div>
        <div className="pe-seo-top">
          <div>
            <strong className="pe-sub">Google preview</strong>
            <div className="pe-serp" aria-live="polite">
              <div className="pe-serp-site">
                <span className="pe-serp-fav">S</span>
                <span>
                  <b>{SITE}</b>
                  <i>{`${HOST} › blog › ${slug || "…"}`}</i>
                </span>
              </div>
              <div className="pe-serp-title">{clip(seoTitle, 60)}</div>
              <div className="pe-serp-desc">{clip(desc, 160)}</div>
            </div>
          </div>
          <div className="pe-score" aria-live="polite" style={{ ["--score" as string]: score >= 80 ? "#2f8a57" : score >= 50 ? "#e0a100" : "#b3261e" }}>
            <div className="pe-score-ring">
              <b>{score}</b>
              <span>/100</span>
            </div>
            <div>
              <strong>{score >= 80 ? "Good" : score >= 50 ? "Needs work" : "Poor"}</strong>
              <small>
                {checks.filter((c) => c.s === "ok").length} of {checks.length} checks passed. A guide, not a rule.
              </small>
            </div>
          </div>
        </div>

        <div className="pe-field">
          <label className="l" htmlFor="f-fk">
            Focus keyword
          </label>
          <input type="text" id="f-fk" value={form.focus_keyword} maxLength={100} placeholder="e.g. balinese massage" onChange={(e) => set("focus_keyword", e.target.value)} />
          <small>The phrase this article should rank for. Only used for the checklist below; it is not shown to visitors.</small>
        </div>

        <ul className="pe-checks">
          {sorted.map((c) => (
            <li key={c.label} data-s={c.s}>
              <span>
                {c.label}
                {c.hint && c.s !== "ok" && <small>{c.hint}</small>}
              </span>
            </li>
          ))}
        </ul>

        <div className="pe-two">
          <div className="pe-field">
            <label className="l" htmlFor="f-mt">
              SEO title
            </label>
            <input type="text" id="f-mt" value={form.meta_title} maxLength={70} onChange={(e) => set("meta_title", e.target.value)} />
            <small>
              {counter("meta_title")} Recommended: 50–60 characters. Empty = article title.
            </small>
          </div>
          <div className="pe-field">
            <label className="l" htmlFor="f-md">
              SEO description
            </label>
            <textarea id="f-md" rows={3} value={form.meta_description} maxLength={170} onChange={(e) => set("meta_description", e.target.value)} />
            <small>
              {counter("meta_description")} Recommended: 120–160 characters. Empty = excerpt.
            </small>
          </div>
          <div className="pe-field">
            <label className="l" htmlFor="f-cu">
              Canonical URL
            </label>
            <input type="text" id="f-cu" value={form.canonical_url} maxLength={500} placeholder="Leave blank to use the article URL" onChange={(e) => set("canonical_url", e.target.value)} />
            <small>Must start with http:// or https://.</small>
          </div>
          <div className="pe-field">
            <label className="l" htmlFor="f-st">
              Social title
            </label>
            <input type="text" id="f-st" value={form.social_title} maxLength={120} onChange={(e) => set("social_title", e.target.value)} />
            <small>{counter("social_title")} Empty = SEO title.</small>
          </div>
          <div className="pe-field">
            <label className="l" htmlFor="f-sd">
              Social description
            </label>
            <textarea id="f-sd" rows={3} value={form.social_description} maxLength={300} onChange={(e) => set("social_description", e.target.value)} />
            <small>{counter("social_description")} Empty = SEO description.</small>
          </div>
          <div className="pe-field">
            <span className="l" style={{ display: "block", fontWeight: 700, fontSize: 12, marginBottom: 7 }}>
              Social image
            </span>
            <MediaPicker value={form.social_image_id} onChange={(id) => set("social_image_id", id)} media={media} onUploaded={onUploaded} />
          </div>
          <div className="pe-field">
            <strong className="pe-sub">Social share preview</strong>
            <div className="pe-og">
              <div className="pe-og-img" style={socialAsset ? { backgroundImage: `url("${fileUrl(socialAsset.file_path)}")` } : undefined} />
              <div className="pe-og-body">
                <span>{HOST}</span>
                <b>{form.social_title.trim() || seoTitle}</b>
                <p>{clip(form.social_description.trim() || form.meta_description.trim() || form.excerpt.trim(), 120)}</p>
              </div>
            </div>
            <small>Recommended image: 1200×630. Falls back to the cover image.</small>
          </div>
        </div>

        <div className="pe-two">
          <label className="pe-switch checkbox-line">
            <input type="checkbox" className="switch-input" role="switch" checked={form.robots_index} onChange={(e) => set("robots_index", e.target.checked)} /> Allow search engines to index
          </label>
          <label className="pe-switch checkbox-line">
            <input type="checkbox" className="switch-input" role="switch" checked={form.robots_follow} onChange={(e) => set("robots_follow", e.target.checked)} /> Allow search engines to follow links
          </label>
        </div>
      </div>
    </section>
  );
}
