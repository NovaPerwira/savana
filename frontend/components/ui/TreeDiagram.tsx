"use client";

import Image from "next/image";
import { useState } from "react";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

/** A labelled tag from the CMS. Positions are percentages of the illustration's box. */
export type TreeTag = {
  id: number;
  label: string;
  /** Shown in the expanded tag. Tags without one stay a plain label. */
  description?: string;
  left: number;
  top: number;
};

/** Savana tree illustration with labelled tags, all managed in the CMS (About → Tree illustration). */
export function TreeDiagram({ image, hotspots }: { image: string; hotspots: TreeTag[] }) {
  const [activeId, setActiveId] = useState<number | null>(null);

  return (
    <div className="relative aspect-[391/352] w-full max-w-[391px] xl:w-[391px]">
      <div className="absolute inset-y-0 left-0 right-[9.46%]">
        <Image src={image} alt="Illustration of the Savana tree" fill sizes="354px" className="object-cover" />
      </div>

      {hotspots.map((spot) => {
        const expanded = activeId === spot.id && Boolean(spot.description);
        return (
          <div
            key={spot.id}
            className="absolute z-10"
            style={{ left: `${spot.left}%`, top: `${spot.top}%` }}
            onMouseEnter={() => setActiveId(spot.id)}
            onMouseLeave={() => setActiveId(null)}
          >
            <button
              type="button"
              aria-expanded={spot.description ? expanded : undefined}
              onClick={() => setActiveId((id) => (id === spot.id ? null : spot.id))}
              onFocus={() => setActiveId(spot.id)}
              onBlur={() => setActiveId(null)}
              className={cn(
                "flex cursor-pointer gap-1 rounded-button text-left font-sans text-base leading-6 drop-shadow-[0_4px_2px_rgba(0,0,0,0.25)]",
                expanded
                  ? "w-[min(342px,calc(100vw-2.5rem))] flex-col items-start justify-center bg-primary-container p-2 text-on-primary-container"
                  : "items-center bg-primary px-2 text-white",
              )}
            >
              <span className="flex items-center gap-1 font-medium">
                {spot.label}
                {spot.description && (
                  <Icon
                    src={expanded ? "/figma/v2/info-filled-dark.svg" : "/figma/v2/info-filled.svg"}
                    width={16}
                    height={16}
                    box={16}
                  />
                )}
              </span>
              {expanded && <span className="w-full">{spot.description}</span>}
            </button>
          </div>
        );
      })}
    </div>
  );
}
