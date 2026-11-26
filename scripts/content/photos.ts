/** Saves the menu photos locally, so the app can show them offline. */
import { mkdir, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { PhotoDownload } from './buildMenu'

const PARALLEL = 6
const TIMEOUT_MS = 60_000

/** Writes through a temporary file, so an interrupted build never leaves a cut-off file. */
export async function writeSafely(file: string, data: string | Uint8Array) {
  await writeFile(`${file}.tmp`, data)
  await rename(`${file}.tmp`, file)
}

async function download(url: string, file: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
  const type = response.headers.get('content-type')
  if (!response.ok || type !== 'image/webp') {
    throw new Error(`Photo download failed (HTTP ${response.status}, ${type}): ${url}`)
  }
  const data = new Uint8Array(await response.arrayBuffer())
  if (data.length === 0) throw new Error(`Photo download was empty: ${url}`)
  await writeSafely(file, data)
}

/**
 * Downloads the photos that are not saved yet, then removes any other file in `dir`
 * (replaced photos would otherwise be shipped and cached by the app).
 */
export async function syncPhotos(photos: PhotoDownload[], dir: string) {
  await mkdir(dir, { recursive: true })
  const queue: PhotoDownload[] = []
  for (const photo of photos) {
    const saved = await stat(path.join(dir, photo.file)).catch(() => null)
    if (!saved?.size) queue.push(photo)
  }
  const downloaded = queue.length

  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (let photo = queue.shift(); photo; photo = queue.shift()) {
        await download(photo.url, path.join(dir, photo.file))
      }
    }),
  )

  const wanted = new Set(photos.map((photo) => photo.file))
  for (const file of await readdir(dir)) {
    if (!wanted.has(file)) await rm(path.join(dir, file), { recursive: true })
  }

  let bytes = 0
  for (const file of wanted) bytes += (await stat(path.join(dir, file))).size
  return { downloaded, total: wanted.size, bytes }
}
