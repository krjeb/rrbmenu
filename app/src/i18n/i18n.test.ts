import { afterEach, describe, expect, it } from 'vitest'
import { RELEASED_LANGUAGES } from '../config/languages'
import { missingUiKeys, setBakedUiStrings, t } from './index'

describe('interface text', () => {
  afterEach(() => setBakedUiStrings())

  // No fallback language: every released manual language must have every interface string.
  // In `deepl` mode the content build fills the gaps and checks them.
  it.each(RELEASED_LANGUAGES.filter((l) => l.mode === 'manual').map((l) => l.code))(
    'released language %s has no missing keys',
    (code) => {
      expect(missingUiKeys(code)).toEqual([])
    },
  )

  it('marks missing text visibly instead of falling back to English', () => {
    expect(t('ko', 'a11y.close')).toBe('⟦ko: a11y.close⟧')
  })

  it('uses baked DeepL text only where there is no manual text', () => {
    setBakedUiStrings({ ko: { 'a11y.close': '닫기' }, en: { soldOut: 'Gone' } })
    expect(t('ko', 'a11y.close')).toBe('닫기')
    expect(t('en', 'soldOut')).toBe('Sold out')
  })
})
