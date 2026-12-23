"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiError, api } from "@/lib/cms/session";

type Service = { id: number; name: string; sort_order: number; category: { id: number; name: string; sort_order: number } };
type ApiDetail = { id: number; service_id: number; name: string; sort_order: number; is_active: boolean };
type ApiVariant = { id: number; service_detail_id: number; label: string | null; duration_label: string | null; duration_price: string; sort_order: number; is_active: boolean };

/** One price line as it is edited: text boxes, so a half-typed number is not lost. */
type Line = { key: string; id?: number; duration: string; price: string; label: string };
type Draft = {
  key: string;
  id?: number;
  name: string;
  active: boolean;
  lines: Line[];
  removed: number[];
  dirty: boolean;
  saving: boolean;
  error: string;
};

let counter = 0;
const nextKey = () => `k${++counter}`;

const toLine = (v: ApiVariant): Line => ({ key: nextKey(), id: v.id, duration: v.duration_label == null ? "" : String(v.duration_label), price: v.duration_price, label: v.label ?? "" });
const toDraft = (d: ApiDetail, variants: ApiVariant[]): Draft => ({
  key: nextKey(),
  id: d.id,
  name: d.name,
  active: d.is_active,
  lines: variants.filter((v) => v.service_detail_id === d.id).sort((a, b) => a.sort_order - b.sort_order || a.id - b.id).map(toLine),
  removed: [],
  dirty: false,
  saving: false,
  error: "",
});
const emptyDraft = (): Draft => ({
  key: nextKey(),
  name: "",
  active: true,
  lines: [{ key: nextKey(), duration: "60", price: "", label: "" }],
  removed: [],
  dirty: true,
  saving: false,
  error: "",
});

const problem = (e: unknown) => (e instanceof ApiError ? e.message : "Something went wrong. Please try again.");

/**
 * Price menu of the treatment pages in one place: pick a service, then add, edit, reorder or remove
 * its treatments and their price lines (duration, price, optional label). Uses the same admin
 * endpoints as the "Treatments" and "Prices" lists, which stay available under /cms/r/.
 */
export function MenuEditor() {
  const [services, setServices] = useState<Service[]>([]);
  const [details, setDetails] = useState<ApiDetail[]>([]);
  const [variants, setVariants] = useState<ApiVariant[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [serviceId, setServiceId] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<Draft[]>([]);

  const load = useCallback(async () => {
    try {
      const [s, d, v] = await Promise.all([
        api.get<Service[]>("/admin/services"),
        api.get<ApiDetail[]>("/admin/salon/service-details"),
        api.get<ApiVariant[]>("/admin/salon/service-detail-variants"),
      ]);
      setServices(s.sort((a, b) => a.category.sort_order - b.category.sort_order || a.sort_order - b.sort_order));
      setDetails(d);
      setVariants(v);
      setServiceId((current) => current ?? s[0]?.id ?? null);
      setLoadError("");
      setLoaded(true);
    } catch (e) {
      setLoadError(problem(e));
    }
  }, []);

  useEffect(() => {
    // Loads from the API on mount; the state is only set after the requests resolve.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  // Rebuild the editable cards whenever the chosen service (or the saved data) changes. Cards of the same
  // service with unsaved edits (and new, unsaved cards) are kept, so saving one card never wipes another.
  const builtFor = useRef<number | null>(null);
  useEffect(() => {
    if (!loaded || serviceId == null) return;
    const sameService = builtFor.current === serviceId;
    builtFor.current = serviceId;
    setDrafts((previous) => {
      const unsaved = sameService ? previous.filter((d) => d.dirty) : [];
      const rebuilt = details
        .filter((d) => d.service_id === serviceId)
        .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
        .map((d) => unsaved.find((u) => u.id === d.id) ?? toDraft(d, variants));
      return [...rebuilt, ...unsaved.filter((u) => u.id === undefined)];
    });
  }, [loaded, serviceId, details, variants]);

  const categories = useMemo(() => {
    const map = new Map<number, { name: string; services: Service[] }>();
    for (const s of services) {
      const entry = map.get(s.category.id) ?? { name: s.category.name, services: [] };
      entry.services.push(s);
      map.set(s.category.id, entry);
    }
    return [...map.entries()];
  }, [services]);
  const current = services.find((s) => s.id === serviceId);

  const patch = (key: string, change: Partial<Draft>) => setDrafts((all) => all.map((d) => (d.key === key ? { ...d, ...change } : d)));
  const edit = (key: string, change: (d: Draft) => Partial<Draft>) =>
    setDrafts((all) => all.map((d) => (d.key === key ? { ...d, ...change(d), dirty: true, error: "" } : d)));
  const editLine = (key: string, lineKey: string, change: Partial<Line>) =>
    edit(key, (d) => ({ lines: d.lines.map((l) => (l.key === lineKey ? { ...l, ...change } : l)) }));

  function switchService(id: number) {
    if (id === serviceId) return;
    if (drafts.some((d) => d.dirty) && !window.confirm("You have unsaved changes for this service. Switch anyway and discard them?")) return;
    setServiceId(id);
  }

  async function save(draft: Draft, position: number) {
    const name = draft.name.trim();
    if (!name) return patch(draft.key, { error: "Give the treatment a name." });
    for (const [i, l] of draft.lines.entries()) {
      if (!l.price.trim()) return patch(draft.key, { error: `Price line ${i + 1} needs a price, e.g. 195K.` });
    }
    patch(draft.key, { saving: true, error: "" });
    try {
      const body = { name, is_active: draft.active, sort_order: position + 1 };
      const saved = draft.id
        ? await api.send<ApiDetail>("PATCH", `/admin/salon/service-details/${draft.id}`, body)
        : await api.send<ApiDetail>("POST", "/admin/salon/service-details", { ...body, service_id: serviceId });
      for (const id of draft.removed) await api.send("DELETE", `/admin/salon/service-detail-variants/${id}`);
      for (const [i, l] of draft.lines.entries()) {
        const line = {
          duration_label: l.duration.trim() || null,
          duration_price: l.price.trim(),
          label: l.label.trim() || null,
          sort_order: i + 1,
        };
        if (l.id) await api.send("PATCH", `/admin/salon/service-detail-variants/${l.id}`, line);
        else await api.send("POST", "/admin/salon/service-detail-variants", { ...line, service_detail_id: saved.id });
      }
      // Saved: a new card is replaced by its saved version from the reload, an existing one is refreshed.
      setDrafts((all) => (draft.id ? all.map((d) => (d.key === draft.key ? { ...d, dirty: false, saving: false } : d)) : all.filter((d) => d.key !== draft.key)));
      await load();
    } catch (e) {
      patch(draft.key, { saving: false, error: problem(e) });
    }
  }

  async function remove(draft: Draft) {
    if (!draft.id) return setDrafts((all) => all.filter((d) => d.key !== draft.key));
    if (!window.confirm(`Delete "${draft.name}" and its price lines? This cannot be undone.`)) return;
    patch(draft.key, { saving: true, error: "" });
    try {
      await api.send("DELETE", `/admin/salon/service-details/${draft.id}`);
      await load();
    } catch (e) {
      patch(draft.key, { saving: false, error: problem(e) });
    }
  }

  async function move(index: number, delta: -1 | 1) {
    const a = drafts[index];
    const b = drafts[index + delta];
    if (!a?.id || !b?.id) return;
    try {
      await Promise.all([
        api.send("PATCH", `/admin/salon/service-details/${a.id}`, { sort_order: index + delta + 1 }),
        api.send("PATCH", `/admin/salon/service-details/${b.id}`, { sort_order: index + 1 }),
      ]);
      await load();
    } catch (e) {
      patch(a.key, { error: problem(e) });
    }
  }

  if (loadError) return <div className="error" role="alert">{loadError}</div>;
  if (!loaded) return <p className="me-muted">Loading the menu…</p>;

  return (
    <div className="me">
      <div className="panel me-picker">
        {categories.map(([categoryId, category]) => (
          <div key={categoryId} className="me-group">
            <span className="me-group-name">{category.name}</span>
            <div className="me-pills" role="tablist" aria-label={category.name}>
              {category.services.map((s) => (
                <button key={s.id} type="button" role="tab" aria-selected={s.id === serviceId} className={s.id === serviceId ? "active" : undefined} onClick={() => switchService(s.id)}>
                  {s.name}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {current && (
        <p className="me-muted">
          Treatments listed under <strong>{current.name}</strong> on the {current.category.name} page. Each price line shows as “duration — price”. Changes appear on the website within about a minute.
        </p>
      )}

      {drafts.length === 0 && <p className="me-empty">No treatments yet for this service. Add the first one below.</p>}

      {drafts.map((d, index) => (
        <section key={d.key} className="panel me-card">
          <div className="me-card-head">
            <div className="field me-name">
              <label htmlFor={`name-${d.key}`}>Treatment name</label>
              <input id={`name-${d.key}`} value={d.name} maxLength={255} placeholder="e.g. Balinese Massage" onChange={(e) => edit(d.key, () => ({ name: e.target.value }))} />
            </div>
            <div className="checkbox-line me-active">
              <input type="checkbox" className="switch-input" role="switch" aria-label="Active" checked={d.active} onChange={(e) => edit(d.key, () => ({ active: e.target.checked }))} />
              <span>{d.active ? "Active" : "Hidden"}</span>
            </div>
            <div className="me-order">
              <button type="button" className="me-icon" aria-label="Move up" disabled={index === 0 || !d.id || d.dirty} onClick={() => void move(index, -1)}>↑</button>
              <button type="button" className="me-icon" aria-label="Move down" disabled={index === drafts.length - 1 || !d.id || d.dirty} onClick={() => void move(index, 1)}>↓</button>
            </div>
          </div>

          <table className="me-lines">
            <thead>
              <tr>
                <th>Duration <small>(minutes or text)</small></th>
                <th>Price</th>
                <th>Label <small>(optional)</small></th>
                <th aria-label="Remove" />
              </tr>
            </thead>
            <tbody>
              {d.lines.map((l, i) => (
                <tr key={l.key}>
                  <td><input aria-label={`Duration of line ${i + 1}`} value={l.duration} maxLength={50} placeholder="60 or 30 Min" onChange={(e) => editLine(d.key, l.key, { duration: e.target.value })} /></td>
                  <td><input aria-label={`Price of line ${i + 1}`} value={l.price} maxLength={50} placeholder="195K" onChange={(e) => editLine(d.key, l.key, { price: e.target.value })} /></td>
                  <td><input aria-label={`Label of line ${i + 1}`} value={l.label} maxLength={100} placeholder="e.g. foot and hand" onChange={(e) => editLine(d.key, l.key, { label: e.target.value })} /></td>
                  <td>
                    <button
                      type="button"
                      className="me-icon"
                      aria-label={`Remove price line ${i + 1}`}
                      onClick={() => edit(d.key, (x) => ({ lines: x.lines.filter((y) => y.key !== l.key), removed: l.id ? [...x.removed, l.id] : x.removed }))}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="me-card-foot">
            <button type="button" className="button secondary" onClick={() => edit(d.key, (x) => ({ lines: [...x.lines, { key: nextKey(), duration: "60", price: "", label: "" }] }))}>
              ＋ Add price line
            </button>
            <span className="me-status" role="status">
              {d.error ? <span className="me-error">{d.error}</span> : d.dirty ? "Unsaved changes" : "Saved"}
            </span>
            <button type="button" className="me-delete" disabled={d.saving} onClick={() => void remove(d)}>Delete</button>
            <button type="button" className="button" disabled={d.saving || !d.dirty} onClick={() => void save(d, index)}>
              {d.saving ? "Saving…" : "Save treatment ✓"}
            </button>
          </div>
        </section>
      ))}

      <button type="button" className="button me-add" onClick={() => setDrafts((all) => [...all, emptyDraft()])}>＋ Add treatment</button>
    </div>
  );
}
