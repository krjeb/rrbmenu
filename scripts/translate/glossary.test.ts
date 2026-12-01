import { describe, expect, it, vi } from 'vitest'
import type { DeepLApi, Glossary } from './client'
import { dictionariesFrom, GLOSSARY_NAME, syncGlossary } from './glossary'
import { SETTINGS } from './settings'

// Only this language, so that tuning settings.ts can't change what these test.
const wanted = dictionariesFrom({ id: { ...SETTINGS.id, glossary: { vegetables: 'sayuran' } } })

function fakeApi(glossaries: Glossary[], entries = '') {
  return {
    translate: vi.fn(),
    usage: vi.fn(),
    listGlossaries: vi.fn(async () => glossaries),
    createGlossary: vi.fn(async () => ({ glossary_id: 'new', name: GLOSSARY_NAME, dictionaries: [] })),
    glossaryEntries: vi.fn(async () => entries),
    putDictionary: vi.fn(async () => {}),
    deleteDictionary: vi.fn(async () => {}),
  } satisfies DeepLApi
}
const ours = (...langs: string[]): Glossary => ({
  glossary_id: 'g1',
  name: GLOSSARY_NAME,
  dictionaries: langs.map((target_lang) => ({ source_lang: 'en', target_lang })),
})

describe('glossary', () => {
  it('builds one dictionary per language with entries', () => {
    expect(wanted).toEqual([{ source_lang: 'en', target_lang: 'id', entries: 'vegetables\tsayuran' }])
    expect(() => dictionariesFrom({ id: { ...SETTINGS.id, glossary: { rice: ' ' } } })).toThrow(/Invalid id/)
  })

  it('does nothing when there are no entries', async () => {
    const api = fakeApi([])
    await expect(syncGlossary(api, [])).resolves.toBeUndefined()
    expect(api.listGlossaries).not.toHaveBeenCalled()
  })

  it('creates the glossary', async () => {
    const api = fakeApi([])
    await expect(syncGlossary(api, wanted)).resolves.toBe('new')
    expect(api.createGlossary).toHaveBeenCalledWith(GLOSSARY_NAME, wanted)
  })

  it('leaves an unchanged dictionary alone', async () => {
    const api = fakeApi([ours('id')], 'vegetables\tsayuran')
    await expect(syncGlossary(api, wanted)).resolves.toBe('g1')
    expect(api.putDictionary).not.toHaveBeenCalled()
  })

  it('updates changed dictionaries and removes emptied ones', async () => {
    const api = fakeApi([ours('id', 'ru')], 'vegetables\tsayur')
    await syncGlossary(api, wanted)
    expect(api.putDictionary).toHaveBeenCalledWith('g1', wanted[0])
    expect(api.deleteDictionary).toHaveBeenCalledWith('g1', 'en', 'ru')
  })

  it('never touches a glossary it did not make', async () => {
    const api = fakeApi([{ ...ours('id'), name: 'something else' }])
    await expect(syncGlossary(api, wanted)).rejects.toThrow(/something else/)
    expect(api.createGlossary).not.toHaveBeenCalled()
    expect(api.deleteDictionary).not.toHaveBeenCalled()
  })
})
