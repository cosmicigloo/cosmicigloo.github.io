import {
  ArrowUpRightIcon,
  GithubIcon,
} from "@/components/icons";
import { ProjectCover } from "@/components/project-cover";
import { StatusBadge } from "@/components/status-badge";
import {
  isExternalUrl,
  isHttpUrl,
  type Project,
} from "@/lib/project-schema";

export function ProjectList({
  projects,
  className = "",
}: {
  projects: Project[];
  className?: string;
}) {
  return (
    <ol className={`project-grid ${className}`}>
      {projects.map((project, index) => {
        const external = isExternalUrl(project.url);
        const sourceUrl =
          project.repoUrl && isHttpUrl(project.repoUrl) ? project.repoUrl : null;
        const visibleTags = project.tags.slice(0, 3);
        const extraTags = project.tags.length - visibleTags.length;

        return (
          <li key={project.id} className="h-full">
            <article className="project-card group">
              <div className="project-thumb">
                <ProjectCover
                  project={project}
                  index={index}
                  showLabel={false}
                />
                {project.featured ? (
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[0.68rem] font-semibold leading-none text-ink shadow-sm backdrop-blur">
                    Featured
                  </span>
                ) : null}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                  <StatusBadge status={project.status} />
                  {sourceUrl ? (
                    <a
                      href={sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative z-10 inline-grid h-8 w-8 place-items-center rounded-lg text-ink-3 transition-colors hover:bg-paper-3 hover:text-ink"
                      aria-label={`${project.title} source code on GitHub (opens in a new tab)`}
                      title="Source on GitHub"
                    >
                      <GithubIcon className="h-4 w-4" />
                    </a>
                  ) : null}
                </div>

                <h3 className="mt-3 text-[1.08rem] font-semibold leading-snug tracking-[-0.012em] text-ink">
                  <a
                    href={project.url}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="after:absolute after:inset-0 after:content-['']"
                    aria-label={`Open ${project.title}${external ? " (opens in a new tab)" : ""}`}
                  >
                    {project.title}
                  </a>
                </h3>

                <p className="mt-1.5 line-clamp-2 text-[0.9rem] leading-relaxed text-ink-2">
                  {project.description}
                </p>

                {project.tags.length > 0 ? (
                  <ul
                    className="mt-4 flex flex-wrap gap-1.5"
                    aria-label="Tags"
                  >
                    {visibleTags.map((tag) => (
                      <li key={tag} className="tag-chip">
                        {tag}
                      </li>
                    ))}
                    {extraTags > 0 ? (
                      <li className="tag-chip">+{extraTags}</li>
                    ) : null}
                  </ul>
                ) : null}

                <div className="mt-auto flex items-center justify-between pt-5">
                  <span className="inline-flex items-center gap-1 text-[0.85rem] font-semibold text-fjord transition-colors group-hover:text-fjord-dark">
                    Open project
                    <ArrowUpRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
              </div>
            </article>
          </li>
        );
      })}
    </ol>
  );
}
