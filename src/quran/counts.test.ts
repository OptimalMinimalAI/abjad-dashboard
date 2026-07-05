import { describe, it, expect, beforeAll } from 'vitest'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildCounts, countRoot, countWord, type QuranCounts } from './counts'
import { QuranSearch } from './search'
import { TOKEN_STRIDE, type QuranData } from './data'

let data: QuranData
let counts: QuranCounts

beforeAll(() => {
  const here = dirname(fileURLToPath(import.meta.url))
  data = JSON.parse(readFileSync(join(here, '../../public/quran-data.json'), 'utf8'))
  counts = buildCounts(data)
})

describe('quran occurrence counts', () => {
  it('word counts agree with exact search', () => {
    const search = new QuranSearch(data)
    for (const word of ['الله', 'الرحمن', 'قل']) {
      expect(countWord(counts, word)).toBe(search.search(word, 'exact').length)
    }
  })

  it('counts الله in the thousands', () => {
    expect(countWord(counts, 'الله')).toBeGreaterThan(2000)
  })

  it('is diacritic-insensitive', () => {
    expect(countWord(counts, 'كَتَبَ')).toBe(countWord(counts, 'كتب'))
    expect(countWord(counts, 'كتب')).toBeGreaterThan(0)
  })

  it('root counts match a direct token scan', () => {
    const rootIdx = data.roots.indexOf('رحم')
    expect(rootIdx).toBeGreaterThanOrEqual(0)
    let direct = 0
    for (const flat of data.tokens) {
      for (let i = 0; i < flat.length; i += TOKEN_STRIDE) if (flat[i] === rootIdx) direct++
    }
    expect(countRoot(counts, 'رحم')).toBe(direct)
    expect(direct).toBeGreaterThan(300)
  })

  it('returns 0 for words and roots not in the Quran', () => {
    expect(countWord(counts, 'تلفزيون')).toBe(0)
    expect(countRoot(counts, 'تلفز')).toBe(0)
  })
})
