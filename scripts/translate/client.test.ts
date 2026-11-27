import { describe, expect, it, vi } from 'vitest'
import { createDeepLClient, DEEPL_HOST, type TranslateRequest } from './client'

const request: TranslateRequest = {
  texts: ['Rice'],
  targetLang: 'ID',
  context: 'A menu.',
  modelType: 'quality_optimized',
  customInstructions: [],
  html: false,
}
const ok = () => Response.json({ translations: [{ text: 'Nasi', billed_characters: 4 }] })

function setup(...responses: (() => Response)[]) {
  const send = vi.fn<typeof fetch>()
  for (const response of responses) send.mockImplementationOnce(async () => response())
  const waits: number[] = []
  const client = createDeepLClient({ apiKey: 'secret-key', fetch: send, wait: async (ms) => waits.push(ms) })
  return { client, send, waits }
}

describe('DeepL client', () => {
  it('sends only the options that are set', async () => {
    const { client, send } = setup(ok)
    await expect(client.translate(request)).resolves.toEqual({ translations: ['Nasi'], billed: 4 })
    const [url, init] = send.mock.calls[0]
    expect(url).toBe(`${DEEPL_HOST}/v2/translate`)
    expect(JSON.parse(init!.body as string)).toEqual({
      text: ['Rice'],
      source_lang: 'EN',
      target_lang: 'ID',
      context: 'A menu.',
      model_type: 'quality_optimized',
      show_billed_characters: true,
    })
  })

  it('adds instructions, glossary and HTML handling', async () => {
    const { client, send } = setup(ok)
    await client.translate({ ...request, customInstructions: ['Be brief.'], glossaryId: 'g1', html: true })
    expect(JSON.parse(send.mock.calls[0][1]!.body as string)).toMatchObject({
      custom_instructions: ['Be brief.'],
      glossary_id: 'g1',
      tag_handling: 'html',
    })
  })

  it('waits and retries when DeepL is busy, honouring Retry-After', async () => {
    const { client, waits } = setup(
      () => new Response('', { status: 429, headers: { 'retry-after': '7' } }),
      () => new Response('', { status: 503 }),
      ok,
    )
    await expect(client.translate(request)).resolves.toMatchObject({ billed: 4 })
    expect(waits).toEqual([7000, 2000])
  })

  it('does not retry a used-up allowance or a rejected request', async () => {
    const quota = setup(() => new Response('', { status: 456 }))
    await expect(quota.client.translate(request)).rejects.toThrow(/usage limit reached/)
    expect(quota.send).toHaveBeenCalledTimes(1)

    const rejected = setup(() => new Response('bad secret-key', { status: 403 }))
    await expect(rejected.client.translate(request)).rejects.toThrow('HTTP 403 bad [key]')
  })

  it('rejects a response with missing translations', async () => {
    const { client } = setup(() => Response.json({ translations: [] }))
    await expect(client.translate(request)).rejects.toThrow(/different number/)
  })
})
