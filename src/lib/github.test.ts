import { afterEach, describe, expect, it, vi } from "vitest";
import { siteConfig } from "@/content/site";
import {
  ALLOWED_IMAGE_TYPES,
  GitHubApiError,
  base64ToBytes,
  base64ToUtf8,
  bytesToBase64,
  commitProjectsFile,
  describeGitHubError,
  fetchProjectsFile,
  uploadCoverImage,
  utf8ToBase64,
  verifyOwnerToken,
} from "./github";
import {
  parseProjectsFile,
  serializeProjectsFile,
  type Project,
} from "./project-schema";

function makeProject(overrides: Partial<Project> = {}): Project {
  return {
    id: "project-one",
    title: "Project One",
    slug: "project-one",
    description: "A test project.",
    url: "/project-one/",
    tags: ["Test"],
    status: "live",
    featured: true,
    visible: true,
    order: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function stubFetch(...responses: Response[]) {
  const fetchMock = vi.fn();
  for (const response of responses) {
    fetchMock.mockResolvedValueOnce(response);
  }
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

function okUser() {
  return jsonResponse({
    login: "cosmicigloo",
    avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
    html_url: "https://github.com/cosmicigloo",
  });
}

function okRepo(permissions: Record<string, boolean> = { push: true }) {
  return jsonResponse({
    full_name: "cosmicigloo/cosmicigloo.github.io",
    html_url: "https://github.com/cosmicigloo/cosmicigloo.github.io",
    permissions,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("base64 helpers", () => {
  it("round-trips ASCII, UTF-8, and wrapped base64 text", () => {
    const text = "CosmicIgloo — ❄️ “orbits” & <launch>\n".repeat(4);
    const encoded = utf8ToBase64(text);
    expect(base64ToUtf8(encoded)).toBe(text);

    // GitHub's contents API wraps base64 at 60 characters.
    const wrapped = encoded.replace(/(.{20})/g, "$1\n");
    expect(base64ToUtf8(wrapped)).toBe(text);
  });

  it("round-trips arbitrary binary data across chunk boundaries", () => {
    const bytes = new Uint8Array(70_000);
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = (index * 37) % 256;
    }

    const encoded = bytesToBase64(bytes);
    const decoded = base64ToBytes(encoded);

    expect(decoded).toHaveLength(bytes.length);
    expect(Array.from(decoded.subarray(0, 32))).toEqual(
      Array.from(bytes.subarray(0, 32)),
    );
    expect(Array.from(decoded.subarray(-32))).toEqual(
      Array.from(bytes.subarray(-32)),
    );
  });

  it("only allows raster image types", () => {
    expect(Object.keys(ALLOWED_IMAGE_TYPES).sort()).toEqual([
      "image/avif",
      "image/gif",
      "image/jpeg",
      "image/png",
      "image/webp",
    ]);
    expect(ALLOWED_IMAGE_TYPES["image/svg+xml"]).toBeUndefined();
  });
});

describe("describeGitHubError", () => {
  it("gives friendly messages for auth and rate-limit errors", () => {
    expect(
      describeGitHubError(new GitHubApiError("Bad credentials", 401)),
    ).toMatch(/expired or revoked/);
    expect(
      describeGitHubError(
        new GitHubApiError("API rate limit exceeded", 403),
      ),
    ).toMatch(/rate limit/);
    expect(
      describeGitHubError(new GitHubApiError("Repository not found", 404)),
    ).toBe("Repository not found");
  });

  it("handles plain errors and unknown values", () => {
    expect(describeGitHubError(new Error("Network down"))).toBe("Network down");
    expect(describeGitHubError("weird")).toMatch(/Something went wrong/);
    expect(describeGitHubError(null)).toMatch(/Something went wrong/);
  });
});

describe("verifyOwnerToken", () => {
  it("verifies the owner login and write access", async () => {
    const fetchMock = stubFetch(okUser(), okRepo());

    const identity = await verifyOwnerToken("github_pat_test");

    expect(identity).toEqual({
      login: "cosmicigloo",
      avatarUrl: "https://avatars.githubusercontent.com/u/1?v=4",
      profileUrl: "https://github.com/cosmicigloo",
      repoUrl: "https://github.com/cosmicigloo/cosmicigloo.github.io",
    });

    const [userUrl, userInit] = fetchMock.mock.calls[0];
    expect(userUrl).toBe("https://api.github.com/user");
    expect(userInit.headers.Authorization).toBe("Bearer github_pat_test");
    expect(userInit.headers["X-GitHub-Api-Version"]).toBe("2022-11-28");

    const [repoUrl] = fetchMock.mock.calls[1];
    expect(repoUrl).toBe(
      `https://api.github.com/repos/${siteConfig.username}/${siteConfig.repo}`,
    );
  });

  it("accepts a case-insensitive owner login", async () => {
    stubFetch(
      jsonResponse({
        login: "CosmicIgloo",
        avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
        html_url: "https://github.com/cosmicigloo",
      }),
      okRepo(),
    );

    await expect(verifyOwnerToken("token")).resolves.toMatchObject({
      login: "CosmicIgloo",
    });
  });

  it("rejects tokens that belong to another account", async () => {
    const fetchMock = stubFetch(
      jsonResponse({
        login: "someone-else",
        avatar_url: "https://avatars.githubusercontent.com/u/2?v=4",
        html_url: "https://github.com/someone-else",
      }),
    );

    await expect(verifyOwnerToken("token")).rejects.toThrow(
      /belongs to @someone-else.*@cosmicigloo/,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("explains when the token cannot see the repository", async () => {
    stubFetch(okUser(), jsonResponse({ message: "Not Found" }, 404));

    await expect(verifyOwnerToken("token")).rejects.toThrow(
      new RegExp(`can't access ${siteConfig.username}/${siteConfig.repo}`),
    );
  });

  it("rejects tokens without write permission", async () => {
    stubFetch(okUser(), okRepo({ push: false, pull: true }));

    await expect(verifyOwnerToken("token")).rejects.toThrow(
      /can't write to it.*Contents: Read and write/,
    );
  });

  it("surfaces 401 responses and network failures", async () => {
    stubFetch(jsonResponse({ message: "Bad credentials" }, 401));
    await expect(verifyOwnerToken("bad")).rejects.toMatchObject({
      name: "GitHubApiError",
      status: 401,
    });

    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new TypeError("Failed to fetch")),
    );
    await expect(verifyOwnerToken("any")).rejects.toMatchObject({
      status: 0,
    });
  });
});

describe("fetchProjectsFile", () => {
  it("loads and decodes projects.json from main", async () => {
    const projects = [
      makeProject({ id: "a", order: 0, slug: "alpha", title: "Alpha" }),
      makeProject({ id: "b", order: 1 }),
    ];
    const content = utf8ToBase64(serializeProjectsFile(projects)).replace(
      /(.{60})/g,
      "$1\n",
    );
    const fetchMock = stubFetch(
      jsonResponse({
        type: "file",
        encoding: "base64",
        content,
        sha: "file-sha-1",
        path: siteConfig.projectsPath,
      }),
    );

    const snapshot = await fetchProjectsFile("token");

    expect(snapshot.sha).toBe("file-sha-1");
    expect(snapshot.projects.map((project) => project.id)).toEqual(["a", "b"]);

    const [url] = fetchMock.mock.calls[0];
    expect(url).toBe(
      `https://api.github.com/repos/${siteConfig.username}/${siteConfig.repo}/contents/${siteConfig.projectsPath}?ref=${siteConfig.branch}`,
    );
  });

  it("reports invalid JSON and unexpected file shapes", async () => {
    stubFetch(
      jsonResponse({
        type: "file",
        content: utf8ToBase64("{ not json"),
        sha: "sha",
      }),
    );
    await expect(fetchProjectsFile("token")).rejects.toThrow(/invalid JSON/);

    stubFetch(jsonResponse([]));
    await expect(fetchProjectsFile("token")).rejects.toThrow(
      /Couldn't read/,
    );

    stubFetch(
      jsonResponse({
        type: "file",
        content: utf8ToBase64(JSON.stringify({ nope: true })),
        sha: "sha",
      }),
    );
    await expect(fetchProjectsFile("token")).rejects.toMatchObject({
      status: 422,
    });
  });
});

describe("commitProjectsFile", () => {
  it("PUTs the serialized file with the current sha", async () => {
    const projects = [
      makeProject({ id: "a", order: 0 }),
      makeProject({ id: "b", order: 1, slug: "beta", title: "Beta" }),
    ];
    const fetchMock = stubFetch(
      jsonResponse(
        {
          content: { sha: "new-sha", path: siteConfig.projectsPath },
          commit: { sha: "commit-sha", html_url: "https://github.com/c/1" },
        },
        200,
      ),
    );

    const result = await commitProjectsFile(
      "token",
      projects,
      "old-sha",
      "feat: add project",
    );

    expect(result).toEqual({
      sha: "new-sha",
      commitUrl: "https://github.com/c/1",
    });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      `https://api.github.com/repos/${siteConfig.username}/${siteConfig.repo}/contents/${siteConfig.projectsPath}`,
    );
    expect(init.method).toBe("PUT");
    expect(init.headers["Content-Type"]).toBe("application/json");

    const body = JSON.parse(init.body as string) as {
      message: string;
      content: string;
      sha: string;
      branch: string;
    };
    expect(body.message).toBe("feat: add project");
    expect(body.sha).toBe("old-sha");
    expect(body.branch).toBe(siteConfig.branch);
    expect(base64ToUtf8(body.content)).toBe(serializeProjectsFile(projects));
    expect(parseProjectsFile(JSON.parse(base64ToUtf8(body.content)))).toEqual(
      projects,
    );
  });

  it("turns merge conflicts into an actionable message", async () => {
    stubFetch(jsonResponse({ message: "sha does not match" }, 409));

    await expect(
      commitProjectsFile("token", [], "stale-sha", "msg"),
    ).rejects.toMatchObject({
      status: 409,
      message: expect.stringMatching(/changed on GitHub.*Sync/),
    });
  });

  it("fails clearly when GitHub omits the new content sha", async () => {
    stubFetch(
      jsonResponse({
        content: null,
        commit: { sha: "commit-sha", html_url: "https://github.com/c/1" },
      }),
    );

    await expect(
      commitProjectsFile("token", [], "sha", "msg"),
    ).rejects.toMatchObject({ status: 500 });
  });
});

describe("uploadCoverImage", () => {
  it("uploads raster images under public/projects and returns the site path", async () => {
    const file = new File([new Uint8Array([1, 2, 3, 4])], "cover.png", {
      type: "image/png",
    });
    const uploadPath =
      /\/contents\/(public\/projects\/our-project-[a-z0-9]+-[a-z0-9]+\.png)$/;
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body)) as { content: string };
      expect(base64ToBytes(body.content)).toEqual(
        new Uint8Array([1, 2, 3, 4]),
      );
      const match = url.match(uploadPath);
      expect(match).not.toBeNull();
      return jsonResponse({
        content: { path: match?.[1] ?? "", sha: "blob-sha" },
        commit: { sha: "commit-sha", html_url: "https://github.com/c/2" },
      });
    });
    vi.stubGlobal("fetch", fetchMock);

    const path = await uploadCoverImage("token", file, "our-project");

    expect(path).toMatch(
      /^\/projects\/our-project-[a-z0-9]+-[a-z0-9]+\.png$/,
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      `https://api.github.com/repos/${siteConfig.username}/${siteConfig.repo}/contents/${uploadPath.exec(url)?.[1] ?? ""}`,
    );
    expect(init?.method).toBe("PUT");

    const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
    expect(body.branch).toBe(siteConfig.branch);
    expect(body.message).toMatch(/upload cover for our-project/);
    expect(body).not.toHaveProperty("sha");
  });

  it("rejects SVG and unknown image types without calling GitHub", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const svg = new File(["<svg></svg>"], "cover.svg", {
      type: "image/svg+xml",
    });
    await expect(uploadCoverImage("token", svg, "our-project")).rejects.toMatchObject(
      { status: 415 },
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails when GitHub does not confirm the upload path", async () => {
    const file = new File([new Uint8Array([9])], "cover.webp", {
      type: "image/webp",
    });
    stubFetch(
      jsonResponse({
        content: null,
        commit: { sha: "commit-sha", html_url: "https://github.com/c/3" },
      }),
    );

    await expect(uploadCoverImage("token", file, "test")).rejects.toMatchObject(
      { status: 500 },
    );
  });
});
