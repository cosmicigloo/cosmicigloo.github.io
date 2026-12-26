"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { siteConfig } from "@/content/site";
import { ProjectEditor } from "@/components/admin/project-editor";
import {
  AlertIcon,
  ArrowUpRightIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  EyeIcon,
  EyeOffIcon,
  GithubIcon,
  LockIcon,
  LogOutIcon,
  PencilIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  SparkleIcon,
  TrashIcon,
  XIcon,
} from "@/components/icons";
import { ProjectCover } from "@/components/project-cover";
import { StatusBadge } from "@/components/status-badge";
import {
  buildProject,
  generateProjectId,
  moveProject,
  removeProject,
  upsertProject,
  type ValidatedProjectFields,
} from "@/lib/admin";
import {
  commitProjectsFile,
  describeGitHubError,
  fetchProjectsFile,
  uploadCoverImage,
  verifyOwnerToken,
  type OwnerIdentity,
} from "@/lib/github";
import {
  reindexProjects,
  type Project,
} from "@/lib/project-schema";

const SESSION_TOKEN_KEY = "cosmicigloo.owner.token.session";
const LOCAL_TOKEN_KEY = "cosmicigloo.owner.token.local";

type Phase = "booting" | "signedOut" | "connecting" | "ready";
type BusyAction = "sync" | "save" | "move" | "delete" | null;
type EditingState = { mode: "new" } | { mode: "edit"; id: string } | null;

interface Notice {
  tone: "success" | "error";
  message: string;
  showActionsLink?: boolean;
  conflict?: boolean;
}

type PersistResult = { ok: true; projects: Project[] } | { ok: false; conflict: true };

function cleanCommitTitle(title: string): string {
  return title.replace(/\s+/g, " ").trim();
}

function conflictNotice(): Notice {
  return {
    tone: "error",
    message:
      "The project list changed on GitHub since you loaded it. Sync the latest version, then try again.",
    conflict: true,
  };
}

function publishedNotice(message: string): Notice {
  return { tone: "success", message, showActionsLink: true };
}

const SETUP_STEPS: ReactNode[] = [
  <>
    Open GitHub&apos;s fine-grained token page while signed in as{" "}
    <strong className="font-medium text-ink">@{siteConfig.username}</strong>.
  </>,
  <>
    Name it{" "}
    <code className="font-mono text-[0.82em] text-fjord">
      cosmicigloo-owner-console
    </code>{" "}
    and choose an expiration date.
  </>,
  <>
    Under <strong className="font-medium text-ink">Repository access</strong>,
    choose <strong className="font-medium text-ink">Only select repositories</strong>{" "}
    and pick{" "}
    <code className="font-mono text-[0.82em] text-fjord">
      {siteConfig.username}/{siteConfig.repo}
    </code>
    .
  </>,
  <>
    Under <strong className="font-medium text-ink">Repository permissions</strong>,
    set <strong className="font-medium text-ink">Contents</strong> to{" "}
    <strong className="font-medium text-ink">Read and write</strong>. Metadata
    read-only is added automatically — nothing else is needed.
  </>,
  <>
    Generate the token, copy it, and paste it into the sign-in form. You can
    revoke it on GitHub whenever you like.
  </>,
];

export function AdminConsole() {
  const [phase, setPhase] = useState<Phase>("booting");
  const [token, setToken] = useState("");
  const [owner, setOwner] = useState<OwnerIdentity | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [fileSha, setFileSha] = useState("");
  const [editing, setEditing] = useState<EditingState>(null);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(
    null,
  );
  const [busyAction, setBusyAction] = useState<BusyAction>(null);
  const [notice, setNotice] = useState<Notice | null>(null);

  const [tokenInput, setTokenInput] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [remember, setRemember] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Restore a session saved in this tab (or, if the owner opted in, this device).
  useEffect(() => {
    let cancelled = false;

    const stored =
      window.sessionStorage.getItem(SESSION_TOKEN_KEY) ??
      window.localStorage.getItem(LOCAL_TOKEN_KEY);

    if (!stored) {
      const timer = window.setTimeout(() => {
        if (!cancelled) setPhase("signedOut");
      }, 0);
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
      };
    }

    (async () => {
      try {
        const identity = await verifyOwnerToken(stored);
        const snapshot = await fetchProjectsFile(stored);
        if (cancelled) return;
        setToken(stored);
        setOwner(identity);
        setProjects(snapshot.projects);
        setFileSha(snapshot.sha);
        setRemember(Boolean(window.localStorage.getItem(LOCAL_TOKEN_KEY)));
        setPhase("ready");
      } catch (error) {
        window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
        window.localStorage.removeItem(LOCAL_TOKEN_KEY);
        if (cancelled) return;
        setAuthError(
          `Couldn't restore the saved session: ${describeGitHubError(error)}`,
        );
        setPhase("signedOut");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleConnect = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (phase === "connecting") return;

    const trimmed = tokenInput.trim();
    if (!trimmed) {
      setAuthError("Paste your GitHub token first.");
      return;
    }

    setAuthError(null);
    setPhase("connecting");

    try {
      const identity = await verifyOwnerToken(trimmed);
      const snapshot = await fetchProjectsFile(trimmed);

      if (remember) {
        window.localStorage.setItem(LOCAL_TOKEN_KEY, trimmed);
        window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
      } else {
        window.sessionStorage.setItem(SESSION_TOKEN_KEY, trimmed);
        window.localStorage.removeItem(LOCAL_TOKEN_KEY);
      }

      setToken(trimmed);
      setOwner(identity);
      setProjects(snapshot.projects);
      setFileSha(snapshot.sha);
      setTokenInput("");
      setShowToken(false);
      setEditing(null);
      setConfirmingDeleteId(null);
      setNotice({
        tone: "success",
        message: `Signed in as @${identity.login}. You can add and edit projects now.`,
      });
      setPhase("ready");
    } catch (error) {
      setAuthError(describeGitHubError(error));
      setPhase("signedOut");
    }
  };

  const handleSignOut = () => {
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
    window.localStorage.removeItem(LOCAL_TOKEN_KEY);
    setToken("");
    setOwner(null);
    setProjects([]);
    setFileSha("");
    setEditing(null);
    setConfirmingDeleteId(null);
    setBusyAction(null);
    setNotice(null);
    setAuthError(null);
    setTokenInput("");
    setShowToken(false);
    setRemember(false);
    setPhase("signedOut");
  };

  /**
   * Check remote freshness, optionally upload a cover, then commit projects.json.
   * Returns `{ ok: false, conflict: true }` instead of overwriting remote changes.
   */
  const persist = async (
    nextProjects: Project[],
    message: string,
    cover?: { file: File; slug: string; projectId: string },
  ): Promise<PersistResult> => {
    if (!token) throw new Error("Your session has ended. Sign in again.");

    const latest = await fetchProjectsFile(token);
    if (latest.sha !== fileSha) {
      return { ok: false, conflict: true };
    }

    let finalProjects = reindexProjects(nextProjects);
    if (cover) {
      const coverPath = await uploadCoverImage(token, cover.file, cover.slug);
      finalProjects = finalProjects.map((project) =>
        project.id === cover.projectId
          ? { ...project, coverImage: coverPath }
          : project,
      );
    }

    const result = await commitProjectsFile(
      token,
      finalProjects,
      latest.sha,
      message,
    );
    setProjects(finalProjects);
    setFileSha(result.sha);
    return { ok: true, projects: finalProjects };
  };

  const handleSync = async () => {
    if (!token || busyAction) return;
    setBusyAction("sync");
    try {
      const snapshot = await fetchProjectsFile(token);
      setProjects(snapshot.projects);
      setFileSha(snapshot.sha);
      setEditing(null);
      setConfirmingDeleteId(null);
      setNotice({
        tone: "success",
        message: "Synced with the latest projects.json from GitHub.",
      });
    } catch (error) {
      setNotice({ tone: "error", message: describeGitHubError(error) });
    } finally {
      setBusyAction(null);
    }
  };

  const openNewProject = () => {
    if (busyAction || editing) return;
    setConfirmingDeleteId(null);
    setNotice(null);
    setEditing({ mode: "new" });
  };

  const openEditProject = (id: string) => {
    if (busyAction || editing) return;
    setConfirmingDeleteId(null);
    setNotice(null);
    setEditing({ mode: "edit", id });
  };

  const closeEditor = () => {
    if (busyAction === "save") return;
    setEditing(null);
  };

  const handleSave = async (
    fields: ValidatedProjectFields,
    coverFile: File | null,
  ): Promise<boolean> => {
    if (!token || busyAction) return false;

    const existing =
      editing?.mode === "edit"
        ? projects.find((project) => project.id === editing.id)
        : undefined;

    if (editing?.mode === "edit" && !existing) {
      setNotice({
        tone: "error",
        message:
          "That project is no longer in the list. Close the editor and sync the latest version.",
      });
      return false;
    }

    const isNew = !existing;
    const project = buildProject(fields, {
      existing,
      id: isNew ? generateProjectId() : existing?.id,
    });
    const nextProjects = upsertProject(projects, project, isNew);
    const title = cleanCommitTitle(project.title);
    const message = isNew
      ? `feat: add project "${title}"`
      : `feat: update project "${title}"`;

    setBusyAction("save");
    try {
      const result = await persist(
        nextProjects,
        message,
        coverFile
          ? { file: coverFile, slug: project.slug, projectId: project.id }
          : undefined,
      );

      if (!result.ok) {
        setNotice(conflictNotice());
        return false;
      }

      setEditing(null);
      setConfirmingDeleteId(null);
      setNotice(
        publishedNotice(
          isNew
            ? `"${title}" was added to the project list. GitHub Pages is publishing the change now — this usually takes 1–2 minutes.`
            : `"${title}" was updated. GitHub Pages is publishing the changes now — this usually takes 1–2 minutes.`,
        ),
      );
      return true;
    } catch (error) {
      setNotice({ tone: "error", message: describeGitHubError(error) });
      return false;
    } finally {
      setBusyAction(null);
    }
  };

  const handleMove = async (id: string, direction: -1 | 1) => {
    if (busyAction || editing) return;
    const project = projects.find((item) => item.id === id);
    const next = moveProject(projects, id, direction);
    if (!project || !next) return;

    setConfirmingDeleteId(null);
    setBusyAction("move");
    try {
      const result = await persist(
        next,
        `chore: reorder projects (moved "${cleanCommitTitle(project.title)}")`,
      );
      if (!result.ok) {
        setNotice(conflictNotice());
        return;
      }
      setNotice(
        publishedNotice(
          "Order updated. GitHub Pages is publishing the new order now.",
        ),
      );
    } catch (error) {
      setNotice({ tone: "error", message: describeGitHubError(error) });
    } finally {
      setBusyAction(null);
    }
  };

  const handleDelete = async (project: Project) => {
    if (busyAction || editing) return;
    const next = removeProject(projects, project.id);
    setBusyAction("delete");
    try {
      const result = await persist(
        next,
        `chore: remove project "${cleanCommitTitle(project.title)}"`,
      );
      if (!result.ok) {
        setNotice(conflictNotice());
        return;
      }
      setNotice(
        publishedNotice(
          `"${cleanCommitTitle(project.title)}" was removed. GitHub Pages is publishing the change now — this usually takes 1–2 minutes.`,
        ),
      );
    } catch (error) {
      setNotice({ tone: "error", message: describeGitHubError(error) });
    } finally {
      setConfirmingDeleteId(null);
      setBusyAction(null);
    }
  };

  if (phase === "booting") {
    return (
      <div className="panel flex min-h-[240px] flex-col items-center justify-center gap-4 p-8 text-center">
        <span className="admin-spinner admin-spinner-lg" aria-hidden="true" />
        <p className="text-sm text-ink-2">Checking for a saved session…</p>
      </div>
    );
  }

  if (phase === "signedOut" || phase === "connecting") {
    const connecting = phase === "connecting";

    return (
      <div>
        <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr]">
          {/* Setup guide */}
          <section className="panel p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="meta">First-time setup</p>
                <h2 className="mt-1.5 text-[1.35rem] font-bold leading-tight tracking-[-0.02em] text-ink">
                  Create your access token.
                </h2>
              </div>
              <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-ice text-fjord sm:grid">
                <LockIcon className="h-5 w-5" />
              </span>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-ink-2">
              The console talks to GitHub directly from your browser. All it
              needs is one fine-grained token that can write to this repository.
            </p>

            <ol className="mt-6 space-y-4">
              {SETUP_STEPS.map((step, index) => (
                <li key={index} className="flex gap-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ice font-mono text-[11px] font-semibold text-fjord">
                    {index + 1}
                  </span>
                  <div className="min-w-0 pt-0.5 text-sm leading-relaxed text-ink-2">
                    {step}
                  </div>
                </li>
              ))}
            </ol>

            <a
              href={siteConfig.tokenUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary btn-sm mt-7"
            >
              Open GitHub token settings
              <ArrowUpRightIcon className="h-3.5 w-3.5 opacity-70" />
            </a>
          </section>

          {/* Connect card */}
          <section className="panel p-6 sm:p-8">
            <p className="meta">Sign in</p>
            <h2 className="mt-1.5 text-[1.35rem] font-bold leading-tight tracking-[-0.02em] text-ink">
              Sign in to edit the site.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-2">
              Paste your token below. It gets checked against GitHub and stays
              in this browser — it is never included in the site.
            </p>

            <form className="mt-7 space-y-4" onSubmit={handleConnect}>
              <div>
                <label htmlFor="admin-token" className="form-label">
                  Fine-grained GitHub token
                </label>
                <div className="relative">
                  <input
                    id="admin-token"
                    type={showToken ? "text" : "password"}
                    className={`form-input pr-12 font-mono text-[0.82rem] ${
                      authError ? "form-input-error" : ""
                    }`}
                    value={tokenInput}
                    onChange={(event) => {
                      setTokenInput(event.target.value);
                      if (authError) setAuthError(null);
                    }}
                    placeholder="github_pat_••••••••••••"
                    autoComplete="off"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    disabled={connecting}
                    aria-invalid={Boolean(authError)}
                    aria-describedby={
                      authError ? "admin-token-error" : "admin-token-hint"
                    }
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-r-[3px] text-ink-3 transition-colors hover:text-ink"
                    onClick={() => setShowToken((visible) => !visible)}
                    aria-label={showToken ? "Hide token" : "Show token"}
                    title={showToken ? "Hide token" : "Show token"}
                  >
                    {showToken ? (
                      <EyeOffIcon className="h-[1.05rem] w-[1.05rem]" />
                    ) : (
                      <EyeIcon className="h-[1.05rem] w-[1.05rem]" />
                    )}
                  </button>
                </div>
                {authError ? (
                  <p id="admin-token-error" className="form-error" role="alert">
                    {authError}
                  </p>
                ) : (
                  <p id="admin-token-hint" className="form-hint">
                    Fine-grained tokens start with{" "}
                    <code className="font-mono text-fjord">github_pat_</code>.
                    It stays in this tab unless you tick the box below.
                  </p>
                )}
              </div>

              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-2">
                <input
                  type="checkbox"
                  className="admin-checkbox mt-0.5"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  disabled={connecting}
                />
                <span>
                  <span className="font-medium text-ink">
                    Keep me signed in on this device
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-ink-3">
                    Saves the token in this browser&apos;s local storage. Leave
                    it unticked to clear it when this tab closes.
                  </span>
                </span>
              </label>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={connecting}
              >
                {connecting ? (
                  <>
                    <span className="admin-spinner" aria-hidden="true" />
                    Checking with GitHub…
                  </>
                ) : (
                  <>
                    <ShieldIcon className="h-[1.05rem] w-[1.05rem]" />
                    Sign in
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-line pt-5">
              <p className="text-xs font-semibold text-ink">Good to know</p>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-2">
                <li className="flex gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />
                  The token is never bundled into the site or committed to the
                  repository.
                </li>
                <li className="flex gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />
                  You can revoke it on GitHub whenever you want.
                </li>
                <li className="flex gap-2">
                  <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-moss" />
                  If it expires, make a new one and sign in again.
                </li>
              </ul>
            </div>
          </section>
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-ink-3">
          Owner-only by design: every change needs a token with write access to{" "}
          <span className="font-mono text-ink-2">
            {siteConfig.username}/{siteConfig.repo}
          </span>
          .
        </p>
      </div>
    );
  }

  const editingProject =
    editing?.mode === "edit"
      ? projects.find((project) => project.id === editing.id)
      : undefined;
  const editorOpen =
    editing !== null && (editing.mode === "new" || Boolean(editingProject));
  const editorKey = editing?.mode === "new" ? "new" : editingProject?.id;
  const rowDisabled = editing !== null || busyAction !== null;
  const hiddenCount = projects.filter((project) => !project.visible).length;

  return (
    <div className="space-y-5">
      {/* Owner bar */}
      {owner ? (
        <div className="panel flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element -- GitHub avatar URL comes from the authenticated user */}
            <img
              src={owner.avatarUrl}
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-full border border-line bg-paper object-cover"
            />
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-ink">
                Signed in as @{owner.login}
                <span className="inline-flex items-center gap-1 rounded-full bg-ice px-2 py-0.5 text-[0.68rem] font-semibold leading-normal text-fjord">
                  <ShieldIcon className="h-3 w-3" />
                  Owner
                </span>
              </p>
              <p className="mt-0.5 truncate text-xs text-ink-3">
                Publishing to{" "}
                <span className="font-mono text-ink-2">
                  {siteConfig.username}/{siteConfig.repo}
                </span>{" "}
                · branch{" "}
                <span className="font-mono text-ink-2">
                  {siteConfig.branch}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={() => void handleSync()}
              disabled={busyAction !== null || editing !== null}
              title={
                editing
                  ? "Close the editor before syncing"
                  : "Reload the latest projects.json from GitHub"
              }
            >
              <RefreshIcon
                className={`h-4 w-4 ${busyAction === "sync" ? "animate-spin" : ""}`}
              />
              {busyAction === "sync" ? "Syncing…" : "Sync"}
            </button>
            <a
              href={siteConfig.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-button"
              aria-label="Open the repository on GitHub (opens in a new tab)"
              title="Repository"
            >
              <GithubIcon className="h-[1.05rem] w-[1.05rem]" />
            </a>
            <a
              href={siteConfig.actionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="icon-button"
              aria-label="Open GitHub Actions deployments (opens in a new tab)"
              title="Deployments"
            >
              <ArrowUpRightIcon className="h-[1.05rem] w-[1.05rem]" />
            </a>
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={handleSignOut}
              disabled={busyAction !== null}
              title="Sign out and clear the saved token"
            >
              <LogOutIcon className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      ) : null}

      {/* Notice banner */}
      {notice ? (
        <div
          className={`admin-notice ${
            notice.tone === "success"
              ? "admin-notice-success"
              : "admin-notice-error"
          }`}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.tone === "success" ? (
            <CheckIcon className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <p className="min-w-0 flex-1 text-sm leading-relaxed">
            {notice.message}
          </p>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            {notice.showActionsLink ? (
              <a
                href={siteConfig.actionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="admin-notice-action"
              >
                Watch deployment
                <ArrowUpRightIcon className="h-3.5 w-3.5" />
              </a>
            ) : null}
            {notice.conflict ? (
              <button
                type="button"
                className="admin-notice-action"
                onClick={() => void handleSync()}
                disabled={busyAction !== null}
              >
                <RefreshIcon
                  className={`h-3.5 w-3.5 ${busyAction === "sync" ? "animate-spin" : ""}`}
                />
                Sync latest
              </button>
            ) : null}
            <button
              type="button"
              className="admin-notice-close"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Workspace */}
      <div
        className={`grid items-start gap-6 ${
          editorOpen ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,430px)]" : ""
        }`}
      >
        {/* Project list */}
        <div className="order-2 min-w-0 lg:order-1">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2.5 text-[1.3rem] font-bold leading-none tracking-[-0.02em] text-ink">
                Projects
                <span className="rounded-full bg-paper-3 px-2.5 py-0.5 font-sans text-xs font-semibold leading-normal text-ink-2">
                  {projects.length}
                </span>
              </h2>
              <p className="mt-2 text-xs text-ink-3">
                {projects.length > 0
                  ? `${hiddenCount} hidden · ${projects.length - hiddenCount} visible on the site`
                  : "Projects you add will be listed here."}
              </p>
            </div>
            <button
              type="button"
              className="btn-primary btn-sm shrink-0"
              onClick={openNewProject}
              disabled={rowDisabled}
              title={
                editing ? "Close the current editor first" : "Add a new project"
              }
            >
              <PlusIcon className="h-4 w-4" />
              Add project
            </button>
          </div>

          {projects.length === 0 ? (
            editorOpen ? (
              <div className="panel border-dashed p-8 text-center text-sm leading-relaxed text-ink-2">
                Your projects will show up here as soon as you publish the first
                one.
              </div>
            ) : (
              <div className="panel flex flex-col items-center px-6 py-12 text-center sm:py-16">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-ice text-fjord">
                  <PlusIcon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-[1.3rem] font-bold tracking-[-0.02em] text-ink">
                  No projects yet.
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-2">
                  Add your first project and it will appear on the home page and
                  the projects page after the next deploy.
                </p>
                <button
                  type="button"
                  className="btn-primary btn-sm mt-6"
                  onClick={openNewProject}
                >
                  <PlusIcon className="h-4 w-4" />
                  Add your first project
                </button>
              </div>
            )
          ) : (
            <ul className="space-y-3">
              {projects.map((project, index) => {
                const confirming = confirmingDeleteId === project.id;
                return (
                  <li key={project.id} className="panel p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                      <div className="relative hidden h-[4.25rem] w-[6.75rem] shrink-0 overflow-hidden rounded-lg border border-line sm:block">
                        <ProjectCover
                          project={project}
                          index={index}
                          showLabel={false}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-[1.05rem] font-semibold tracking-[-0.01em] text-ink">
                            {project.title}
                          </h3>
                          <StatusBadge status={project.status} />
                          {!project.visible ? (
                            <span className="admin-pill admin-pill-muted">
                              <EyeOffIcon className="h-3 w-3" />
                              Hidden
                            </span>
                          ) : null}
                          {project.featured && project.visible ? (
                            <span className="admin-pill admin-pill-warm">
                              <SparkleIcon className="h-3 w-3" />
                              Featured
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 truncate font-mono text-[11px] text-fjord">
                          {project.url || "No link set"}
                        </p>
                        <p className="mt-1.5 line-clamp-1 text-xs leading-relaxed text-ink-2">
                          {project.description || "No description yet."}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          className="icon-button icon-button-sm"
                          onClick={() => void handleMove(project.id, -1)}
                          disabled={rowDisabled || index === 0}
                          aria-label={`Move ${project.title} up`}
                          title="Move up"
                        >
                          <ChevronUpIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button-sm"
                          onClick={() => void handleMove(project.id, 1)}
                          disabled={rowDisabled || index === projects.length - 1}
                          aria-label={`Move ${project.title} down`}
                          title="Move down"
                        >
                          <ChevronDownIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button-sm"
                          onClick={() => openEditProject(project.id)}
                          disabled={rowDisabled}
                          aria-label={`Edit ${project.title}`}
                          title="Edit project"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          className="icon-button icon-button-sm icon-button-danger"
                          onClick={() =>
                            setConfirmingDeleteId((current) =>
                              current === project.id ? null : project.id,
                            )
                          }
                          disabled={rowDisabled}
                          aria-label={`Delete ${project.title}`}
                          title="Delete project"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {confirming ? (
                      <div className="admin-delete-confirm">
                        <p className="text-xs leading-relaxed text-ink sm:text-sm">
                          Remove{" "}
                          <strong className="font-semibold text-ink">
                            {project.title}
                          </strong>
                          ? It will disappear from the site after the next
                          deploy.
                        </p>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => setConfirmingDeleteId(null)}
                            disabled={busyAction !== null}
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            className="btn-danger btn-sm"
                            onClick={() => void handleDelete(project)}
                            disabled={busyAction !== null}
                          >
                            {busyAction === "delete"
                              ? "Removing…"
                              : "Delete project"}
                          </button>
                        </div>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-5 text-xs leading-relaxed text-ink-3">
            Saving commits to{" "}
            <span className="font-mono text-ink-2">
              {siteConfig.projectsPath}
            </span>{" "}
            on <span className="font-mono text-ink-2">{siteConfig.branch}</span>
            , which starts the GitHub Pages workflow. Changes usually go live in
            1–2 minutes. Uploaded covers are saved in a separate commit before
            the project file.
          </p>
        </div>

        {/* Editor */}
        {editorOpen && editorKey ? (
          <div className="order-1 min-w-0 lg:order-2">
            <ProjectEditor
              key={editorKey}
              project={editingProject}
              allProjects={projects}
              busy={busyAction !== null}
              onSubmit={handleSave}
              onClose={closeEditor}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
