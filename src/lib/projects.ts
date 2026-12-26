import projectsData from "@/content/projects.json";
import {
  getFeaturedProjects,
  getPublicProjects,
  parseProjectsFile,
  type Project,
} from "./project-schema";

/**
 * Build-time project data.
 * `projects.json` is the single source of truth; the /admin/ console writes to it
 * through the GitHub API, and the next site build picks up the change.
 */
export function getAllProjects(): Project[] {
  return parseProjectsFile(projectsData);
}

/** Projects that are visible and have a valid link, in display order. */
export function getVisibleProjects(): Project[] {
  return getPublicProjects(getAllProjects());
}

/** Up to three projects for the home page. */
export function getHomeProjects(): Project[] {
  return getFeaturedProjects(getAllProjects(), 3);
}
