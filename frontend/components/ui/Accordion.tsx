"use client";

import { useId, useState } from "react";
import { Icon } from "./Icon";
import { cn } from "@/lib/utils";

export type AccordionItem = { title: string; body: string; defaultOpen?: boolean };

/** Single-open accordion. The item marked "open by default" in the CMS starts open; otherwise the first one. */
export function Accordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  const [open, setOpen] = useState(() => Math.max(0, items.findIndex((item) => item.defaultOpen)));
  const id = useId();

  return (
    <div className={cn("flex flex-col items-start gap-[14px]", className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={i}
            className={cn("flex w-full flex-col items-start", !isOpen && "border-b border-outline")}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`${id}-panel-${i}`}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex min-h-8 w-full cursor-pointer items-center justify-between py-1 text-left"
            >
              <span className="font-sans text-base font-medium leading-6 text-on-primary-container">
                {item.title}
              </span>
              <Icon
                src={isOpen ? "/figma/shared/caret-up.svg" : "/figma/shared/caret-down.svg"}
                width={24}
                height={24}
                box={24}
              />
            </button>
            {isOpen && (
              <p
                id={`${id}-panel-${i}`}
                className="w-full animate-fade-up font-sans text-base leading-6 text-black motion-reduce:animate-none"
              >
                {item.body}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
