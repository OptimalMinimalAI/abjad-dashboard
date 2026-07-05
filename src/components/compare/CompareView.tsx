import { useMemo, useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import { sharedLetters } from '../../engine/calculate'
import { useLexicon } from '../../store/lexicon'
import type { LexiconEntry } from '../../store/types'
import { ArabicText } from '../shared'

export function CompareView() {
  const { entries } = useLexicon()
  const [idA, setIdA] = useState('')
  const [idB, setIdB] = useState('')

  const a = entries.find((e) => e.id === idA) ?? null
  const b = entries.find((e) => e.id === idB) ?? null

  const shared = useMemo(
    () => (a && b ? sharedLetters(a.arabic, b.arabic) : []),
    [a, b],
  )

  if (entries.length < 2) {
    return (
      <div className="rounded-xl border border-dashed border-parchment-200 py-16 text-center text-ink-400 dark:border-ink-700">
        Save at least two entries to the Lexicon to compare them.
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto_1fr]">
        <EntryPicker label="First entry" entries={entries} value={idA} onChange={setIdA} exclude={idB} />
        <ArrowLeftRight className="mx-auto hidden text-ink-400 sm:block" size={20} />
        <EntryPicker label="Second entry" entries={entries} value={idB} onChange={setIdB} exclude={idA} />
      </div>

      {a && b && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <EntryCard entry={a} />
            <EntryCard entry={b} />
          </div>

          <section className="rounded-xl border border-gold-500/40 bg-gold-500/5 p-5">
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-ink-400">
              Delta metrics — |difference|
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Delta label="Mashriqi word" a={a.mashriqi} b={b.mashriqi} />
              <Delta label="Maghribi word" a={a.maghribi} b={b.maghribi} />
              <Delta label="Mashriqi root" a={a.rootMashriqi} b={b.rootMashriqi} />
              <Delta label="Maghribi root" a={a.rootMaghribi} b={b.rootMaghribi} />
            </div>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-wider text-ink-400">
              Shared letters ({shared.length})
            </h2>
            {shared.length === 0 ? (
              <p className="text-sm text-ink-400">No letters in common after normalization.</p>
            ) : (
              <div className="flex flex-wrap gap-2" dir="rtl">
                {shared.map((l) => (
                  <span
                    key={l}
                    className="font-arabic rounded-lg border border-parchment-200 bg-white/60 px-4 py-2 text-3xl dark:border-ink-700 dark:bg-ink-900"
                  >
                    {l}
                  </span>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

function EntryPicker({
  label,
  entries,
  value,
  onChange,
  exclude,
}: {
  label: string
  entries: LexiconEntry[]
  value: string
  onChange: (id: string) => void
  exclude: string
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-ink-400">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-parchment-200 bg-white px-3 py-2.5 outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
      >
        <option value="">Select an entry…</option>
        {entries
          .filter((e) => e.id !== exclude)
          .map((e) => (
            <option key={e.id} value={e.id}>
              {e.arabic}
              {e.translit ? ` (${e.translit})` : ''} — {e.mashriqi}
            </option>
          ))}
      </select>
    </div>
  )
}

function EntryCard({ entry }: { entry: LexiconEntry }) {
  return (
    <div className="rounded-xl border border-parchment-200 bg-white/60 p-5 text-center dark:border-ink-700 dark:bg-ink-900">
      <ArabicText text={entry.arabic} className="text-4xl" />
      {entry.translit && <div className="mt-1 text-sm text-ink-400">{entry.translit}</div>}
      <div className="tabular-nums mt-3 flex justify-center gap-6 text-sm">
        <span>
          Mashriqi <strong className="text-gold-600 dark:text-gold-300">{entry.mashriqi.toLocaleString()}</strong>
        </span>
        <span>
          Maghribi <strong className="text-gold-600 dark:text-gold-300">{entry.maghribi.toLocaleString()}</strong>
        </span>
      </div>
      {entry.root && (
        <div className="tabular-nums mt-1 text-xs text-ink-400">
          Root <ArabicText text={entry.root} /> — {entry.rootMashriqi} / {entry.rootMaghribi}
        </div>
      )}
    </div>
  )
}

function Delta({ label, a, b }: { label: string; a?: number; b?: number }) {
  const missing = a == null || b == null
  return (
    <div className="rounded-lg bg-white/60 p-3 dark:bg-ink-900">
      <div className="text-xs font-medium uppercase tracking-wider text-ink-400">{label}</div>
      {missing ? (
        <div className="mt-1 text-sm text-ink-400">n/a — root not set</div>
      ) : (
        <div className="tabular-nums mt-1 text-2xl font-bold text-gold-600 dark:text-gold-300">
          {Math.abs(a - b).toLocaleString()}
          {a === b && <span className="ml-2 text-xs font-medium text-emerald-500">resonance ✦</span>}
        </div>
      )}
    </div>
  )
}
