import { describe, expect, it } from 'vitest'
import { imagesReady } from './imagesReady'

describe('imagesReady', () => {
  it('resolves at once with no images', async () => {
    await expect(imagesReady([], 1000)).resolves.toBeUndefined()
  })

  it('waits for every image to decode', async () => {
    let done = 0
    const img = () => ({ complete: false, decode: () => new Promise<void>((r) => setTimeout(() => (done++, r()), 10)) })
    await imagesReady([img(), img()], 1000)
    expect(done).toBe(2)
  })

  it('gives up after the timeout', async () => {
    const stuck = { complete: false, decode: () => new Promise<void>(() => {}) }
    const start = Date.now()
    await imagesReady([stuck], 30)
    expect(Date.now() - start).toBeLessThan(500)
  })

  it('does not block on a broken image', async () => {
    const broken = { complete: false, decode: () => Promise.reject(new Error('broken')) }
    await expect(imagesReady([broken], 1000)).resolves.toBeUndefined()
  })
})
