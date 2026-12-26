import Link from "next/link";
import { navItems, siteConfig } from "@/content/site";
import {
  ArrowUpRightIcon,
  GithubIcon,
  LockIcon,
} from "@/components/icons";
import { IglooMark } from "@/components/igloo-mark";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="grid gap-10 pb-10 pt-12 md:grid-cols-[1.5fr_0.7fr_0.8fr] md:gap-8">
          <div className="max-w-sm">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5"
              aria-label={`${siteConfig.name} — home`}
            >
              <span className="brand-mark">
                <IglooMark className="h-5 w-5" />
              </span>
              <span className="text-[1rem] font-bold leading-none tracking-[-0.02em] text-ink">
                CosmicIgloo
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-ink-2">
              {siteConfig.footerBlurb}
            </p>
          </div>

          <div>
            <p className="footer-heading">Pages</p>
            <ul className="mt-4 space-y-2.5">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="footer-link">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="footer-heading">Elsewhere</p>
            <ul className="mt-4 space-y-2.5">
              <li>
                <a
                  href={siteConfig.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link inline-flex items-center gap-1.5"
                >
                  <GithubIcon className="h-4 w-4" />
                  GitHub
                  <ArrowUpRightIcon className="h-3 w-3 opacity-60" />
                </a>
              </li>
              <li>
                <Link
                  href="/admin/"
                  className="footer-link inline-flex items-center gap-1.5"
                >
                  <LockIcon className="h-4 w-4" />
                  Owner console
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-line py-6 text-xs text-ink-3 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} CosmicIgloo</p>
          <p>Built with Next.js · Hosted on GitHub Pages</p>
        </div>
      </div>
    </footer>
  );
}
