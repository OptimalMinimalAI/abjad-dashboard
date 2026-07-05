import { useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Download, FileJson, Pencil, Search, Trash2, Upload, X } from 'lucide-react'
import { useLexicon } from '../../store/lexicon'
import type { LexiconEntry } from '../../store/types'
import { useQuranCounts } from '../../quran/useQuranCounts'
import { countRoot, countWord, type QuranCounts } from '../../quran/counts'
import { fromCsv, toCsv } from '../../store/csv'
import { downloadFile, fromJson, toJson } from '../../store/json'
import { ArabicText } from '../shared'

export interface LexiconFilter {
  /** Restrict to these entry ids (set by cluster cross-linking). */
  ids?: string[]
  label?: string
}

interface Range {
  min: string
  max: string
}

function inRange(value: number, range: Range): boolean {
  if (range.min !== '' && value < Number(range.min)) return false
  if (range.max !== '' && value > Number(range.max)) return false
  return true
}

export function LexiconView({
  filter,
  onClearFilter,
}: {
  filter: LexiconFilter | null
  onClearFilter: () => void
}) {
  const { entries, update, remove, addMany } = useLexicon()
  const quranCounts = useQuranCounts()
  const [query, setQuery] = useState('')
  const [mashRange, setMashRange] = useState<Range>({ min: '', max: '' })
  const [maghRange, setMaghRange] = useState<Range>({ min: '', max: '' })
  const [quranSort, setQuranSort] = useState<'none' | 'desc' | 'asc'>('none')
  const [editing, setEditing] = useState<LexiconEntry | null>(null)
  const [deleting, setDeleting] = useState<LexiconEntry | null>(null)
  const [importMsg, setImportMsg] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    const result = entries.filter((e) => {
      if (filter?.ids && !filter.ids.includes(e.id)) return false
      if (q) {
        const haystack = `${e.arabic} ${e.translit ?? ''} ${e.root ?? ''} ${e.english ?? ''} ${e.notes ?? ''}`.toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return inRange(e.mashriqi, mashRange) && inRange(e.maghribi, maghRange)
    })
    if (quranSort !== 'none' && quranCounts) {
      const dir = quranSort === 'desc' ? -1 : 1
      result.sort((a, b) => dir * (countWord(quranCounts, a.arabic) - countWord(quranCounts, b.arabic)))
    }
    return result
  }, [entries, query, mashRange, maghRange, filter, quranSort, quranCounts])

  const handleImport = async (file: File) => {
    try {
      const text = await file.text()
      const inputs = file.name.toLowerCase().endsWith('.json') ? fromJson(text) : fromCsv(text)
      const added = addMany(inputs)
      setImportMsg(`Imported ${added} new ${added === 1 ? 'entry' : 'entries'} (${inputs.length - added} duplicates skipped). Values recomputed.`)
    } catch (err) {
      setImportMsg(`Import failed: ${err instanceof Error ? err.message : 'unrecognized file'}`)
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="space-y-4">
      {filter && (
        <div className="flex items-center gap-2 rounded-lg border border-gold-500/40 bg-gold-500/10 px-3 py-2 text-sm">
          <span>
            Showing cluster: <strong>{filter.label}</strong>
          </span>
          <button
            onClick={onClearFilter}
            className="ml-auto flex items-center gap-1 rounded px-2 py-1 text-ink-400 hover:text-ink-800 dark:hover:text-ink-100"
          >
            <X size={14} /> Clear
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <div className="relative grow">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Arabic, transliteration, root, notes…"
            className="w-full rounded-lg border border-parchment-200 bg-white py-2 pl-9 pr-3 outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
            dir="auto"
          />
        </div>
        <RangeInputs label="Mashriqi" range={mashRange} onChange={setMashRange} />
        <RangeInputs label="Maghribi" range={maghRange} onChange={setMaghRange} />
        <div className="flex gap-2">
          <button
            onClick={() => downloadFile('abjad-lexicon.csv', toCsv(entries), 'text/csv;charset=utf-8')}
            className="flex items-center gap-1.5 rounded-lg border border-parchment-200 px-3 py-2 text-sm hover:bg-parchment-200 dark:border-ink-700 dark:hover:bg-ink-800"
            title="Export CSV (UTF-8 BOM)"
          >
            <Download size={15} /> CSV
          </button>
          <button
            onClick={() => downloadFile('abjad-lexicon.json', toJson(entries), 'application/json')}
            className="flex items-center gap-1.5 rounded-lg border border-parchment-200 px-3 py-2 text-sm hover:bg-parchment-200 dark:border-ink-700 dark:hover:bg-ink-800"
            title="Export lossless JSON backup"
          >
            <FileJson size={15} /> JSON
          </button>
          <button
            onClick={() => fileRef.current?.click()}
            className="flex items-center gap-1.5 rounded-lg border border-parchment-200 px-3 py-2 text-sm hover:bg-parchment-200 dark:border-ink-700 dark:hover:bg-ink-800"
            title="Import CSV or JSON"
          >
            <Upload size={15} /> Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.json"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleImport(e.target.files[0])}
          />
        </div>
      </div>

      {importMsg && (
        <div className="rounded-lg border border-parchment-200 bg-white/60 px-3 py-2 text-sm text-ink-400 dark:border-ink-700 dark:bg-ink-900">
          {importMsg}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-parchment-200 py-16 text-center text-ink-400 dark:border-ink-700">
          {entries.length === 0
            ? 'Your lexicon is empty — calculate a word and save it, or import a CSV/JSON file.'
            : 'No entries match the current filters.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-parchment-200 dark:border-ink-800">
          <table className="w-full text-sm">
            <thead className="bg-parchment-100 text-left text-xs uppercase tracking-wider text-ink-400 dark:bg-ink-900">
              <tr>
                <th className="px-4 py-3">Word</th>
                <th className="px-4 py-3">English</th>
                <th className="px-4 py-3">Root</th>
                <th className="tabular-nums px-4 py-3 text-right">Mashriqi</th>
                <th className="tabular-nums px-4 py-3 text-right">Maghribi</th>
                <th className="tabular-nums px-4 py-3 text-right">Root M / M</th>
                <th className="tabular-nums px-4 py-3 text-right">
                  <button
                    onClick={() =>
                      setQuranSort((s) => (s === 'none' ? 'desc' : s === 'desc' ? 'asc' : 'none'))
                    }
                    disabled={!quranCounts}
                    className="inline-flex items-center gap-1 uppercase tracking-wider hover:text-ink-800 disabled:cursor-default dark:hover:text-ink-100"
                    title="Sort by Quran word frequency"
                  >
                    Qur'an
                    {quranSort === 'desc' ? (
                      <ArrowDown size={12} className="text-gold-600 dark:text-gold-300" />
                    ) : quranSort === 'asc' ? (
                      <ArrowUp size={12} className="text-gold-600 dark:text-gold-300" />
                    ) : (
                      <ArrowUpDown size={12} className="opacity-50" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-parchment-200 dark:divide-ink-800">
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-parchment-100/60 dark:hover:bg-ink-900/60">
                  <td className="px-4 py-2">
                    <ArabicText text={e.arabic} className="text-xl" />
                    {e.translit && <div className="text-xs text-ink-400">{e.translit}</div>}
                  </td>
                  <td className="max-w-40 px-4 py-2">{e.english ?? <span className="text-ink-400">—</span>}</td>
                  <td className="px-4 py-2">{e.root && <ArabicText text={e.root} className="text-lg" />}</td>
                  <td className="tabular-nums px-4 py-2 text-right font-semibold text-gold-600 dark:text-gold-300">
                    {e.mashriqi.toLocaleString()}
                  </td>
                  <td className="tabular-nums px-4 py-2 text-right">{e.maghribi.toLocaleString()}</td>
                  <td className="tabular-nums px-4 py-2 text-right text-ink-400">
                    {e.rootMashriqi != null ? `${e.rootMashriqi} / ${e.rootMaghribi}` : '—'}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <QuranCountCell counts={quranCounts} entry={e} />
                  </td>
                  <td className="max-w-48 truncate px-4 py-2 text-ink-400">{e.notes}</td>
                  <td className="px-4 py-2">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEditing(e)}
                        className="rounded p-1.5 text-ink-400 hover:bg-parchment-200 hover:text-ink-800 dark:hover:bg-ink-700 dark:hover:text-ink-100"
                        aria-label={`Edit ${e.arabic}`}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        onClick={() => setDeleting(e)}
                        className="rounded p-1.5 text-ink-400 hover:bg-red-500/10 hover:text-red-500"
                        aria-label={`Delete ${e.arabic}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <EditDialog
          entry={editing}
          onSave={(input) => {
            update(editing.id, input)
            setEditing(null)
          }}
          onClose={() => setEditing(null)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          entry={deleting}
          onConfirm={() => {
            remove(deleting.id)
            setDeleting(null)
          }}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  )
}

/** Occurrences of the word (and its root) in the Quran, from the shipped dataset. */
function QuranCountCell({ counts, entry }: { counts: QuranCounts | null; entry: LexiconEntry }) {
  if (!counts) return <span className="text-ink-400">…</span>
  const word = countWord(counts, entry.arabic)
  const root = entry.root ? countRoot(counts, entry.root) : null
  return (
    <div className="tabular-nums leading-tight">
      <span
        className={word > 0 ? 'font-semibold text-gold-600 dark:text-gold-300' : 'text-ink-400'}
        title="Exact word occurrences (diacritics ignored)"
      >
        {word > 0 ? `×${word.toLocaleString()}` : '—'}
      </span>
      {root !== null && root > 0 && (
        <div className="text-xs text-ink-400" title="Occurrences of the root">
          root ×{root.toLocaleString()}
        </div>
      )}
    </div>
  )
}

function RangeInputs({
  label,
  range,
  onChange,
}: {
  label: string
  range: Range
  onChange: (r: Range) => void
}) {
  return (
    <div>
      <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-400">{label}</span>
      <div className="flex items-center gap-1">
        <input
          type="number"
          value={range.min}
          onChange={(e) => onChange({ ...range, min: e.target.value })}
          placeholder="min"
          className="tabular-nums w-20 rounded-lg border border-parchment-200 bg-white px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
          aria-label={`${label} minimum`}
        />
        <span className="text-ink-400">–</span>
        <input
          type="number"
          value={range.max}
          onChange={(e) => onChange({ ...range, max: e.target.value })}
          placeholder="max"
          className="tabular-nums w-20 rounded-lg border border-parchment-200 bg-white px-2 py-2 text-sm outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
          aria-label={`${label} maximum`}
        />
      </div>
    </div>
  )
}

function EditDialog({
  entry,
  onSave,
  onClose,
}: {
  entry: LexiconEntry
  onSave: (input: { arabic: string; translit?: string; root?: string; english?: string; notes?: string }) => void
  onClose: () => void
}) {
  const [arabic, setArabic] = useState(entry.arabic)
  const [translit, setTranslit] = useState(entry.translit ?? '')
  const [root, setRoot] = useState(entry.root ?? '')
  const [english, setEnglish] = useState(entry.english ?? '')
  const [notes, setNotes] = useState(entry.notes ?? '')

  return (
    <Modal onClose={onClose} title="Edit entry">
      <div className="space-y-3">
        <Field label="Arabic" value={arabic} onChange={setArabic} dir="rtl" arabic />
        <Field label="Transliteration" value={translit} onChange={setTranslit} />
        <Field label="Root" value={root} onChange={setRoot} dir="rtl" arabic />
        <Field label="English meaning" value={english} onChange={setEnglish} />
        <Field label="Notes" value={notes} onChange={setNotes} />
        <p className="text-xs text-ink-400">Values are recomputed from the Arabic text on save.</p>
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-ink-400 hover:text-ink-800 dark:hover:text-ink-100">
            Cancel
          </button>
          <button
            onClick={() => arabic.trim() && onSave({ arabic, translit, root, english, notes })}
            className="rounded-lg bg-gold-500 px-4 py-2 text-sm font-medium text-ink-950 hover:bg-gold-400"
          >
            Save changes
          </button>
        </div>
      </div>
    </Modal>
  )
}

function ConfirmDialog({
  entry,
  onConfirm,
  onClose,
}: {
  entry: LexiconEntry
  onConfirm: () => void
  onClose: () => void
}) {
  return (
    <Modal onClose={onClose} title="Delete entry?">
      <p className="text-sm">
        Permanently delete <ArabicText text={entry.arabic} className="text-lg" /> from your lexicon? This
        cannot be undone.
      </p>
      <div className="flex justify-end gap-2 pt-4">
        <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-ink-400 hover:text-ink-800 dark:hover:text-ink-100">
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-400"
        >
          Delete
        </button>
      </div>
    </Modal>
  )
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-md rounded-xl border border-parchment-200 bg-parchment-50 p-5 shadow-xl dark:border-ink-700 dark:bg-ink-900"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="mb-4 text-lg font-semibold">{title}</h2>
        {children}
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  dir,
  arabic,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  dir?: 'rtl'
  arabic?: boolean
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-ink-400">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        dir={dir ?? 'auto'}
        className={`w-full rounded-lg border border-parchment-200 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-950 ${
          arabic ? 'font-arabic text-xl' : ''
        }`}
      />
    </div>
  )
}
