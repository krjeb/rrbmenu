import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

/** --color-orange: the splash screen and system bars match the app. */
const ORANGE = '#fe6305'

// https://vite.dev/config/
export default defineConfig({
  // IPv4: by default the preview may listen only on ::1, which the tablet's `adb reverse` didn't reach.
  preview: { host: '127.0.0.1' },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      // A new version waits until the app lets it take over on S1 (src/sync/appUpdate.ts).
      registerType: 'prompt',
      // Registered by the app's own code (src/hooks/useAppUpdate.ts).
      injectRegister: false,
      manifest: {
        id: '/',
        name: 'Rice Republic Menu',
        short_name: 'RR Menu',
        description: "Rice Republic Bali's menu",
        lang: 'en',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'landscape',
        background_color: ORANGE,
        theme_color: ORANGE,
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      // The icons are already matched by globPatterns.
      includeManifestIcons: false,
      workbox: {
        // Everything the menu needs offline, including menu.json and the photos.
        // Fonts: only woff2 (the tablet's Chrome never asks for the woff fallbacks).
        globPatterns: ['**/*.{html,js,css,woff2,svg,png,webp,json}'],
        // Workbox skips larger files; a photo that is skipped would be missing offline.
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        // Controls the page from the first visit, without waiting for a reload.
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
})
