import { describe, expect, it } from 'vitest'
import { PHOTO_SHIFT_PX, photoShifts } from './stepMotion'

describe('photoShifts', () => {
  it('next: the old photo leaves to the left and the new one arrives from the right', () => {
    expect(photoShifts(1)).toEqual({ leavingTo: -PHOTO_SHIFT_PX, arrivingFrom: PHOTO_SHIFT_PX })
  })

  it('previous: the old photo leaves to the right and the new one arrives from the left', () => {
    expect(photoShifts(-1)).toEqual({ leavingTo: PHOTO_SHIFT_PX, arrivingFrom: -PHOTO_SHIFT_PX })
  })
})
