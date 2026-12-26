import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/content/site";
import {
  ArrowUpRightIcon,
  GithubIcon,
  OrbitIcon,
  SparkleIcon,
  WrenchIcon,
} from "@/components/icons";
import { NextCta } from "@/components/next-cta";

export const metadata: Metadata = {
  title: "About",
  description:
    "What CosmicIgloo is: a personal corner of the web where every project I build gets its own site and a place in the list.",
  alternates: { canonical: "/about/" },
};

const FACTS = [
  { label: "Site", value: "cosmicigloo.github.io", mono: true },
  { label: "Maintained by", value: `@${siteConfig.username}`, mono: true },
];

const FOCUS_STYLES = [
  {
    icon: OrbitIcon,
    tile: "bg-ice text-fjord",
  },
  {
    icon: WrenchIcon,
    tile: "bg-[#fdf1df] text-[#b4690e]",
  },
  {
    icon: SparkleIcon,
    tile: "bg-[#e7f0f7] text-[#2e6f9e]",
  },
];

const STEPS = [
  {
    number: "01",
    title: "One home",
    description:
      "This site is the index. Every project gets a place in the list, so there's always one obvious place to start.",
  },
  {
    number: "02",
    title: "A site per project",
    description:
      "Each project lives in its own repository and has its own small site at cosmicigloo.github.io/<project>.",
  },
  {
    number: "03",
    title: "Add it, and it's live",
    description:
      "When something new is ready, I add it in the owner console. A minute or two later the site redeploys by itself.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Intro */}
      <section className="border-b border-line bg-paper-2 pb-9 pt-10 sm:pb-11 sm:pt-14">
        <div className="site-container">
          <p className="kicker">About</p>
          <h1 className="page-title mt-3 max-w-3xl">
            {siteConfig.about.heading}
          </h1>
          <p className="mt-4 max-w-2xl text-[1.02rem] leading-relaxed text-ink-2 sm:text-[1.06rem]">
            {siteConfig.tagline} It&apos;s a personal corner of the web for
            the things I make, the things I&apos;m learning, and everything
            that&apos;s still taking shape.
          </p>
        </div>
      </section>

      {/* Story + facts */}
      <section className="py-12 sm:py-16" aria-label="The story">
        <div className="site-container grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
          <article className="panel p-6 sm:p-8">
            <p className="kicker">The story</p>
            <div className="mt-4 space-y-4">
              {siteConfig.about.story.map((paragraph, index) => (
                <p
                  key={paragraph}
                  className={
                    index === 0
                      ? "text-[1.04rem] leading-relaxed text-ink"
                      : "text-[0.97rem] leading-relaxed text-ink-2"
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </article>

          <aside className="panel h-fit p-6 sm:p-7">
            <p className="kicker">At a glance</p>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="flex items-baseline justify-between gap-6 py-3.5"
                >
                  <dt className="shrink-0 text-[0.84rem] text-ink-3">
                    {fact.label}
                  </dt>
                  <dd
                    className={`text-right text-sm text-ink ${
                      fact.mono ? "font-mono text-[0.8rem]" : ""
                    }`}
                  >
                    {fact.value}
                  </dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-6 py-3.5">
                <dt className="shrink-0 text-[0.84rem] text-ink-3">GitHub</dt>
                <dd className="text-right text-sm">
                  <a
                    href={siteConfig.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-mono text-[0.8rem] font-medium text-fjord transition-colors hover:text-fjord-dark"
                  >
                    <GithubIcon className="h-4 w-4" />
                    github.com/{siteConfig.username}
                    <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-70" />
                  </a>
                </dd>
              </div>
            </dl>
            <p className="mt-5 text-sm leading-relaxed text-ink-2">
              No grand roadmap. I just make things, put them online, and see
              where they go.
            </p>
          </aside>
        </div>
      </section>

      {/* What lives here */}
      <section
        className="pb-14 sm:pb-18"
        aria-labelledby="focus-areas-title"
      >
        <div className="site-container">
          <div className="max-w-2xl">
            <p className="kicker">What you&apos;ll find</p>
            <h2 id="focus-areas-title" className="section-title mt-2.5">
              A few different kinds of things.
            </h2>
            <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-2">
              There&apos;s no single theme beyond curiosity. Over time the list
              should fill up with a few different kinds of projects.
            </p>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {siteConfig.about.focusAreas.map((area, index) => {
              const style = FOCUS_STYLES[index % FOCUS_STYLES.length];
              const Icon = style.icon;
              return (
                <article key={area.title} className="panel p-6">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-xl ${style.tile}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-[1.05rem] font-semibold tracking-[-0.012em] text-ink">
                    {area.title}
                  </h3>
                  <p className="mt-2 text-[0.92rem] leading-relaxed text-ink-2">
                    {area.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Principles + how it works */}
      <section
        className="border-t border-line py-14 sm:py-18"
        aria-label="How it works"
      >
        <div className="site-container grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <p className="kicker">House rules</p>
            <h2 className="section-title mt-2.5">
              How I decide what to build.
            </h2>
            <ul className="panel mt-6 divide-y divide-line px-6 py-1 sm:px-7">
              {siteConfig.about.principles.map((principle, index) => (
                <li key={principle.title} className="flex gap-4 py-5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ice text-[0.75rem] font-semibold text-fjord">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-[0.98rem] font-semibold text-ink">
                      {principle.title}
                    </h3>
                    <p className="mt-1 text-[0.92rem] leading-relaxed text-ink-2">
                      {principle.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="kicker">How this place works</p>
            <h2 className="section-title mt-2.5">
              One home, a site for each project.
            </h2>

            <div className="panel mt-6 p-5 sm:p-6">
              <div className="url-map" aria-label="URL structure">
                <div className="url-node url-node-current">
                  <span className="url-node-label">Main site</span>
                  <span className="url-node-path">
                    cosmicigloo.github.io/
                  </span>
                </div>
                <div className="url-connector" aria-hidden="true">
                  <span />
                  <ArrowUpRightIcon className="h-4 w-4" />
                </div>
                <div className="url-node">
                  <span className="url-node-label">Project site</span>
                  <span className="url-node-path">
                    cosmicigloo.github.io
                    <span className="block text-fjord">/project</span>
                  </span>
                </div>
              </div>

              <ol className="mt-5 divide-y divide-line border-t border-line">
                {STEPS.map((step) => (
                  <li key={step.number} className="flex gap-4 py-4">
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-3 font-mono text-[0.68rem] font-medium text-ink-2">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="text-[0.98rem] font-semibold text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[0.92rem] leading-relaxed text-ink-2">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/projects/" className="btn-primary btn-sm">
                Browse projects
              </Link>
              <a
                href={siteConfig.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary btn-sm"
              >
                <GithubIcon className="h-4 w-4" />
                Visit GitHub
                <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-60" />
              </a>
            </div>
          </div>
        </div>
      </section>

      <NextCta />
    </>
  );
}
