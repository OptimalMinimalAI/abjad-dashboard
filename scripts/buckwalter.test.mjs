import { describe, it, expect } from 'vitest'
import { buckwalterToArabic } from './buckwalter.mjs'

// Expectations with combining marks use \u escapes: mark order must match the
// Buckwalter source order (e.g. "~a" = shadda U+0651 then fatha U+064E), which
// editors and clipboards silently reorder.
describe('buckwalterToArabic', () => {
  it('converts consonantal roots', () => {
    expect(buckwalterToArabic('ktb')).toBe('كتب')
    expect(buckwalterToArabic('slm')).toBe('سلم')
    expect(buckwalterToArabic('qwl')).toBe('قول')
    expect(buckwalterToArabic('rHm')).toBe('رحم')
    expect(buckwalterToArabic('$ms')).toBe('شمس')
  })

  it('converts lemmas with orthographic marks', () => {
    expect(buckwalterToArabic('{ll~ah')).toBe('ٱللَّه')
    expect(buckwalterToArabic('{som')).toBe('ٱسْم')
  })

  it('converts hamza carriers and diacritics', () => {
    expect(buckwalterToArabic('>amor')).toBe('أَمْر')
    expect(buckwalterToArabic('$ayo')).toBe('شَيْ')
    expect(buckwalterToArabic('<insaAn')).toBe('إِنسَان')
  })
})
