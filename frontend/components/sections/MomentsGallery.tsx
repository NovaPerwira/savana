"use client";

import Image from "next/image";
import { useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { cn } from "@/lib/utils";

export type MomentImage = {
  src: string;
  alt: string;
  /** CSS object-position reproducing the crop chosen in the design. */
  position?: string;
  /** `media_assets.tag`, matched case-insensitively against the selected chip. */
  tag?: string;
};

type MomentsGalleryProps = {
  heading: string;
  tags: string[];
  images: MomentImage[];
  /** Show the page switcher under the grid. */
  paginated?: boolean;
};

const PAGE_SIZE = 8;

// The first chip ("All") shows every photo; the others show the photos with that tag.
export function MomentsGallery({ heading, tags, images, paginated = false }: MomentsGalleryProps) {
  const [tag, setTag] = useState(tags[0]);
  const [page, setPage] = useState(1);
  const filtered = tag === tags[0] ? images : images.filter((img) => img.tag?.toLowerCase() === tag.toLowerCase());
  // Two rows of four photos per page; without `paginated` every photo is shown.
  const pageCount = paginated ? Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)) : 1;
  const current = Math.min(page, pageCount);
  const visible = paginated ? filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE) : filtered;

  return (
    <section className="flex w-full flex-col items-center justify-center gap-6 overflow-hidden bg-surface-variant px-page py-10 md:py-14">
      <h2 className="w-full max-w-[930px] text-center font-display text-headline-lg text-on-surface">{heading}</h2>

      <div className="flex w-full flex-col items-center gap-4">
        <div role="group" aria-label="Filter photos" className="flex flex-wrap items-center justify-center gap-2">
          {tags.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === tag}
              onClick={() => {
                setTag(t);
                setPage(1);
              }}
              className={cn(
                "flex min-h-8 cursor-pointer items-center px-2 transition-colors hover:bg-surface-variant",
                t === tag && "border-b border-outline",
              )}
            >
              <span className="px-2 py-1 font-sans text-base font-medium leading-6 whitespace-nowrap text-on-surface">
                {t}
              </span>
            </button>
          ))}
        </div>

        <ul className="grid w-full grid-cols-2 gap-x-3 gap-y-3 md:grid-cols-4 md:gap-x-7 md:gap-y-4">
          {visible.map((img, i) => (
            <li key={i} className="group relative h-[140px] min-w-px overflow-hidden rounded-card-sm md:h-[179px]">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                sizes="(min-width: 768px) 263px, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                style={img.position ? { objectPosition: img.position } : undefined}
              />
            </li>
          ))}
        </ul>
      </div>

      {paginated && <Pagination page={current} pageCount={pageCount} onChange={setPage} />}
    </section>
  );
}
