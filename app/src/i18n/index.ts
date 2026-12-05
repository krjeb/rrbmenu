import type { LangCode } from '../config/languages'
import en from './en.json'
import es from './es.json'
import fr from './fr.json'
import id from './id.json'
import ja from './ja.json'
import ko from './ko.json'
import ru from './ru.json'
import zh from './zh.json'

export type UiKey = keyof typeof en
type UiStrings = Partial<Record<UiKey, string>>

/** Manual interface translations. In `deepl` mode, DeepL fills the keys left out. */
export const UI_STRINGS: Partial<Record<LangCode, UiStrings>> = { en, id, zh, ko, ja, ru, fr, es }

/** English-only text, by design: shown on S1 before a language is chosen, or kept in English everywhere. */
export const FIXED_EN = {
  chooseLanguage: 'Explore in Your Language',
  googleReviews: 'Rate us 5 stars on Google Reviews',
} as const

export const lastUpdatedText = (ago: string) => `Last updated ${ago}`

/** Marks missing text on screen during development. A normal content build fails instead. */
export const missing = (lang: LangCode, key: string) => `⟦${lang}: ${key}⟧`

let bakedStrings: Partial<Record<LangCode, UiStrings>> = {}

/** Adds the DeepL interface text that the content build put in menu.json. Manual strings win. */
export function setBakedUiStrings(strings: Partial<Record<LangCode, UiStrings>> = {}) {
  bakedStrings = strings
}

export function t(lang: LangCode, key: UiKey): string {
  return UI_STRINGS[lang]?.[key]?.trim() || bakedStrings[lang]?.[key] || missing(lang, key)
}

/** Interface keys a language lacks, for the release check. */
export function missingUiKeys(lang: LangCode): UiKey[] {
  const strings = UI_STRINGS[lang] ?? {}
  return (Object.keys(en) as UiKey[]).filter((k) => !strings[k]?.trim())
}
