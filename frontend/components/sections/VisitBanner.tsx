import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getHome } from "@/lib/api";
import { CtaTitle } from "./VisitCta";

/** "Visit Savana in Nusa Lembongan" closing banner used above the footer (`home_call_to_action`). */
export async function VisitBanner() {
  const { cta } = await getHome();

  return (
    <section className="flex w-full flex-col items-center justify-center gap-6 overflow-hidden bg-surface-variant px-page py-10 md:py-14">
      <h2 className="w-full max-w-[548px] text-center font-display text-headline-lg whitespace-pre-wrap">
        <span className="bg-linear-to-r from-primary to-on-primary-container bg-clip-text text-transparent">
          <CtaTitle title={cta.title} />
        </span>
      </h2>
      {cta.primary && (
        <Button
          href={cta.primary.href}
          external={cta.primary.external}
          trailing={<Icon src="/figma/icon-whatsapp.svg" width={25.9975} height={26} />}
        >
          {cta.primary.label}
        </Button>
      )}
    </section>
  );
}
