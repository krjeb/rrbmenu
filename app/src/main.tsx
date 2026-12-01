import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// The fonts are self-hosted so they work offline. Inter covers Latin and Cyrillic.
// Noto Sans SC, KR and JP are split by unicode range, so the browser loads only the
// parts that the text on screen uses. The service worker precaches every part.
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/600-italic.css'
import '@fontsource/inter/700.css'
import '@fontsource/noto-sans-sc/500.css'
import '@fontsource/noto-sans-sc/700.css'
import '@fontsource/noto-sans-kr/500.css'
import '@fontsource/noto-sans-kr/700.css'
import '@fontsource/noto-sans-jp/500.css'
import '@fontsource/noto-sans-jp/700.css'
import './styles/index.css'
import App from './App.tsx'
import { loadMenu } from './menu/loadMenu'
import { setBakedUiStrings } from './i18n'

// The menu is part of the build, so there is no loading screen: the page stays blank for a moment.
void loadMenu().then((menu) => {
  setBakedUiStrings(menu.ui)
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App menu={menu} />
    </StrictMode>,
  )
})
