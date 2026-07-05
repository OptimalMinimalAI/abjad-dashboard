import { describe, it, expect } from 'vitest'
import { MASHRIQI, MAGHRIBI } from './tables'
import { normalize, containsArabic } from './normalize'
import { transliterate } from './transliterate'
import { calculate, digitalRoot, sharedLetters } from './calculate'

describe('value tables', () => {
  it('cover all 28 letters with the correct value sets', () => {
    const expected = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000]
    expect(Object.values(MASHRIQI).sort((a, b) => a - b)).toEqual(expected)
    expect(Object.values(MAGHRIBI).sort((a, b) => a - b)).toEqual(expected)
  })

  it('differ in exactly the six known letters', () => {
    const diffs = (Object.keys(MASHRIQI) as (keyof typeof MASHRIQI)[]).filter(
      (l) => MASHRIQI[l] !== MAGHRIBI[l],
    )
    expect(diffs.sort()).toEqual(['س', 'ش', 'ص', 'ض', 'ظ', 'غ'].sort())
    expect(MAGHRIBI['ص']).toBe(60)
    expect(MAGHRIBI['ض']).toBe(90)
    expect(MAGHRIBI['س']).toBe(300)
    expect(MAGHRIBI['ظ']).toBe(800)
    expect(MAGHRIBI['غ']).toBe(900)
    expect(MAGHRIBI['ش']).toBe(1000)
  })
})

describe('calculate — classic Mashriqi vectors', () => {
  it('الله = 66', () => expect(calculate('الله').mashriqi).toBe(66))
  it('محمد = 92', () => expect(calculate('محمد').mashriqi).toBe(92))
  it('basmala = 786', () =>
    expect(calculate('بسم الله الرحمن الرحيم').mashriqi).toBe(786))
  it('شمس differs across systems: 400 vs 1340', () => {
    const c = calculate('شمس')
    expect(c.mashriqi).toBe(400)
    expect(c.maghribi).toBe(1340)
  })
})

describe('normalization', () => {
  it('strips harakat without changing the value', () => {
    expect(calculate('مُحَمَّد').mashriqi).toBe(92)
  })
  it('counts shadda letters once and annotates', () => {
    const letters = normalize('محمّد')
    expect(letters).toHaveLength(4)
    expect(letters[2].rules).toContain('shadda: counted once')
  })
  it('maps ta marbuta to ha (5)', () => {
    expect(calculate('ة').mashriqi).toBe(5)
  })
  it('maps alif maqsura to ya (10)', () => {
    expect(calculate('ى').mashriqi).toBe(10)
  })
  it('maps hamza forms to their seats', () => {
    expect(calculate('أ').mashriqi).toBe(1)
    expect(calculate('إ').mashriqi).toBe(1)
    expect(calculate('آ').mashriqi).toBe(1)
    expect(calculate('ء').mashriqi).toBe(1)
    expect(calculate('ؤ').mashriqi).toBe(6)
    expect(calculate('ئ').mashriqi).toBe(10)
  })
  it('ignores tatweel, punctuation and Latin text', () => {
    expect(calculate('مـحـمـد!abc').mashriqi).toBe(92)
  })
  it('detects Arabic script', () => {
    expect(containsArabic('محمد')).toBe(true)
    expect(containsArabic('Muhammad')).toBe(false)
  })
})

describe('transliterate', () => {
  it('Allah → الله', () => expect(transliterate('Allah')).toBe('الله'))
  it('salaam → سلام', () => expect(transliterate('salaam')).toBe('سلام'))
  it('muHamad → محمد (emphatic H)', () => expect(transliterate('muHamad')).toBe('محمد'))
  it('digraphs: shams → شمس', () => expect(transliterate('shams')).toBe('شمس'))
  it('emphatics: Sabr → صبر', () => expect(transliterate('Sabr')).toBe('صبر'))
  it("ayn backtick: `ilm → علم", () => expect(transliterate('`ilm')).toBe('علم'))
  it('multiple words preserved', () =>
    expect(transliterate('bism Allah')).toBe('بسم الله'))
})

describe('digital root', () => {
  it('reduces to a single digit', () => {
    expect(digitalRoot(786)).toBe(3)
    expect(digitalRoot(66)).toBe(3)
    expect(digitalRoot(92)).toBe(2)
    expect(digitalRoot(9)).toBe(9)
    expect(digitalRoot(0)).toBe(0)
  })
})

describe('sharedLetters', () => {
  it('returns distinct normalized intersection', () => {
    expect(sharedLetters('محمد', 'حمد').sort()).toEqual(['حمد'.split('')].flat().sort())
    expect(sharedLetters('الله', 'شمس')).toEqual([])
  })
})
