import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Inter (Latin and Cyrillic) is self-hosted so it works offline.
// Noto Sans SC/KR/JP are added with V3–V5.
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import './styles/tokens.css'
import './styles/base.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
