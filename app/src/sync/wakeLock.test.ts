import { describe, expect, it, vi } from 'vitest'
import { keepScreenAwake, type WakeLockHandle } from './wakeLock'

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

function setup() {
  const state = { visible: true, retry: () => {}, unsubscribed: false }
  const locks: { handle: WakeLockHandle; release: ReturnType<typeof vi.fn>; drop: () => void }[] = []
  const request = vi.fn(async () => {
    let onRelease = () => {}
    const release = vi.fn(async () => onRelease())
    const handle: WakeLockHandle = {
      release,
      addEventListener: (_type, listener) => {
        onRelease = listener
      },
    }
    locks.push({ handle, release, drop: () => onRelease() })
    return handle
  })
  const env = {
    isVisible: () => state.visible,
    request,
    onRetry: (retry: () => void) => {
      state.retry = retry
      return () => {
        state.unsubscribed = true
      }
    },
  }
  return { state, locks, request, env }
}

describe('keepScreenAwake', () => {
  it('takes one lock', async () => {
    const { state, request, env } = setup()
    keepScreenAwake(env)
    state.retry()
    await settle()
    state.retry()
    expect(request).toHaveBeenCalledTimes(1)
  })

  it('takes it again after the system releases it, once visible', async () => {
    const { state, locks, request, env } = setup()
    keepScreenAwake(env)
    await settle()
    state.visible = false
    locks[0].drop()
    state.retry()
    expect(request).toHaveBeenCalledTimes(1)
    state.visible = true
    state.retry()
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('asks again after a refusal', async () => {
    const { state, request, env } = setup()
    request.mockRejectedValueOnce(new Error('NotAllowedError'))
    keepScreenAwake(env)
    await settle()
    state.retry()
    expect(request).toHaveBeenCalledTimes(2)
  })

  it('releases the lock when stopped, even one still being granted', async () => {
    const held = setup()
    const stop = keepScreenAwake(held.env)
    await settle()
    stop()
    expect(held.locks[0].release).toHaveBeenCalled()
    expect(held.state.unsubscribed).toBe(true)

    const late = setup()
    keepScreenAwake(late.env)()
    await settle()
    expect(late.locks[0].release).toHaveBeenCalled()
  })
})
