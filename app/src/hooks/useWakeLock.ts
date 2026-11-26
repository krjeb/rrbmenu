import { useEffect } from 'react'
import { browserWakeLockEnv, keepScreenAwake } from '../sync/wakeLock'

export function useWakeLock() {
  useEffect(() => keepScreenAwake(browserWakeLockEnv), [])
}
