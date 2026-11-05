"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { cx } from "class-variance-authority";
import { authLinks, primaryNav, workoutsLink} from "@/lib/data/site";
import { ButtonLink } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { MobileMenu } from "./MobileMenu";
import { WorkoutsNavLink } from "./WorkoutsNavLink";

const MENU_ID = "mobile-menu";

const tones = {
  dark: {
    header: "border-ink-800 bg-ink-950/90 text-white",
    link: "text-[#A3A3A3] hover:text-white",
    linkActive: "text-white shadow-[inset_0_-2px_0_#fff]",
    iconButton: "text-white hover:bg-ink-850",
  },
  light: {
    header: "border-ink-150 bg-white/90 text-ink-950",
    link: "text-ink-450 hover:text-ink-950",
    linkActive: "font-semibold text-ink-950 shadow-[inset_0_-2px_0_#0A0A0A]",
    iconButton: "text-ink-950 hover:bg-ink-100",
  },
};

interface NavbarProps {
  /** Surface the bar sits on: dark over the home hero, light everywhere else. */
  tone?: "dark" | "light";
}

export function Navbar({ tone = "dark" }: NavbarProps) {
  const t = tones[tone];
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const closeMenu = () => {
    setMenuOpen(false);
    // Wait for the dialog to close (page no longer inert) before restoring focus.
    requestAnimationFrame(() => triggerRef.current?.focus());
  };

  return (
    <header
      data-theme={tone}
      className={cx("sticky top-0 z-50 border-b backdrop-blur", t.header)}
    >
      <div className="page-container flex h-16 items-center justify-between gap-6">
        <Link
          href="/"
          className="font-display text-[17px] font-extrabold tracking-[0.34em]"
        >
          KINETIC
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center">
            {primaryNav.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "block px-3 py-[22px] text-sm font-medium leading-5 transition-colors duration-200",
                      active ? t.linkActive : t.link,
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1 lg:gap-2">
          <button
            type="button"
            aria-label="Search"
            className={cx(
              "inline-flex size-11 items-center justify-center rounded-full transition-colors duration-200",
              t.iconButton,
            )}
          >
            <Icon name="search" size={20} />
          </button>
          <WorkoutsNavLink tone={tone} active={isActive(workoutsLink.href)} />

          <Link
            href={authLinks.signIn.href}
            className={cx(
              "hidden h-11 items-center px-3 text-sm font-medium transition-colors duration-200 lg:inline-flex",
              t.link,
            )}
          >
            {authLinks.signIn.label}
          </Link>
          <ButtonLink
            href={authLinks.startFree.href}
            intent="primary"
            tone={tone}
            size="nav"
            className="hidden lg:inline-flex"
          >
            {authLinks.startFree.label}
          </ButtonLink>
          <button
            ref={triggerRef}
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls={MENU_ID}
            onClick={() => setMenuOpen(true)}
            className={cx("-mr-2.5 inline-flex size-11 items-center justify-center rounded-full lg:hidden", t.iconButton)}
          >
            <Icon name="menu" size={22} />
          </button>
        </div>
      </div>

      <MobileMenu id={MENU_ID} open={menuOpen} onClose={closeMenu} links={primaryNav} isActive={isActive} />
    </header>
  );
}
