import { useEffect, useState } from 'react'
import { loadQuranData } from './data'
import { buildCounts, type QuranCounts } from './counts'

let cached: QuranCounts | null = null

/**
 * Quran occurrence counts, or null while loading / if the dataset failed to
 * load. Counts are an enhancement — consumers must render fine without them.
 */
export function useQuranCounts(): QuranCounts | null {
  const [counts, setCounts] = useState<QuranCounts | null>(cached)

  useEffect(() => {
    if (cached) return
    let cancelled = false
    loadQuranData().then(
      (data) => {
        cached = buildCounts(data)
        if (!cancelled) setCounts(cached)
      },
      () => {},
    )
    return () => {
      cancelled = true
    }
  }, [])

  return counts
}
