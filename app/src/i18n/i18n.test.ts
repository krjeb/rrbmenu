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
    expect(t('ko', 'allergen')).toBe('⟦ko: allergen⟧')
  })

  it('uses baked DeepL text only where there is no manual text', () => {
    setBakedUiStrings({ ko: { allergen: '알레르기' }, id: { soldOut: 'Terjual habis' } })
    expect(t('ko', 'allergen')).toBe('알레르기')
    expect(t('id', 'soldOut')).toBe('Habis')
  })
})
