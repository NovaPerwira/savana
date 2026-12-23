import Image from "next/image";
import { cn } from "@/lib/utils";

/** Bundled logos. A logo uploaded in the CMS replaces them and is shown whole, not cropped. */
export const BUNDLED_LOGO = "/figma/logo-savana-horizontal.png";
const BUNDLED_COLOR_LOGO = "/figma/shared/logo-savana.png";

/** Full-colour Savana logo (390x150 source) used on light backgrounds. */
export function LogoColor({ className, priority = false, src }: { className?: string; priority?: boolean; src?: string }) {
  return (
    <div className={cn("relative aspect-[390/150]", className)}>
      <Image
        src={src ?? BUNDLED_COLOR_LOGO}
        alt="Savana Spa & Salon"
        fill
        priority={priority}
        sizes="400px"
        className={src ? "object-contain" : "object-cover"}
      />
    </div>
  );
}

/**
 * Horizontal Savana logo. The bundled source PNG is a 4000x4000 canvas with the horizontal lockup in
 * its centre, so it is cropped exactly as the Figma component does (frame ratio 1985:608). A CMS logo
 * is shown whole, inside the same frame.
 */
export function Logo({ className, priority = false, src }: { className?: string; priority?: boolean; src?: string }) {
  if (src && src !== BUNDLED_LOGO) {
    return (
      <div className={cn("relative aspect-[1985/608]", className)}>
        <Image src={src} alt="Savana Spa & Salon" fill priority={priority} sizes="600px" className="object-contain" />
      </div>
    );
  }
  return (
    <div className={cn("relative aspect-[1985/608] overflow-hidden", className)}>
      <Image
        src={BUNDLED_LOGO}
        alt="Savana Spa & Salon"
        width={4000}
        height={4000}
        priority={priority}
        sizes="600px"
        className="absolute top-[-154.61%] left-[-12.75%] h-[411.18%] w-[125.94%] max-w-none"
      />
    </div>
  );
}
