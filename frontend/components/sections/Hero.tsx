import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getHome, getRating } from "@/lib/api";
import { Navbar } from "./Navbar";

export async function Hero() {
  const [{ hero }, rating] = await Promise.all([getHome(), getRating()]);

  return (
    <section className="relative flex min-h-[760px] w-full flex-col justify-center gap-4 overflow-hidden px-page pt-28 pb-10 md:min-h-[900px] xl:h-[900px] xl:py-10">
      {/* Background photo plus the dark gradient overlay. From 1280px the photo is
          cropped exactly as in the design; below that it simply covers the hero. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 overflow-hidden">
          <Image
            src={hero.image}
            alt=""
            width={2752}
            height={1536}
            priority
            sizes="100vw"
            className="absolute top-0 left-0 h-full w-full max-w-none object-cover object-[65%_center] xl:top-[-33.22%] xl:left-[-3.57%] xl:h-[133.21%] xl:w-[149.17%]"
          />
        </div>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(0,0,0,0.2) 22.142%, rgba(102,102,102,0.2) 100%)",
          }}
        />
      </div>

      <Navbar active="/" />

      <div className="relative flex w-full flex-col items-start gap-8 xl:flex-row xl:items-end xl:justify-between">
        {/* Left column */}
        <div className="flex w-full max-w-[600px] flex-col items-start gap-10 xl:gap-7">
          <div className="flex w-full animate-fade-up flex-col items-start gap-7 motion-reduce:animate-none">
            <h1 className="w-full text-[34px] leading-[0] text-white md:text-[49px]">
              <span className="font-display leading-[42px] md:leading-[59px]">{hero.titleTop} </span>
              <span className="font-script leading-[40px] md:leading-[56px]">{hero.titleHighlight}</span>
            </h1>
            <p className="w-full max-w-[522px] font-sans text-base leading-6 text-white">{hero.description}</p>
            <div className="flex flex-wrap items-start gap-4">
              {hero.primary && (
                <Button href={hero.primary.href} external={hero.primary.external} trailing={false}>
                  {hero.primary.label}
                </Button>
              )}
              {hero.secondary && (
                <Button href={hero.secondary.href} external={hero.secondary.external} variant="stroke-light">
                  {hero.secondary.label}
                </Button>
              )}
            </div>
          </div>

          <div className="flex w-full animate-fade-up flex-col items-start gap-2 text-white [animation-delay:150ms] motion-reduce:animate-none">
            <div className="flex w-full flex-col items-start font-sans font-medium">
              <p>
                <span className="font-display text-[39px] leading-[47px] font-normal">{hero.reviewRank}</span>
                <span className="text-base font-bold leading-6"> </span>
                <span className="font-display text-[31px] leading-[39px] font-normal">{hero.reviewTitle}</span>
              </p>
              <p className="text-xl leading-[30px]">{hero.reviewSubtitle}</p>
            </div>
            <div className="flex w-full max-w-[286px] flex-col items-start">
              <p className="w-full font-sans">
                <span className="text-xl font-bold leading-[30px]">{rating.proofNumber}</span>
                <span className="text-xl font-medium leading-[30px]"> </span>
                <span className="text-base font-medium leading-6">{rating.proofText}</span>
              </p>
              <div className="flex w-full items-center gap-2">
                <div className="flex items-center gap-1" role="img" aria-label={`${rating.stars} out of 5 stars`}>
                  {Array.from({ length: rating.stars }).map((_, i) => (
                    <Icon key={i} src="/figma/star.svg" width={16.0014} height={16} box={16} />
                  ))}
                </div>
                <p className="font-sans text-base font-medium leading-6 whitespace-nowrap">{rating.label}</p>
              </div>
            </div>
          </div>
        </div>

        {/* First-time visitor promo card */}
        <a
          href="#offers"
          className="flex w-full max-w-[400px] animate-fade-up items-start gap-[19px] rounded-button bg-overlay-nav p-2 transition-[background-color,translate] [animation-delay:300ms] hover:-translate-y-1 hover:bg-black/70 motion-reduce:animate-none xl:w-auto xl:max-w-none"
        >
          <Image
            src={hero.badgeImage}
            alt={hero.badgeAlt}
            width={83}
            height={83}
            className="size-[83px] shrink-0 rounded-[4px] object-cover"
          />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1 text-white xl:w-[194px] xl:flex-none">
            <p className="w-full font-sans text-base font-bold leading-6">{hero.badgeTitle}</p>
            <div className="flex w-full items-end justify-end gap-1">
              <p className="min-w-px flex-1 font-sans text-base leading-6">{hero.badgeSubtitle}</p>
              <Icon src="/figma/arrow-end-white-24.svg" width={22.125} height={22.4411} box={24} />
            </div>
          </div>
        </a>
      </div>
    </section>
  );
}
