export const LANG_CODES = ['en', 'id', 'zh', 'ko', 'ja', 'ru', 'fr', 'es'] as const
export type LangCode = (typeof LANG_CODES)[number]

export interface LanguageConfig {
  code: LangCode
  /** Name shown on S1 and in the language menu, in the language itself. */
  endonym: string
  /** BCP 47 tag for the `lang` attribute (picks fonts and type scale). */
  htmlLang: string
  /** Target code for the DeepL API (M7). */
  deeplTarget: string
  /** Shown to customers. V1: English and Indonesian. V2 adds Russian, French and Spanish. */
  released: boolean
  /** `manual`: only typed translations. `deepl`: manual first, then DeepL (M7). */
  mode: 'manual' | 'deepl'
}

/** In S1 order (as designed). */
export const LANGUAGES: readonly LanguageConfig[] = [
  { code: 'en', endonym: 'English', htmlLang: 'en', deeplTarget: 'EN-US', released: true, mode: 'manual' },
  { code: 'id', endonym: 'B. Indonesia', htmlLang: 'id', deeplTarget: 'ID', released: true, mode: 'deepl' },
  { code: 'zh', endonym: '简体中文', htmlLang: 'zh-Hans', deeplTarget: 'ZH-HANS', released: false, mode: 'manual' },
  { code: 'ko', endonym: '한국어', htmlLang: 'ko', deeplTarget: 'KO', released: false, mode: 'manual' },
  { code: 'ja', endonym: '日本語', htmlLang: 'ja', deeplTarget: 'JA', released: false, mode: 'manual' },
  { code: 'ru', endonym: 'Русский', htmlLang: 'ru', deeplTarget: 'RU', released: true, mode: 'deepl' },
  { code: 'fr', endonym: 'Français', htmlLang: 'fr', deeplTarget: 'FR', released: true, mode: 'deepl' },
  { code: 'es', endonym: 'Español', htmlLang: 'es', deeplTarget: 'ES', released: true, mode: 'deepl' },
]

export const RELEASED_LANGUAGES = LANGUAGES.filter((l) => l.released)

export function languageConfig(code: LangCode): LanguageConfig {
  return LANGUAGES.find((l) => l.code === code)!
}
