// Makes the app icons (committed in app/public/icons) from the committed logo.
//   node scripts/make-icons.mjs
import { mkdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(repo, 'app/public/icons')
const ORANGE = '#fe6305' // --color-orange
const SIZE = 640 // the logo's size

async function main() {
  await mkdir(out, { recursive: true })
  // Flattened first: sharp resizes and crops before compositing within one pipeline.
  const full = await sharp(path.join(repo, 'app/src/assets/logo-yellow.webp'))
    .resize(SIZE, SIZE)
    .flatten({ background: ORANGE })
    .png()
    .toBuffer()

  // Maskable: Android crops to its own shape, so the logo keeps its wide margin (inside the safe zone).
  await sharp(full).resize(512).png().toFile(path.join(out, 'icon-maskable-512.png'))

  // Plain icons are not cropped by the system, so the margin is trimmed.
  const crop = 480
  const offset = (SIZE - crop) / 2
  const trimmed = await sharp(full)
    .extract({ left: offset, top: offset, width: crop, height: crop })
    .png()
    .toBuffer()
  for (const size of [192, 512]) {
    await sharp(trimmed).resize(size).png().toFile(path.join(out, `icon-${size}.png`))
  }
  console.log(`Made the icons in ${path.relative(repo, out)}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
