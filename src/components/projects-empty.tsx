import { siteConfig } from "@/content/site";
import {
  ArrowUpRightIcon,
  GithubIcon,
} from "@/components/icons";
import { IglooMark } from "@/components/igloo-mark";

export function ProjectsEmpty({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`panel ${
        compact
          ? "mt-7 flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7"
          : "mt-4 flex flex-col items-center px-6 py-12 text-center sm:py-16"
      }`}
    >
      <div
        className={
          compact
            ? "flex flex-col items-start gap-4 text-left sm:flex-row sm:items-center sm:gap-5"
            : "flex max-w-md flex-col items-center"
        }
      >
        <span
          className={`grid shrink-0 place-items-center rounded-2xl bg-ice text-fjord ${
            compact ? "h-12 w-12" : "h-16 w-16"
          }`}
        >
          <IglooMark className={compact ? "h-6 w-6" : "h-8 w-8"} />
        </span>

        <div className={compact ? "" : "mt-5"}>
          <h3
            className={
              compact
                ? "text-[1.05rem] font-semibold text-ink"
                : "text-[1.3rem] font-bold tracking-[-0.02em] text-ink"
            }
          >
            {compact ? "First project coming soon." : "No projects yet."}
          </h3>
          <p
            className={`leading-relaxed text-ink-2 ${
              compact
                ? "mt-1.5 text-[0.9rem]"
                : "mt-2 text-[0.95rem]"
            }`}
          >
            New projects show up here when they&apos;re finished. In the
            meantime, GitHub is the place to see what&apos;s in progress.
          </p>
        </div>
      </div>

      <a
        href={siteConfig.githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`btn-secondary btn-sm shrink-0 ${
          compact ? "self-start sm:self-auto" : "mt-6"
        }`}
      >
        <GithubIcon className="h-4 w-4" />
        Visit GitHub
        <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-60" />
      </a>
    </div>
  );
}
