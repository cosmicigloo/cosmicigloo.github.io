# CosmicIgloo

A warm little igloo in a very big cosmos — the personal hub for **CosmicIgloo**, built with Next.js, TypeScript, and Tailwind CSS and deployed as a static site to GitHub Pages at **https://cosmicigloo.github.io/**.

The site lists projects (each one can live at its own project site such as `https://cosmicigloo.github.io/ourproject/`), and includes an owner-only console at `/admin/` for adding, editing, hiding, reordering, and removing them without touching code.

## How it works

- **Static export.** `next.config.ts` uses `output: "export"`. Every page is prerendered into `./out` at build time and served by GitHub Pages. There is no server and no database.
- **One source of truth for projects.** `src/content/projects.json` holds the project list. The public pages read it at build time.
- **Owner console.** `/admin/` is a browser-only console. You paste a repository-scoped GitHub fine-grained token; the page talks directly to the GitHub REST API using that token, commits `src/content/projects.json` (and any uploaded cover image under `public/projects/`) to `main`, and the push triggers the Pages workflow to rebuild and redeploy the site. The token is never bundled, committed, or sent anywhere except `api.github.com`.
- **Automatic deploys.** `.github/workflows/deploy.yml` runs lint, typecheck, tests, and the static build on every push to `main`, then deploys `./out` to GitHub Pages.

## Tech stack

| Piece | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, static export) + React 19 |
| Styling | Tailwind CSS v4 (`@tailwindcss/turbopack`), custom theme tokens in `src/app/globals.css` |
| Fonts | Inter (UI + headings), JetBrains Mono (code and small labels) via `next/font` |
| Tests | Vitest 5 (`src/lib/*.test.ts`) |
| CI/CD | GitHub Actions → GitHub Pages |

## Project structure

```text
.github/workflows/deploy.yml   CI: lint, typecheck, test, build, deploy to GitHub Pages
public/
  og.png                       Social share image (1200×630)
  projects/                    Uploaded project covers (committed by the owner console)
scripts/serve.mjs              Local static preview server for ./out
src/
  app/
    page.tsx                   Home (hero, featured projects, about teaser)
    projects/page.tsx          Full project registry with status filters and search
    about/page.tsx             About CosmicIgloo
    admin/page.tsx             Owner console (noindex, disallowed in robots.txt)
    layout.tsx                 Metadata, fonts, header/footer
    globals.css                Theme tokens, component classes, animations
    icon.svg, robots.ts, sitemap.ts, not-found.tsx
  components/
    admin/admin-console.tsx    Auth, sync, save/move/delete, notifications
    admin/project-editor.tsx   Add/edit form with validation and cover upload preview
    ...                        Public UI (igloo illustration, project cards, explorer, covers, navigation)
  content/
    site.ts                    Site name, links, copy for home/about/footer
    projects.json              The project list
  lib/
    project-schema.ts          Project types, parsing, serialization, URL rules
    admin.ts                   Form validation and list transformations
    github.ts                  Browser GitHub API client (verify token, commit files)
```

## Local development

Requires Node.js 20.9 or newer (Node 24 is used in CI).

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Static export into `./out` |
| `npm run preview` | Serves `./out` locally the way GitHub Pages does (`PORT=4000 npm run preview` to change the port) |
| `npm run lint` | ESLint (Next.js config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests for the schema, admin helpers, and GitHub client |

> On Windows PowerShell, if `npm` is blocked by the script execution policy, run `npm.cmd run <script>` instead.

To test the admin console locally, paste a real token on `http://localhost:3000/admin/` — the console writes to the real repository on GitHub no matter where the page is served from.

## Using the owner console (`/admin/`)

The console is safe to leave publicly reachable: every write requires a GitHub token that has write access to `cosmicigloo/cosmicigloo.github.io` and belongs to `@cosmicigloo`.

### 1. Create your fine-grained token (one time)

1. Sign in to GitHub as **@cosmicigloo** and open **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token** (the console links straight to https://github.com/settings/personal-access-tokens/new).
2. **Token name:** `cosmicigloo-owner-console` (or anything you like). Pick an **expiration** date.
3. **Repository access:** choose **Only select repositories** → `cosmicigloo/cosmicigloo.github.io`.
4. **Repository permissions:** set **Contents** to **Read and write**. (`Metadata: Read-only` is added automatically.) No other permissions are needed.
5. Generate the token and copy it (it starts with `github_pat_`).

### 2. Sign in

1. Open **https://cosmicigloo.github.io/admin/**.
2. Paste the token and press **Sign in**.
3. The console verifies the token against GitHub (`GET /user` must be `@cosmicigloo`) and checks that it has push access to this repository.

Token storage:

- Default: stored in `sessionStorage` under `cosmicigloo.owner.token.session` — cleared when the tab closes.
- Tick **Keep me signed in on this device** to store it in `localStorage` under `cosmicigloo.owner.token.local` instead.
- **Sign out** removes it from both. If a saved token stops working (expired or revoked), it is cleared automatically and you are asked to sign in again.

### 3. Manage projects

- **Add project** opens the editor beside the list. New projects are inserted at the top.
- **Fields:** title, slug (auto-generated from the title until you edit it), description (up to 280 characters), project link, optional source-code link, up to 6 tags (max 24 characters each), status (`live`, `wip`, or `archived`), **Show on the site**, and **Feature on the home page**.
- **Project link:** either a full `https://…` URL or a root-relative path such as `/ourproject/`. A bare word like `ourproject` shows a one-click **Use /ourproject/** suggestion; root-relative paths get a trailing slash.
- **Cover image:** upload a PNG, JPG, WebP, GIF, or AVIF up to **2.5 MB** (SVG is rejected), or paste an `https://` URL or a path to a file under `public/` such as `/projects/my-cover.webp`. Uploaded covers are committed to `public/projects/<slug>-<timestamp>-<random>.<ext>` as a separate commit just before `projects.json` is saved. Uploads **on save**: if you cancel the editor, nothing is uploaded.
- **Hide instead of delete:** uncheck **Show on the site** to keep a project in the list (marked *Hidden*) while removing it from every public page.
- **Reorder:** use the up/down arrow buttons. Order is reindexed and saved.
- **Delete:** asks for inline confirmation, then removes the entry from `projects.json` (the old cover file in `public/projects/` stays in the repo; delete it manually if you want it gone).
- **Sync:** reloads the latest `projects.json` from GitHub. If someone (or another tab) changed the list since you loaded it, saving stops with a conflict notice instead of overwriting — press **Sync latest**, then reapply your change.

Each action creates one commit on `main`:

| Action | Commit message |
| --- | --- |
| Add | `feat: add project "<title>"` |
| Edit / hide / show | `feat: update project "<title>"` |
| Reorder | `chore: reorder projects (moved "<title>")` |
| Delete | `chore: remove project "<title>"` |
| Cover upload | `chore: upload cover for <slug>` (committed first) |

The commit pushes to `main`, which triggers **Deploy to GitHub Pages**. Changes are usually live in 1–2 minutes; the success banner includes a **Watch deployment** link to the Actions tab. A freshly uploaded cover appears in the admin list as generative artwork until the deploy finishes (the image file is not on the live site yet).

### Security notes

- The token stays in your browser's storage for this origin. Use the console on your own device; on a shared computer leave **Keep me signed in** unticked and press **Sign out** when done.
- Anyone can open `/admin/`, but without a valid token for `@cosmicigloo` nothing can be read from the repo or written to it. Never commit a token to the repository or paste it anywhere else.
- Revoke the token at any time under GitHub **Settings → Developer settings → Personal access tokens**. If it leaks, revoke it and create a new one.

## Editing projects by hand

The console simply edits `src/content/projects.json`. You can also change it directly and push to `main`:

```json
{
  "projects": [
    {
      "id": "3f1c2a9e-7b0d-4c3e-9a51-0d2f6b8c1e44",
      "title": "Our Project",
      "slug": "our-project",
      "description": "A short description for the project card.",
      "url": "/ourproject/",
      "repoUrl": "https://github.com/cosmicigloo/ourproject",
      "tags": ["Next.js", "Experiment"],
      "status": "live",
      "featured": true,
      "visible": true,
      "coverImage": "/projects/our-project-cover.webp",
      "order": 0,
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-01-02T00:00:00.000Z"
    }
  ]
}
```

| Field | Notes |
| --- | --- |
| `id` | Unique string; keep it stable when editing |
| `title`, `description` | Plain text. Description is clamped on cards |
| `slug` | Lowercase letters, numbers, hyphens; also used to generate artwork and cover file names |
| `url` | `https://…` / `http://…` URL, or root-relative path like `/ourproject/` |
| `repoUrl` | Optional `https://…` source link |
| `tags` | Up to 6 short labels |
| `status` | `live`, `wip`, or `archived` |
| `featured` | `true` projects are preferred for the home page (up to three) |
| `visible` | `false` hides the project everywhere on the public site |
| `coverImage` | Optional `https://…` URL or root-relative path to a file in `public/` |
| `order` | Position in lists (the console keeps these at `0…n-1` in array order) |
| `createdAt`, `updatedAt` | ISO timestamps |

The file is parsed defensively (`src/lib/project-schema.ts`): missing optional fields are tolerated, unknown values are normalized, and an empty or missing `projects` array yields the designed empty states. `npm test` covers these rules.

## Publishing a project site at `/ourproject/`

Every GitHub repository named `cosmicigloo/ourproject` can be published as its own GitHub Pages **project site** at `https://cosmicigloo.github.io/ourproject/` — independent of this hub. Then add the project in `/admin/` with the link `/ourproject/`.

1. Create the project repository under the `cosmicigloo` account (for example `cosmicigloo/ourproject`) and push its code with a GitHub Actions workflow that deploys to Pages (the same `configure-pages` / `upload-pages-artifact` / `deploy-pages` pattern as this repo works; set the repo's **Settings → Pages → Source** to **GitHub Actions**).
2. If the project is a Next.js app, tell it to live under the sub-path so its assets resolve correctly:

   ```ts
   // ourproject/next.config.ts
   import type { NextConfig } from "next";

   const nextConfig: NextConfig = {
     output: "export",
     basePath: "/ourproject",
     assetPrefix: "/ourproject",
     trailingSlash: true,
     images: { unoptimized: true },
   };

   export default nextConfig;
   ```

   With `basePath`, `next/link` and `next/image` add the prefix automatically. Plain `<img src>` / `<a href>` to files in `public/` and raw CSS `url(...)` do **not** — reference them through `next/image`, or prefix them yourself (for example `` `${basePath}/logo.png` ``). For Vite, Create React App, Astro, or plain HTML sites, set the equivalent `base` / `homepage` option.

3. Deploy the project and confirm `https://cosmicigloo.github.io/ourproject/` loads (with its CSS, images, and client-side navigation working).
4. In the owner console, add a project with **Project link** `/ourproject/`. Publishing commits the change and redeploys the hub, which now links to the live project site.

> Keep the hub repo named exactly `cosmicigloo/cosmicigloo.github.io`: that special name is what makes it the user site at the domain root, so sub-paths like `/ourproject/` can map to separate project repositories.

## Deploying this site to GitHub Pages

One-time setup:

1. **Create the repository.** On GitHub, signed in as `@cosmicigloo`, create a **public** repository named `cosmicigloo.github.io` (owner `cosmicigloo`). Do not initialize it with a README, `.gitignore`, or license — this folder already has files.
2. **Push this project** from this folder. The local branch must be named `main` (the workflow deploys on pushes to `main`):

   ```bash
   git branch -M main
   git add .
   git commit -m "Build CosmicIgloo landing page and owner console"
   git remote add origin https://github.com/cosmicigloo/cosmicigloo.github.io.git
   git push -u origin main
   ```

   If Git asks you to sign in, use your GitHub account (`cosmicigloo`) — GitHub no longer accepts account passwords for Git; use a browser sign-in via Git Credential Manager or a personal access token as the password.
3. **Enable GitHub Pages via Actions.** In the repository open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
4. **Watch the first deploy.** Open the **Actions** tab → **Deploy to GitHub Pages** workflow run → wait for `build` (lint, typecheck, tests, build) and `deploy` to turn green. The workflow URL printed on the deploy job is `https://cosmicigloo.github.io/`.
5. **Verify.** Visit:
   - https://cosmicigloo.github.io/ — home page with the empty-state invitation
   - https://cosmicigloo.github.io/projects/ — project registry (empty state until you add one)
   - https://cosmicigloo.github.io/about/ — About CosmicIgloo
   - https://cosmicigloo.github.io/admin/ — owner console

Every later push to `main` — including every commit from the owner console — reruns the workflow and redeploys. You can also trigger a deploy manually from **Actions → Deploy to GitHub Pages → Run workflow**.

### Optional: custom domain

If you later attach a custom domain (for example `cosmicigloo.dev`), set `url` in `src/content/site.ts` to that origin (used for canonical links, sitemap, Open Graph, and robots), add `public/CNAME` containing the domain, update the DNS records as GitHub documents, and set the custom domain under **Settings → Pages**. Project links written as root-relative paths (`/ourproject/`) will keep pointing at the same origin, so update them if project sites stay on `cosmicigloo.github.io`.

## Customizing the site

- **Copy, links, and identity:** `src/content/site.ts` is read by every page — site name, title/description, GitHub link, hero intro, About story, principles, and focus areas. If you rename the repository or branch, update `username`, `repo`, `branch`, `repoUrl`, `actionsUrl`, and `url` there; the admin console and workflow rely on them.
- **Social share image:** `public/og.png` (1200×630) is referenced by the metadata in `src/app/layout.tsx`. Replace it with your own PNG of the same size.
- **Colors and motion:** theme tokens and custom classes live in `src/app/globals.css` (Tailwind v4 `@theme inline`). All animations are disabled under `prefers-reduced-motion: reduce`.
- **Icons:** `src/app/icon.svg` is the favicon; inline UI icons live in `src/components/icons.tsx`.

## Design notes

- Default **light** theme: a soft gray canvas (`#f4f6f7`) with white rounded cards, near-black text, and a single green accent (`#0a8052`) — clean and simple, with no dark starfields, glows, or glass panels. The only dark surface is the closing call-to-action panel.
- Inter for all headings and body copy, JetBrains Mono only for code, URLs, and counts. Pill buttons, small status badges, and a card grid on the projects page.
- The home page leads with a flat custom igloo illustration drawn in inline SVG; the favicon and brand mark are the same igloo on a green tile. No heavy image assets.
- Projects without a cover get deterministic generative artwork seeded from the slug (a glowing doorway under an arch, in one of four palettes). Broken or not-yet-deployed cover URLs fall back to the same artwork.
- Responsive from small phones up, keyboard-friendly (skip link, focus styles, labelled controls), and reduced-motion aware.
- `/admin/` is excluded from the sitemap and disallowed in `robots.txt` (`noindex` metadata as well).

## Troubleshooting

| Symptom | Likely cause / fix |
| --- | --- |
| Workflow fails at **Setup Pages** or deploy step | **Settings → Pages → Source** is not set to **GitHub Actions** |
| Workflow fails before deploy | Open the failed job log — lint, typecheck, or one of the Vitest suites failed; run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` locally to reproduce |
| Admin says the token is rejected (401) | Token is wrong, expired, or revoked — create a new fine-grained token |
| Admin says the token lacks permission (403) | Token belongs to another account, is not scoped to `cosmicigloo/cosmicigloo.github.io`, or lacks **Contents: Read and write** |
| Admin says the file was not found (404) | `src/content/projects.json` is missing on `main`, or the token cannot see the repository (accept the token's repository access request if the repo was created after the token) |
| Saving says the project list changed on GitHub | Another commit/tab updated the file — click **Sync latest**, then redo the change |
| A change is committed but the site looks old | The Pages workflow is still running (1–2 minutes) or failed — check the **Actions** tab; hard-refresh once it finishes |
| A new cover shows generative art in `/admin/` right after saving | The cover commit is not deployed yet; it appears once the workflow finishes. On the public site the card and cover go live together |
| `npm run preview` says no static export found | Run `npm run build` first |
| Port 3000 or 4173 already in use | `PORT=4000 npm run preview` (PowerShell: `$env:PORT=4000; npm.cmd run preview`) |
| Next dev/build log mentions upgrade reminders | These come from the installed Next.js version's `agentUpgrade` notices; follow or ignore them as you prefer |
