import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Inter (Latin and Cyrillic) is self-hosted so it works offline.
// Noto Sans SC/KR/JP are added with V3–V5.
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/600-italic.css'
import '@fontsource/inter/700.css'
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
