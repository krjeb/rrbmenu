import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { pollWhileVisible } from './poller'

function fakeEnv() {
  const state = { visible: true, wake: () => {}, unsubscribed: false }
  return {
    state,
    env: {
      isVisible: () => state.visible,
      onWake: (wake: () => void) => {
        state.wake = wake
        return () => {
          state.unsubscribed = true
        }
      },
    },
  }
}

describe('pollWhileVisible', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  it('runs at once, then every interval', async () => {
    const task = vi.fn(async () => {})
    pollWhileVisible(task, 60_000, fakeEnv().env)
    expect(task).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(120_000)
    expect(task).toHaveBeenCalledTimes(3)
  })

  it('pauses while hidden and runs again on waking', async () => {
    const { state, env } = fakeEnv()
    const task = vi.fn(async () => {})
    pollWhileVisible(task, 60_000, env)
    await vi.advanceTimersByTimeAsync(0)
    state.visible = false
    state.wake()
    await vi.advanceTimersByTimeAsync(180_000)
    expect(task).toHaveBeenCalledTimes(1)
    state.visible = true
    state.wake()
    expect(task).toHaveBeenCalledTimes(2)
  })

  it('keeps going after a failure', async () => {
    const task = vi.fn(async () => {
      throw new Error('offline')
    })
    pollWhileVisible(task, 60_000, fakeEnv().env)
    await vi.advanceTimersByTimeAsync(60_000)
    expect(task).toHaveBeenCalledTimes(2)
  })

  it('never overlaps runs', async () => {
    const { state, env } = fakeEnv()
    const task = vi.fn(() => new Promise<void>(() => {}))
    pollWhileVisible(task, 60_000, env)
    state.wake()
    await vi.advanceTimersByTimeAsync(180_000)
    expect(task).toHaveBeenCalledTimes(1)
  })

  it('stops, aborting the current run', async () => {
    const { state, env } = fakeEnv()
    let signal: AbortSignal | undefined
    const task = vi.fn(async (s: AbortSignal) => {
      signal = s
    })
    const stop = pollWhileVisible(task, 60_000, env)
    stop()
    state.wake()
    await vi.advanceTimersByTimeAsync(180_000)
    expect(task).toHaveBeenCalledTimes(1)
    expect(signal?.aborted).toBe(true)
    expect(state.unsubscribed).toBe(true)
  })
})
