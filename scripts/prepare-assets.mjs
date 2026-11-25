// Prepares design assets from the client folders next to this repo.
//   node scripts/prepare-assets.mjs
// - Copies the 8 tag SVGs and converts the yellow logo (committed in app/src/assets).
// - Converts the transparent dish cutouts to small WebP files for the dev fixture
//   (app/public/fixtures, git-ignored). Real photos come from Sanity in M4.
import { copyFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const client = path.resolve(repo, '..')
const assets = path.join(repo, 'app/src/assets')
const fixtures = path.join(repo, 'app/public/fixtures')

export const slug = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

async function main() {
  await mkdir(path.join(assets, 'tags'), { recursive: true })
  await mkdir(fixtures, { recursive: true })

  const iconDir = path.join(client, 'rrb_dish icons')
  for (const file of await readdir(iconDir)) {
    if (!file.endsWith('.svg')) continue
    const tag = file.replace('-svg.svg', '').replace('recommend', 'recommended')
    await copyFile(path.join(iconDir, file), path.join(assets, 'tags', `${tag}.svg`))
  }

  await sharp(path.join(client, 'rrb_logo/yellow-rrb-logo-tp.png'))
    .resize(640)
    .webp({ quality: 90 })
    .toFile(path.join(assets, 'logo-yellow.webp'))

  const photoRoot = path.join(client, 'rrb_dish imgs')
  let count = 0
  for (const group of await readdir(photoRoot)) {
    for (const file of await readdir(path.join(photoRoot, group))) {
      if (!file.endsWith('-transparent.png')) continue
      const name = file.replace(/^\d+-\s*/, '').replace('-transparent.png', '')
      await sharp(path.join(photoRoot, group, file))
        .resize(800)
        .webp({ quality: 80 })
        .toFile(path.join(fixtures, `${slug(name)}.webp`))
      count++
    }
  }
  console.log(`Copied tag icons and logo; converted ${count} dish photos to ${path.relative(repo, fixtures)}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
