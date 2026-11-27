/** A small client for the DeepL API calls the menu uses. */

/** Developer keys work only on this host (API key test, 2026-11-27). */
export const DEEPL_HOST = 'https://api-free.deepl.com'
/** DeepL's limit of texts in one request. */
export const MAX_TEXTS = 50

const RETRY_STATUSES = new Set([429, 500, 502, 503, 504, 529])
const ATTEMPTS = 6
const TIMEOUT_MS = 60_000

export interface TranslateRequest {
  texts: string[]
  targetLang: string
  context: string
  modelType: string
  customInstructions: string[]
  glossaryId?: string
  html: boolean
}

export interface GlossaryDictionary {
  source_lang: string
  target_lang: string
  /** TSV: one `source<TAB>target` per line. */
  entries: string
}

export interface Glossary {
  glossary_id: string
  name: string
  dictionaries: { source_lang: string; target_lang: string }[]
}

export interface DeepLApi {
  translate(request: TranslateRequest): Promise<{ translations: string[]; billed: number }>
  usage(): Promise<{ used: number; limit: number }>
  listGlossaries(): Promise<Glossary[]>
  createGlossary(name: string, dictionaries: GlossaryDictionary[]): Promise<Glossary>
  /** TSV entries of one language pair. */
  glossaryEntries(id: string, source: string, target: string): Promise<string>
  putDictionary(id: string, dictionary: GlossaryDictionary): Promise<void>
  deleteDictionary(id: string, source: string, target: string): Promise<void>
}

export interface ClientOptions {
  apiKey: string
  fetch?: typeof fetch
  wait?: (ms: number) => Promise<unknown>
}

export function createDeepLClient(options: ClientOptions): DeepLApi {
  const send = options.fetch ?? fetch
  const wait = options.wait ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)))
  const redact = (text: string) => text.split(options.apiKey).join('[key]')

  async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      // Network errors aren't retried: DeepL may already have translated and billed the text.
      const response = await send(DEEPL_HOST + path, {
        method,
        headers: {
          Authorization: `DeepL-Auth-Key ${options.apiKey}`,
          ...(body ? { 'Content-Type': 'application/json' } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      })
      if (response.ok) return (response.status === 204 ? undefined : await response.json()) as T
      if (RETRY_STATUSES.has(response.status) && attempt < ATTEMPTS) {
        const retryAfter = Number(response.headers.get('retry-after'))
        await wait(retryAfter > 0 ? retryAfter * 1000 : 1000 * 2 ** (attempt - 1))
        continue
      }
      if (response.status === 456) {
        throw new Error(
          'DeepL usage limit reached (HTTP 456). The Developer allowance does not reset: ' +
            'type the translations in by hand (SPEC section 7, Manual method).',
        )
      }
      throw new Error(`DeepL ${method} ${path} failed: HTTP ${response.status} ${redact(await response.text())}`)
    }
  }

  return {
    async translate(request) {
      const result = await call<{ translations: { text: string; billed_characters?: number }[] }>(
        'POST',
        '/v2/translate',
        {
          text: request.texts,
          source_lang: 'EN',
          target_lang: request.targetLang,
          context: request.context,
          model_type: request.modelType,
          ...(request.customInstructions.length ? { custom_instructions: request.customInstructions } : {}),
          ...(request.glossaryId ? { glossary_id: request.glossaryId } : {}),
          ...(request.html ? { tag_handling: 'html' } : {}),
          show_billed_characters: true,
        },
      )
      if (result.translations?.length !== request.texts.length) {
        throw new Error('DeepL returned a different number of translations than texts sent')
      }
      return {
        translations: result.translations.map((t) => t.text),
        billed: result.translations.reduce((n, t) => n + (t.billed_characters ?? 0), 0),
      }
    },
    async usage() {
      const result = await call<{ character_count: number; character_limit: number }>('GET', '/v2/usage')
      return { used: result.character_count, limit: result.character_limit }
    },
    async listGlossaries() {
      return (await call<{ glossaries: Glossary[] }>('GET', '/v3/glossaries')).glossaries
    },
    createGlossary(name, dictionaries) {
      return call<Glossary>('POST', '/v3/glossaries', {
        name,
        dictionaries: dictionaries.map((d) => ({ ...d, entries_format: 'tsv' })),
      })
    },
    async glossaryEntries(id, source, target) {
      const query = new URLSearchParams({ source_lang: source, target_lang: target })
      const result = await call<{ dictionaries: { entries: string }[] }>(
        'GET',
        `/v3/glossaries/${id}/entries?${query}`,
      )
      return result.dictionaries[0]?.entries ?? ''
    },
    async putDictionary(id, dictionary) {
      await call('PUT', `/v3/glossaries/${id}/dictionaries`, { ...dictionary, entries_format: 'tsv' })
    },
    async deleteDictionary(id, source, target) {
      const query = new URLSearchParams({ source_lang: source, target_lang: target })
      await call('DELETE', `/v3/glossaries/${id}/dictionaries?${query}`)
    },
  }
}
