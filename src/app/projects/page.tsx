import type { Metadata } from "next";
import { NextCta } from "@/components/next-cta";
import { ProjectsEmpty } from "@/components/projects-empty";
import { ProjectsExplorer } from "@/components/projects-explorer";
import { getVisibleProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Every project built under CosmicIgloo, newest first, with a link to each one.",
  alternates: { canonical: "/projects/" },
};

export default function ProjectsPage() {
  const projects = getVisibleProjects();

  return (
    <>
      <section className="border-b border-line bg-paper-2 pb-9 pt-10 sm:pb-11 sm:pt-14">
        <div className="site-container">
          <h1 className="page-title">Projects</h1>
          <p className="mt-3 max-w-xl text-[0.98rem] leading-relaxed text-ink-2">
            Everything I&apos;ve built so far, newest first. Each project has
            its own site under{" "}
            <span className="font-mono text-[0.86em] text-ink">
              cosmicigloo.github.io
            </span>
            , and they all meet back here.
          </p>
        </div>
      </section>

      <section
        className="py-10 sm:py-12"
        aria-label="All projects"
      >
        <div className="site-container">
          {projects.length > 0 ? (
            <ProjectsExplorer projects={projects} />
          ) : (
            <ProjectsEmpty />
          )}
        </div>
      </section>

      {projects.length > 0 ? <NextCta /> : <div className="pb-8 sm:pb-10" />}
    </>
  );
}
