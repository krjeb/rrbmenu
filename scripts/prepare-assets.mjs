// Prepares design assets from the client folders next to this repo.
//   node scripts/prepare-assets.mjs
// Copies the 8 tag SVGs and converts the yellow logo (committed in app/src/assets).
// Dish photos come from Sanity (scripts/build-content.ts).
import { copyFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const client = path.resolve(repo, '..')
const assets = path.join(repo, 'app/src/assets')

async function main() {
  await mkdir(path.join(assets, 'tags'), { recursive: true })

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
  console.log('Copied tag icons and logo')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
