/** The review file for Gemini (pure): English, DeepL's result and any typed translation. */
import type { MenuTranslationRequest } from '../content/buildMenu'
import type { TranslationRequest } from './translator'
import { protectedFor, type LanguageSettings, type TextKind, type TranslatedLang } from './settings'

const SECTIONS: [TextKind, string][] = [
  ['dishName', 'Dish names'],
  ['description', 'Dish descriptions'],
  ['note', 'Group notes'],
  ['addOn', 'Add-ons'],
  ['ui', 'Interface text'],
]

const cell = (text: string) => text.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>')

export function reviewFile(
  lang: TranslatedLang,
  requests: MenuTranslationRequest[],
  translated: (request: TranslationRequest) => string | undefined,
  settings: LanguageSettings,
  date: string,
): string {
  const list = (values: string[]) => (values.length ? values.join('; ') : 'none')
  const lines = [
    `# DeepL translation preview: ${lang} (${date})`,
    '',
    'Nothing here is published. "Typed" is the translation entered by hand, which the menu uses',
    'instead of DeepL wherever it exists.',
    '',
    `- Model: ${settings.modelType}`,
    `- Custom instructions: ${list(settings.customInstructions)}`,
    `- Extra instructions for descriptions: ${list(settings.descriptionInstructions ?? [])}`,
    `- Glossary: ${list(Object.entries(settings.glossary).map(([en, to]) => `${en} → ${to}`))}`,
    `- Kept as written: ${list(protectedFor(settings))}`,
  ]
  for (const [kind, title] of SECTIONS) {
    const rows = requests.filter((r) => r.kind === kind)
    if (!rows.length) continue
    lines.push('', `## ${title}`, '', '| Where | English | DeepL | Typed |', '|---|---|---|---|')
    for (const row of rows) {
      const where = row.isSample ? `${row.where} (SAMPLE TEXT)` : row.where
      lines.push(`| ${cell(where)} | ${cell(row.source)} | ${cell(translated(row) ?? '')} | ${cell(row.manual ?? '')} |`)
    }
  }
  return `${lines.join('\n')}\n`
}
