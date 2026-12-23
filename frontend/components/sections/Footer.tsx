import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { getSite } from "@/lib/api";
import { cn } from "@/lib/utils";

/** `active` is the href of the current page. Columns stack below 1280px. */
export async function Footer({ active = "/" }: { active?: string }) {
  const site = await getSite();

  return (
    <footer
      id="blog"
      className="flex min-h-[498px] w-full flex-col items-start justify-center gap-10 bg-footer px-5 py-10 md:px-10 xl:flex-row xl:items-center xl:gap-[54px] xl:px-6 xl:py-14"
    >
      {/* Brand + contact */}
      <div className="flex w-full max-w-[512px] flex-col items-start gap-10 xl:min-w-0 xl:shrink">
        <Logo className="w-full max-w-[420px] xl:max-w-none" src={site.logo} />
        <address className="flex flex-col items-start gap-6 font-sans text-xl not-italic leading-[30px] text-white">
          <div className="flex items-start gap-1">
            <Icon src="/figma/icon-map-pin.svg" width={16.64} height={22.1} box={24} />
            <p className="max-w-[472px]">{site.address}</p>
          </div>
          <div className="flex items-start gap-1">
            <Icon src="/figma/icon-time-24.svg" width={24} height={24} box={24} />
            <p className="whitespace-nowrap">
              {site.hoursLabel}
              <br />
              {site.hours}
            </p>
          </div>
        </address>
      </div>

      {/* Menu + socials */}
      <div className="flex w-full flex-col items-start gap-10 xl:w-[168px] xl:shrink-0 xl:items-center xl:gap-[71px]">
        <nav className="flex w-[149px] flex-col items-start gap-2" aria-label="Footer">
          <h2 className="w-full font-display text-[31px] leading-[39px] text-white">{site.menuLabel}</h2>
          <ul className="flex w-full flex-col items-start gap-1">
            {site.footerLinks.map((link, linkIndex) => {
              const isActive = link.href === active;
              return (
                <li key={`${linkIndex}-${link.href}`}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "block font-sans text-base font-medium leading-6 whitespace-nowrap text-white transition-colors hover:text-secondary-container",
                      isActive && "border-b border-white",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <ul className="flex w-full items-center gap-0.5">
          {site.socials.map((social, socialIndex) => (
            <li key={`${socialIndex}-${social.href}`}>
              <a
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="block transition-opacity hover:opacity-80"
              >
                <Icon src={social.icon} width={social.w} height={social.h} />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Map */}
      <a
        href={site.directionsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative block h-[220px] w-full shrink-0 overflow-hidden rounded-card-lg border border-outline-variant md:h-[290px] xl:w-[578px] xl:min-w-0 xl:shrink"
      >
        <Image
          src={site.mapImage}
          alt={site.mapAlt}
          fill
          sizes="(min-width: 1280px) 578px, 100vw"
          className="object-cover"
          style={{ objectPosition: "50% 38%" }}
        />
      </a>
    </footer>
  );
}
