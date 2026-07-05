/** Loader and typed accessors for public/quran-data.json (built by `npm run data`). */

export interface QuranData {
  version: number
  /** Verses per chapter, 114 entries — flat verse index → chapter:verse. */
  chapterVerseCounts: number[]
  /** Uthmani verse text, verbatim from Tanzil, in reading order. */
  verses: string[]
  roots: string[]
  lemmas: string[]
  /** Corpus part-of-speech codes (N, V, PN, ADJ, …). */
  tags: string[]
  /** Corpus-derived word-by-word English glosses. */
  glosses: string[]
  /** Per verse: flat [rootIdx, lemmaIdx, tagIdx, glossIdx] quads per token, -1 = absent. */
  tokens: number[][]
}

/** Values per token in QuranData.tokens. */
export const TOKEN_STRIDE = 4

export interface TokenMorphology {
  root: string | null
  lemma: string | null
  tag: string | null
  /** Word-by-word English gloss. */
  gloss: string | null
}

function cachedFetch<T>(file: string): () => Promise<T> {
  let cache: Promise<T> | null = null
  return () => {
    if (!cache) {
      cache = fetch(`${import.meta.env.BASE_URL}${file}`).then((res) => {
        if (!res.ok) throw new Error(`Failed to load ${file} (HTTP ${res.status})`)
        return res.json() as Promise<T>
      })
      cache.catch(() => {
        cache = null // allow retry after a failed fetch
      })
    }
    return cache
  }
}

export const loadQuranData = cachedFetch<QuranData>('quran-data.json')

/** English translation (Pickthall), one string per verse, flat-verse-indexed. */
export const loadTranslation = cachedFetch<string[]>('quran-en.json')

/** Flat verse index → human chapter:verse reference. */
export function verseRef(data: QuranData, verseIdx: number): { chapter: number; verse: number } {
  let remaining = verseIdx
  for (let c = 0; c < data.chapterVerseCounts.length; c++) {
    if (remaining < data.chapterVerseCounts[c]) return { chapter: c + 1, verse: remaining + 1 }
    remaining -= data.chapterVerseCounts[c]
  }
  throw new Error(`Verse index out of range: ${verseIdx}`)
}

export function tokenMorphology(data: QuranData, verseIdx: number, tokenIdx: number): TokenMorphology {
  const flat = data.tokens[verseIdx]
  const base = tokenIdx * TOKEN_STRIDE
  const at = (offset: number, table: string[]): string | null => {
    const id = flat?.[base + offset] ?? -1
    return id >= 0 ? table[id] : null
  }
  return {
    root: at(0, data.roots),
    lemma: at(1, data.lemmas),
    tag: at(2, data.tags),
    gloss: at(3, data.glosses),
  }
}
