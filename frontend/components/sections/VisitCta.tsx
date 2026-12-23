import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StaticPhotos } from "@/components/ui/StaticPhotos";
import { getHome } from "@/lib/api";
import { GalleryCarousel } from "./GalleryCarousel";

/** The word "Savana" in the heading keeps the script font from the design. */
export function CtaTitle({ title }: { title: string }) {
  return (
    <>
      {title.split(/(Savana)/).map((part, i) =>
        part === "Savana" ? (
          <span key={i} className="font-script leading-[40px] md:leading-[56px]">
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * `showCta` / `showGallery`: the CMS can hide the call-to-action and the photo strip separately ("Hide section").
 * `slider`: false when the admin switched the strip's slider off, so its photos show still.
 */
export async function VisitCta({
  showCta = true,
  showGallery = true,
  slider = true,
}: {
  showCta?: boolean;
  showGallery?: boolean;
  slider?: boolean;
}) {
  const { cta, gallery } = await getHome();

  return (
    <section className="flex w-full flex-col items-center justify-center overflow-hidden bg-surface-variant px-page py-10 md:py-14 gap-6">
      {showCta && (
      <div className="flex w-full max-w-[1120px] flex-col items-center justify-center gap-8 rounded-card-lg px-5 py-[50px] md:gap-12">
        <h2 className="w-full max-w-[548px] text-center font-display text-headline-lg whitespace-pre-wrap">
          <span className="bg-linear-to-r from-primary to-on-primary-container bg-clip-text text-transparent">
            <CtaTitle title={cta.title} />
          </span>
        </h2>

        <div className="flex flex-wrap items-end justify-center gap-4 md:gap-7">
          {cta.primary && (
            <Button
              href={cta.primary.href}
              external={cta.primary.external}
              trailing={<Icon src="/figma/icon-whatsapp.svg" width={25.9975} height={26} />}
            >
              {cta.primary.label}
            </Button>
          )}
          {cta.secondary && (
            <Button href={cta.secondary.href} external={cta.secondary.external} variant="stroke-primary">
              {cta.secondary.label}
            </Button>
          )}
        </div>
      </div>
      )}

      {showGallery &&
        (slider ? <GalleryCarousel slides={gallery} /> : <StaticPhotos photos={gallery} className="max-w-[1079px] sm:grid-cols-3" />)}
    </section>
  );
}
