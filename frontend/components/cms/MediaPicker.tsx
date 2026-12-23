"use client";

import { useState } from "react";
import { api, fileUrl, type MediaAsset } from "@/lib/cms/session";

/** Small preview of a media asset (or a dash when the id is empty / unknown). */
export function Thumb({ id, media, size = 40 }: { id: unknown; media: MediaAsset[]; size?: number }) {
  const asset = media.find((m) => m.id === Number(id));
  if (!asset) return <span style={{ color: "rgba(20,16,12,.4)" }}>–</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={fileUrl(asset.file_path)}
      alt={asset.alt_text ?? ""}
      style={{ width: size, height: size, borderRadius: 6, background: "var(--paper)", objectFit: "cover" }}
    />
  );
}

/**
 * Field that stores a media_assets id. Same layout as the Bakul image field: a preview on the left; on the
 * right a replacement upload, a button that opens the media library, and a hint.
 */
export function MediaPicker({
  value,
  onChange,
  media,
  onUploaded,
}: {
  value: string;
  onChange: (id: string) => void;
  media: MediaAsset[];
  onUploaded: (asset: MediaAsset) => void;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const asset = media.find((m) => m.id === Number(value));

  async function upload(file: File) {
    setBusy(true);
    setError("");
    try {
      const created = await api.upload<MediaAsset>(file, { alt_text: file.name.replace(/\.[^.]+$/, "") });
      onUploaded(created);
      onChange(String(created.id));
      setOpen(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="image-field">
      {asset ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="image-preview" src={fileUrl(asset.file_path)} alt={asset.alt_text ?? "Preview"} />
      ) : (
        <div className="image-preview no-image">{value ? "Photo not found" : "No photo yet"}</div>
      )}
      <div>
        <input type="text" readOnly value={asset ? asset.file_path : ""} placeholder="/uploads/…" aria-label="Photo path" />
        <label className="upload-label" htmlFor={`upload-${value || "new"}`}>
          {busy ? "Uploading…" : "Upload a replacement photo"}
        </label>
        <input
          id={`upload-${value || "new"}`}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif,.svg,.pdf"
          disabled={busy}
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        <button type="button" className="button secondary" style={{ marginTop: 10 }} onClick={() => setOpen(true)}>
          Or choose from the media library
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            style={{ marginLeft: 10, background: "none", border: 0, color: "var(--muted)", fontSize: 11, textDecoration: "underline", cursor: "pointer" }}
          >
            Remove photo
          </button>
        )}
        <small>JPG, PNG, WebP, GIF, SVG or PDF. Clear the photo to remove it from this content.</small>
        {error && <span className="field-error">{error}</span>}
      </div>

      {open && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16, background: "rgba(37,58,50,.45)" }}
          onClick={() => setOpen(false)}
        >
          <div className="panel" style={{ display: "flex", flexDirection: "column", gap: 16, width: "100%", maxWidth: 760, maxHeight: "85vh", padding: 20 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
              <h2 style={{ margin: 0 }}>Media library</h2>
              <button type="button" className="button secondary" onClick={() => setOpen(false)}>
                Close
              </button>
            </div>
            <ul style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))", gap: 12, listStyle: "none", margin: 0, padding: 0, overflowY: "auto" }}>
              {media.map((m) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(String(m.id));
                      setOpen(false);
                    }}
                    title={m.alt_text ?? m.file_path}
                    className="panel"
                    style={{
                      display: "block",
                      width: "100%",
                      overflow: "hidden",
                      padding: 0,
                      borderRadius: 8,
                      border: `2px solid ${String(m.id) === value ? "var(--green)" : "var(--border)"}`,
                      cursor: "pointer",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fileUrl(m.file_path)} alt={m.alt_text ?? ""} style={{ width: "100%", aspectRatio: "1 / 1", objectFit: "cover", background: "var(--paper)", display: "block" }} />
                    <span style={{ display: "block", padding: "4px 6px", fontSize: 10, color: "var(--muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {m.alt_text || m.file_path}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
