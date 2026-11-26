# RRB Multilingual Menu (MLM)

Offline-capable landscape PWA for Rice Republic Bali's counter tablet: language picker (S1), filterable dish cards, full-screen dish popup, sold-out cards and an idle reset. Content comes from Sanity and is baked into each build; only the sold-out list is fetched at runtime.

- Requirements: `docs/SPEC.md`. **Where Figma mockups differ from the spec, follow the spec.**
- Build plan and milestones: `docs/plans/BUILD-PLAN.md`
- Design reference PNGs: `docs/design/`

## Commands (run from the repo root)
- `npm run dev`: app dev server (http://localhost:5173). Needs the content build first
- `npm run content`: bake published Sanity content into `app/public/content/` (`menu.json` and WebP photos; git-ignored). Fails if a released language has missing text. While text is still being entered, use `npm run content -- --allow-missing` (local only; the app shows `⟦…⟧`). `LAUNCH_CHECKS=1` also fails on sample content and missing photos or descriptions
- `npm run build`: content build, then type-check and build the app (this is the deploy build). `npm run build -w app` skips the content build
- `npm run preview -w app`: serve the built app (http://localhost:4173). The service worker (offline, updates) runs only in a build, not in `npm run dev`. Sanity CORS doesn't allow port 4173, so to load the live sold-out list add `-- --port 5173`, then unregister that service worker in DevTools, or it takes over the dev server
- `npm run lint`: oxlint
- `npm test`: Vitest
- `npm run studio:dev`: Sanity Studio dev server (http://localhost:3333)
- `npm run studio:check`: type-check (Studio and `scripts/`), schema validation and build for the Studio
- `npm run studio:deploy`: publish the Studio to `*.sanity.studio` (staff use it; ask first)
- `npm run import:dishes`: one-time bulk import into Sanity (done 2026-11-26; existing documents are never changed). Check with `npm run import:dishes -- -- --dry-run`. Edit menu content in the Studio, not in `scripts/import/`
- `node scripts/prepare-assets.mjs`: copy tag icons and the logo from the client folders next to the repo (only when those change)
- `node scripts/make-icons.mjs`: remake the app icons in `app/public/icons/` from the committed logo

## Fonts
Inter (EN, ID, RU, FR, ES), Noto Sans SC (zh), Noto Sans KR (ko), Noto Sans JP (ja), all self-hosted via `@fontsource` so they work offline. The type scale per font lives in `app/src/styles/tokens.css` and switches by the `lang` attribute. Add the Noto packages only when that language is released (they are large).

## Stack
- `app/`: Vite + React + TypeScript (npm workspace `@rrb/app`)
- Styling: Tailwind CSS v4 (`@tailwindcss/vite`), utility classes in the components; no per-component CSS files. Colours and shadows are in the `@theme` block of `app/src/styles/tokens.css`. The same file defines the text styles (`t-h2` … `t-cp-sm`) and `text-stroke-<px>`. Global rules are in `base.css`. Write sizes as design pixels (`w-[425px]`) so they match Figma; Tailwind's spacing scale (`w-4` = 16 px) is not used for layout.
- PWA: `vite-plugin-pwa` only generates the service worker (it precaches everything) and the manifest (`app/vite.config.ts`). Runtime code is in `app/src/sync/`: sold-out polling, app updates (our own registration, not the plugin's helper), Wake Lock and "Last updated"
- `studio/`: Sanity Studio (npm workspace `@rrb/studio`). Project ID, dataset and hostname are in `studio/project.ts`. It imports the language, food type and tag lists and their English names from `app/src`, so change them there. The `availability` document ID must not contain a dot (a public dataset hides such documents).
- `scripts/`: content build (`build-content.ts`, with its tested logic in `content/`) and bulk import. Planned: DeepL
- Hosting: Cloudflare Workers Free (`rrb-menu.ricerepublic.workers.dev`), static files only, configured in `wrangler.jsonc`; pushes to `main` deploy. All services must stay on free plans. Deploy setup, webhook, backups and restore: `docs/DEPLOY.md`.

## Rules
- Keep business logic (ordering, popup navigation, idle timer, translation resolution, sync) in pure, unit-tested modules, separate from React components.
- Never change what's on screen while a customer is browsing: queue availability and app updates, then apply them on S1.
- No fallback language: a released language with missing text must fail the build.
- English dish names are canonical. Non-English cards show the translated name large with the English name small at the bottom-left; the popup shows English above the translation.
- Never put invented dish descriptions in launch content. Mark sample or reused content with `isSample`.
- Never commit secrets (`.env*`, Sanity tokens, DeepL key). Keep the DeepL key out of chat.
- Translatable interface text lives in `app/src/i18n/<lang>.json`; never hard-code UI strings in components. Exception: "Rate us 5 stars on Google Reviews" stays English.
- Design is fixed at 1366×1024 in Figma but must also fit 16:10 (about 1280×800 CSS px, Galaxy Tab S7 FE).
- Figma MCP is on a Starter plan with a low call limit: work from `docs/design/` PNGs and ask the user for exports before calling Figma.
