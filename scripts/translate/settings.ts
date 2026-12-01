/**
 * DeepL tuning: edit this file while tuning, then run `npm run translate:preview`.
 * A change retranslates (and uses allowance for) only the text it affects:
 * - model or custom instructions: all of that language (description instructions: its descriptions)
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
  /** Added to the instructions for dish descriptions only. */
  descriptionInstructions?: string[]
  /** English term → how DeepL must translate it. Synced to the account's one glossary. */
  glossary: Record<string, string>
  /** Terms from PROTECTED_TERMS that DeepL may translate in this language. */
  unprotected?: string[]
}

const defaults = (): LanguageSettings => ({ modelType: 'quality_optimized', customInstructions: [], glossary: {} })

/** The client's English descriptions are in title case; translations shouldn't be. */
const SENTENCE_CASE =
  'The English is in title case. Write the translation in sentence case: capitalize only the first word ' +
  'of each sentence and proper names such as places, brands and dish names.'

const sentenceCase = (): LanguageSettings => ({ ...defaults(), descriptionInstructions: [SENTENCE_CASE] })

export const SETTINGS: Record<TranslatedLang, LanguageSettings> = {
  // Developer's wording (2026-11-27). Indonesian has its own word for kway teow.
  id: {
    ...sentenceCase(),
    glossary: {
      'Kway Teow': 'Kwetiau',
      'Flat Rice Noodles': 'kwetiau',
      'Rice Noodles': 'mi beras',
      Noodles: 'mi',
      // "Noodles" alone didn't stop DeepL writing "Mie Goreng".
      'Fried Noodles': 'Mi Goreng',
      'Fried eggs': 'Telur mata sapi',
      'Fried Egg': 'telur mata sapi',
      // Meat and seafood
      'Pork Belly': 'samcan babi',
      Tenderloin: 'tenderloin',
      Fishball: 'Bakso ikan',
      'Chinese Pork Sausage': 'sosis babi',
      'Chinese Style Pork Sausage': 'sosis babi',
      Fishballs: 'bakso ikan',
      Squid: 'cumi',
      // Vegetables and nuts
      'Choy Sum': 'choy sum',
      'Chinese Broccoli': 'brokoli',
      'Green Beans': 'buncis',
      Basil: 'daun kemangi',
      'Bean Sprouts': 'tauge',
      Onions: 'bawang bombai',
      Cabbage: 'kubis',
      Peppers: 'paprika',
      'Baby Corn': 'jagung muda',
      Cashews: 'kacang mede',
      // Seasonings and sides
      'Caramelized Soy Sauce': 'kecap asin',
      'Dried Chili': 'cabai kering',
      'Chili Flakes': 'cabai bubuk',
      'Tamarind Sauce': 'saus asam jawa',
      'Ground Peanuts': 'kacang tumbuk',
      Lime: 'jeruk nipis',
      // Menu wording
      'Protein of your choice': 'pilihan protein',
      'Wok-Tossed': 'ditumis wok',
      'Steamed Rice': 'nasi putih',
      // Dish names
      'Chicken Chow Mein': 'Chow Mein Ayam',
      'Shrimp Chow Mein': 'Chow Mein Udang',
      'Pork Chow Mein': 'Chow Mein Babi',
      'Chicken Pad Thai': 'Pad Thai Ayam',
      'Tofu Pad Thai': 'Pad Thai Tahu',
      'Shrimp Pad Thai': 'Pad Thai Udang',
      'Pork Pad Thai': 'Pad Thai Babi',
      'Vegetable Pad Thai': 'Pad Thai Sayuran',
      'Beef Pad Kra Pao': 'Pad Kra Pao Sapi',
      'Pork Pad Kra Pao': 'Pad Kra Pao Babi',
      'Chicken Pad Kra Pao': 'Pad Kra Pao Ayam',
      'Shrimp Pad Kra Pao': 'Pad Kra Pao Udang',
      'Tempeh Pad Kra Pao': 'Pad Kra Pao Tempe',
      Szechuan: 'Sichuan',
      'Beef & Broccoli': 'Tumis Sapi & Brokoli',
      'Cashew Chicken': 'Ayam Kacang Mede',
    },
    unprotected: ['Kway Teow'],
  },
  zh: defaults(),
  ko: defaults(),
  ja: defaults(),
  // V2: developer-approved wording (2026-12-01). In Russian and French the glossary, not tag
  // protection, handles XO and Kway Teow: tags would split a whole-name entry such as
  // "XO Fried Kway Teow", so it would never match.
  ru: {
    ...sentenceCase(),
    glossary: {
      'Choy Sum': 'чой сум',
      'Chow Mein': 'Чау мейн',
      'Chicken Chow Mein': 'Чау мейн с курицей',
      'Shrimp Chow Mein': 'Чау мейн с креветками',
      'Pork Chow Mein': 'Чау мейн со свининой',
      'Beef Pad Kra Pao': 'Пад кра пао с говядиной',
      'Pork Pad Kra Pao': 'Пад кра пао со свининой',
      'Chicken Pad Kra Pao': 'Пад кра пао с курицей',
      'Shrimp Pad Kra Pao': 'Пад кра пао с креветками',
      'Tempeh Pad Kra Pao': 'Пад кра пао с темпе',
      'XO Fried Kway Teow': 'Жареный Kway Teow XO',
      'Fried Kway Teow': 'Жареный Kway Teow',
      'Kway Teow': 'Kway Teow',
      XO: 'XO',
    },
    unprotected: ['XO', 'Kway Teow'],
  },
  fr: {
    ...sentenceCase(),
    glossary: {
      Pickles: 'légumes marinés',
      'Fried Rice': 'riz sauté',
      'XO Fried Kway Teow': 'Kway Teow sauté XO',
      'Fried Kway Teow': 'Kway Teow sauté',
      'Kway Teow': 'Kway Teow',
      XO: 'XO',
    },
    unprotected: ['XO', 'Kway Teow'],
  },
  es: { ...sentenceCase(), glossary: { 'Fried Shallots': 'chalotas fritas' } },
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
