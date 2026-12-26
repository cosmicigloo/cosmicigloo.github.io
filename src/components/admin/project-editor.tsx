"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertIcon,
  ImageIcon,
  UploadIcon,
  XIcon,
} from "@/components/icons";
import {
  MAX_DESCRIPTION_LENGTH,
  MAX_TITLE_LENGTH,
  MAX_UPLOAD_BYTES,
  createEmptyProjectForm,
  projectToFormValues,
  validateProjectForm,
  type ProjectFormErrors,
  type ProjectFormValues,
  type ValidatedProjectFields,
} from "@/lib/admin";
import { ALLOWED_IMAGE_TYPES } from "@/lib/github";
import {
  MAX_TAGS,
  PROJECT_STATUSES,
  STATUS_META,
  isValidCoverImage,
  slugify,
  type Project,
  type ProjectStatus,
} from "@/lib/project-schema";

interface ProjectEditorProps {
  project?: Project;
  allProjects: Project[];
  busy: boolean;
  onSubmit: (
    fields: ValidatedProjectFields,
    coverFile: File | null,
  ) => Promise<boolean>;
  onClose: () => void;
}

const STATUS_DOT: Record<ProjectStatus, string> = {
  live: "bg-moss",
  wip: "bg-amber",
  archived: "bg-ink-3",
};

export function ProjectEditor({
  project,
  allProjects,
  busy,
  onSubmit,
  onClose,
}: ProjectEditorProps) {
  const isNew = !project;
  const [values, setValues] = useState<ProjectFormValues>(() =>
    project ? projectToFormValues(project) : createEmptyProjectForm(),
  );
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const [errors, setErrors] = useState<ProjectFormErrors>({});
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverError, setCoverError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const clearFieldError = (key: keyof ProjectFormValues) => {
    setErrors((previous) => {
      if (!previous[key]) return previous;
      const next = { ...previous };
      delete next[key];
      return next;
    });
  };

  const updateField = <K extends keyof ProjectFormValues>(
    key: K,
    value: ProjectFormValues[K],
  ) => {
    setValues((previous) => ({ ...previous, [key]: value }));
    clearFieldError(key);
  };

  const handleTitleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const title = event.target.value;
    setValues((previous) => ({
      ...previous,
      title,
      slug: slugTouched ? previous.slug : slugify(title),
    }));
    clearFieldError("title");
    if (!slugTouched) clearFieldError("slug");
  };

  const handleSlugChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSlugTouched(true);
    updateField("slug", event.target.value);
  };

  const handleSlugBlur = () => {
    const normalized = slugify(values.slug);
    if (normalized !== values.slug) {
      setValues((previous) => ({ ...previous, slug: normalized }));
    }
    clearFieldError("slug");
  };

  const handleTagsBlur = () => {
    const normalized = values.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
      .join(", ");
    if (normalized !== values.tags) {
      setValues((previous) => ({ ...previous, tags: normalized }));
    }
  };

  const handleCoverFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setCoverError(null);
    clearFieldError("coverImage");

    if (!ALLOWED_IMAGE_TYPES[file.type]) {
      setCoverError("Use a PNG, JPG, WebP, GIF, or AVIF image.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setCoverError(
        "That image is larger than 2.5 MB. Pick a smaller file or paste an image URL.",
      );
      return;
    }

    setCoverFile(file);
    setCoverPreview(null);
    setValues((previous) => ({ ...previous, coverImage: "" }));

    const reader = new FileReader();
    reader.onload = () => {
      setCoverPreview(typeof reader.result === "string" ? reader.result : null);
    };
    reader.onerror = () => {
      setCoverFile(null);
      setCoverPreview(null);
      setCoverError("Couldn't read that image. Try another file.");
    };
    reader.readAsDataURL(file);
  };

  const handleCoverUrlChange = (event: ChangeEvent<HTMLInputElement>) => {
    setCoverFile(null);
    setCoverPreview(null);
    setCoverError(null);
    updateField("coverImage", event.target.value);
  };

  const removeCover = () => {
    setCoverFile(null);
    setCoverPreview(null);
    setCoverError(null);
    clearFieldError("coverImage");
    setValues((previous) => ({ ...previous, coverImage: "" }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const typedCover = values.coverImage.trim();
  const previewSrc = coverFile
    ? coverPreview
    : isValidCoverImage(typedCover)
      ? typedCover
      : null;

  const slugPreview = slugify(values.slug || values.title);
  const suggestedUrl = slugPreview ? `/${slugPreview}/` : "";
  const hasErrors = Object.keys(errors).length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const candidate: ProjectFormValues = {
      ...values,
      slug: slugify(values.slug),
      coverImage: coverFile ? "" : values.coverImage,
    };
    if (candidate.slug !== values.slug) setValues(candidate);

    const result = validateProjectForm(candidate, allProjects, project?.id);
    if (!result.ok) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    await onSubmit(result.fields, coverFile);
  };

  return (
    <section
      className="admin-editor p-5 sm:p-6"
      aria-labelledby="project-editor-title"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="meta">{isNew ? "New project" : "Edit project"}</p>
          <h2
            id="project-editor-title"
            className="mt-1.5 text-[1.25rem] font-bold leading-snug tracking-[-0.02em] text-ink"
          >
            {isNew ? "Add a project" : project.title}
          </h2>
        </div>
        <button
          type="button"
          className="icon-button shrink-0"
          onClick={onClose}
          disabled={busy}
          aria-label="Close editor"
          title="Close editor"
        >
          <XIcon className="h-5 w-5" />
        </button>
      </div>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
        {hasErrors ? (
          <div className="form-error-summary" role="alert">
            <AlertIcon className="h-4 w-4 shrink-0" />
            <span>Please fix the highlighted fields below.</span>
          </div>
        ) : null}

        <div>
          <label htmlFor="project-title" className="form-label">
            Title
          </label>
          <input
            id="project-title"
            type="text"
            className={`form-input ${errors.title ? "form-input-error" : ""}`}
            value={values.title}
            onChange={handleTitleChange}
            placeholder="Our Project"
            maxLength={MAX_TITLE_LENGTH + 20}
            autoComplete="off"
            disabled={busy}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "project-title-error" : undefined}
          />
          {errors.title ? (
            <p id="project-title-error" className="form-error">
              {errors.title}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="project-slug" className="form-label">
            Slug
          </label>
          <input
            id="project-slug"
            type="text"
            className={`form-input font-mono text-[0.82rem] ${errors.slug ? "form-input-error" : ""}`}
            value={values.slug}
            onChange={handleSlugChange}
            onBlur={handleSlugBlur}
            placeholder="our-project"
            maxLength={60}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            aria-invalid={Boolean(errors.slug)}
            aria-describedby={errors.slug ? "project-slug-error" : "project-slug-hint"}
          />
          {errors.slug ? (
            <p id="project-slug-error" className="form-error">
              {errors.slug}
            </p>
          ) : (
            <p id="project-slug-hint" className="form-hint">
              Lowercase letters, numbers, and hyphens. Used internally to keep
              projects distinct.
            </p>
          )}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="project-description" className="form-label">
              Description
            </label>
            <span
              className={`font-mono text-[10px] ${
                values.description.length > MAX_DESCRIPTION_LENGTH
                  ? "text-rust"
                  : "text-ink-3"
              }`}
            >
              {values.description.length}/{MAX_DESCRIPTION_LENGTH}
            </span>
          </div>
          <textarea
            id="project-description"
            className={`form-input form-textarea ${errors.description ? "form-input-error" : ""}`}
            value={values.description}
            onChange={(event) => updateField("description", event.target.value)}
            placeholder="What is it, and why does it exist?"
            rows={3}
            disabled={busy}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? "project-description-error" : undefined
            }
          />
          {errors.description ? (
            <p id="project-description-error" className="form-error">
              {errors.description}
            </p>
          ) : null}
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <label htmlFor="project-url" className="form-label">
              Project link
            </label>
            {suggestedUrl && values.url !== suggestedUrl ? (
              <button
                type="button"
                className="form-hint-button"
                onClick={() => updateField("url", suggestedUrl)}
                disabled={busy}
              >
                Use {suggestedUrl}
              </button>
            ) : null}
          </div>
          <input
            id="project-url"
            type="text"
            inputMode="url"
            className={`form-input font-mono text-[0.82rem] ${errors.url ? "form-input-error" : ""}`}
            value={values.url}
            onChange={(event) => updateField("url", event.target.value)}
            placeholder="/ourproject/"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            aria-invalid={Boolean(errors.url)}
            aria-describedby={errors.url ? "project-url-error" : "project-url-hint"}
          />
          {errors.url ? (
            <p id="project-url-error" className="form-error">
              {errors.url}
            </p>
          ) : (
            <p id="project-url-hint" className="form-hint">
              For a project site, use its path like{" "}
              <code className="font-mono text-fjord">/ourproject/</code>. Any
              full <code className="font-mono text-fjord">https://</code> link
              works too.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="project-repo" className="form-label">
            Source code{" "}
            <span className="font-sans font-normal tracking-normal text-ink-3">
              (optional)
            </span>
          </label>
          <input
            id="project-repo"
            type="text"
            inputMode="url"
            className={`form-input font-mono text-[0.82rem] ${errors.repoUrl ? "form-input-error" : ""}`}
            value={values.repoUrl}
            onChange={(event) => updateField("repoUrl", event.target.value)}
            placeholder="https://github.com/cosmicigloo/ourproject"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            disabled={busy}
            aria-invalid={Boolean(errors.repoUrl)}
            aria-describedby={errors.repoUrl ? "project-repo-error" : undefined}
          />
          {errors.repoUrl ? (
            <p id="project-repo-error" className="form-error">
              {errors.repoUrl}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="project-tags" className="form-label">
            Tags{" "}
            <span className="font-sans font-normal tracking-normal text-ink-3">
              (optional)
            </span>
          </label>
          <input
            id="project-tags"
            type="text"
            className={`form-input ${errors.tags ? "form-input-error" : ""}`}
            value={values.tags}
            onChange={(event) => updateField("tags", event.target.value)}
            onBlur={handleTagsBlur}
            placeholder="Next.js, Web app, Experiment"
            disabled={busy}
            aria-invalid={Boolean(errors.tags)}
            aria-describedby={errors.tags ? "project-tags-error" : "project-tags-hint"}
          />
          {errors.tags ? (
            <p id="project-tags-error" className="form-error">
              {errors.tags}
            </p>
          ) : (
            <p id="project-tags-hint" className="form-hint">
              Separate with commas. Up to {MAX_TAGS} short tags.
            </p>
          )}
        </div>

        <fieldset>
          <legend className="form-label">Status</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {PROJECT_STATUSES.map((status) => {
              const active = values.status === status;
              return (
                <label
                  key={status}
                  className={`status-option ${active ? "status-option-active" : ""}`}
                >
                  <input
                    type="radio"
                    name="project-status"
                    value={status}
                    checked={active}
                    onChange={() => updateField("status", status)}
                    disabled={busy}
                    className="sr-only"
                  />
                  <span className="flex items-center gap-1.5 text-[0.8rem] font-medium text-ink">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`}
                      aria-hidden="true"
                    />
                    {STATUS_META[status].label}
                  </span>
                  <span className="mt-1 block text-[0.66rem] leading-snug text-ink-3">
                    {STATUS_META[status].hint}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="form-label">Visibility &amp; placement</legend>
          <div className="mt-2 grid gap-2.5">
            <label className="admin-check">
              <input
                type="checkbox"
                checked={values.visible}
                onChange={(event) => updateField("visible", event.target.checked)}
                disabled={busy}
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  Show on the site
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-2">
                  Turn off to hide this project without deleting it.
                </span>
              </span>
            </label>
            <label className="admin-check">
              <input
                type="checkbox"
                checked={values.featured}
                onChange={(event) => updateField("featured", event.target.checked)}
                disabled={busy}
              />
              <span>
                <span className="block text-sm font-medium text-ink">
                  Feature on the home page
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-2">
                  Featured projects are chosen first for the home page (up to
                  three).
                </span>
              </span>
            </label>
          </div>
        </fieldset>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <span className="form-label">
              Cover image{" "}
              <span className="font-sans font-normal tracking-normal text-ink-3">
                (optional)
              </span>
            </span>
            {previewSrc || values.coverImage || coverFile ? (
              <button
                type="button"
                className="form-hint-button"
                onClick={removeCover}
                disabled={busy}
              >
                Remove cover
              </button>
            ) : null}
          </div>

          <div className="admin-cover-preview mt-2">
            {previewSrc ? (
              // eslint-disable-next-line @next/next/no-img-element -- local preview can be a data URL, remote URL, or /public path
              <img
                src={previewSrc}
                alt="Project cover preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
                <ImageIcon className="h-6 w-6 text-ink-3" />
                <p className="max-w-[260px] text-xs leading-relaxed text-ink-3">
                  No cover yet. A simple generated print will fill in
                  automatically.
                </p>
              </div>
            )}
            {coverFile ? (
              <span className="absolute left-3 top-3 rounded-full bg-paper-2/95 px-2.5 py-0.5 text-[0.68rem] font-semibold text-ink shadow-sm">
                Uploads on save
              </span>
            ) : null}
          </div>

          {coverError ? (
            <p className="form-error" role="alert">
              {coverError}
            </p>
          ) : null}
          {errors.coverImage ? (
            <p className="form-error">{errors.coverImage}</p>
          ) : null}

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="sr-only"
              tabIndex={-1}
              onChange={handleCoverFile}
              disabled={busy}
              aria-label="Upload cover image"
            />
            <button
              type="button"
              className="btn-secondary btn-sm shrink-0 justify-center"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy}
            >
              <UploadIcon className="h-4 w-4" />
              Upload image
            </button>
            <input
              id="project-cover-url"
              type="text"
              inputMode="url"
              className={`form-input form-input-sm min-w-0 flex-1 ${errors.coverImage ? "form-input-error" : ""}`}
              value={values.coverImage}
              onChange={handleCoverUrlChange}
              placeholder="…or paste an image URL"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              disabled={busy}
              aria-label="Cover image URL"
            />
          </div>
          <p className="form-hint">
            PNG, JPG, WebP, GIF, or AVIF up to 2.5 MB. Uploaded covers are saved
            in <code className="font-mono text-fjord">public/projects/</code>{" "}
            when you publish.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            className="btn-secondary btn-sm justify-center"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary btn-sm justify-center"
            disabled={busy}
          >
            {busy ? (
              <>
                <span className="admin-spinner" aria-hidden="true" />
                {isNew ? "Publishing…" : "Saving…"}
              </>
            ) : (
              <>{isNew ? "Publish project" : "Save changes"}</>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
