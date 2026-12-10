# RRB Multilingual Menu

An offline-capable, eight-language digital menu for the counter tablet at [Rice Republic Bali](https://www.ricerepublicbali.com), a fried rice and noodle restaurant in Canggu and Umalas.

**Live:** https://rrbmenu.ricerepublic.workers.dev (built for a landscape tablet)

![Language picker and dish grid](docs/screenshots/menu.png)

## The problem

The restaurant's paper menu lists dish names without descriptions or photos. Customers from many language backgrounds, especially those new to the dishes, rely on the cashier to explain each one. This menu lets them browse in their own language, see what is in a dish, and order with confidence. The paper menu stays available as a fallback.

## Features

- **8 languages:** English, Bahasa Indonesia, Simplified Chinese, Korean, Japanese, Russian, French, and Spanish. Customers can switch language at any time without losing their place.
- **32 dishes, 9 filters:** All, Recommended, Spicy, Vegetarian, and five food types (Fried Rice, Noodles, Chow Mein, Pad Thai, Stir Fry).
- **Dish popup:** full-screen photo, description, recommended add-ons, tags, and allergen note, with swipe or button navigation inside the active filter.
- **Offline first:** a PWA that precaches the menu, photos, and fonts. Only the sold-out list is fetched live, so staff can mark a dish sold out without a rebuild.
- **Kiosk behavior:** an idle "Still browsing?" prompt that returns to the language picker, a screen wake lock, and app updates that wait until the menu is idle so the screen never changes under a customer.
- **Staff-managed content:** menu text, photos, and translations live in Sanity Studio. Publishing there triggers a rebuild automatically.
- **Text fitting:** long translations shrink to fit their card instead of being clipped or overlapping.

**Performance:** Lighthouse (PageSpeed Insights, December 2026) scores 92–100 in all four categories on mobile and desktop, measured on the language picker screen.

## How it works

```
Sanity Studio ──publish──▶ Sanity dataset ──webhook──▶ Cloudflare build ──▶ static PWA
 (staff edit)                    │                      fetch content
                                 │                      resolve translations
                                 │                      optimize images
                                 │                      build the app
                                 └── CDN query (sold-out list only, polled at runtime) ──▶ app
```

### Design decisions

- **Content is baked in at build time.** At runtime the app needs nothing from the network except the sold-out list. That keeps it working offline and keeps every service on a free plan.
- **Typed translations win; DeepL fills the gaps.** Translations entered in the Studio always take priority. [DeepL](https://www.deepl.com/) fills only fields left empty, with a cache and a glossary that protects dish and brand names.
- **No silent fallback language.** The build fails if a released language has missing text, so a customer never sees a half-translated menu.
- **Business logic is separate from the UI.** Ordering, popup navigation, the idle timer, and translation resolution live in pure, unit-tested modules, not in React components.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS v4, `vite-plugin-pwa` (Workbox), Sanity (Studio and content API), DeepL API, Vitest, Oxlint, Cloudflare Workers (static assets), GitHub Actions (weekly Sanity backup).

## Getting started

Requires Node 22.12 or later.

```bash
npm install
npm run content -- --allow-missing   # bake published Sanity content locally
npm run dev                          # http://localhost:5173
```

Optional keys go in a root `.env` file (never committed): `DEEPL_API_KEY` for translating uncached text and `SANITY_WRITE_TOKEN` for writing translations back to Sanity.

```bash
npm test         # Vitest
npm run lint     # Oxlint
npm run build    # content build, type-check, production build
```

## Repository layout

| Path | Contents |
|---|---|
| `app/` | The React PWA (`src/menu`, `src/popup`, `src/idle`, `src/i18n`, `src/sync`) |
| `studio/` | Sanity Studio schemas and structure |
| `scripts/` | Content build, DeepL translation, bulk import |
| `docs/` | Product spec (`SPEC.md`), build plan, deployment notes, design references |

## Development notes

Built with an AI-assisted workflow using Claude Code. The project rules it follows are in [`CLAUDE.md`](CLAUDE.md). Dish translations were produced with Claude, reviewed with Gemini for register and cultural context, and entered into Sanity Studio, where they take priority over DeepL. The interface strings were drafted and finalized by the developer from the client's spreadsheet.

## Credits and license

Designed and built by Kristofer Thajeb for Rice Republic Bali. Code © 2026 Kristofer Thajeb. The logo, photography, tag icons, and menu content belong to Rice Republic Bali and are not licensed for reuse.