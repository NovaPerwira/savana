import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChipProps = {
  children: ReactNode;
  selected?: boolean;
  /** Green "tertiary" tone used for the Special Offer badge. */
  tone?: "default" | "tertiary";
  onClick?: () => void;
  className?: string;
};

export function Chip({ children, selected = false, tone = "default", onClick, className }: ChipProps) {
  const classes = cn(
    "inline-flex min-h-8 items-center rounded-chip border px-2 font-sans text-base font-medium leading-6 transition-colors",
    tone === "tertiary"
      ? "border-black bg-tertiary-container text-on-secondary-container"
      : selected
        ? "border-outline bg-secondary-container text-on-secondary-container"
        : "border-outline text-on-surface hover:bg-surface-variant",
    onClick && "cursor-pointer",
    className,
  );

  const label = <span className="px-2 py-1 whitespace-nowrap">{children}</span>;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={selected} className={classes}>
        {label}
      </button>
    );
  }
  return <span className={classes}>{label}</span>;
}
