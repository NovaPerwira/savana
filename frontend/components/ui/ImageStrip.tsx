"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type StripImage = {
  src: string;
  alt: string;
  /** CSS object-position reproducing the crop chosen in the design. */
  position?: string;
};

const SLIDE_MS = 300; // slide transition
const AUTOPLAY_MS = 4000; // pause between slides
const GAP = 16;

/** Distance from one photo to the next (photo width plus the gap). */
function stepWidth(list: HTMLElement) {
  const first = list.firstElementChild as HTMLElement | null;
  return first ? first.offsetWidth + GAP : 0;
}

/** Scrolls `list` to `left` in exactly `SLIDE_MS` (native smooth scroll can't be timed). */
function slideTo(list: HTMLElement, left: number) {
  const from = list.scrollLeft;
  const start = performance.now();
  // Snap points would fight the per-frame scrolling, so lift them until it lands.
  list.style.scrollSnapType = "none";
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / SLIDE_MS);
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    list.scrollLeft = from + (left - from) * eased;
    if (t < 1) requestAnimationFrame(step);
    else list.style.scrollSnapType = "";
  };
  requestAnimationFrame(step);
}

/**
 * Horizontal photo slider ("Frame 315" in the Figma file): one photo in full and a sliver
 * of the next. Arrows and dots move between photos, touch or trackpad scrolling snaps to each
 * photo, and it steps forward every few seconds (looping back to the first) until the
 * visitor hovers or focuses it.
 */
export function ImageStrip({ images }: { images: StripImage[] }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const last = images.length - 1;

  const goTo = useCallback(
    (i: number) => {
      const list = listRef.current;
      if (!list) return;
      slideTo(list, Math.min(Math.max(i, 0), last) * stepWidth(list));
    },
    [last],
  );

  const go = useCallback(
    (delta: number) => {
      const list = listRef.current;
      if (!list || last < 1) return;
      const step = stepWidth(list);
      const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
      const atStart = list.scrollLeft <= 4;
      if (delta > 0 && atEnd) slideTo(list, 0);
      else if (delta < 0 && atStart) slideTo(list, list.scrollWidth);
      else slideTo(list, list.scrollLeft + delta * step);
    },
    [last],
  );

  // Keep the dots in step with where the list really is (touch scrolling, arrows, autoplay).
  const onScroll = () => {
    const list = listRef.current;
    if (!list) return;
    const atEnd = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
    const step = stepWidth(list);
    setIndex(atEnd ? last : step ? Math.round(list.scrollLeft / step) : 0);
  };

  useEffect(() => {
    if (paused || last < 1 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => go(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, last, go]);

  const arrow = "absolute top-1/2 z-10 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

  return (
    <div
      className="relative w-full max-w-[548px] xl:w-[548px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul
        ref={listRef}
        tabIndex={0}
        aria-label="Savana photos"
        onScroll={onScroll}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        className="flex h-[240px] w-full snap-x snap-mandatory gap-4 overflow-x-auto [scrollbar-width:none] md:h-[292px] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <li
            key={i}
            aria-label={`Photo ${i + 1} of ${images.length}`}
            className="relative h-full w-[min(452px,85%)] shrink-0 snap-start overflow-hidden rounded-card-sm"
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="452px"
              className="object-cover"
              style={{ objectPosition: image.position ?? "50% 50%" }}
            />
          </li>
        ))}
      </ul>

      {images.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={() => go(-1)} className={cn(arrow, "left-3")}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M10 3 5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label="Next photo" onClick={() => go(1)} className={cn(arrow, "right-3")}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="m6 3 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-2">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => goTo(i)}
                className={cn(
                  "h-2 cursor-pointer rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none",
                  i === index ? "w-6 bg-primary" : "w-2 bg-white/70 hover:bg-white",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
