import { describe, expect, it } from 'vitest'
import { billableLength, lostTerms, protect, restore } from './protect'

const terms = ['Republic', 'XO', 'Kway Teow']

describe('protected terms', () => {
  it('sends text without a term as plain text', () => {
    const prepared = protect('Beef & Broccoli', terms)
    expect(prepared).toEqual({ text: 'Beef & Broccoli', html: false })
    expect(restore(' Sapi & Brokoli ', prepared)).toBe('Sapi & Brokoli')
  })

  it('marks whole-word, case-sensitive terms and escapes the rest', () => {
    expect(protect('XO <Kway Teow> & XOXO republic', terms)).toEqual({
      text: '<span translate="no">XO</span> &lt;<span translate="no">Kway Teow</span>&gt; &amp; XOXO republic',
      html: true,
    })
  })

  it('removes the markup and unescapes characters, keeping line breaks', () => {
    const prepared = protect('Republic rice\n& egg', terms)
    expect(prepared.text).toBe('<span translate="no">Republic</span> rice<br>&amp; egg')
    expect(restore('Nasi <span translate="no">Republic</span><br />&amp; telur &#x27;&#233;&#x27;', prepared)).toBe(
      "Nasi Republic\n& telur 'é'",
    )
  })

  it('finds terms that a translation lost', () => {
    expect(lostTerms('XO and XO Kway Teow', 'XO 炒Kway Teow', terms)).toEqual(['XO'])
    expect(lostTerms('Republic Fried Rice', 'Republic炒饭', terms)).toEqual([])
  })

  it('does not count protected terms as billed, as the API test measured', () => {
    expect(billableLength('Republic Fried Rice', terms) + billableLength('XO Fried Kway Teow', terms)).toBe(18)
  })
})
