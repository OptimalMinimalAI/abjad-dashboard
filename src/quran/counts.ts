import { toSkeleton } from './search'
import { TOKEN_STRIDE, type QuranData } from './data'

export interface QuranCounts {
  /** Occurrences per normalized word skeleton across all 77,881 tokens. */
  bySkeleton: Map<string, number>
  /** Occurrences per corpus root (bare Arabic letters). */
  byRoot: Map<string, number>
}

export function buildCounts(data: QuranData): QuranCounts {
  const bySkeleton = new Map<string, number>()
  const byRoot = new Map<string, number>()
  for (let verseIdx = 0; verseIdx < data.verses.length; verseIdx++) {
    const words = data.verses[verseIdx].split(/\s+/)
    const flat = data.tokens[verseIdx]
    for (let tokenIdx = 0; tokenIdx < words.length; tokenIdx++) {
      const skeleton = toSkeleton(words[tokenIdx])
      if (skeleton === '') continue
      bySkeleton.set(skeleton, (bySkeleton.get(skeleton) ?? 0) + 1)
      const rootId = flat?.[tokenIdx * TOKEN_STRIDE] ?? -1
      if (rootId >= 0) {
        const root = data.roots[rootId]
        byRoot.set(root, (byRoot.get(root) ?? 0) + 1)
      }
    }
  }
  return { bySkeleton, byRoot }
}

/** Diacritic-insensitive: how many Quran tokens are exactly this word. */
export function countWord(counts: QuranCounts, arabic: string): number {
  return counts.bySkeleton.get(toSkeleton(arabic)) ?? 0
}

/** How many Quran tokens carry this root (keys normalized both sides). */
export function countRoot(counts: QuranCounts, root: string): number {
  return counts.byRoot.get(toSkeleton(root)) ?? 0
}
