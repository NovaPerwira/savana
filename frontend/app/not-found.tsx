import type { Metadata } from "next";
import { Navbar } from "@/components/sections/Navbar";
import { PageShell } from "@/components/sections/PageShell";
import { Button } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Page not found | Savana Spa & Salon",
};

export default function NotFound() {
  return (
    <PageShell active="">
      {/* Pale header that only carries the floating nav, same as the blog page */}
      <div className="relative h-[100px] w-full shrink-0 bg-surface-variant md:h-[184px]">
        <Navbar active="" />
      </div>

      <section className="flex w-full flex-col items-center justify-center gap-6 bg-surface-variant px-page pb-20 text-center md:pb-28">
        <p className="font-script text-[56px] leading-[64px] text-primary md:text-[76px] md:leading-[84px]">404</p>
        <h1 className="font-display text-headline-md text-on-surface">This page drifted out to sea</h1>
        <p className="max-w-[480px] font-sans text-base leading-6 text-on-surface-variant">
          The page you are looking for does not exist or has moved. Head back to the shore and pick up where you left off.
        </p>
        <Button href="/">Back to Home</Button>
      </section>
    </PageShell>
  );
}
