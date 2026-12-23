"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";

export type MenuItem = {
  name: string;
  prices: { duration: string; price: string }[];
};

export type MenuCategory = {
  title: string;
  /** Categories without items yet show a "ask us on WhatsApp" note when opened. */
  items: MenuItem[];
};

/** "Our Menus": one collapsible row per category, the first one open as in the design. */
export function MenuAccordion({
  title,
  categories,
  whatsappUrl,
  emptyNote,
  emptyLink,
}: {
  title: string;
  categories: MenuCategory[];
  whatsappUrl: string;
  emptyNote: string;
  emptyLink: string;
}) {
  const [open, setOpen] = useState(0);
  const id = useId();

  return (
    <section className="flex w-full flex-col items-start gap-6 overflow-hidden bg-surface-variant px-page py-10 md:py-14">
      <h2 className="w-full text-center font-display text-headline-lg text-on-surface">{title}</h2>

      <ul className="flex w-full flex-col gap-4">
        {categories.map((category, i) => {
          const isOpen = open === i;
          return (
            <li key={i} className="flex w-full flex-col items-start gap-4 rounded-button px-4 py-2">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`${id}-panel-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 border-b border-outline py-2 text-left"
              >
                <span className="font-display text-[26px] leading-8 text-black md:text-[31px] md:leading-[39px]">
                  {category.title}
                </span>
                <Icon
                  src="/figma/v2/caret-down-32.svg"
                  width={32}
                  height={32}
                  className={cn("transition-transform", isOpen && "-scale-y-100")}
                />
              </button>

              {isOpen && (
                <div id={`${id}-panel-${i}`} className="w-full animate-fade-up motion-reduce:animate-none">
                  {category.items.length > 0 ? (
                    <ul className="grid w-full gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
                      {category.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex min-h-[86px] max-w-[352px] flex-col justify-between py-1">
                          <p className="w-full font-sans text-xl leading-[30px] font-bold text-black">{item.name}</p>
                          <div className="flex w-full flex-col items-start">
                            {item.prices.map((p, n) => (
                              <p
                                key={n}
                                className="flex w-full items-center justify-between font-sans text-base leading-6 whitespace-nowrap text-black"
                              >
                                <span>{p.duration}</span>
                                <span className="font-bold">{p.price}</span>
                              </p>
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="font-sans text-base leading-6 text-on-surface-variant">
                      {emptyNote}{" "}
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary underline underline-offset-2"
                      >
                        {emptyLink}
                      </a>
                      .
                    </p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
