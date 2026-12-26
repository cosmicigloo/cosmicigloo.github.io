"use client";

import { useState } from "react";
import { ProjectList } from "@/components/project-list";
import {
  PROJECT_STATUSES,
  STATUS_META,
  type Project,
  type ProjectStatus,
} from "@/lib/project-schema";

type Filter = "all" | ProjectStatus;

export function ProjectsExplorer({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  if (projects.length <= 1) {
    return <ProjectList projects={projects} />;
  }

  const counts = projects.reduce<Record<ProjectStatus, number>>(
    (totals, project) => {
      totals[project.status] += 1;
      return totals;
    },
    { live: 0, wip: 0, archived: 0 },
  );

  const tabs: Array<{ value: Filter; label: string; count: number }> = [
    { value: "all", label: "All", count: projects.length },
    ...PROJECT_STATUSES.filter((status) => counts[status] > 0).map(
      (status) => ({
        value: status,
        label: STATUS_META[status].label,
        count: counts[status],
      }),
    ),
  ];

  const trimmedQuery = query.trim().toLowerCase();
  const visible = projects.filter((project) => {
    const matchesStatus = filter === "all" || project.status === filter;
    if (!matchesStatus) return false;
    if (!trimmedQuery) return true;
    const haystack = [
      project.title,
      project.description,
      project.tags.join(" "),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(trimmedQuery);
  });

  const isFiltered = filter !== "all" || trimmedQuery.length > 0;

  const clearFilters = () => {
    setFilter("all");
    setQuery("");
  };

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
        <div
          className="filter-bar"
          role="group"
          aria-label="Filter projects by status"
        >
          {tabs.map((tab) => {
            const active = filter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(tab.value)}
                className={`filter-tab ${active ? "filter-tab-active" : ""}`}
              >
                {tab.label}
                <span className="filter-count">{tab.count}</span>
              </button>
            );
          })}
        </div>

        {projects.length > 3 ? (
          <div className="sm:w-60">
            <label htmlFor="projects-search" className="sr-only">
              Search projects
            </label>
            <input
              id="projects-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects…"
              className="form-input form-input-sm"
              autoComplete="off"
            />
          </div>
        ) : null}
      </div>

      <p className="mt-5 text-[0.82rem] text-ink-3" aria-live="polite">
        {isFiltered
          ? `Showing ${visible.length} of ${projects.length} ${
              projects.length === 1 ? "project" : "projects"
            }`
          : `${projects.length} ${
              projects.length === 1 ? "project" : "projects"
            } in total`}
      </p>

      {visible.length > 0 ? (
        <ProjectList projects={visible} className="mt-4" />
      ) : (
        <div className="panel mt-4 flex flex-col items-center px-6 py-12 text-center">
          <p className="text-[1.05rem] font-semibold text-ink">
            Nothing matches that.
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-2">
            Try a different word, or clear the filters to see everything again.
          </p>
          <button
            type="button"
            className="btn-secondary btn-sm mt-5"
            onClick={clearFilters}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
