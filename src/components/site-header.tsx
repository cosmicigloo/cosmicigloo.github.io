"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type KeyboardEvent } from "react";
import { navItems, siteConfig } from "@/content/site";
import { GithubIcon } from "@/components/icons";
import { IglooMark } from "@/components/igloo-mark";

function normalizePath(path: string): string {
  const trimmed = path.replace(/\/+$/, "");
  return trimmed || "/";
}

function isActivePath(pathname: string, href: string): boolean {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  return target === "/" ? current === "/" : current === target;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") setMenuOpen(false);
  };

  return (
    <header className="site-header" onKeyDown={handleKeyDown}>
      <div className="site-container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="brand inline-flex shrink-0 items-center gap-2.5"
            aria-label={`${siteConfig.name} — home`}
            onClick={closeMenu}
          >
            <span className="brand-mark">
              <IglooMark className="h-5 w-5" />
            </span>
            <span className="text-[1.05rem] font-bold leading-none tracking-[-0.025em] text-ink">
              CosmicIgloo
            </span>
          </Link>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`nav-link ${active ? "nav-link-active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center md:flex">
          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary btn-sm"
          >
            <GithubIcon className="h-4 w-4" />
            GitHub
          </a>
        </div>

        <button
          type="button"
          className="menu-toggle md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="flex w-5 flex-col gap-[5px]">
            <span
              className={`block h-[1.5px] w-5 bg-ink transition-transform duration-300 ${
                menuOpen ? "translate-y-[6.5px] rotate-45" : ""
              }`}
            />
            <span
              className={`block h-[1.5px] w-5 bg-ink transition-all duration-200 ${
                menuOpen ? "scale-x-0 opacity-0" : ""
              }`}
            />
            <span
              className={`block h-[1.5px] w-5 bg-ink transition-transform duration-300 ${
                menuOpen ? "-translate-y-[6.5px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {menuOpen ? (
        <div id="mobile-navigation" className="mobile-nav md:hidden">
          <nav
            className="site-container flex flex-col pb-5 pt-2"
            aria-label="Mobile navigation"
          >
            {navItems.map((item) => {
              const active = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  aria-current={active ? "page" : undefined}
                  className={`mobile-nav-link ${
                    active ? "mobile-nav-link-active" : ""
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href={siteConfig.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary mt-4 w-full"
              onClick={closeMenu}
            >
              <GithubIcon className="h-[1.05rem] w-[1.05rem]" />
              Visit GitHub
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
