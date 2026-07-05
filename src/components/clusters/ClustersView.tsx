import { useMemo, useState } from 'react'
import { useLexicon } from '../../store/lexicon'
import type { LexiconEntry } from '../../store/types'
import type { LexiconFilter } from '../lexicon/LexiconView'
import { ArabicText } from '../shared'

type Dimension = 'mashriqi' | 'maghribi' | 'rootMashriqi' | 'rootMaghribi' | 'frequency'

const DIMENSIONS: { id: Dimension; label: string }[] = [
  { id: 'mashriqi', label: 'Mashriqi word value' },
  { id: 'maghribi', label: 'Maghribi word value' },
  { id: 'rootMashriqi', label: 'Mashriqi root value' },
  { id: 'rootMaghribi', label: 'Maghribi root value' },
  { id: 'frequency', label: 'Word frequency' },
]

function keyFor(entry: LexiconEntry, dim: Dimension): string | null {
  switch (dim) {
    case 'mashriqi': return String(entry.mashriqi)
    case 'maghribi': return String(entry.maghribi)
    case 'rootMashriqi': return entry.rootMashriqi != null ? String(entry.rootMashriqi) : null
    case 'rootMaghribi': return entry.rootMaghribi != null ? String(entry.rootMaghribi) : null
    case 'frequency': return entry.arabic
  }
}

export function ClustersView({
  onSelectCluster,
}: {
  onSelectCluster: (filter: LexiconFilter) => void
}) {
  const { entries } = useLexicon()
  const [dim, setDim] = useState<Dimension>('mashriqi')

  const clusters = useMemo(() => {
    const groups = new Map<string, LexiconEntry[]>()
    for (const e of entries) {
      const key = keyFor(e, dim)
      if (key === null) continue
      const group = groups.get(key)
      if (group) group.push(e)
      else groups.set(key, [e])
    }
    return [...groups.entries()]
      .filter(([, members]) => members.length >= 2)
      .sort((a, b) => b[1].length - a[1].length || Number(a[0]) - Number(b[0]))
  }, [entries, dim])

  const dimLabel = DIMENSIONS.find((d) => d.id === dim)!.label

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-ink-400">Cluster by:</span>
        {DIMENSIONS.map((d) => (
          <button
            key={d.id}
            onClick={() => setDim(d.id)}
            className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
              dim === d.id
                ? 'bg-gold-500/15 font-medium text-gold-600 dark:text-gold-300'
                : 'text-ink-400 hover:bg-parchment-200 hover:text-ink-800 dark:hover:bg-ink-800 dark:hover:text-ink-100'
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      {clusters.length === 0 ? (
        <div className="rounded-xl border border-dashed border-parchment-200 py-16 text-center text-ink-400 dark:border-ink-700">
          {entries.length < 2
            ? 'Add at least two lexicon entries to discover numerical resonances.'
            : `No two entries share the same ${dimLabel.toLowerCase()} yet.`}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clusters.map(([key, members]) => (
            <button
              key={key}
              onClick={() =>
                onSelectCluster({
                  ids: members.map((m) => m.id),
                  label: dim === 'frequency' ? `"${key}" ×${members.length}` : `${dimLabel} = ${key}`,
                })
              }
              className="rounded-xl border border-parchment-200 bg-white/60 p-4 text-left transition-colors hover:border-gold-500/60 dark:border-ink-700 dark:bg-ink-900 dark:hover:border-gold-400/60"
            >
              <div className="flex items-baseline justify-between">
                <span className="tabular-nums text-2xl font-bold text-gold-600 dark:text-gold-300">
                  {dim === 'frequency' ? <ArabicText text={key} /> : Number(key).toLocaleString()}
                </span>
                <span className="text-xs text-ink-400">
                  {members.length} {members.length === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1" dir="rtl">
                {members.slice(0, 6).map((m) => (
                  <ArabicText key={m.id} text={m.arabic} className="text-lg" />
                ))}
                {members.length > 6 && (
                  <span className="text-sm text-ink-400" dir="ltr">
                    +{members.length - 6} more
                  </span>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
