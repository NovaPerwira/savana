"use client";

import { useRef, useState } from "react";
import { BLOCK_HELP, BLOCK_LABELS, blankBlock, type BlockType, type EBlock } from "@/lib/cms/article";
import type { MediaAsset } from "@/lib/cms/session";
import { MediaPicker } from "./MediaPicker";

const TOOLS: [string, string][] = [
  ["bold", "B"],
  ["italic", "I"],
  ["insertUnorderedList", "• List"],
  ["insertOrderedList", "1. List"],
  ["formatBlock", "H"],
  ["link", "Link"],
  ["removeFormat", "Clear"],
];

const safeLink = (href: string) => (/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href) ? href : "");

/** Rich text with a small toolbar. The API cleans the HTML again on save, so only simple tags survive. */
function RichText({ html, onChange }: { html: string; onChange: (html: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  // The starting HTML is set once; later typing is read from the element, so the cursor never jumps.
  const [initial] = useState(html);

  function run(command: string) {
    const el = ref.current;
    if (!el) return;
    el.focus();
    if (command === "link") {
      const href = safeLink((window.prompt("Link URL (https://… or /page)") ?? "").trim());
      if (href) document.execCommand("createLink", false, href);
    } else if (command === "formatBlock") {
      document.execCommand("formatBlock", false, document.queryCommandValue("formatBlock") === "h3" ? "p" : "h3");
    } else {
      document.execCommand(command);
    }
    onChange(el.innerHTML);
  }

  return (
    <>
      <div className="pe-rte-bar">
        {TOOLS.map(([command, label]) => (
          <button key={command} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => run(command)}>
            {command === "bold" ? <b>{label}</b> : command === "italic" ? <i>{label}</i> : label}
          </button>
        ))}
      </div>
      <div
        ref={ref}
        className="pe-rte"
        contentEditable
        suppressContentEditableWarning
        dangerouslySetInnerHTML={{ __html: initial }}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </>
  );
}

/** One item per line. Blank lines are dropped as you type, like the Bakul list block. */
function ListField({ items, onChange }: { items: string[]; onChange: (items: string[]) => void }) {
  const [textValue, setTextValue] = useState(items.join("\n"));
  return (
    <textarea
      rows={5}
      value={textValue}
      onChange={(e) => {
        setTextValue(e.target.value);
        onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean));
      }}
    />
  );
}

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label>
    <span style={{ display: "block", fontSize: 11, fontWeight: 700, marginBottom: 5 }}>{label}</span>
    {children}
  </label>
);

/** The Story tab: a list of blocks the editor can add, reorder and remove. */
export function StoryBuilder({
  blocks,
  onChange,
  media,
  onUploaded,
}: {
  blocks: EBlock[];
  onChange: (blocks: EBlock[]) => void;
  media: MediaAsset[];
  onUploaded: (asset: MediaAsset) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const patch = (i: number, change: Partial<EBlock>) => onChange(blocks.map((b, n) => (n === i ? ({ ...b, ...change } as EBlock) : b)));
  const move = (i: number, by: -1 | 1) => {
    const next = [...blocks];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const picker = (value: number | null, set: (id: number | null) => void) => (
    <MediaPicker value={value ? String(value) : ""} onChange={(id) => set(id ? Number(id) : null)} media={media} onUploaded={onUploaded} />
  );
  const input = (value: string, set: (v: string) => void, placeholder = "") => <input type="text" value={value} placeholder={placeholder} onChange={(e) => set(e.target.value)} />;
  const area = (value: string, set: (v: string) => void, rows = 3) => <textarea rows={rows} value={value} onChange={(e) => set(e.target.value)} />;

  function body(b: EBlock, i: number) {
    switch (b.type) {
      case "rich_text":
        return <RichText html={b.html} onChange={(html) => patch(i, { html })} />;
      case "lead":
        return <Field label="Opening statement">{area(b.text, (text) => patch(i, { text }))}</Field>;
      case "heading":
        return <Field label="Heading *">{input(b.text, (text) => patch(i, { text }))}</Field>;
      case "quote":
        return (
          <>
            <Field label="Quote">{area(b.text, (text) => patch(i, { text }))}</Field>
            <Field label="Source">{input(b.source, (source) => patch(i, { source }))}</Field>
          </>
        );
      case "list":
        return (
          <Field label="Items (one per line)">
            <ListField items={b.items} onChange={(items) => patch(i, { items })} />
          </Field>
        );
      case "image":
        return (
          <>
            <Field label="Image *">{picker(b.image_id, (image_id) => patch(i, { image_id }))}</Field>
            <Field label="Alt text">{input(b.alt, (alt) => patch(i, { alt }))}</Field>
            <Field label="Caption">{input(b.caption, (caption) => patch(i, { caption }))}</Field>
            <Field label="Width">
              <select value={b.width} onChange={(e) => patch(i, { width: e.target.value as "narrow" | "normal" | "wide" })}>
                {["narrow", "normal", "wide"].map((w) => (
                  <option key={w}>{w}</option>
                ))}
              </select>
            </Field>
          </>
        );
      case "dish":
        return (
          <>
            <Field label="Photo">{picker(b.image_id, (image_id) => patch(i, { image_id }))}</Field>
            <Field label="Title *">{input(b.title, (title) => patch(i, { title }))}</Field>
            <Field label="Description">{area(b.description, (description) => patch(i, { description }))}</Field>
            <Field label="Note">{input(b.pairing, (pairing) => patch(i, { pairing }))}</Field>
            <Field label="Image alt text">{input(b.alt, (alt) => patch(i, { alt }))}</Field>
          </>
        );
      case "recommendations":
        return (
          <>
            {b.items.map((p, n) => (
              <div key={n} className="pe-pair">
                <input type="text" placeholder="Label (e.g. Start with)" value={p.label} onChange={(e) => patch(i, { items: b.items.map((x, k) => (k === n ? { ...x, label: e.target.value } : x)) })} />
                <input type="text" placeholder="Value (e.g. Balinese massage)" value={p.value} onChange={(e) => patch(i, { items: b.items.map((x, k) => (k === n ? { ...x, value: e.target.value } : x)) })} />
                <button type="button" aria-label="Remove item" onClick={() => patch(i, { items: b.items.filter((_, k) => k !== n) })}>
                  ×
                </button>
              </div>
            ))}
            <button type="button" className="pe-add" onClick={() => patch(i, { items: [...b.items, { label: "", value: "" }] })}>
              Add item
            </button>
          </>
        );
    }
  }

  return (
    <section className="pe-card">
      <header>
        <h2>Story builder</h2>
        <p>Arrange purpose-built blocks to build the article.</p>
      </header>
      <div>
        <details className="pe-guide">
          <summary>
            Story block guide <span style={{ fontWeight: 400, color: "var(--muted)" }}>· {BLOCK_HELP.length} block types</span>
          </summary>
          <div className="pe-guide-grid">
            {BLOCK_HELP.map((h) => (
              <div key={h.type}>
                <b>{BLOCK_LABELS[h.type]}</b>
                {h.text}
              </div>
            ))}
          </div>
          <div style={{ padding: "12px 16px", fontSize: 11, color: "var(--muted)" }}>A useful starting flow: Lead paragraph → Rich text → Section heading → Image → Rich text</div>
        </details>

        <strong style={{ fontSize: 13 }}>Content blocks</strong>
        <small style={{ color: "var(--muted)", fontSize: 11, marginTop: -12 }}>Blocks left empty (or without the fields marked *) are not saved.</small>

        <div>
          {blocks.map((b, i) => (
            <div key={b.key} className="pe-block">
              <header>
                <strong>
                  {i + 1}. {BLOCK_LABELS[b.type].toUpperCase()}
                </strong>
                <button type="button" title="Move up" disabled={i === 0} onClick={() => move(i, -1)}>
                  {"↑︎"}
                </button>
                <button type="button" title="Move down" disabled={i === blocks.length - 1} onClick={() => move(i, 1)}>
                  {"↓︎"}
                </button>
                <button type="button" className="del" title="Remove" onClick={() => onChange(blocks.filter((_, n) => n !== i))}>
                  ✕
                </button>
              </header>
              <div>{body(b, i)}</div>
            </div>
          ))}
        </div>

        <button type="button" className="pe-add" onClick={() => setMenuOpen((v) => !v)}>
          Add story block
        </button>
        {menuOpen && (
          <div className="pe-menu open">
            {(Object.keys(BLOCK_LABELS) as BlockType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => {
                  onChange([...blocks, blankBlock(type)]);
                  setMenuOpen(false);
                }}
              >
                {BLOCK_LABELS[type]}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
