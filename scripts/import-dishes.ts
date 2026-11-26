/**
 * Bulk import (M3): creates the group notes, add-ons and dishes, with their photos.
 *
 *   npm run import:dishes -- -- --dry-run   check the data and photos, write nothing
 *   npm run import:dishes                   import, using your `sanity login`
 *
 * Safe to run again: a document that already exists (published or draft) is left
 * untouched, so edits made in the Studio are never overwritten.
 */
import { createReadStream } from 'node:fs'
import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { getCliClient } from 'sanity/cli'
import { FOOD_TYPES } from '../app/src/menu/types'
import { ADD_ONS, DISHES, GROUP_ADD_ONS, NOTES, type AddOnKey } from './import/menuData'

// The command runs in studio/; the client's photo folder sits next to the repository.
const PHOTO_ROOT = path.resolve(process.cwd(), '../../rrb_dish imgs')
const SUFFIX = '-transparent.png'

// Document IDs must not contain a dot: a public dataset hides such documents.
const slug = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const dishId = (name: string) => `dish-${slug(name)}`
const noteId = (key: string) => `note-${key}`
const addOnId = (key: string) => `addon-${key}`

const reference = (id: string) => ({ _type: 'reference' as const, _ref: id })

/** Cutouts by dish slug, checked so that every photo and dish is accounted for. */
async function findPhotos() {
  const photos = new Map<string, string>()
  const problems: string[] = []

  for (const foodType of FOOD_TYPES) {
    const dir = path.join(PHOTO_ROOT, foodType)
    // "07- Tom Yum Fried Rice-transparent.png" has a space after the prefix.
    const cutouts = (await readdir(dir))
      .filter((file) => file.endsWith(SUFFIX))
      .map((file) => {
        const [, prefix, name] = /^(\d+)-\s*(.+)$/.exec(file.slice(0, -SUFFIX.length)) ?? []
        return { file, prefix: Number(prefix), name: name ?? '' }
      })
      .sort((a, b) => a.prefix - b.prefix)

    const expected = DISHES[foodType].filter((dish) => !dish.borrowPhotoFrom).map((dish) => dish.name)
    const found = cutouts.map((cutout) => cutout.name)
    if (found.join('|') !== expected.join('|')) {
      problems.push(
        `${foodType}: photos and menu data differ in names or order.\n  photos: ${found.join(', ')}\n  data:   ${expected.join(', ')}`,
      )
    }
    for (const cutout of cutouts) photos.set(slug(cutout.name), path.join(dir, cutout.file))
  }

  if (problems.length) throw new Error(problems.join('\n'))
  return photos
}

async function main() {
  const dryRun = process.argv.includes('--dry-run')
  const photos = await findPhotos()

  const client = getCliClient({ apiVersion: '2025-02-19' }).withConfig({ perspective: 'raw', useCdn: false })
  const { projectId, dataset } = client.config()
  const existing = new Set<string>(
    (await client.fetch<string[]>('*[_type in ["dish", "dishNote", "addOn"]]._id')).map((id) =>
      id.replace(/^drafts\./, ''),
    ),
  )
  console.log(`${dryRun ? 'DRY RUN, nothing is written. ' : ''}Project ${projectId}, dataset ${dataset}`)

  const counts = { created: 0, skipped: 0 }
  async function create(doc: { _id: string; _type: string }, build: () => Promise<object> = async () => ({})) {
    if (existing.has(doc._id)) {
      counts.skipped++
      return
    }
    if (!dryRun) await client.createIfNotExists({ ...doc, ...(await build()) })
    counts.created++
  }

  // Notes and add-ons first: dishes reference them.
  for (const [key, { title, en }] of Object.entries(NOTES)) {
    await create({ _id: noteId(key), _type: 'dishNote' }, async () => ({ title, text: { _type: 'localizedText', en } }))
  }
  for (const [key, en] of Object.entries(ADD_ONS)) {
    await create({ _id: addOnId(key), _type: 'addOn' }, async () => ({ name: { _type: 'localizedString', en } }))
  }

  // The same file always becomes the same asset, so upload each only once.
  const uploads = new Map<string, Promise<string>>()
  function upload(file: string) {
    let asset = uploads.get(file)
    if (!asset) {
      asset = client.assets
        .upload('image', createReadStream(file), { filename: path.basename(file), contentType: 'image/png' })
        .then((document) => document._id)
      uploads.set(file, asset)
    }
    return asset
  }

  for (const foodType of FOOD_TYPES) {
    for (const [index, dish] of DISHES[foodType].entries()) {
      const photo = photos.get(slug(dish.borrowPhotoFrom ?? dish.name))
      if (!photo) throw new Error(`No photo for ${dish.name}`)
      const groupAddOn = GROUP_ADD_ONS[foodType]
      const addOns: AddOnKey[] = [...(dish.addOns ?? []), ...(groupAddOn ? [groupAddOn] : [])]

      console.log(
        [
          `${foodType} #${index + 1} ${dish.name}`,
          `tags: ${dish.tags.join(', ')}`,
          `add-ons: ${addOns.map((key) => ADD_ONS[key]).join('; ')}`,
          dish.note && `note: ${NOTES[dish.note].title}`,
          dish.borrowPhotoFrom && `SAMPLE: photo of ${dish.borrowPhotoFrom}`,
          existing.has(dishId(dish.name)) && 'exists, left unchanged',
        ]
          .filter(Boolean)
          .join(' | '),
      )

      await create({ _id: dishId(dish.name), _type: 'dish' }, async () => ({
        name: dish.name,
        foodType,
        order: index + 1,
        photo: { _type: 'image', asset: reference(await upload(photo)) },
        tags: dish.tags,
        addOns: addOns.map((key) => ({ _key: key, ...reference(addOnId(key)) })),
        ...(dish.note ? { note: reference(noteId(dish.note)) } : {}),
        isSample: Boolean(dish.borrowPhotoFrom),
      }))
    }
  }

  console.log(
    `${dryRun ? 'Would create' : 'Created'} ${counts.created} documents; skipped ${counts.skipped} that already exist.`,
  )
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
