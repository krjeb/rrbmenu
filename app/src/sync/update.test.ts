import { describe, expect, it, vi } from 'vitest'
import { updateAction } from './appUpdate'
import { activateUpdate, watchForUpdate } from './serviceWorker'

describe('updateAction', () => {
  it('never acts while a customer is browsing', () => {
    for (const phase of ['current', 'waiting', 'activating', 'activated'] as const) {
      expect(updateAction(phase, false)).toBeNull()
    }
  })

  it('activates a waiting version on S1, then reloads on S1', () => {
    expect(updateAction('waiting', true)).toBe('activate')
    expect(updateAction('activating', true)).toBeNull()
    expect(updateAction('activated', true)).toBe('reload')
    expect(updateAction('current', true)).toBeNull()
  })
})

class FakeWorker extends EventTarget {
  state: ServiceWorkerState = 'installing'
  postMessage = vi.fn()
  become(state: ServiceWorkerState) {
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }
}

class FakeRegistration extends EventTarget {
  installing: FakeWorker | null = null
  waiting: FakeWorker | null = null
  active: FakeWorker | null = null
  find(worker: FakeWorker) {
    this.installing = worker
    this.dispatchEvent(new Event('updatefound'))
  }
}

describe('watchForUpdate', () => {
  it('ignores the first install', () => {
    const registration = new FakeRegistration()
    const onWaiting = vi.fn()
    watchForUpdate(registration, onWaiting)
    const worker = new FakeWorker()
    registration.find(worker)
    worker.become('installed')
    expect(onWaiting).not.toHaveBeenCalled()
  })

  it('reports an update, including one found in the same session as the first install', () => {
    const registration = new FakeRegistration()
    const onWaiting = vi.fn()
    watchForUpdate(registration, onWaiting)
    const first = new FakeWorker()
    registration.find(first)
    first.become('installed')
    registration.active = first
    const second = new FakeWorker()
    registration.find(second)
    second.become('installed')
    expect(onWaiting).toHaveBeenCalledTimes(1)
  })

  it('reports a version already waiting or installing at start-up', () => {
    const waiting = new FakeRegistration()
    waiting.active = new FakeWorker()
    waiting.waiting = new FakeWorker()
    const onWaiting = vi.fn()
    watchForUpdate(waiting, onWaiting)
    expect(onWaiting).toHaveBeenCalledTimes(1)

    const installing = new FakeRegistration()
    installing.active = new FakeWorker()
    installing.installing = new FakeWorker()
    watchForUpdate(installing, onWaiting)
    installing.installing.become('installed')
    expect(onWaiting).toHaveBeenCalledTimes(2)
  })
})

describe('activateUpdate', () => {
  it('asks the waiting version to take over and reports once it has', () => {
    const registration = new FakeRegistration()
    const worker = (registration.waiting = new FakeWorker())
    const onActivated = vi.fn()
    activateUpdate(registration, onActivated)
    expect(worker.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
    worker.become('activating')
    expect(onActivated).not.toHaveBeenCalled()
    worker.become('activated')
    expect(onActivated).toHaveBeenCalledTimes(1)
  })

  it('reports at once if the version has already taken over', () => {
    const onActivated = vi.fn()
    activateUpdate(new FakeRegistration(), onActivated)
    expect(onActivated).toHaveBeenCalledTimes(1)
  })
})
