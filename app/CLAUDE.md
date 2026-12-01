# App (`app/`)

## Fonts
Inter (EN, ID, RU, FR, ES), Noto Sans SC (zh), Noto Sans KR (ko), Noto Sans JP (ja), all self-hosted via `@fontsource` so they work offline. The type scale per font lives in `app/src/styles/tokens.css` and switches by the `lang` attribute. The Noto fonts are large: they are split by unicode range, and the service worker precaches every part (about 15 MB). `--font-en` sets the English names beside a CJK translation in Noto.

## Stack
- Styling: Tailwind CSS v4 (`@tailwindcss/vite`), utility classes in the components; no per-component CSS files. Colours and shadows are in the `@theme` block of `app/src/styles/tokens.css`. The same file defines the text styles (`t-h2` … `t-cp-sm`) and `text-stroke-<px>`. Global rules are in `base.css`. Write sizes as design pixels (`w-[425px]`) so they match Figma; Tailwind's spacing scale (`w-4` = 16 px) is not used for layout.
- PWA: `vite-plugin-pwa` only generates the service worker (it precaches everything) and the manifest (`app/vite.config.ts`). Runtime code is in `app/src/sync/`: sold-out polling, app updates (our own registration, not the plugin's helper), Wake Lock and "Last updated"
