import { describe, expect, it } from 'vitest'
import { RELEASED_LANGUAGES } from '../config/languages'
import { missingUiKeys, t } from './index'

describe('interface text', () => {
  // No fallback language: every released language must have every interface string.
  it.each(RELEASED_LANGUAGES.map((l) => l.code))('released language %s has no missing keys', (code) => {
    expect(missingUiKeys(code)).toEqual([])
  })

  it('marks missing text visibly instead of falling back to English', () => {
    expect(t('ko', 'allergen')).toBe('⟦ko: allergen⟧')
  })
})
