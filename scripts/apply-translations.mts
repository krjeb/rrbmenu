/**
 * Puts typed (manual) translations into Sanity and the interface strings file.
 *
 *   npx tsx scripts/apply-translations.mts <lang> <extract.json>            dry run: report only
 *   npx tsx scripts/apply-translations.mts <lang> <extract.json> --write    apply
 *
 * The extract file comes from the client's spreadsheet: { dishes: [{name, en, tr}],
 * ui: {English: translated}, names: {English: translated} }. Every text is matched to
 * Sanity by its English text, and a mismatch is reported instead of guessed.
 * Dish names are only written with --names.
 * Typed text wins over DeepL, so the language's `mode` is left alone.
 * Needs SANITY_WRITE_TOKEN in the repo-root .env.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import en from '../app/src/i18n/en.json'
import { PROJECT_ID, DATASET } from '../studio/project'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const envFile = path.join(ROOT, '.env')
if (existsSync(envFile)) process.loadEnvFile(envFile)

const [lang, extractPath] = process.argv.slice(2)
const write = process.argv.includes('--write')
const withNames = process.argv.includes('--names')
if (!lang || !extractPath) throw new Error('Usage: apply-translations.mts <lang> <extract.json> [--write] [--names]')
const token = process.env.SANITY_WRITE_TOKEN?.trim()
if (!token) throw new Error('SANITY_WRITE_TOKEN is missing from .env')

type Extract = {
  dishes: { name: string; en: string; tr: string }[]
  ui: Record<string, string>
  names: Record<string, string>
  tags?: Record<string, string>
}
const data: Extract = JSON.parse(readFileSync(extractPath, 'utf8'))

const norm = (s: string | undefined) => (s ?? '').replace(/\s+/g, ' ').trim()
const base = `https://${PROJECT_ID}.api.sanity.io/v2025-02-19/data`
const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

type Doc = { _id: string; _type: string; name?: string | Record<string, string>; description?: Record<string, string> }
const query = '*[_type in ["dish","addOn"]]{_id,_type,name,description}'
const res = await fetch(`${base}/query/${DATASET}?perspective=raw&query=${encodeURIComponent(query)}`, { headers })
if (!res.ok) throw new Error(`Sanity query failed: ${res.status} ${await res.text()}`)
const docs: Doc[] = (await res.json()).result

const isDraft = (d: Doc) => d._id.startsWith('drafts.')
const published = docs.filter((d) => !isDraft(d))
const draftIds = new Set(docs.filter(isDraft).map((d) => d._id.slice('drafts.'.length)))
const problems: string[] = []
const mutations: object[] = []
const report: string[] = []

/** Sets a field on the published document and, if the Studio has an open draft, on the draft too. */
function setField(doc: Doc, field: string, value: string) {
  mutations.push({ patch: { id: doc._id, set: { [field]: value } } })
  if (draftIds.has(doc._id)) mutations.push({ patch: { id: `drafts.${doc._id}`, set: { [field]: value } } })
}

// Dish descriptions, matched by dish name, with the English description checked.
const dishes = published.filter((d) => d._type === 'dish')
/** The sheet writes "Pad Kra Pao – Shrimp"; Sanity has "Shrimp Pad Kra Pao". */
const sanityName = (sheetName: string) => sheetName.replace(/^Pad Kra Pao\s*[–-]\s*(.+)$/, '$1 Pad Kra Pao')
const matchedDishes = new Set<string>()
for (const row of data.dishes) {
  const doc = dishes.find((d) => d.name === sanityName(row.name))
  if (!doc) {
    problems.push(`No dish "${row.name}" in Sanity`)
    continue
  }
  matchedDishes.add(doc._id)
  if (norm(doc.description?.en) !== norm(row.en)) {
    problems.push(`English description differs for "${row.name}":\n    sanity: ${doc.description?.en}\n    sheet:  ${row.en}`)
    continue
  }
  if (!row.tr?.trim()) {
    problems.push(`Empty ${lang} description for "${row.name}"`)
    continue
  }
  const before = doc.description?.[lang]
  report.push(`${before ? 'replace' : 'fill   '} description  ${row.name}`)
  setField(doc, `description.${lang}`, row.tr.trim())
}
for (const d of dishes) if (!matchedDishes.has(d._id)) problems.push(`Sanity dish "${d.name}" is not in the sheet`)

// Dish names (opt-in).
if (withNames) {
  for (const doc of dishes) {
    const tr = data.names[doc.name as string] ?? Object.entries(data.names).find(([k]) => sanityName(k) === doc.name)?.[1]
    if (!tr?.trim()) problems.push(`No ${lang} name for "${doc.name}"`)
    else {
      report.push(`name         ${doc.name} -> ${tr}`)
      setField(doc, `nameTranslations.${lang}`, tr.trim())
    }
  }
}

// Add-on names and interface strings, matched by English text.
const usedUi = new Set<string>()
for (const doc of published.filter((d) => d._type === 'addOn')) {
  const enName = (doc.name as Record<string, string>).en
  const wanted = norm(enName.replace(/^Upgrade rice to /, 'Upgrade to ')).toLowerCase()
  const key = Object.keys(data.ui).find((k) => norm(k).toLowerCase() === wanted)
  const value = key ? data.ui[key] : undefined
  if (!value) {
    report.push(`SKIPPED add-on "${enName}": no ${lang} text in the sheet`)
    continue
  }
  if (key) usedUi.add(key)
  report.push(`add-on        ${enName} -> ${value}`)
  setField(doc, `name.${lang}`, value.trim())
}

const uiFile = path.join(ROOT, `app/src/i18n/${lang}.json`)
const ui: Record<string, string> = existsSync(uiFile) ? JSON.parse(readFileSync(uiFile, 'utf8')) : {}
for (const [key, english] of Object.entries(en)) {
  // Tags have their own block in the sheet ("Beef" is a tag, not a filter).
  const source = key.startsWith('tag.') ? (data.tags ?? {}) : data.ui
  const sheetKey = Object.keys(source).find((k) => norm(k).toLowerCase() === norm(english).toLowerCase())
  if (!sheetKey) continue
  if (source === data.ui) usedUi.add(sheetKey)
  report.push(`ui           ${key}: ${source[sheetKey]}`)
  ui[key] = source[sheetKey].trim()
}
const unused = Object.keys(data.ui).filter((k) => !usedUi.has(k))
if (unused.length) report.push(`\nSheet texts not used anywhere:\n  - ${unused.join('\n  - ')}`)
const missingKeys = Object.keys(en).filter((k) => !ui[k])
if (missingKeys.length) report.push(`\nInterface keys still without ${lang} text: ${missingKeys.join(', ')}`)

console.log(report.join('\n'))
if (problems.length) console.log(`\nPROBLEMS (${problems.length}):\n${problems.map((p) => '  ! ' + p).join('\n')}`)
console.log(`\n${mutations.length} Sanity patches ready.${write ? '' : ' Dry run: nothing written. Add --write to apply.'}`)

if (write) {
  if (problems.length) throw new Error('Not writing while there are problems.')
  const out = await fetch(`${base}/mutate/${DATASET}`, { method: 'POST', headers, body: JSON.stringify({ mutations }) })
  if (!out.ok) throw new Error(`Sanity write failed: ${out.status} ${await out.text()}`)
  writeFileSync(uiFile, JSON.stringify(ui, null, 2) + '\n')
  console.log(`Written to Sanity and ${path.relative(ROOT, uiFile)}.`)
}
