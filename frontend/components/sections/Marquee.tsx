import Image from "next/image";
import { getHome } from "@/lib/api";

const ITEMS = 8;

function MarqueeTrack({ text }: { text: string }) {
  return (
    <div className="flex shrink-0 items-center gap-[50px] pr-[50px]">
      {Array.from({ length: ITEMS }).map((_, i) => (
        <div key={i} className="flex items-center gap-[50px]">
          <p className="p-2.5 font-sans text-xl font-medium leading-[30px] whitespace-nowrap text-secondary">
            {text}
          </p>
          {/* The 390x150 lockup is cropped to its emblem, as in the Figma component */}
          <div className="relative h-12 w-[50px] shrink-0 overflow-hidden">
            <Image
              src="/figma/logo-savana-marquee.png"
              alt=""
              width={390}
              height={150}
              className="absolute top-[-32.95%] left-[-28.26%] h-[170.45%] w-[423.91%] max-w-none"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** The scrolling banner text is `home_promos.marquee_text` in the CMS. */
export async function Marquee() {
  const { marquee } = await getHome();
  if (!marquee) return null;

  return (
    <div
      className="flex h-[92px] w-full items-center overflow-hidden border-y border-outline-variant bg-surface py-5"
      aria-label="Savana Spa & Salon"
    >
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none">
        <MarqueeTrack text={marquee} />
        <MarqueeTrack text={marquee} />
      </div>
    </div>
  );
}
