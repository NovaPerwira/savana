import Image from "next/image";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { BUNDLED_LOGO, LogoColor } from "@/components/ui/Logo";
import { getRating, getSite, type AboutData } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Navbar } from "./Navbar";

const SPACE_IMG =
  "object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none";

export async function AboutHero({ hero }: { hero: AboutData["hero"] }) {
  const [rating, site] = await Promise.all([getRating(), getSite()]);

  return (
    <section className="relative flex min-h-[560px] w-full items-center justify-center overflow-hidden px-page pt-32 pb-14 md:h-[655px] md:pt-[74px]">
      <Image src={hero.image} alt="" fill priority sizes="100vw" className="object-cover" />
      <Navbar active="/about" />

      <div className="relative flex w-full flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="flex flex-col items-start justify-center gap-4">
          <h1 className="w-full max-w-[571px] font-display text-headline-lg text-white">{hero.title}</h1>
          <Button href={site.whatsappUrl} external>
            {hero.ctaLabel}
          </Button>
        </div>

        <div className="flex w-full max-w-[455px] flex-col items-start gap-2 text-white">
          <div className="flex w-full max-w-[286px] flex-col items-start gap-2">
            <p className="w-full font-sans font-medium">
              <span className="text-xl leading-[30px] font-bold text-primary-container">{rating.proofNumber} </span>
              <span className="text-base leading-6">{rating.proofText}</span>
            </p>
            <div className="flex w-full items-center gap-2">
              <div className="flex items-center gap-1" role="img" aria-label={`${rating.stars} out of 5 stars`}>
                {Array.from({ length: rating.stars }).map((_, i) => (
                  <Icon key={i} src="/figma/star.svg" width={16.0014} height={16} box={16} />
                ))}
              </div>
              <p className="font-sans text-base leading-6 font-medium whitespace-nowrap">{rating.label}</p>
            </div>
          </div>
          <p className="w-full font-sans text-base leading-6">{hero.description}</p>
        </div>
      </div>
    </section>
  );
}

export function AboutPhilosophy({ title, paragraphs, logo }: AboutData["philosophy"] & { logo: string }) {
  return (
    <section className="flex w-full flex-col items-center justify-center overflow-hidden bg-surface-variant px-page py-10 md:py-14">
      <div className="flex w-full flex-col items-center justify-center rounded-card-lg border-b border-primary bg-linear-to-b from-surface-variant to-surface px-4 py-5">
        <LogoColor className="w-[202px]" src={logo === BUNDLED_LOGO ? undefined : logo} />
        <div className="flex w-full flex-col items-center gap-4">
          <h2 className="text-center font-display text-headline-md text-black">{title}</h2>
          <div className="flex w-full flex-col items-center justify-center py-4 md:py-8">
            <blockquote className="w-full max-w-[928px] text-center font-sans text-base leading-6 text-black italic">
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * "More Than Just a Spa": heading and accordion beside a piece of media. `reverse`
 * puts the media on the left, as in the second block of the design.
 */
export function AboutConcept({
  title,
  media,
  reverse = false,
  children,
}: {
  title: string;
  media: ReactNode;
  reverse?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex w-full flex-col items-center justify-between gap-10 overflow-hidden bg-surface-variant px-page py-10 md:py-14 xl:flex-row",
        reverse && "xl:flex-row-reverse",
      )}
    >
      <div className="flex w-full max-w-[548px] flex-col items-start justify-center gap-5">
        <h2 className="w-full font-display text-headline-md text-black">{title}</h2>
        {children}
      </div>
      <div className="flex w-full justify-center xl:w-auto">{media}</div>
    </section>
  );
}

export function AboutTeam({ title, description, members }: AboutData["team"]) {
  return (
    <section className="flex w-full flex-col items-center justify-center gap-4 overflow-hidden bg-surface-variant px-page py-10 md:py-14">
      <h2 className="text-center font-display text-headline-md text-black">{title}</h2>
      <p className="w-full max-w-[738px] text-center font-sans text-base leading-6 text-black">{description}</p>
      <ul className="grid w-full grid-cols-2 gap-3 sm:grid-cols-3 lg:flex lg:w-auto lg:items-start">
        {members.map((member, i) => (
          <li key={i} className="group relative h-[276px] w-full overflow-hidden rounded-button lg:w-[167px] lg:shrink-0">
            <Image
              src={member.src}
              alt={member.alt}
              fill
              sizes="167px"
              className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function SpaceCaption({ label, tagline, className }: { label: string; tagline: string; className: string }) {
  return (
    <div className={`absolute flex max-w-[calc(100%-1.5rem)] flex-col items-start justify-center gap-2 ${className}`}>
      <span className="flex min-h-8 w-full items-center rounded-chip border border-outline bg-primary-container px-2">
        <span className="px-2 py-1 font-sans text-base leading-6 font-medium whitespace-nowrap text-on-surface">
          {label}
        </span>
      </span>
      <p className="w-full font-sans text-base leading-6 font-medium text-surface-low [text-shadow:0_4px_4px_rgba(0,0,0,0.25)]">
        {tagline}
      </p>
    </div>
  );
}

// The design lays out three photos: one tall on the left, two stacked on the right.
// Place items fill these slots in `sort_order`.
const SPACE_SLOTS = [
  {
    box: "group relative h-[320px] overflow-hidden rounded-button md:h-[420px] xl:row-span-2 xl:h-[534px]",
    caption: "bottom-[25px] left-3 w-[260px] xl:left-7",
  },
  {
    box: "group relative h-[260px] overflow-hidden rounded-button xl:h-[248px]",
    caption: "bottom-5 left-3 w-[278px]",
  },
  {
    box: "group relative h-[280px] overflow-hidden rounded-button xl:h-[259px]",
    caption: "bottom-[25px] left-3 w-[278px]",
  },
] as const;

export function AboutSpace({ title, items }: AboutData["place"]) {
  return (
    <section className="flex w-full flex-col items-center justify-center gap-6 overflow-hidden bg-surface-variant px-page py-10 md:py-14">
      <h2 className="text-center font-display text-headline-md text-black">{title}</h2>
      <div className="grid w-full max-w-[1114px] grid-cols-1 gap-4 xl:grid-cols-2 xl:gap-x-[34px] xl:gap-y-[27px]">
        {items.slice(0, SPACE_SLOTS.length).map((item, i) => (
          <div key={i} className={SPACE_SLOTS[i].box}>
            <Image
              src={item.src}
              alt={item.label}
              fill
              sizes="(min-width: 1280px) 540px, 100vw"
              className={SPACE_IMG}
            />
            <SpaceCaption label={item.label} tagline={item.tagline} className={SPACE_SLOTS[i].caption} />
          </div>
        ))}
      </div>
    </section>
  );
}
