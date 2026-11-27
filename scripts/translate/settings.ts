/**
 * DeepL tuning: edit this file while tuning, then run `npm run translate:preview`.
 * A change retranslates (and uses allowance for) only the text it affects:
 * - model or custom instructions: all of that language
 * - context: the kind of text it belongs to
 * - protected term or glossary entry: text that contains it
 */
import type { LangCode } from '../../app/src/config/languages'
import type { UiKey } from '../../app/src/i18n'

export type TranslatedLang = Exclude<LangCode, 'en'>

export interface LanguageSettings {
  modelType: 'quality_optimized' | 'latency_optimized'
  /** Up to 10, each at most 300 characters. Confirmed to work for ID, RU and ZH-HANS only. */
  customInstructions: string[]
  /** English term → how DeepL must translate it. Synced to the account's one glossary. */
  glossary: Record<string, string>
  /** Terms from PROTECTED_TERMS that DeepL may translate in this language. */
  unprotected?: string[]
}

const defaults = (): LanguageSettings => ({ modelType: 'quality_optimized', customInstructions: [], glossary: {} })

export const SETTINGS: Record<TranslatedLang, LanguageSettings> = {
  // Developer's wording (2026-11-27). Indonesian has its own word for kway teow.
  id: {
    ...defaults(),
    glossary: {
      'Kway Teow': 'Kwetiau',
      'Fried eggs': 'Telur mata sapi',
      'Flat Rice Noodles': 'kwetiau',
      'Choy Sum': 'choy sum',
      'Caramelized Soy Sauce': 'kecap asin',
    },
    unprotected: ['Kway Teow'],
  },
  zh: defaults(),
  ko: defaults(),
  ja: defaults(),
  ru: defaults(),
  fr: defaults(),
  es: defaults(),
}

/** Kept exactly as written (case-sensitive, whole words), unless a language lists it as `unprotected`. */
export const PROTECTED_TERMS: readonly string[] = ['Republic', 'XO', 'Kway Teow', 'Kampung']

/** The terms kept as written in one language. */
export const protectedFor = (settings: LanguageSettings, terms: readonly string[] = PROTECTED_TERMS) =>
  terms.filter((term) => !settings.unprotected?.includes(term))

export type TextKind = 'dishName' | 'description' | 'note' | 'addOn' | 'ui'

/** Sent as DeepL's `context`: guides the translation, is not translated and is not billed. */
const CONTEXT: Record<TextKind, string> = {
  dishName: 'The name of a dish on the menu of an Asian restaurant.',
  description: 'The description of a dish on the menu of an Asian restaurant.',
  note: 'A note about how a group of dishes is made, on the menu of an Asian restaurant.',
  addOn: 'An optional add-on or upgrade for a dish, on the menu of an Asian restaurant.',
  ui: "Text on the screen of a restaurant's tablet menu.",
}

/** Extra context for short interface text whose meaning is unclear on its own. */
const UI_CONTEXT: Partial<Record<UiKey, string>> = {
  'filter.all': 'A menu filter button that shows every dish.',
  soldOut: 'A label on a dish that is no longer available today.',
  'a11y.close': 'The label of a button that closes the dish details.',
  'addOns.heading': 'The heading above optional extras that can be added to a dish.',
  'idle.keepBrowsing': 'A button a customer presses to continue looking at the menu.',
}

export function contextFor(kind: TextKind, uiKey?: UiKey): string {
  const extra = uiKey && UI_CONTEXT[uiKey]
  return extra ? `${CONTEXT.ui} ${extra}` : CONTEXT[kind]
}
