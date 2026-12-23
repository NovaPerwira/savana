"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import type { NavLink, SiteData } from "@/lib/api";
import { cn } from "@/lib/utils";

const LINK_CLASS =
  "block font-sans text-base font-medium leading-6 whitespace-nowrap text-white transition-colors hover:text-primary";

type LinkProps = { label: string; href: string; external: boolean };

/** Internal links use next/link; links the CMS marks "open in new tab" are plain anchors. */
function MenuLink({ link, className, onClick, active }: { link: LinkProps; className: string; onClick?: () => void; active?: boolean }) {
  const common = { className, onClick, "aria-current": active ? ("page" as const) : undefined };
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" {...common}>
      {link.label}
    </a>
  ) : (
    <Link href={link.href} {...common}>
      {link.label}
    </Link>
  );
}

/**
 * Floating dark pill that sits on top of every page's hero: logo, menu and the
 * booking button. `active` is the href of the current page. An item with children
 * is a dropdown (the three service pages) and is underlined while one of them is
 * open. From 1024px the full pill from the design is shown; below that it
 * collapses into a hamburger menu.
 */
export function NavbarView({ site, active = "/" }: { site: SiteData; active?: string }) {
  const [open, setOpen] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const dropdownRef = useRef<HTMLLIElement>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open && !dropdown) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setDropdown(false);
      }
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (dropdown && !dropdownRef.current?.contains(target)) setDropdown(false);
      if (open && !navRef.current?.contains(target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open, dropdown]);

  const renderItem = (item: NavLink, index: number) => {
    if (item.children.length === 0) {
      const isActive = item.href === active;
      return (
        <li key={`${index}-${item.href}`}>
          <MenuLink link={item} active={isActive} className={cn(LINK_CLASS, isActive && "border-b border-white")} />
        </li>
      );
    }
    const childActive = item.children.some((c) => c.href === active);
    return (
      <li
        key={`${index}-${item.href}`}
        ref={dropdownRef}
        className="relative"
        onMouseEnter={() => setDropdown(true)}
        onMouseLeave={() => setDropdown(false)}
      >
        <button
          type="button"
          aria-expanded={dropdown}
          aria-haspopup="menu"
          onClick={() => setDropdown((v) => !v)}
          className="flex cursor-pointer items-center gap-1"
        >
          <span
            className={cn(
              "font-sans text-base font-medium leading-6 whitespace-nowrap text-white",
              childActive && "border-b border-white",
            )}
          >
            {item.label}
          </span>
          <Icon
            src="/figma/v2/caret-down-white.svg"
            width={24}
            height={24}
            box={24}
            className={cn("transition-transform", dropdown && "-scale-y-100")}
          />
        </button>
        {dropdown && (
          <ul
            role="menu"
            className="absolute top-full left-0 z-10 flex flex-col gap-1 bg-overlay-nav p-1 backdrop-blur-md"
          >
            {item.children.map((child, childIndex) => (
              <li key={`${childIndex}-${child.href}`} role="none">
                <MenuLink
                  link={child}
                  active={child.href === active}
                  onClick={() => setDropdown(false)}
                  className={cn(LINK_CLASS, "px-1", child.href === active && "underline")}
                />
              </li>
            ))}
          </ul>
        )}
      </li>
    );
  };

  // The mobile menu is one flat list: dropdown children replace their parent.
  const flat = site.nav.flatMap((item) => (item.children.length > 0 ? item.children : [item]));

  return (
    <header className="absolute inset-x-0 top-4 z-20 px-5 md:top-10 md:px-page">
      <nav
        ref={navRef}
        className="relative flex items-center justify-between gap-6 rounded-chip bg-overlay-nav px-4 py-2 md:px-7 md:py-4"
        aria-label="Main"
      >
        <Link href="/" className="shrink-0">
          <Logo className="w-32 md:w-40" src={site.logo} priority />
        </Link>

        {/* Desktop menu */}
        <ul className="hidden items-center gap-6 lg:flex">{site.nav.map(renderItem)}</ul>
        <Button href={site.whatsappUrl} leading={false} className="self-stretch max-lg:hidden">
          {site.ctaLabel}
        </Button>

        {/* Mobile / tablet menu */}
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
          className="flex size-9 cursor-pointer items-center justify-center text-white lg:hidden"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            {open ? <path d="M4 4l14 14M18 4L4 18" /> : <path d="M3 6h16M3 11h16M3 16h16" />}
          </svg>
        </button>

        {open && (
          <div
            id="mobile-menu"
            className="absolute top-full right-0 mt-2 flex w-full max-w-[340px] animate-fade-up flex-col gap-4 rounded-card-lg bg-overlay-nav p-4 backdrop-blur-md motion-reduce:animate-none lg:hidden"
          >
            <ul className="flex flex-col">
              {flat.map((link, linkIndex) => {
                const isActive = link.href === active;
                return (
                  <li key={`${linkIndex}-${link.href}`}>
                    <MenuLink
                      link={link}
                      active={isActive}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "block rounded-card-sm px-3 py-2 font-sans text-xl font-medium leading-[30px] text-white transition-colors hover:text-primary",
                        isActive && "bg-white/15",
                      )}
                    />
                  </li>
                );
              })}
            </ul>
            <Button href={site.whatsappUrl} leading={false} className="justify-center">
              {site.ctaLabel}
            </Button>
          </div>
        )}
      </nav>
    </header>
  );
}
