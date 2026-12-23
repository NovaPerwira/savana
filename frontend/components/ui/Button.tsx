import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

export type ButtonVariant = "primary" | "stroke-light" | "stroke-primary" | "text";

type ButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  /** Show the leading arrow icon. */
  leading?: boolean;
  /** Show the trailing arrow icon (default) or pass a custom node. */
  trailing?: boolean | ReactNode;
  href?: string;
  external?: boolean;
  className?: string;
  onClick?: () => void;
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white hover:bg-[#d48c08]",
  "stroke-light": "border-2 border-surface text-surface hover:bg-white/10",
  "stroke-primary": "border border-primary text-primary hover:bg-primary/10",
  text: "text-primary hover:bg-primary/10",
};

const ARROWS: Record<ButtonVariant, { start: string; end: string }> = {
  primary: { start: "/figma/arrow-start-white.svg", end: "/figma/arrow-end-white.svg" },
  "stroke-light": { start: "/figma/arrow-left-circle-fill.svg", end: "/figma/arrow-right-circle-fill.svg" },
  "stroke-primary": { start: "/figma/arrow-start-primary.svg", end: "/figma/arrow-end-primary.svg" },
  text: { start: "/figma/arrow-start-primary.svg", end: "/figma/arrow-end-primary.svg" },
};

export function Button({
  children,
  variant = "primary",
  leading = false,
  trailing = true,
  href,
  external,
  className,
  onClick,
}: ButtonProps) {
  const arrows = ARROWS[variant];
  const filled = variant === "stroke-light";
  const arrowSize = filled ? 32 : 29;
  const arrowH = filled ? 32 : 29.4214;

  const classes = cn(
    "inline-flex min-h-8 cursor-pointer items-center rounded-chip px-4 py-2 font-sans text-xl font-medium leading-[30px] transition-[color,background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.97] motion-reduce:transform-none",
    VARIANT_CLASSES[variant],
    className,
  );

  const content = (
    <>
      {leading && <Icon src={arrows.start} width={arrowSize} height={arrowH} />}
      <span className="px-2 py-1 whitespace-nowrap">{children}</span>
      {trailing === true && <Icon src={arrows.end} width={arrowSize} height={arrowH} />}
      {trailing !== true && trailing !== false && trailing}
    </>
  );

  if (href) {
    const isExternal = external ?? /^https?:/.test(href);
    if (isExternal) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
          {content}
        </a>
      );
    }
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
