import Link from "next/link";
import { siteConfig } from "@/content/site";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  GithubIcon,
} from "@/components/icons";

export function NextCta() {
  return (
    <section className="pb-16 sm:pb-20" aria-labelledby="next-cta-title">
      <div className="site-container">
        <div className="relative overflow-hidden rounded-[24px] bg-[#14191f] px-6 py-11 sm:px-11 sm:py-14">
          <div className="relative grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-12">
            <div>
              <h2
                id="next-cta-title"
                className="max-w-xl text-[clamp(1.65rem,3.2vw,2.35rem)] font-bold leading-[1.12] tracking-[-0.028em] text-white"
              >
                More projects on the way.
              </h2>
              <p className="mt-3.5 max-w-lg text-[0.96rem] leading-relaxed text-white/65">
                New projects show up here as soon as they&apos;re ready. No
                newsletter and no feed — just come back when you feel like it,
                or follow along on GitHub.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-light"
              >
                <GithubIcon className="h-[1.05rem] w-[1.05rem]" />
                Visit GitHub
                <ArrowUpRightIcon className="h-4 w-4 opacity-60" />
              </a>
              <Link href="/projects/" className="btn-outline-light">
                Browse projects
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
