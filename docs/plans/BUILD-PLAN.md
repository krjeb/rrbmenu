# Build plan: RRB multilingual menu (MLM)

## Context
Rice Republic Bali's paper menu has no photos or descriptions, so customers depend on the cashier to explain dishes. We are building the tablet menu defined in `docs/SPEC.md`: an offline-capable, landscape PWA with a language picker (S1), filterable dish cards, a full-screen dish popup, sold-out handling and an idle reset. Content lives in a new Sanity project. V1 releases English and Indonesian, with Indonesian entered manually first and DeepL added later. The `rrb-mlm` folder has no app code yet (only `docs/`, an empty `.gitignore`, an empty `assets/`, an empty `before-deepl-integration.md`, a copy of the DeepL report and `.claude/settings.local.json`) and is not a Git repository.

**Decisions made in planning:** Vite + React (TypeScript). Staff use Sanity Studio as **Administrators**, because Sanity Free has only Administrator and Viewer roles.

## Free-plan limits that shape the design (official pages; Sanity checked 2026-11-25, Cloudflare 2026-11-26)
- **Sanity Free:** 20 seats; only Administrator and Viewer roles; 2 public datasets; 10k documents; 250k API and 1M API CDN requests a month; 100 GB bandwidth; 2 GROQ webhooks; free Studio hosting on `*.sanity.studio`; draft history 3 days, no complete history. At a limit, the public API is **blocked** (HTTP 402) rather than billed. A browser app reading the dataset needs its origin added under CORS; build-time fetches don't.
- **Cloudflare Workers Free:** 3,000 build minutes a month; 1 concurrent build; 20-minute build limit; deploy hooks limited to 10 builds a minute per Worker and 100 per account; requests for static files are free and unlimited. Its terms on business use have not been checked. (It replaced Vercel Hobby on 2026-11-26: Vercel's account verification couldn't be completed.)
- **Expected use:** one tablet polling availability every 60 seconds for about 14 hours a day is about 25k CDN requests a month, well within the limits.

## Architecture
```
Sanity Studio (rrbmenu.sanity.studio) ──publish──> Sanity dataset (public)
   │ webhook (content types only)                     │ apicdn query (sold-out list only)
   ▼                                                  ▼
Cloudflare deploy hook ─> build: fetch content → resolve translations → download images
                        → menu.json + WebP images → vite build (PWA, precached)
                                                      ▼
                         Tablet PWA: content baked in, works offline;
                         availability fetched at runtime, applied only on S1
```
- **Content is baked into each build** (dishes, notes, add-ons, translations, images). It works offline, translation can run at build time, and a failed build leaves the previous deployment live.
- **Only availability is fetched at runtime**, so a sold-out change doesn't need a rebuild. The webhook filter excludes the `availability` and `translationCache` types. Excluding `translationCache` also prevents rebuild loops.
- **Updates never change the screen mid-browse.** New availability and new app versions (service-worker updates) are stored while a customer browses and applied on S1.
- **Offline:** the service worker precaches the app, `menu.json` and all images. The last availability is saved on the device. No offline warning.

## Repository layout (npm workspaces, one Git repository)
- `app/`: Vite + React + TypeScript PWA (`vite-plugin-pwa`/Workbox)
  - `src/i18n/en.json`: fixed interface text. Manual translations live in `src/i18n/<lang>.json`.
  - `src/config/languages.ts`: code, endonym, DeepL code, `released`, mode (`manual` or `deepl`)
  - Logic in pure modules: `menu/ordering.ts`, `menu/navigation.ts`, `idle/idleMachine.ts`, `sync/availability.ts`, `sync/appUpdate.ts`
- `studio/`: Sanity Studio, deployed with `sanity deploy`
- `scripts/`: `build-content.ts`, `translate/` (DeepL client, cache, preview report), `import-dishes.ts`, `check-content.ts`
- `docs/`: SPEC, design PNGs, this plan (copied to `docs/plans/BUILD-PLAN.md`)
- `.github/workflows/backup.yml`: weekly Sanity export

## Sanity content model
- `dish`: canonical English name; manual name translations; food type (one of the 5); order within the group; description (English plus manual translations); photo (transparent PNG); tags (fixed list of 8); add-on references; optional group note reference; `isSample` flag.
- `dishNote`: the persistent extra descriptions (Fried Rice, Chow Mein, Pad Thai, Pad Kra Pao), with manual translations.
- `addOn`: name with manual translations, and no price.
- `availability` (singleton, shown as **"Sold out today"**): a list of sold-out dish references. Staff change one document and publish once.
- `translationCache` (hidden from the Studio menu): DeepL results per language, keyed by a hash of the source text and settings version.
- Filters and category names are fixed interface text, not documents. Recommended, Spicy and Vegetarian come from tags.

**Translation rule for each string:** a manual translation (Sanity field or `<lang>.json`) wins. Otherwise, in `deepl` mode, use a cached DeepL result, then call DeepL. If a released language is still missing text, the build fails.

## Milestones (each ends with a commit and a check on the Tab S7 FE)
**M0. Setup.** `git init`; fill `.gitignore` (`node_modules`, `dist`, `.env*`, `.claude/settings.local.json`); scaffold workspaces; add `CLAUDE.md` (commands, rules, link to SPEC); copy this plan to `docs/plans/`; update SPEC with the decisions and limits above. You create a private GitHub repo with `gh` under your personal account. I won't move your existing files.

**M1. Interface from fixture data** (no Sanity yet). Build S1, the sidebar with filters, cards (including sold-out and English-under-translation layouts, tags at the bottom-right), the dish popup (counter "3 / 32", swipe and arrows, loops, skips sold-out), the language menu (changing language keeps the view), and the idle popup (60 seconds, then 8 seconds; only the button dismisses it; never on S1). Use your PNG exports and SVG icons. Lay it out for both 1366×1024 and 16:10 (about 1280×800 CSS pixels). The sidebar must fit the shorter height. **Needs:** the font names, weights and files used in the mockups (only Lazy Dog is in `font-family`), plus PNG exports of S1 and the language menu.

**M2. Sanity project and Studio.** You run `! npx sanity login`; I create the project and dataset, schemas, the "Sold out today" singleton and Studio structure, then deploy the Studio. Add CORS origins for `http://localhost:5173` and the live site (M6 changed its address).

**M3. Bulk import.** `import-dishes.ts` creates 32 dishes from `../rrb_dish imgs/<group>/NN-Name-transparent.png`. The number prefix gives the initial order. It also adds the group notes, the 13 add-ons and each dish's tags and add-ons, as confirmed on 2026-11-26 (`scripts/import/menuData.ts`). XO Fried Kway Teow has no cutout, so the Republic Fried Kway Teow photo is reused and the dish is marked `isSample`. You enter descriptions and Indonesian text in Studio. (Changed 2026-12-01: Shrimp Pad Kra Pao replaced Crispy Pork Belly Rice, and XO Fried Kway Teow got its own cutout.)

**M4. Content build.** `build-content.ts` fetches published content, applies the translation rule, downloads WebP images from Sanity (two widths), writes `menu.json` and runs the missing-text check. With `LAUNCH_CHECKS=1`, it also fails on `isSample` content or missing photos and descriptions.

**M5. PWA and sync.** Precache everything; manifest (landscape, standalone, icons from the logo); Wake Lock while visible; availability polling (60 seconds, applied on S1); app updates applied on S1; "Last updated … ago" from the last successful sync.

**M6. Deploy.** Create the Cloudflare Worker `rrbmenu` (static files only, `wrangler.jsonc`), connected to GitHub, at `rrbmenu.ricerepublic.workers.dev`. Add that address to Sanity's CORS origins. Add a deploy hook and a Sanity webhook filtered with `_type in ["dish","dishNote","addOn"]` (only the types the content build reads, so sold-out changes, the translation cache and photo uploads don't rebuild). Add the weekly backup Action (`sanity dataset export`, kept as a 90-day artifact). Install the app on the Tab S7 FE. Steps: `docs/DEPLOY.md`.

**M7. DeepL (after your API key tests in SPEC section 12).** DeepL client using `api-free` or `api` (from your test); glossary sync; `context` and protected terms (`translate="no"`); cache in Sanity; `npm run translate:preview -- --lang id` writes a review file for Gemini without publishing. Switch a language to `deepl` mode when you're satisfied (steps in `docs/DEPLOY.md`; it needs a Sanity write token for the cache).

**M8. Launch.** Turn on `LAUNCH_CHECKS`; check the counter tablet setup (Redmi Pad 10.61) in the Android Studio emulator; set up a shared staff Administrator account. The developer makes the staff guide outside the repository, in Canva. (Changed 2026-12-01: the plan had staff Administrator accounts and a staff guide written as part of this repository's work. Done that day: launch checks on, emulator test passed, shared account added. Steps: `docs/DEPLOY.md`.)

## Verification
- **Vitest:** ordering (food type, then group order, sold-out last); filter counts include sold-out; navigation loops and skips sold-out; idle machine with fake timers (touch resets, popup touches don't, 8-second reset clears state); translation rule and missing-text check; availability applied only on S1.
- **Playwright** at 1280×800 and 1366×1024: S1 → menu opens on All; change filter → scroll returns to top; open, swipe and close a dish; change language with the popup open; sold-out card doesn't open; idle reset with a controlled clock; offline reload still shows the menu.
- **Visual:** chrome-devtools MCP screenshots compared with `docs/design/*.png`.
- **Devices:** Tab S7 FE via USB (`adb reverse tcp:5173 tcp:5173`, `chrome://inspect`), Android Studio emulator, then the counter tablet. Check install, landscape, screen awake, offline mode (airplane mode) and a sold-out change appearing on S1.

## Risks and open items
- **Staff are Administrators,** through one shared account on the counter tablet, and could delete content or change settings. Mitigations: weekly backups, the staff guide and signing out after changes.
- **Manual translations can go stale** when the English changes. The Studio field help reminds editors to update them.
- **Figma MCP quota** is low, so I'll work from PNG exports and ask for more when needed.
- **Text fitting**, the **sidebar height on 16:10** and **popup readability** are confirmed through live tests.
- **SPEC correction:** 31 transparent cutouts exist; XO Fried Kway Teow lacks one. 30 edited JPGs exist but aren't used by the design.
