import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { getHome } from "@/lib/api";

/** The primary active promo (`promos.is_primary`); renders nothing when there is none. */
export async function SpecialOffer() {
  const { offer, offersTitle } = await getHome();
  if (!offer) return null;

  // "20% OFF": the number is set in the script font, the rest in the display font.
  const [amount = "", ...rest] = offer.highlight.split(" ");

  return (
    <section
      id="offers"
      className="flex w-full flex-col items-center justify-center gap-6 overflow-hidden bg-surface-variant px-page py-10 md:py-14"
    >
      <h2 className="w-full max-w-[726px] text-center font-display text-headline-md text-black">{offersTitle}</h2>

      <div className="relative flex w-full max-w-[1120px] items-center justify-center overflow-hidden rounded-card-lg border border-primary py-7">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <Image src={offer.image} alt="" fill sizes="1120px" className="object-cover" />
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(103.82deg, rgba(233,155,11,0.2) 3.938%, rgba(0,0,0,0.2) 96.338%)",
            }}
          />
        </div>

        <div className="relative flex w-full max-w-[818px] flex-col items-start gap-6 p-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="whitespace-nowrap text-white">
            <span className="font-script text-[56px] leading-[64px] md:text-[76px] md:leading-[84px]">{amount}</span>
            <span className="font-display text-[36px] leading-[44px] md:text-[49px] md:leading-[59px]">
              {rest.length > 0 ? ` ${rest.join(" ")}` : ""}
            </span>
          </p>

          <div className="flex w-full max-w-[469px] flex-col items-start gap-4">
            {offer.badge && <Chip tone="tertiary">{offer.badge}</Chip>}
            <div className="flex w-full flex-col items-start gap-4 font-sans text-white">
              <div className="flex w-full max-w-[285px] flex-col items-start gap-1">
                <h3 className="w-full text-xl font-bold leading-[30px]">{offer.title}</h3>
                <p className="w-full text-base leading-6">{offer.subtitle}</p>
              </div>
              <p className="w-full text-base leading-6">{offer.description}</p>
            </div>
            {offer.button && (
              <Button href={offer.button.href} external={offer.button.external}>
                {offer.button.label}
              </Button>
            )}
            {offer.pdf && (
              <a href={offer.pdf} target="_blank" rel="noopener noreferrer" className="text-base font-medium underline underline-offset-4">
                Download the offer (PDF)
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
