import { defineField, defineType } from 'sanity'

/**
 * DeepL results, written by the content build (M7). Hidden from the Studio menus.
 * Excluded from the rebuild webhook so that caching can't cause a rebuild loop.
 */
export const translationCache = defineType({
  name: 'translationCache',
  title: 'Translation cache',
  type: 'document',
  readOnly: true,
  fields: [
    defineField({ name: 'language', type: 'string' }),
    defineField({ name: 'sourceText', type: 'text' }),
    defineField({ name: 'sourceHash', description: 'Hash of the source text and settings version.', type: 'string' }),
    defineField({ name: 'settingsVersion', type: 'string' }),
    defineField({ name: 'translation', type: 'text' }),
  ],
})
