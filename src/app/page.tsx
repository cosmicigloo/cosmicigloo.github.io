import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/content/site";
import { HeroIgloo } from "@/components/hero-igloo";
import { ArrowRightIcon } from "@/components/icons";
import { NextCta } from "@/components/next-cta";
import { ProjectList } from "@/components/project-list";
import { ProjectsEmpty } from "@/components/projects-empty";
import { getHomeProjects, getVisibleProjects } from "@/lib/projects";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const projectCount = getVisibleProjects().length;
  const homeProjects = getHomeProjects();

  return (
    <>
      {/* Hero */}
      <section className="pb-14 pt-10 sm:pb-20 sm:pt-16">
        <div className="site-container grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div>
            <p className="kicker">Projects by @{siteConfig.username}</p>
            <h1 className="display-title mt-4">
              Small things I build for the web.
            </h1>
            <p className="mt-5 max-w-lg text-[1.02rem] leading-relaxed text-ink-2 sm:text-[1.08rem]">
              {siteConfig.heroIntro}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/projects/" className="btn-primary">
                Browse projects
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
              <Link href="/about/" className="btn-secondary">
                About CosmicIgloo
              </Link>
            </div>

            <p className="mt-6 text-sm text-ink-3">
              {projectCount === 0
                ? "First projects are on the way."
                : `${projectCount} ${projectCount === 1 ? "project" : "projects"} so far.`}
            </p>
          </div>

          <HeroIgloo projectCount={projectCount} />
        </div>
      </section>

      {/* Work */}
      <section className="pb-16 sm:pb-20" aria-labelledby="work-title">
        <div className="site-container">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="kicker">Projects</p>
              <h2 id="work-title" className="section-title mt-2.5">
                Things I&apos;ve made.
              </h2>
            </div>
            {homeProjects.length > 0 ? (
              <Link href="/projects/" className="text-link shrink-0">
                View all
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            ) : null}
          </div>

          {homeProjects.length > 0 ? (
            <ProjectList projects={homeProjects} className="mt-7" />
          ) : (
            <ProjectsEmpty compact />
          )}
        </div>
      </section>

      {/* About preview */}
      <section
        className="border-t border-line py-16 sm:py-20"
        aria-labelledby="about-preview-title"
      >
        <div className="site-container grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:items-start lg:gap-16">
          <div>
            <p className="kicker">About</p>
            <h2 id="about-preview-title" className="section-title mt-2.5">
              {siteConfig.about.heading}
            </h2>
            <p className="mt-5 text-base leading-relaxed text-ink-2">
              {siteConfig.about.lead}
            </p>
            <p className="mt-3.5 text-base leading-relaxed text-ink-2">
              {siteConfig.about.secondary}
            </p>
            <Link href="/about/" className="text-link mt-6">
              More about CosmicIgloo
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="panel p-6 sm:p-7">
            <p className="text-sm font-semibold text-ink">
              A few rules of thumb
            </p>
            <ul className="mt-5 space-y-4">
              {siteConfig.about.principles.map((principle, index) => (
                <li key={principle.title} className="flex gap-3.5">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ice text-[0.75rem] font-semibold text-fjord">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="text-[0.95rem] font-semibold text-ink">
                      {principle.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-2">
                      {principle.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <NextCta />
    </>
  );
}
