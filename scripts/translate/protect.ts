/**
 * Protected terms (pure). Text containing one is sent as HTML with the term marked
 * `translate="no"`; DeepL returns the markup, which is removed again here.
 * The API key tests found that neither the tags nor the marked words are billed.
 */
const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function termPattern(terms: readonly string[]): RegExp | null {
  if (!terms.length) return null
  // Longest first, so a term that contains another wins.
  const alternatives = [...terms].sort((a, b) => b.length - a.length).map(escapeRegExp)
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${alternatives.join('|')})(?![\\p{L}\\p{N}])`, 'gu')
}

/** Every protected occurrence in the text, in order. */
export function protectedIn(text: string, terms: readonly string[]): string[] {
  const pattern = termPattern(terms)
  return pattern ? (text.match(pattern) ?? []) : []
}

const escapeHtml = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

const unescapeHtml = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, body: string) => {
    if (body[0] !== '#') return NAMED[body.toLowerCase()] ?? entity
    const hex = body[1].toLowerCase() === 'x'
    return String.fromCodePoint(parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10))
  })

export interface Prepared {
  text: string
  /** Send with `tag_handling: 'html'`, and pass the result through `restore`. */
  html: boolean
}

export function protect(source: string, terms: readonly string[]): Prepared {
  const pattern = termPattern(terms)
  if (!pattern || !protectedIn(source, terms).length) return { text: source, html: false }
  // HTML treats a line break as a space, so line breaks are sent as tags.
  const marked = escapeHtml(source)
    .replace(
      termPattern(terms.map(escapeHtml))!,
      (term) => `<span translate="no">${term}</span>`,
    )
    .replace(/\r?\n/g, '<br>')
  return { text: marked, html: true }
}

export function restore(translated: string, prepared: Prepared): string {
  if (!prepared.html) return translated.trim()
  return unescapeHtml(translated.replace(/<br\s*\/?>/gi, '\n').replace(/<\/?span\b[^>]*>/gi, '')).trim()
}

/** Protected terms that appear fewer times in the translation than in the source. */
export function lostTerms(source: string, translation: string, terms: readonly string[]): string[] {
  const found = protectedIn(source, terms)
  const count = (text: string, term: string) => text.split(term).length - 1
  return [...new Set(found)].filter(
    (term) => count(translation, term) < found.filter((t) => t === term).length,
  )
}

/** Characters DeepL is expected to bill. */
export function billableLength(source: string, terms: readonly string[]): number {
  return [...source].length - protectedIn(source, terms).reduce((n, term) => n + [...term].length, 0)
}
