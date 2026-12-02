/** The parts of an <img> that `imagesReady` needs (so it can be tested without a browser). */
export interface WaitableImage {
  complete: boolean
  decode: () => Promise<void>
}

/**
 * Resolves when every image has loaded and decoded, or after `timeoutMs`, whichever is first.
 * A broken image never blocks: the wait just ends.
 */
export function imagesReady(images: WaitableImage[], timeoutMs: number): Promise<void> {
  const decoded = Promise.all(images.map((img) => img.decode().catch(() => undefined))).then(() => undefined)
  if (images.length === 0) return Promise.resolve()
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, timeoutMs))
  return Promise.race([decoded, timeout])
}
