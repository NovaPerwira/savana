"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Slide = { src: string; alt: string; activeSrc?: string };

// Design widths at the 1079px desktop frame; other widths scale by the same ratios.
const FRAME = 1079;
const WIDE_RATIO = 546 / FRAME;
const NARROW_RATIO = 169.67 / FRAME;
const GAP = 8;
const SLIDE_MS = 300; // slide transition
const AUTOPLAY_MS = 4000; // pause between slides
/**
 * Accordion-style strip: one wide photo, the rest narrow. Advances every few seconds
 * (paused on hover/focus) and any narrow photo can be clicked to bring it forward.
 * The slides are the CMS images of the `home_gallery` section.
 */
export function GalleryCarousel({ slides }: { slides: Slide[] }) {
  const SLIDES = slides;
  // The design repeats the first three slides after the last so the strip never runs empty.
  const TRACK = [...SLIDES, ...SLIDES.slice(0, 3)];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [frameWidth, setFrameWidth] = useState(FRAME);
  const frameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setFrameWidth(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Phones get a wider hero photo so it reads as a photo, not a sliver.
  const compact = frameWidth < 768;
  const WIDE = frameWidth * (compact ? 0.72 : WIDE_RATIO);
  const NARROW = frameWidth * (compact ? 0.22 : NARROW_RATIO);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (SLIDES.length === 0) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % SLIDES.length), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, SLIDES.length]);

  if (SLIDES.length === 0) return null;

  return (
    <div
      ref={frameRef}
      className="h-[200px] w-full max-w-[1079px] overflow-hidden sm:h-[260px] lg:h-[369px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul
        className="flex h-full items-start transition-transform ease-in-out motion-reduce:transition-none"
        style={{
          gap: GAP,
          transform: `translateX(-${active * (NARROW + GAP)}px)`,
          transitionDuration: `${SLIDE_MS}ms`,
        }}
      >
        {TRACK.map((slide, i) => {
          const wide = i === active;
          return (
            <li
              key={i}
              className="h-full shrink-0 transition-[width] ease-in-out motion-reduce:transition-none"
              style={{ width: wide ? WIDE : NARROW, transitionDuration: `${SLIDE_MS}ms` }}
            >
              <button
                type="button"
                aria-label={`Show photo ${(i % SLIDES.length) + 1}`}
                aria-current={wide ? "true" : undefined}
                onClick={() => setActive(i % SLIDES.length)}
                className="relative block size-full cursor-pointer overflow-hidden rounded-card-lg"
              >
                <Image
                  src={wide && slide.activeSrc ? slide.activeSrc : slide.src}
                  alt={slide.alt}
                  fill
                  sizes={wide ? "(min-width: 1024px) 546px, 72vw" : "(min-width: 1024px) 170px, 22vw"}
                  className="object-cover"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
