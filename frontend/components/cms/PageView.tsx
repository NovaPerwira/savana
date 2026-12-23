"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MenuEditor } from "@/components/cms/MenuEditor";
import { ResourceManager } from "@/components/cms/ResourceManager";
import { HIDEABLE_SECTIONS, SLIDERS, sectionId, sliderId, type Page } from "@/lib/cms/pages";
import { findResource } from "@/lib/cms/resources";
import { ApiError, api } from "@/lib/cms/session";

/** Where the page is on the website: the first path when a CMS page covers several (Treatments). */
const viewPath = (page: Page) => (page.path.startsWith("/") ? page.path.split(" · ")[0] : "/");

/** One website page in the CMS: tabs for its sections (top to bottom on the site), then their editors. */
export function PageView({ page }: { page: Page }) {
  const wanted = useSearchParams().get("section");
  const [sectionKey, setSectionKey] = useState(page.sections.some((s) => s.key === wanted) ? (wanted ?? "") : (page.sections[0]?.key ?? ""));
  const section = page.sections.find((s) => s.key === sectionKey) ?? page.sections[0];

  // Section ids ("home:offer") that are hidden on the website. The content of a hidden section stays saved.
  const [hidden, setHidden] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api
      .get<string[]>("/admin/sections/hidden")
      .then(setHidden)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : "Could not load which sections are hidden."));
  }, []);

  const hideable = (key: string) => HIDEABLE_SECTIONS.has(sectionId(page.key, key));
  const isHidden = (key: string) => hidden.includes(sectionId(page.key, key));

  // Photo sliders on this section that the admin can switch off (the photos then show still). Saved like a hidden
  // section, under the page `slider`, so only the switched-off ones are in `hidden`.
  const sliderKey = SLIDERS[sectionId(page.key, section.key)];
  const sliderOff = sliderKey !== undefined && hidden.includes(sliderId(sliderKey));

  async function save(pageKey: string, key: string, hide: boolean) {
    setBusy(true);
    setError("");
    try {
      setHidden(await api.send<string[]>("POST", `/admin/sections/${pageKey}/${key}/visibility`, { hidden: hide }));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not change the section.");
    } finally {
      setBusy(false);
    }
  }

  const toggleVisibility = () => save(page.key, section.key, !isHidden(section.key));
  const toggleSlider = () => save("slider", sliderKey, !sliderOff);

  return (
    <>
      <div className="heading">
        <div>
          <p className="eyebrow">WEBSITE PAGE · {page.path.toUpperCase()}</p>
          <h1>{page.label}</h1>
          <p>{section.hint}</p>
        </div>
        <a className="button secondary" href={viewPath(page)} target="_blank" rel="noopener">
          View page ↗
        </a>
      </div>

      <nav className="settings-tabs" role="tablist" aria-label="Sections" style={{ marginBottom: 28 }}>
        {page.sections.map((s) => (
          <button
            key={s.key}
            type="button"
            role="tab"
            aria-selected={s.key === section.key}
            className={s.key === section.key ? "active" : undefined}
            onClick={() => setSectionKey(s.key)}
          >
            {s.label}
            {hideable(s.key) && isHidden(s.key) && <small>(hidden)</small>}
          </button>
        ))}
      </nav>

      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}

      {hideable(section.key) && (
        <div className="panel section-visibility">
          <span>
            <strong>This section is {isHidden(section.key) ? "hidden" : "shown"} on the website.</strong>
            <small>Its content stays saved. The website updates within about a minute.</small>
          </span>
          <button type="button" className={isHidden(section.key) ? "button" : "button secondary"} disabled={busy} onClick={toggleVisibility}>
            {isHidden(section.key) ? "Show section" : "Hide section"}
          </button>
        </div>
      )}

      {sliderKey && (
        <div className="panel section-visibility">
          <span>
            <strong>The slider is {sliderOff ? "off" : "on"}.</strong>
            <small>
              {sliderOff
                ? "The photos show still in a grid, with no sliding. The photos stay saved."
                : "The photos slide on their own and can be moved by hand."}{" "}
              The website updates within about a minute.
            </small>
          </span>
          <button type="button" className={sliderOff ? "button" : "button secondary"} disabled={busy} onClick={toggleSlider}>
            {sliderOff ? "Turn slider on" : "Turn slider off"}
          </button>
        </div>
      )}

      {section.editor === "menu" ? (
        <MenuEditor />
      ) : (
        section.resources.map((key) => {
          const resource = findResource(key);
          return resource ? (
            <ResourceManager key={`${section.key}-${key}`} resource={resource} embedded context={{ page: page.label, section: section.label }} />
          ) : null;
        })
      )}
    </>
  );
}
