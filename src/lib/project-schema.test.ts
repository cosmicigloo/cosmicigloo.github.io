import { describe, expect, it } from "vitest";
import {
  MAX_TAGS,
  MAX_TAG_LENGTH,
  getFeaturedProjects,
  getPublicProjects,
  isExternalUrl,
  isHttpUrl,
  isProjectStatus,
  isRootRelativeUrl,
  isValidCoverImage,
  isValidProjectUrl,
  normalizeTags,
  parseProjectsFile,
  reindexProjects,
  serializeProjectsFile,
  slugify,
  sortProjects,
  type Project,
} from "./project-schema";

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

describe("URL helpers", () => {
  it("accepts only http(s) URLs", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("http://example.com/path?x=1")).toBe(true);
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("mailto:hello@example.com")).toBe(false);
    expect(isHttpUrl("ftp://example.com")).toBe(false);
    expect(isHttpUrl("/ourproject/")).toBe(false);
    expect(isHttpUrl("")).toBe(false);
  });

  it("accepts only safe root-relative paths", () => {
    expect(isRootRelativeUrl("/ourproject/")).toBe(true);
    expect(isRootRelativeUrl("/projects/cover.webp")).toBe(true);
    expect(isRootRelativeUrl("/")).toBe(true);
    expect(isRootRelativeUrl("//evil.example")).toBe(false);
    expect(isRootRelativeUrl("/has space/")).toBe(false);
    expect(isRootRelativeUrl("/has\\backslash")).toBe(false);
    expect(isRootRelativeUrl("relative/path")).toBe(false);
    expect(isRootRelativeUrl("https://example.com")).toBe(false);
  });

  it("validates project links and cover images", () => {
    expect(isValidProjectUrl("https://example.com")).toBe(true);
    expect(isValidProjectUrl("/ourproject/")).toBe(true);
    expect(isValidProjectUrl("//evil.example")).toBe(false);
    expect(isValidProjectUrl("javascript:alert(1)")).toBe(false);
    expect(isValidCoverImage("https://cdn.example/cover.png")).toBe(true);
    expect(isValidCoverImage("/projects/cover.webp")).toBe(true);
    expect(isValidCoverImage("javascript:alert(1)")).toBe(false);
  });

  it("identifies external URLs", () => {
    expect(isExternalUrl("https://example.com")).toBe(true);
    expect(isExternalUrl("/ourproject/")).toBe(false);
  });

  it("recognizes project statuses", () => {
    expect(isProjectStatus("live")).toBe(true);
    expect(isProjectStatus("wip")).toBe(true);
    expect(isProjectStatus("archived")).toBe(true);
    expect(isProjectStatus("shipped")).toBe(false);
    expect(isProjectStatus(null)).toBe(false);
  });
});

describe("slugify", () => {
  it("creates lowercase hyphenated slugs", () => {
    expect(slugify("Our Project!")).toBe("our-project");
    expect(slugify("  Cosmic  Igloo  ")).toBe("cosmic-igloo");
    expect(slugify("Café Déjà Vu")).toBe("cafe-deja-vu");
    expect(slugify("Don't Stop")).toBe("dont-stop");
    expect(slugify("--Hello--World--")).toBe("hello-world");
  });

  it("returns an empty string when nothing usable remains", () => {
    expect(slugify("!!!")).toBe("");
    expect(slugify("")).toBe("");
  });

  it("caps length at 60 characters without a trailing hyphen", () => {
    const slug = slugify("a".repeat(59) + " bbbbb");
    expect(slug.length).toBeLessThanOrEqual(60);
    expect(slug.endsWith("-")).toBe(false);
  });
});

describe("normalizeTags", () => {
  it("trims, removes blanks, and dedupes case-insensitively", () => {
    expect(normalizeTags(["  Next.js ", "next.js", "Web App", ""])).toEqual([
      "Next.js",
      "Web App",
    ]);
  });

  it("accepts comma-separated strings and ignores non-string entries", () => {
    expect(normalizeTags("React, Tools , react, , AI")).toEqual([
      "React",
      "Tools",
      "AI",
    ]);
    expect(normalizeTags([42, "Valid", null])).toEqual(["Valid"]);
    expect(normalizeTags(undefined)).toEqual([]);
  });

  it("enforces count and length limits", () => {
    const many = Array.from({ length: MAX_TAGS + 4 }, (_, index) => `tag-${index}`);
    expect(normalizeTags(many)).toHaveLength(MAX_TAGS);

    const long = normalizeTags(["x".repeat(MAX_TAG_LENGTH + 10)]);
    expect(long[0]).toHaveLength(MAX_TAG_LENGTH);
  });
});

describe("parseProjectsFile", () => {
  it("throws when the file has an unexpected shape", () => {
    expect(() => parseProjectsFile(null)).toThrow(/projects/);
    expect(() => parseProjectsFile({ projects: "nope" })).toThrow(/projects/);
    expect(() => parseProjectsFile("[]")).toThrow(/projects/);
  });

  it("accepts an empty projects array", () => {
    expect(parseProjectsFile({ projects: [] })).toEqual([]);
  });

  it("normalizes defaults and preserves editable invalid URLs", () => {
    const projects = parseProjectsFile({
      projects: [
        {
          title: "Our Project",
          url: "not a url",
        },
      ],
    });

    expect(projects).toHaveLength(1);
    expect(projects[0]).toMatchObject({
      title: "Our Project",
      slug: "our-project",
      description: "",
      url: "not a url",
      tags: [],
      status: "live",
      featured: false,
      visible: true,
      order: 0,
    });
    expect(projects[0].repoUrl).toBeUndefined();
    expect(projects[0].coverImage).toBeUndefined();
  });

  it("sorts by order then title, ignores non-objects, and dedupes ids", () => {
    const projects = parseProjectsFile({
      projects: [
        null,
        "nope",
        { id: "same", title: "Zeta", order: 2, status: "wip" },
        { id: "dup", title: "Alpha", order: 2, visible: false },
        { id: "dup", title: "Beta", order: 0 },
      ],
    });

    expect(projects.map((project) => project.title)).toEqual([
      "Beta",
      "Alpha",
      "Zeta",
    ]);
    expect(new Set(projects.map((project) => project.id)).size).toBe(3);
    expect(projects[1].visible).toBe(false);
    expect(projects[2].status).toBe("wip");
  });

  it("supports a top-level array and falls back on bad values", () => {
    const projects = parseProjectsFile([
      {
        title: "Array Project",
        slug: "!!!",
        status: "unknown",
        order: Number.NaN,
        tags: ["One", "one", "Two"],
        createdAt: 123,
      },
    ]);

    expect(projects[0]).toMatchObject({
      title: "Array Project",
      slug: "project-1",
      status: "live",
      order: 0,
      tags: ["One", "Two"],
      createdAt: "",
    });
  });
});

describe("serialization and ordering", () => {
  it("serializes a reindexed, pretty-printed object with a trailing newline", () => {
    const text = serializeProjectsFile([
      makeProject({ id: "b", order: 7 }),
      makeProject({ id: "a", order: 3 }),
    ]);
    const parsed = JSON.parse(text) as { projects: Project[] };

    expect(text.endsWith("\n")).toBe(true);
    expect(parsed.projects.map((project) => project.id)).toEqual(["b", "a"]);
    expect(parsed.projects.map((project) => project.order)).toEqual([0, 1]);
  });

  it("does not mutate the input arrays", () => {
    const projects = [
      makeProject({ id: "late", order: 5 }),
      makeProject({ id: "early", order: 1 }),
    ];
    const sorted = sortProjects(projects);
    const reindexed = reindexProjects(sorted);

    expect(projects.map((project) => project.id)).toEqual(["late", "early"]);
    expect(sorted.map((project) => project.id)).toEqual(["early", "late"]);
    expect(reindexed.map((project) => project.order)).toEqual([0, 1]);
    expect(projects[0].order).toBe(5);
  });
});

describe("public project selection", () => {
  it("excludes hidden projects and unsafe links, keeping display order", () => {
    const projects = [
      makeProject({ id: "hidden", visible: false }),
      makeProject({ id: "unsafe", url: "javascript:alert(1)", order: 1 }),
      makeProject({ id: "b", order: 2 }),
      makeProject({ id: "a", order: 2, title: "Alpha" }),
    ];

    expect(getPublicProjects(projects).map((project) => project.id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("picks featured projects first and respects the limit", () => {
    const projects = [
      makeProject({ id: "p1", featured: true, order: 0 }),
      makeProject({ id: "p2", featured: false, order: 1 }),
      makeProject({ id: "p3", featured: true, order: 2 }),
      makeProject({ id: "p4", featured: true, order: 3 }),
      makeProject({ id: "p5", featured: true, order: 4 }),
    ];

    expect(getFeaturedProjects(projects).map((project) => project.id)).toEqual([
      "p1",
      "p3",
      "p4",
    ]);
    expect(
      getFeaturedProjects(projects, 2).map((project) => project.id),
    ).toEqual(["p1", "p3"]);
  });

  it("falls back to the first public projects when nothing is featured", () => {
    const projects = [
      makeProject({ id: "hidden", featured: true, visible: false }),
      makeProject({ id: "p1", order: 0 }),
      makeProject({ id: "p2", order: 1 }),
    ];

    expect(getFeaturedProjects(projects).map((project) => project.id)).toEqual([
      "p1",
      "p2",
    ]);
  });

  it("returns an empty list when there are no public projects", () => {
    expect(getFeaturedProjects([])).toEqual([]);
    expect(
      getFeaturedProjects([makeProject({ visible: false, featured: true })]),
    ).toEqual([]);
  });
});
