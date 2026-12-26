export const PROJECT_STATUSES = ["live", "wip", "archived"] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface Project {
  id: string;
  title: string;
  slug: string;
  description: string;
  /** Either an https:// URL or a root-relative path such as /ourproject/. */
  url: string;
  repoUrl?: string;
  tags: string[];
  status: ProjectStatus;
  featured: boolean;
  visible: boolean;
  /** An https:// URL or a root-relative path under /public, e.g. /projects/cover.webp. */
  coverImage?: string;
  order: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ProjectsFile {
  projects: Project[];
}

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; hint: string }
> = {
  live: { label: "Live", hint: "Out in the world." },
  wip: { label: "In progress", hint: "Still being shaped." },
  archived: { label: "Archived", hint: "Kept for the record." },
};

export const MAX_TAGS = 6;
export const MAX_TAG_LENGTH = 24;

export function isProjectStatus(value: unknown): value is ProjectStatus {
  return (
    typeof value === "string" &&
    (PROJECT_STATUSES as readonly string[]).includes(value)
  );
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isRootRelativeUrl(value: string): boolean {
  return (
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !/[\s\\]/.test(value)
  );
}

/** Project links may leave the site (https://…) or point at a project sub-site (/ourproject/). */
export function isValidProjectUrl(value: string): boolean {
  return isHttpUrl(value) || isRootRelativeUrl(value);
}

/** Cover images may be remote URLs or files committed under /public. */
export function isValidCoverImage(value: string): boolean {
  return isHttpUrl(value) || isRootRelativeUrl(value);
}

export function isExternalUrl(value: string): boolean {
  return isHttpUrl(value);
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

export function normalizeTags(value: unknown): string[] {
  const raw = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : [];

  const seen = new Set<string>();
  const tags: string[] = [];

  for (const item of raw) {
    if (typeof item !== "string") continue;
    const tag = item.trim().replace(/\s+/g, " ").slice(0, MAX_TAG_LENGTH);
    if (!tag) continue;
    const key = tag.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    tags.push(tag);
    if (tags.length >= MAX_TAGS) break;
  }

  return tags;
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asOptionalString(value: unknown): string | undefined {
  const text = asString(value);
  return text || undefined;
}

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function normalizeProject(raw: Record<string, unknown>, index: number): Project {
  const title = asString(raw.title) || "Untitled project";
  const slug = slugify(asString(raw.slug) || title) || `project-${index + 1}`;
  const order = typeof raw.order === "number" && Number.isFinite(raw.order)
    ? raw.order
    : index;

  return {
    id: asString(raw.id) || `project-${index + 1}-${slug}`,
    title,
    slug,
    description: asString(raw.description),
    url: asString(raw.url),
    repoUrl: asOptionalString(raw.repoUrl),
    tags: normalizeTags(raw.tags),
    status: isProjectStatus(raw.status) ? raw.status : "live",
    featured: asBoolean(raw.featured, false),
    visible: asBoolean(raw.visible, true),
    coverImage: asOptionalString(raw.coverImage),
    order,
    createdAt: asString(raw.createdAt),
    updatedAt: asOptionalString(raw.updatedAt),
  };
}

/**
 * Turn untrusted JSON (from the repo or the admin editor) into a safe, predictable list.
 * Invalid URLs are preserved as text so the owner can fix them in the editor;
 * public-facing helpers below exclude anything that isn't safe to link to.
 */
export function parseProjectsFile(data: unknown): Project[] {
  const rawProjects = Array.isArray(data)
    ? data
    : data && typeof data === "object" && Array.isArray((data as { projects?: unknown }).projects)
      ? (data as { projects: unknown[] }).projects
      : null;

  if (!rawProjects) {
    throw new Error('Expected a JSON object with a "projects" array.');
  }

  const seenIds = new Set<string>();

  const projects = rawProjects
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item) && typeof item === "object" && !Array.isArray(item),
    )
    .map((item, index) => {
      const project = normalizeProject(item, index);
      let id = project.id;
      let suffix = 2;
      while (seenIds.has(id)) {
        id = `${project.id}-${suffix}`;
        suffix += 1;
      }
      seenIds.add(id);
      return { ...project, id };
    });

  return sortProjects(projects);
}

export function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort(
    (a, b) =>
      a.order - b.order ||
      a.title.localeCompare(b.title, "en", { sensitivity: "base" }),
  );
}

/** Re-number a list to 0…n-1 in its current order. */
export function reindexProjects(projects: Project[]): Project[] {
  return projects.map((project, index) => ({ ...project, order: index }));
}

export function serializeProjectsFile(projects: Project[]): string {
  const file: ProjectsFile = { projects: reindexProjects(projects) };
  return `${JSON.stringify(file, null, 2)}\n`;
}

/** Visible projects that have a safe link, in display order. */
export function getPublicProjects(projects: Project[]): Project[] {
  return sortProjects(projects).filter(
    (project) => project.visible && isValidProjectUrl(project.url),
  );
}

/**
 * Home page selection: up to `limit` featured projects.
 * If nothing is marked as featured yet, fall back to the first few public projects.
 */
export function getFeaturedProjects(projects: Project[], limit = 3): Project[] {
  const publicProjects = getPublicProjects(projects);
  const featured = publicProjects.filter((project) => project.featured);
  return (featured.length > 0 ? featured : publicProjects).slice(0, limit);
}
