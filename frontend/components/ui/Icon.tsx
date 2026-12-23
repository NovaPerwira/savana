import Image from "next/image";
import { cn } from "@/lib/utils";

type IconProps = {
  src: string;
  /** Intrinsic width of the SVG (its root `width` attribute). */
  width: number;
  /** Intrinsic height of the SVG (its root `height` attribute). */
  height: number;
  /** Size of the square bounding box the icon sits in, in px. */
  box?: number;
  alt?: string;
  className?: string;
};

/**
 * Renders a static SVG asset at its intrinsic size, centred inside a square
 * box. Mirrors how icons are placed in the Figma file (icon frame + vector).
 */
export function Icon({ src, width: rawW, height: rawH, box = 32, alt = "", className }: IconProps) {
  // next/image only accepts integer dimensions; rounding keeps the aspect ratio
  // within half a pixel of the SVG's root size.
  const width = Math.round(rawW);
  const height = Math.round(rawH);
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center", className)}
      style={{ width: box, height: box }}
      aria-hidden={alt === "" ? true : undefined}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        style={{ width, height }}
        unoptimized
      />
    </span>
  );
}
