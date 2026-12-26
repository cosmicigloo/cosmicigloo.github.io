import { describe, expect, it } from "vitest";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_UPLOAD_BYTES,
  buildProject,
  createEmptyProjectForm,
  generateProjectId,
  moveProject,
  normalizeProjectUrl,
  projectToFormValues,
  removeProject,
  upsertProject,
  validateProjectForm,
  type ProjectFormValues,
  type ValidatedProjectFields,
} from "./admin";
import type { Project } from "./project-schema";

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: "project-one",
    title: "Project One",
    slug: "project-one",
    description: "A test project.",
    url: "/project-one/",
    tags: [],
    status: "live",
    featured: false,
    visible: true,
    order: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function makeForm(overrides: Partial<ProjectFormValues> = {}): ProjectFormValues {
  return {
    title: "Our Project",
    slug: "our-project",
    description: "A small experiment that made it into orbit.",
    url: "/ourproject",
    repoUrl: "",
    tags: "Next.js, Web app",
    status: "live",
    featured: true,
    visible: true,
    coverImage: "",
    ...overrides,
  };
}

function makeFields(
  overrides: Partial<ValidatedProjectFields> = {},
): ValidatedProjectFields {
  return {
    title: "Our Project",
    slug: "our-project",
    description: "A small experiment that made it into orbit.",
    url: "/ourproject/",
    tags: ["Next.js"],
    status: "live",
    featured: true,
    visible: true,
    ...overrides,
  };
}

describe("form helpers", () => {
  it("creates a sensible empty form", () => {
    expect(createEmptyProjectForm()).toEqual({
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
    });
  });

  it("maps a project into editable form values", () => {
    const project = makeProject({
      repoUrl: "https://github.com/cosmicigloo/ourproject",
      tags: ["Next.js", "Web app"],
      coverImage: "/projects/our-project.png",
      featured: true,
      status: "wip",
    });

    expect(projectToFormValues(project)).toEqual({
      title: project.title,
      slug: project.slug,
      description: project.description,
      url: project.url,
      repoUrl: "https://github.com/cosmicigloo/ourproject",
      tags: "Next.js, Web app",
      status: "wip",
      featured: true,
      visible: true,
      coverImage: "/projects/our-project.png",
    });

    const minimal = projectToFormValues(makeProject());
    expect(minimal.repoUrl).toBe("");
    expect(minimal.coverImage).toBe("");
  });

  it("keeps upload limits in sync", () => {
    expect(MAX_UPLOAD_BYTES).toBe(2.5 * 1024 * 1024);
  });
});

describe("normalizeProjectUrl", () => {
  it("adds a trailing slash to root-relative page paths", () => {
    expect(normalizeProjectUrl("/ourproject")).toBe("/ourproject/");
    expect(normalizeProjectUrl("  /ourproject  ")).toBe("/ourproject/");
    expect(normalizeProjectUrl("/a/b")).toBe("/a/b/");
  });

  it("leaves existing slashes, queries, hashes, files, and full URLs alone", () => {
    expect(normalizeProjectUrl("/ourproject/")).toBe("/ourproject/");
    expect(normalizeProjectUrl("/ourproject?ref=home")).toBe(
      "/ourproject?ref=home",
    );
    expect(normalizeProjectUrl("/ourproject#top")).toBe("/ourproject#top");
    expect(normalizeProjectUrl("/files/report.pdf")).toBe("/files/report.pdf");
    expect(normalizeProjectUrl("https://example.com/thing")).toBe(
      "https://example.com/thing",
    );
  });
});

describe("validateProjectForm", () => {
  it("normalizes a valid form into safe project fields", () => {
    const result = validateProjectForm(makeForm(), []);
    expect(result).toEqual({
      ok: true,
      fields: {
        title: "Our Project",
        slug: "our-project",
        description: "A small experiment that made it into orbit.",
        url: "/ourproject/",
        repoUrl: undefined,
        tags: ["Next.js", "Web app"],
        status: "live",
        featured: true,
        visible: true,
        coverImage: undefined,
      },
    });
  });

  it("trims optional values and keeps valid links", () => {
    const result = validateProjectForm(
      makeForm({
        title: "  Our Project  ",
        url: " /our-project ",
        repoUrl: " https://github.com/cosmicigloo/our-project ",
        tags: " Alpha, alpha, Beta ",
        coverImage: " https://cdn.example/cover.png ",
        featured: false,
        visible: false,
        status: "archived",
      }),
      [],
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.fields).toMatchObject({
      title: "Our Project",
      url: "/our-project/",
      repoUrl: "https://github.com/cosmicigloo/our-project",
      tags: ["Alpha", "Beta"],
      coverImage: "https://cdn.example/cover.png",
      featured: false,
      visible: false,
      status: "archived",
    });
  });

  it("reports every missing required field", () => {
    const result = validateProjectForm(
      makeForm({ title: " ", slug: "", description: "", url: "" }),
      [],
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.title).toBeDefined();
    expect(result.errors.slug).toBeDefined();
    expect(result.errors.description).toBeDefined();
    expect(result.errors.url).toBeDefined();
  });

  it("enforces title and description length limits", () => {
    const result = validateProjectForm(
      makeForm({
        title: "x".repeat(MAX_TITLE_LENGTH + 1),
        description: "y".repeat(MAX_DESCRIPTION_LENGTH + 1),
      }),
      [],
    );

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.title).toMatch(/under 60/);
    expect(result.errors.description).toMatch(/under 280/);
  });

  it("rejects malformed and duplicate slugs but allows keeping your own", () => {
    const existing = [makeProject({ id: "p1", slug: "our-project" })];

    const badFormat = validateProjectForm(makeForm({ slug: "Our Project" }), []);
    expect(badFormat.ok).toBe(false);
    if (!badFormat.ok) {
      expect(badFormat.errors.slug).toMatch(/lowercase letters/);
    }

    const duplicate = validateProjectForm(makeForm(), existing);
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.errors.slug).toMatch(/already uses/);
    }

    const editingSelf = validateProjectForm(makeForm(), existing, "p1");
    expect(editingSelf.ok).toBe(true);
  });

  it("rejects unsafe project links and repo links", () => {
    for (const url of [
      "javascript:alert(1)",
      "ourproject",
      "//evil.example",
      "https://",
    ]) {
      const result = validateProjectForm(makeForm({ url }), []);
      expect(result.ok, `expected ${url} to be rejected`).toBe(false);
      if (!result.ok) expect(result.errors.url).toBeDefined();
    }

    const badRepo = validateProjectForm(
      makeForm({ repoUrl: "github.com/cosmicigloo/our-project" }),
      [],
    );
    expect(badRepo.ok).toBe(false);
    if (!badRepo.ok) expect(badRepo.errors.repoUrl).toBeDefined();
  });

  it("validates tag count and tag length, and cover image links", () => {
    const tooMany = validateProjectForm(
      makeForm({ tags: "a, b, c, d, e, f, g" }),
      [],
    );
    expect(tooMany.ok).toBe(false);
    if (!tooMany.ok) expect(tooMany.errors.tags).toMatch(/at most 6/);

    const tooLong = validateProjectForm(
      makeForm({ tags: "x".repeat(30) }),
      [],
    );
    expect(tooLong.ok).toBe(false);
    if (!tooLong.ok) expect(tooLong.errors.tags).toMatch(/under 24/);

    const badCover = validateProjectForm(
      makeForm({ coverImage: "javascript:alert(1)" }),
      [],
    );
    expect(badCover.ok).toBe(false);
    if (!badCover.ok) expect(badCover.errors.coverImage).toBeDefined();
  });
});

describe("buildProject", () => {
  it("creates a new project with the supplied id and timestamp", () => {
    const project = buildProject(makeFields(), {
      id: "new-id",
      now: "2026-02-02T10:00:00.000Z",
    });

    expect(project).toMatchObject({
      id: "new-id",
      title: "Our Project",
      order: 0,
      createdAt: "2026-02-02T10:00:00.000Z",
      updatedAt: "2026-02-02T10:00:00.000Z",
    });
  });

  it("preserves identity and creation time when editing", () => {
    const existing = makeProject({
      id: "keep-me",
      order: 4,
      createdAt: "2025-12-12T00:00:00.000Z",
      updatedAt: "2025-12-13T00:00:00.000Z",
    });

    const project = buildProject(
      makeFields({ title: "Renamed", url: "/renamed/" }),
      { existing, id: "ignored", now: "2026-02-02T10:00:00.000Z" },
    );

    expect(project).toMatchObject({
      id: "keep-me",
      title: "Renamed",
      url: "/renamed/",
      order: 4,
      createdAt: "2025-12-12T00:00:00.000Z",
      updatedAt: "2026-02-02T10:00:00.000Z",
    });
  });

  it("generates unique-looking ids", () => {
    const first = generateProjectId();
    const second = generateProjectId();
    expect(first.length).toBeGreaterThan(0);
    expect(first).not.toBe(second);
  });
});

describe("project list mutations", () => {
  const ordered = [
    makeProject({ id: "a", slug: "alpha", title: "Alpha", order: 0 }),
    makeProject({ id: "b", slug: "beta", title: "Beta", order: 1 }),
    makeProject({ id: "c", slug: "gamma", title: "Gamma", order: 2 }),
  ];

  it("inserts new projects at the top and reindexes", () => {
    const fresh = makeProject({ id: "new", slug: "new", order: 99 });
    const next = upsertProject(ordered, fresh, true);

    expect(next.map((project) => project.id)).toEqual(["new", "a", "b", "c"]);
    expect(next.map((project) => project.order)).toEqual([0, 1, 2, 3]);
    expect(ordered.map((project) => project.order)).toEqual([0, 1, 2]);
  });

  it("replaces edited projects in place, even from an unsorted list", () => {
    const messy = [ordered[2], ordered[0], ordered[1]];
    const updated = { ...ordered[1], title: "Beta Renamed" };
    const next = upsertProject(messy, updated, false);

    expect(next.map((project) => project.id)).toEqual(["a", "b", "c"]);
    expect(next[1].title).toBe("Beta Renamed");
    expect(next.map((project) => project.order)).toEqual([0, 1, 2]);
  });

  it("moves projects up and down within bounds", () => {
    const movedDown = moveProject(ordered, "a", 1);
    expect(movedDown?.map((project) => project.id)).toEqual(["b", "a", "c"]);
    expect(movedDown?.map((project) => project.order)).toEqual([0, 1, 2]);

    const movedUp = moveProject(ordered, "c", -1);
    expect(movedUp?.map((project) => project.id)).toEqual(["a", "c", "b"]);

    expect(moveProject(ordered, "a", -1)).toBeNull();
    expect(moveProject(ordered, "c", 1)).toBeNull();
    expect(moveProject(ordered, "missing", 1)).toBeNull();
    expect(moveProject([], "a", 1)).toBeNull();
  });

  it("removes projects and reindexes the rest", () => {
    const next = removeProject(ordered, "b");
    expect(next.map((project) => project.id)).toEqual(["a", "c"]);
    expect(next.map((project) => project.order)).toEqual([0, 1]);

    const unchanged = removeProject(ordered, "missing");
    expect(unchanged.map((project) => project.id)).toEqual(["a", "b", "c"]);
  });
});
