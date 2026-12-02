import type { ReactNode } from 'react'

interface Props {
  /** 'waiting': doors shut while the menu underneath finishes loading. 'opening': doors swing open. */
  phase: 'waiting' | 'opening'
  onOpened: () => void
  /** The language picker; shown on both doors, each showing its own half. */
  children: ReactNode
}

/**
 * Two halves of S1 that swing open into the restaurant (away from the customer), hinged on the
 * screen's outer edges. The menu is already on screen underneath. The doors cover everything,
 * so taps can't reach the menu until they are gone.
 */
export function DoorTransition({ phase, onOpened, children }: Props) {
  return (
    <div className="doors" data-phase={phase} aria-hidden="true" ref={(el) => {
        el?.setAttribute('inert', '')
      }}>
      <div className="door door-left" onAnimationEnd={onOpened}>
        <div className="door-face door-face-left">{children}</div>
      </div>
      <div className="door door-right">
        <div className="door-face door-face-right">{children}</div>
      </div>
    </div>
  )
}
