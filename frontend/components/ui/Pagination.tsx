"use client";

import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

const BOX = "flex h-12 min-w-[27px] items-center justify-center rounded-card-sm border p-2.5";

/**
 * Page switcher. The parent owns the current page and slices its own list; with a single page nothing is drawn.
 * (It used to be a drawing with a fixed "1 2" that changed nothing.)
 */
export function Pagination({ page, pageCount, onChange }: { page: number; pageCount: number; onChange: (page: number) => void }) {
  if (pageCount <= 1) return null;
  const go = (next: number) => onChange(Math.min(pageCount, Math.max(1, next)));

  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page === 1}
        onClick={() => go(page - 1)}
        className={cn(BOX, "cursor-pointer border-outline hover:bg-surface-variant disabled:cursor-default disabled:opacity-40")}
      >
        <Icon src="/figma/shared/pagination-prev.svg" width={16} height={16} box={16} />
      </button>

      {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => {
        const current = n === page;
        return (
          <button
            key={n}
            type="button"
            aria-label={`Page ${n}`}
            aria-current={current ? "page" : undefined}
            onClick={() => go(n)}
            className={cn(
              BOX,
              "cursor-pointer font-sans text-xl leading-[26px] whitespace-nowrap",
              current
                ? "border-white bg-primary text-white"
                : "border-outline text-secondary hover:bg-surface-variant",
            )}
          >
            {n}
          </button>
        );
      })}

      <button
        type="button"
        aria-label="Next page"
        disabled={page === pageCount}
        onClick={() => go(page + 1)}
        className={cn(BOX, "cursor-pointer border-outline hover:bg-surface-variant disabled:cursor-default disabled:opacity-40")}
      >
        <Icon src="/figma/shared/pagination-next.svg" width={16} height={16} box={16} />
      </button>
    </nav>
  );
}
