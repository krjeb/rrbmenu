import { defineField, defineType, type CustomValidator } from 'sanity'
import { LANGUAGES, type LanguageConfig } from '../../app/src/config/languages'

const TRANSLATIONS = LANGUAGES.filter((l) => l.code !== 'en')

export const STALE_HINT = 'If you change the English, update the translations too.'

const LATER = { name: 'later', title: 'Languages not released yet', options: { collapsible: true, collapsed: true } }

function languageField(language: LanguageConfig, type: 'string' | 'text') {
  return defineField({
    name: language.code,
    title: language.code === 'en' ? 'English' : language.endonym,
    type,
    ...(type === 'text' ? { rows: 3 } : {}),
    ...(language.released ? {} : { fieldset: LATER.name }),
  })
}

/** Translations of a value whose English is stored elsewhere (dish names). */
export const nameTranslations = defineType({
  name: 'nameTranslations',
  title: 'Name translations',
  type: 'object',
  fieldsets: [LATER],
  fields: TRANSLATIONS.map((l) => languageField(l, 'string')),
})

/** English plus translations, on one line. */
export const localizedString = defineType({
  name: 'localizedString',
  title: 'Text',
  type: 'object',
  fieldsets: [LATER],
  fields: LANGUAGES.map((l) => languageField(l, 'string')),
})

/** English plus translations, several lines. */
export const localizedText = defineType({
  name: 'localizedText',
  title: 'Text',
  type: 'object',
  fieldsets: [LATER],
  fields: LANGUAGES.map((l) => languageField(l, 'text')),
})

export const hasEnglish: CustomValidator<unknown> = (value) =>
  (value as { en?: string } | undefined)?.en?.trim() ? true : 'Add the English text.'
