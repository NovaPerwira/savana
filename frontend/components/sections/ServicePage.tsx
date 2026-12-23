import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { Reveal } from "@/components/ui/Reveal";
import { getHiddenSections, getSite } from "@/lib/api";
import { MenuAccordion, type MenuCategory } from "./MenuAccordion";
import { Navbar } from "./Navbar";
import { PageShell } from "./PageShell";
import { SpecialOffer } from "./SpecialOffer";
import { VisitBanner } from "./VisitBanner";

export type ServiceHighlight = {
  label: string;
  /** Intrinsic size of the SVG (its root width/height). */
  icon: { src: string; w: number; h: number };
};

export type ServicePageContent = {
  /** Href of the current page, used to highlight the matching nav and footer link. */
  active: string;
  title: string;
  heroImage: string;
  heroPosition?: string;
  /** Small label above the highlight list (`salon_hero.highlight_label`). */
  highlightLabel: string;
  /** Heading of the price menu, from the CMS ("Menu heading"). */
  menuTitle: string;
  menuEmptyNote: string;
  menuEmptyLink: string;
  highlights: ServiceHighlight[];
  menu: MenuCategory[];
};

/** Shared layout of the Salon & Beauty, Spa Treatments and Kids Treatments pages. */
export async function ServicePage({ active, title, heroImage, heroPosition, highlightLabel, highlights, menuTitle, menuEmptyNote, menuEmptyLink, menu }: ServicePageContent) {
  const [site, hidden] = await Promise.all([getSite(), getHiddenSections()]);
  // "Offer & visit banner" can be switched off in the CMS ("Hide section"); the content stays saved.
  const showClosing = !hidden.includes("service-pages:closing");

  return (
    <PageShell active={active}>
      <section className="relative flex min-h-[560px] w-full flex-col justify-end overflow-hidden pt-32 pb-10 md:h-[708px] md:pb-14">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover"
            style={{ objectPosition: heroPosition ?? "50% 50%" }}
          />
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "conic-gradient(from 90deg at 50% 50%, #633f00 0%, rgba(255,221,180,0) 25%, #633f00 100%)",
            }}
          />
        </div>

        <Navbar active={active} />

        <div className="relative mx-auto flex w-full max-w-[1440px] flex-col items-start gap-8 px-5 md:px-8 lg:flex-row lg:gap-[75px]">
          <h1 className="w-full max-w-[502px] shrink-0 font-display text-headline-lg text-primary-container">
            {title}
          </h1>
          <div className="flex w-full min-w-px flex-1 flex-col items-start gap-5">
            <p className="font-sans text-base leading-6 text-white">{highlightLabel}</p>
            <ul className="flex w-full flex-wrap items-stretch rounded-button bg-overlay-nav py-4 lg:flex-nowrap">
              {highlights.map((h, i) => (
                <li
                  key={i}
                  className="flex min-w-[170px] flex-1 items-center gap-4 border-divider p-4 not-last:lg:border-r"
                >
                  <Icon src={h.icon.src} width={h.icon.w} height={h.icon.h} />
                  <p className="min-w-px flex-1 font-sans text-base leading-6 font-medium text-primary-container">
                    {h.label}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <MenuAccordion
        title={menuTitle}
        categories={menu}
        whatsappUrl={site.whatsappUrl}
        emptyNote={menuEmptyNote}
        emptyLink={menuEmptyLink}
      />
      {showClosing && (
        <>
          <Reveal>
            <SpecialOffer />
          </Reveal>
          <Reveal>
            <VisitBanner />
          </Reveal>
        </>
      )}
    </PageShell>
  );
}
