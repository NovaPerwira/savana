"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Icon } from "@/components/ui/Icon";
import type { HomeData } from "@/lib/api";
import { cn } from "@/lib/utils";

type Category = HomeData["treatments"]["categories"][number];
type Card = Category["cards"][number];

/** "Service-Card" in the Figma file: photo with a dark caption panel pinned to the bottom. */
function ServiceCard({ card, className }: { card: Card; className?: string }) {
  return (
    <Link
      href={card.href}
      className={cn(
        "group relative flex h-[300px] w-full flex-col items-center justify-end overflow-hidden rounded-card-sm p-2.5 md:h-[349px] md:max-w-[600px]",
        className,
      )}
    >
      <Image
        src={card.image}
        alt=""
        fill
        sizes="(min-width: 1024px) 525px, 100vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="relative flex w-full flex-col items-start justify-center rounded-card-sm bg-overlay-nav p-4 text-white">
        <h3 className="flex min-h-[66px] w-full items-center font-display text-[25px] leading-[33px]">{card.title}</h3>
        <div className="flex w-full items-center gap-1">
          <p className="min-w-px flex-1 font-sans text-base leading-6">{card.caption}</p>
          <span className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none">
            <Icon src="/figma/arrow-end-white.svg" width={29} height={29.4214} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function TreatmentsView({ title, categories }: HomeData["treatments"]) {
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const active = categories.find((c) => c.id === activeId) ?? categories[0];
  if (!active) return null;
  const wide = active.cards.length > 2;

  return (
    <section
      id="treatments"
      className="flex w-full flex-col items-center justify-center gap-6 overflow-hidden bg-surface-variant px-page py-10 md:py-14"
    >
      <h2 className="w-full max-w-[726px] text-center font-display text-headline-lg text-black">{title}</h2>

      <div className="flex w-full max-w-[1078px] flex-col items-center gap-7">
        {/* Below 1024px the chips sit in one row that scrolls sideways (bleeding to the screen
            edges) instead of wrapping into several rows. */}
        <div
          className="flex w-[calc(100%+2.5rem)] max-w-none items-center gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:w-[calc(100%+5rem)] md:px-10 lg:w-full lg:max-w-[930px] lg:flex-wrap lg:content-center lg:justify-center lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {categories.map((category) => (
            <Chip
              key={category.id}
              className="shrink-0"
              selected={category.id === active.id}
              onClick={() => setActiveId(category.id)}
            >
              {category.label}
            </Chip>
          ))}
        </div>

        <div
          key={active.id}
          className={cn(
            "flex w-full animate-fade-up flex-col items-center justify-center gap-4 motion-reduce:animate-none md:gap-7",
            wide ? "lg:flex-row" : "md:flex-row",
          )}
        >
          {active.cards.map((card, i) => (
            <ServiceCard key={i} card={card} className="md:min-w-0 md:flex-1" />
          ))}
        </div>
      </div>
    </section>
  );
}
