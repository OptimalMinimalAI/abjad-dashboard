import { normalize } from '../engine/normalize'
import { tokenMorphology, verseRef, type QuranData, type TokenMorphology } from './data'

export interface QuranHit extends TokenMorphology {
  chapter: number
  verse: number
  /** Flat verse index into QuranData.verses. */
  verseIdx: number
  /** 0-based token position within the verse's whitespace tokens. */
  tokenIdx: number
  /** The token as written (with diacritics), for display. */
  token: string
}

export type SearchMode = 'exact' | 'substring'

interface IndexedToken {
  skeleton: string
  token: string
  verseIdx: number
  tokenIdx: number
}

export const toSkeleton = (text: string) => normalize(text).map((l) => l.letter).join('')

export class QuranSearch {
  private tokens: IndexedToken[] = []
  private data: QuranData

  constructor(data: QuranData) {
    this.data = data
    for (let verseIdx = 0; verseIdx < data.verses.length; verseIdx++) {
      const words = data.verses[verseIdx].split(/\s+/)
      for (let tokenIdx = 0; tokenIdx < words.length; tokenIdx++) {
        const skeleton = toSkeleton(words[tokenIdx])
        if (skeleton === '') continue // standalone annotation marks
        this.tokens.push({ skeleton, token: words[tokenIdx], verseIdx, tokenIdx })
      }
    }
  }

  get tokenCount(): number {
    return this.tokens.length
  }

  /**
   * Diacritic-insensitive token search (JQuranTree's findToken/findSubstring).
   * The query may carry harakat; matching is on normalized letter skeletons.
   */
  search(query: string, mode: SearchMode): QuranHit[] {
    const q = toSkeleton(query)
    if (q === '') return []
    const hits: QuranHit[] = []
    for (const t of this.tokens) {
      const match = mode === 'exact' ? t.skeleton === q : t.skeleton.includes(q)
      if (!match) continue
      const { chapter, verse } = verseRef(this.data, t.verseIdx)
      hits.push({
        chapter,
        verse,
        verseIdx: t.verseIdx,
        tokenIdx: t.tokenIdx,
        token: t.token,
        ...tokenMorphology(this.data, t.verseIdx, t.tokenIdx),
      })
    }
    return hits
  }
}
