# Copilot Instructions

## Build & Dev Commands

- **Package manager:** pnpm (enforced via `preinstall` script — npm/yarn will fail)
- **Node.js:** v24 LTS (uses `node:module` `registerHooks` API and native TypeScript stripping for Gulp tasks)
- **Install:** `pnpm install` (also runs `postinstall` which generates `tsconfig.paths.json`)
- **Build:** `pnpm build` (runs gulp: clean → TypeScript → Sass → HTML → copy static → blog redirects & sitemap). Pass `SOURCEMAPS=1` to emit JS/CSS `.map` files during local debugging; production builds omit sourcemaps.
- **Unit & component tests:** `pnpm test` (`node:test` suites under `test/`, compiled via `tsconfig.test.json` into `.test-out/`)
- **End-to-end tests:** `pnpm run test:e2e` (Playwright tests under `e2e/` against a deterministic `BLOG_FIXTURE` build of `dist/`)
- **Preview:** `pnpm run test-server` (serves `dist/` on localhost:8000)
- **Clean:** `pnpm run clean`

### Individual Gulp Tasks

Run with `gulp --gulpfile gulpfile.mts <taskName>`:

- `buildTypeScriptProject` — Compile and minify TypeScript (optional sourcemaps via `SOURCEMAPS=1`)
- `buildSass` — Compile and minify SCSS (optional sourcemaps via `SOURCEMAPS=1`)
- `buildHtml` — Render static homepage HTML via jsdom, inject build-time hash-based CSP, and restore temporary globals
- `copyStatic` — Copy static assets from `www/` (`favicon.svg`, `favicon.ico`, `404.html`, `robots.txt`, `Symbols.ttf`) to `dist/`
- `buildBlogRedirects` — Fetch published posts from DropInBlog (or `BLOG_FIXTURE`), generate sanitized static `/blog/<slug>/` pages with hash-based CSP and `/blog/` RSS redirector, and write `dist/sitemap.xml`
- `generateNodeModulePathMappings` — Regenerate `tsconfig.paths.json` using exact installed versions from `node_modules` (run after changing dependencies)

## Architecture

### unpkg CDN Import System

Source code uses **full unpkg.com URLs** as ES module import specifiers. In production (browser), these resolve directly to the CDN. During development, tests, and build, two mechanisms redirect them to local `node_modules`:

1. **TypeScript compilation:** `tsconfig.paths.json` (auto-generated at `postinstall`, gitignored) maps each exact installed `unpkg.com/<pkg>@<version>` URL to the local package path. Do not hand-edit.
2. **Node.js runtime:** `unpkg.mts` exports a `resolve` hook registered via `registerHooks()` in `gulp/index.mts` and `test/register.mts`, intercepting unpkg URLs and resolving them to `file://` paths.

When adding a new dependency: add it to `devDependencies` (even if it's a runtime dep), then `pnpm install` will regenerate the path mappings automatically.

### Build-Time HTML Rendering

`buildHtml` uses jsdom to render dynamic content into static HTML at build time (restoring all temporarily bound `global` properties in `try/finally`):

- **Contact points** (`data/contactPoints.mjs`): rendered via `microdata-tooling`'s `apply()` from `<template data-type="ContactPoint">` in `src/index.htm` using `shieldsio-elements` badge tags.
- **Projects** (`data/projects.mjs`): rendered imperatively by `gulp/renderProjects.mts` into `<wa-card>` elements with Schema.org `SoftwareSourceCode` microdata.
- **Hardware** (`data/hardware.mjs`): rendered imperatively by `gulp/renderHardware.mts` into `<wa-card>` tables with Schema.org `Product` / `PropertyValue` microdata.
- **Homepage CSP**: `buildHtml` hashes every inline `<script>` (import map and theme initializer) and injects a `<meta http-equiv="Content-Security-Policy">` tag (`object-src 'none'`, no `'unsafe-inline'` in `script-src`).
- The result is fully static HTML — no server-side rendering at runtime.

### Web Components (Lit + Web Awesome)

The UI uses [Web Awesome](https://webawesome.com/) (`wa-*` custom elements) for tabs, cards, spinners, and other standard components. Non-critical decorative `shieldsio-elements` badges are dynamically imported in `src/index.ts` so a badge CDN failure cannot block theme controls or navigation.

The `blog-element` custom element in `src/blog/` is built on [Lit](https://lit.dev/):

- **Registration:** `@customElement('blog-element')` decorator
- **Reactive state:** `@state()` for internal state (including fetch error state with retry UI), `@property()` for HTML attributes
- **Change handlers:** `updated(changedProperties)` lifecycle method (coalescing hash-driven route updates into a single fetch)
- **Templates:** `render()` method returning `html` tagged template literals (sanitizing CMS HTML via `unlazyImages` + `DOMPurify`)
- **Styles:** Static `styles` property with `css` tagged template literal

The blog component fetches content from the Drop-in Blog API (`src/drop-in-blog/Blog.ts`) and persists navigation state in the URL hash via `hashed-es6`.

## Conventions

- **All runtime libraries are listed as `devDependencies`** because they load from CDN in production. There are no `dependencies`.
- **Import paths in TypeScript** must use full unpkg.com URLs for external packages (e.g., `import { LitElement } from 'https://unpkg.com/lit@3.3.2/index.js'`). Use relative paths with `.js` extensions for internal modules.
- **SCSS partials** use `_` prefix and `~` resolves to `node_modules/` via a custom `findFileUrl` importer.
- **Schema.org microdata** is used for structured data throughout — data files, rendered HTML, and TypeScript interfaces align with Schema.org types defined in `data/schema.d.ts`.
- **TypeScript** is configured with full strict mode and `experimentalDecorators`.
