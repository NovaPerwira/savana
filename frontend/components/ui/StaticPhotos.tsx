import Image from "next/image";
import { cn } from "@/lib/utils";

export type StaticPhoto = {
  src: string;
  alt: string;
  /** CSS object-position of the crop chosen in the CMS. */
  position?: string;
};

/**
 * The photos of a slider shown still, in a grid with no autoplay, arrows or dots. The website uses it when
 * the admin switches that slider off in the CMS.
 */
export function StaticPhotos({ photos, className }: { photos: StaticPhoto[]; className?: string }) {
  if (photos.length === 0) return null;

  return (
    <ul className={cn("grid w-full gap-2 sm:gap-4", photos.length === 1 ? "grid-cols-1" : "grid-cols-2", className)}>
      {photos.map((photo, i) => (
        <li key={i} className="relative aspect-4/3 overflow-hidden rounded-card-sm">
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 360px, 50vw"
            className="object-cover"
            style={{ objectPosition: photo.position ?? "50% 50%" }}
          />
        </li>
      ))}
    </ul>
  );
}
