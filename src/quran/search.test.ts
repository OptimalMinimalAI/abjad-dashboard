import { describe, it, expect, beforeAll } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { QuranSearch } from './search'
import { verseRef, type QuranData } from './data'

let data: QuranData
let search: QuranSearch

beforeAll(() => {
  const here = dirname(fileURLToPath(import.meta.url))
  const raw = readFileSync(join(here, '../../public/quran-data.json'), 'utf8')
  data = JSON.parse(raw)
  search = new QuranSearch(data)
})

describe('quran data integrity', () => {
  it('has 6236 verses across 114 chapters', () => {
    expect(data.verses).toHaveLength(6236)
    expect(data.chapterVerseCounts).toHaveLength(114)
    expect(data.chapterVerseCounts.reduce((a, b) => a + b, 0)).toBe(6236)
    expect(data.chapterVerseCounts[0]).toBe(7) // al-Fatiha
  })

  it('translation file aligns with verses', () => {
    const here = dirname(fileURLToPath(import.meta.url))
    const en: string[] = JSON.parse(readFileSync(join(here, '../../public/quran-en.json'), 'utf8'))
    expect(en).toHaveLength(6236)
    expect(en[0]).toContain('Beneficent') // Pickthall 1:1
    expect(en[6235].length).toBeGreaterThan(0)
  })

  it('verseRef maps flat indices to chapter:verse', () => {
    expect(verseRef(data, 0)).toEqual({ chapter: 1, verse: 1 })
    expect(verseRef(data, 7)).toEqual({ chapter: 2, verse: 1 })
    expect(verseRef(data, 6235)).toEqual({ chapter: 114, verse: 6 })
  })
})

describe('QuranSearch', () => {
  it('finds الرحمن with root رحم (exact, diacritic-insensitive)', () => {
    const hits = search.search('الرحمن', 'exact')
    expect(hits.length).toBeGreaterThan(40)
    const first = hits[0]
    expect(first.chapter).toBe(1)
    expect(first.verse).toBe(1)
    expect(first.root).toBe('رحم')
  })

  it('substring search finds سلم-family words', () => {
    const hits = search.search('سلم', 'substring')
    expect(hits.length).toBeGreaterThan(100)
    expect(hits.some((h) => h.root === 'سلم')).toBe(true)
  })

  it('query harakat are ignored', () => {
    const plain = search.search('كتب', 'exact')
    const vocalized = search.search('كَتَبَ', 'exact')
    expect(plain.length).toBe(vocalized.length)
    expect(plain.length).toBeGreaterThan(0)
  })

  it('basmala tokens prepended by Tanzil carry no morphology', () => {
    // Verse 2:1 in Tanzil begins with the basmala; corpus only tags الم.
    const verseIdx = 7
    const words = data.verses[verseIdx].split(/\s+/)
    expect(words.length).toBe(5)
    expect(data.tokens[verseIdx].slice(0, 4)).toEqual([-1, -1, -1, -1])
  })

  it('word-by-word English gloss is populated', () => {
    const hits = search.search('الرحمن', 'exact')
    expect(hits[0].chapter).toBe(1)
    expect(hits[0].gloss).toContain('Gracious')
    // Tanzil-prepended basmala tokens (e.g. start of 2:1) have no gloss
    expect(data.tokens[7].slice(0, 4)).toEqual([-1, -1, -1, -1])
  })

  it('lemma and POS tag are populated', () => {
    const hits = search.search('الله', 'exact')
    expect(hits[0].tag).toBe('PN')
    expect(hits[0].lemma).toContain('لل')
  })
})
