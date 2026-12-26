import {
  MAX_TAGS,
  MAX_TAG_LENGTH,
  isHttpUrl,
  isProjectStatus,
  isRootRelativeUrl,
  isValidCoverImage,
  normalizeTags,
  reindexProjects,
  slugify,
  sortProjects,
  type Project,
  type ProjectStatus,
} from "./project-schema";

export interface ProjectFormValues {
  title: string;
  slug: string;
  description: string;
  url: string;
  repoUrl: string;
  tags: string;
  status: ProjectStatus;
  featured: boolean;
  visible: boolean;
  coverImage: string;
}

export type ProjectFormErrors = Partial<
  Record<keyof ProjectFormValues, string>
>;

export interface ValidatedProjectFields {
  title: string;
  slug: string;
  description: string;
  url: string;
  repoUrl?: string;
  tags: string[];
  status: ProjectStatus;
  featured: boolean;
  visible: boolean;
  coverImage?: string;
}

export type ProjectValidationResult =
  | { ok: true; fields: ValidatedProjectFields }
  | { ok: false; errors: ProjectFormErrors };

export const MAX_TITLE_LENGTH = 60;
export const MAX_DESCRIPTION_LENGTH = 280;
export const MAX_UPLOAD_BYTES = 2.5 * 1024 * 1024;

export function createEmptyProjectForm(): ProjectFormValues {
  return {
    title: "",
    slug: "",
    description: "",
    url: "",
    repoUrl: "",
    tags: "",
    status: "live",
    featured: true,
    visible: true,
    coverImage: "",
  };
}

export function projectToFormValues(project: Project): ProjectFormValues {
  return {
    title: project.title,
    slug: project.slug,
    description: project.description,
    url: project.url,
    repoUrl: project.repoUrl ?? "",
    tags: project.tags.join(", "),
    status: project.status,
    featured: project.featured,
    visible: project.visible,
    coverImage: project.coverImage ?? "",
  };
}

/** `/ourproject` → `/ourproject/`; absolute URLs are left as typed. */
export function normalizeProjectUrl(value: string): string {
  const trimmed = value.trim();
  if (!isRootRelativeUrl(trimmed)) return trimmed;
  if (trimmed.endsWith("/") || trimmed.includes("?") || trimmed.includes("#")) {
    return trimmed;
  }
  const lastSegment = trimmed.split("/").pop() ?? "";
  return lastSegment.includes(".") ? trimmed : `${trimmed}/`;
}

export function validateProjectForm(
  values: ProjectFormValues,
  projects: Project[],
  editingId?: string,
): ProjectValidationResult {
  const errors: ProjectFormErrors = {};

  const title = values.title.trim();
  if (!title) {
    errors.title = "Give the project a title.";
  } else if (title.length > MAX_TITLE_LENGTH) {
    errors.title = `Keep the title under ${MAX_TITLE_LENGTH} characters.`;
  }

  const rawSlug = values.slug.trim();
  const slug = slugify(rawSlug);
  if (!rawSlug) {
    errors.slug = "Add a short slug, like our-project.";
  } else if (slug !== rawSlug) {
    errors.slug = "Use lowercase letters, numbers, and single hyphens only.";
  } else if (projects.some((p) => p.slug === slug && p.id !== editingId)) {
    errors.slug = "Another project already uses this slug.";
  }

  const description = values.description.trim();
  if (!description) {
    errors.description = "Write a short description for the project card.";
  } else if (description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Keep the description under ${MAX_DESCRIPTION_LENGTH} characters (${description.length} now).`;
  }

  const rawUrl = values.url.trim();
  const url = normalizeProjectUrl(rawUrl);
  if (!rawUrl) {
    errors.url = "Add the project's link.";
  } else if (!isRootRelativeUrl(url) && !isHttpUrl(url)) {
    errors.url =
      "Use a full https:// link or a path that starts with a single slash, like /ourproject/.";
  }

  const repoUrl = values.repoUrl.trim();
  if (repoUrl && !isHttpUrl(repoUrl)) {
    errors.repoUrl = "Use a full https:// link (or leave this empty).";
  }

  const rawTags = values.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
  if (rawTags.length > MAX_TAGS) {
    errors.tags = `Use at most ${MAX_TAGS} tags.`;
  } else if (rawTags.some((tag) => tag.length > MAX_TAG_LENGTH)) {
    errors.tags = `Keep each tag under ${MAX_TAG_LENGTH} characters.`;
  }
  const tags = normalizeTags(rawTags);

  if (!isProjectStatus(values.status)) {
    errors.status = "Pick a valid status.";
  }

  const coverImage = values.coverImage.trim();
  if (coverImage && !isValidCoverImage(coverImage)) {
    errors.coverImage =
      "Use a full https:// image URL, or upload a file below.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    fields: {
      title,
      slug,
      description,
      url,
      repoUrl: repoUrl || undefined,
      tags,
      status: values.status,
      featured: values.featured,
      visible: values.visible,
      coverImage: coverImage || undefined,
    },
  };
}

/** Build a complete Project from validated form fields. */
export function buildProject(
  fields: ValidatedProjectFields,
  options: {
    existing?: Project;
    id?: string;
    now?: string;
  } = {},
): Project {
  const now = options.now ?? new Date().toISOString();
  const existing = options.existing;

  return {
    id: existing?.id ?? options.id ?? `project-${Date.now()}`,
    ...fields,
    order: existing?.order ?? 0,
    createdAt: existing?.createdAt || now,
    updatedAt: now,
  };
}

/** Insert a new project at the top, or replace an existing one in place. */
export function upsertProject(
  projects: Project[],
  project: Project,
  isNew: boolean,
): Project[] {
  const sorted = sortProjects(projects);
  const next = isNew
    ? [project, ...sorted]
    : sorted.map((item) => (item.id === project.id ? project : item));
  return reindexProjects(next);
}

export function moveProject(
  projects: Project[],
  id: string,
  direction: -1 | 1,
): Project[] | null {
  const sorted = sortProjects(projects);
  const index = sorted.findIndex((project) => project.id === id);
  const target = index + direction;
  if (index === -1 || target < 0 || target >= sorted.length) return null;

  const next = [...sorted];
  [next[index], next[target]] = [next[target], next[index]];
  return reindexProjects(next);
}

export function removeProject(projects: Project[], id: string): Project[] {
  return reindexProjects(projects.filter((project) => project.id !== id));
}

export function generateProjectId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `project-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
