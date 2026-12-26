import { siteConfig } from "@/content/site";
import {
  parseProjectsFile,
  serializeProjectsFile,
  type Project,
} from "./project-schema";

const API_ROOT = "https://api.github.com";
const OWNER = siteConfig.username;
const REPO = siteConfig.repo;
const BRANCH = siteConfig.branch;
const PROJECTS_PATH = siteConfig.projectsPath;

export const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};

export class GitHubApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
  }
}

interface GitHubUser {
  login: string;
  avatar_url: string;
  html_url: string;
}

interface GitHubRepo {
  full_name: string;
  html_url: string;
  permissions?: {
    admin?: boolean;
    maintain?: boolean;
    push?: boolean;
    triage?: boolean;
    pull?: boolean;
  };
}

interface GitHubContent {
  type: string;
  encoding?: string;
  content?: string;
  sha: string;
  path: string;
}

interface GitHubPutContentResponse {
  content: { sha: string; path: string; html_url?: string } | null;
  commit: { sha: string; html_url: string };
}

export interface OwnerIdentity {
  login: string;
  avatarUrl: string;
  profileUrl: string;
  repoUrl: string;
}

export interface ProjectsSnapshot {
  projects: Project[];
  sha: string;
}

export interface CommitResult {
  sha: string;
  commitUrl: string;
}

function encodeRepoPath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}

async function githubRequest<T>(
  token: string,
  endpoint: string,
  init: RequestInit = {},
): Promise<T> {
  const url = endpoint.startsWith("http") ? endpoint : `${API_ROOT}${endpoint}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new GitHubApiError(
      "Couldn't reach GitHub. Check your internet connection and try again.",
      0,
    );
  }

  if (!response.ok) {
    let message = `GitHub request failed (HTTP ${response.status}).`;
    try {
      const body = (await response.json()) as { message?: unknown };
      if (typeof body.message === "string" && body.message.trim()) {
        message = body.message;
      }
    } catch {
      // Keep the fallback message when the error body isn't JSON.
    }
    throw new GitHubApiError(message, response.status);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** Check that the token belongs to @cosmicigloo and can write to this repo. */
export async function verifyOwnerToken(token: string): Promise<OwnerIdentity> {
  const user = await githubRequest<GitHubUser>(token, "/user");

  if (user.login.toLowerCase() !== OWNER.toLowerCase()) {
    throw new GitHubApiError(
      `That token belongs to @${user.login}. Create it while signed in as @${OWNER}.`,
      403,
    );
  }

  let repo: GitHubRepo;
  try {
    repo = await githubRequest<GitHubRepo>(
      token,
      `/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(REPO)}`,
    );
  } catch (error) {
    if (
      error instanceof GitHubApiError &&
      (error.status === 403 || error.status === 404)
    ) {
      throw new GitHubApiError(
        `This token can't access ${OWNER}/${REPO}. Check that the repository exists and that the token includes it.`,
        error.status,
      );
    }
    throw error;
  }

  if (!repo.permissions?.push) {
    throw new GitHubApiError(
      `This token can read ${OWNER}/${REPO}, but it can't write to it. Create a new token with Contents: Read and write.`,
      403,
    );
  }

  return {
    login: user.login,
    avatarUrl: user.avatar_url,
    profileUrl: user.html_url,
    repoUrl: repo.html_url,
  };
}

/** Load the freshest projects.json straight from GitHub (never the possibly stale build). */
export async function fetchProjectsFile(token: string): Promise<ProjectsSnapshot> {
  const file = await githubRequest<GitHubContent | GitHubContent[]>(
    token,
    `/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(REPO)}/contents/${encodeRepoPath(PROJECTS_PATH)}?ref=${encodeURIComponent(BRANCH)}`,
  );

  if (
    Array.isArray(file) ||
    file.type !== "file" ||
    typeof file.content !== "string"
  ) {
    throw new GitHubApiError(
      `Couldn't read ${PROJECTS_PATH} from ${OWNER}/${REPO}.`,
      500,
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(base64ToUtf8(file.content));
  } catch {
    throw new GitHubApiError(
      `${PROJECTS_PATH} contains invalid JSON. Fix it in the GitHub editor, then sync again.`,
      422,
    );
  }

  try {
    return { projects: parseProjectsFile(data), sha: file.sha };
  } catch (error) {
    throw new GitHubApiError(
      error instanceof Error
        ? error.message
        : `${PROJECTS_PATH} has an unexpected shape.`,
      422,
    );
  }
}

/** Commit a new projects.json to main. GitHub Pages redeploys automatically. */
export async function commitProjectsFile(
  token: string,
  projects: Project[],
  sha: string,
  message: string,
): Promise<CommitResult> {
  try {
    const result = await githubRequest<GitHubPutContentResponse>(
      token,
      `/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(REPO)}/contents/${encodeRepoPath(PROJECTS_PATH)}`,
      {
        method: "PUT",
        body: JSON.stringify({
          message,
          content: utf8ToBase64(serializeProjectsFile(projects)),
          sha,
          branch: BRANCH,
        }),
      },
    );

    if (!result.content?.sha) {
      throw new GitHubApiError(
        "GitHub saved the commit but didn't return the new file. Sync to refresh.",
        500,
      );
    }

    return {
      sha: result.content.sha,
      commitUrl: result.commit.html_url,
    };
  } catch (error) {
    if (error instanceof GitHubApiError && error.status === 409) {
      throw new GitHubApiError(
        "The project list changed on GitHub since you loaded it. Sync the latest version, then try again.",
        409,
      );
    }
    throw error;
  }
}

/** Upload a cover image to public/projects/ and return its public site path. */
export async function uploadCoverImage(
  token: string,
  file: File,
  slug: string,
): Promise<string> {
  const extension = ALLOWED_IMAGE_TYPES[file.type];
  if (!extension) {
    throw new GitHubApiError(
      "Cover images must be PNG, JPG, WebP, GIF, or AVIF.",
      415,
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const suffix = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const uploadPath = `public/projects/${slug}-${suffix}.${extension}`;

  const result = await githubRequest<GitHubPutContentResponse>(
    token,
    `/repos/${encodeURIComponent(OWNER)}/${encodeURIComponent(REPO)}/contents/${encodeRepoPath(uploadPath)}`,
    {
      method: "PUT",
      body: JSON.stringify({
        message: `chore: upload cover for ${slug}`,
        content: bytesToBase64(bytes),
        branch: BRANCH,
      }),
    },
  );

  if (!result.content?.path) {
    throw new GitHubApiError("GitHub didn't confirm the image upload.", 500);
  }

  return `/${result.content.path.replace(/^public\//, "")}`;
}

export function describeGitHubError(error: unknown): string {
  if (error instanceof GitHubApiError) {
    if (error.status === 401) {
      return "GitHub rejected this token. It may be expired or revoked — create a new one and try again.";
    }
    if (error.status === 403 && /rate limit/i.test(error.message)) {
      return "GitHub's API rate limit was reached. Wait a few minutes and try again.";
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const chunk = bytes.subarray(offset, offset + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64.replace(/\s/g, ""));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

export function utf8ToBase64(text: string): string {
  return bytesToBase64(new TextEncoder().encode(text));
}

export function base64ToUtf8(base64: string): string {
  return new TextDecoder().decode(base64ToBytes(base64));
}
