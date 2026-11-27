/** Makes the account's glossary match the entries in settings.ts. The plan allows one glossary. */
import type { DeepLApi, GlossaryDictionary } from './client'
import type { LanguageSettings } from './settings'

export const GLOSSARY_NAME = 'rrbmenu'

const sorted = (tsv: string) => tsv.split(/\r?\n/).filter(Boolean).sort().join('\n')

/** One dictionary per language that has entries. DeepL's codes here are the root ones (`zh`). */
export function dictionariesFrom(settings: Record<string, LanguageSettings>): GlossaryDictionary[] {
  return Object.entries(settings).flatMap(([lang, { glossary }]) => {
    const entries = Object.entries(glossary).map(([source, target]) => {
      if (!source.trim() || !target.trim() || /[\t\r\n]/.test(source + target)) {
        throw new Error(`Invalid ${lang} glossary entry "${source}": both sides need text on one line`)
      }
      return `${source.trim()}\t${target.trim()}`
    })
    return entries.length ? [{ source_lang: 'en', target_lang: lang, entries: entries.join('\n') }] : []
  })
}

/** Returns the glossary's ID, or undefined when settings.ts has no entries. */
export async function syncGlossary(api: DeepLApi, wanted: GlossaryDictionary[]): Promise<string | undefined> {
  if (!wanted.length) return undefined
  const glossaries = await api.listGlossaries()
  const ours = glossaries.find((g) => g.name === GLOSSARY_NAME)
  if (!ours) {
    // Never delete a glossary this script didn't make.
    if (glossaries.length) {
      throw new Error(
        `The DeepL account already has the glossary "${glossaries[0].name}", and the plan allows one. ` +
          `Delete or rename it to "${GLOSSARY_NAME}" in your DeepL account.`,
      )
    }
    return (await api.createGlossary(GLOSSARY_NAME, wanted)).glossary_id
  }

  const id = ours.glossary_id
  const existing = new Set(ours.dictionaries.map((d) => d.target_lang.toLowerCase()))
  for (const dictionary of wanted) {
    const same =
      existing.has(dictionary.target_lang) &&
      sorted(await api.glossaryEntries(id, 'en', dictionary.target_lang)) === sorted(dictionary.entries)
    if (!same) await api.putDictionary(id, dictionary)
  }
  for (const lang of existing) {
    if (!wanted.some((d) => d.target_lang === lang)) await api.deleteDictionary(id, 'en', lang)
  }
  return id
}
