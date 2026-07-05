import { useEffect, useMemo, useState } from 'react'
import { BookmarkPlus, Check, LoaderCircle, Search } from 'lucide-react'
import { calculate } from '../../engine/calculate'
import { containsArabic } from '../../engine/normalize'
import { transliterate } from '../../engine/transliterate'
import { useLexicon } from '../../store/lexicon'
import { loadQuranData, loadTranslation, type QuranData } from '../../quran/data'
import { QuranSearch, type QuranHit, type SearchMode } from '../../quran/search'
import { ArabicText } from '../shared'

const PAGE = 50

export function QuranView() {
  const [data, setData] = useState<QuranData | null>(null)
  const [translation, setTranslation] = useState<string[] | null>(null)
  const [showTranslation, setShowTranslation] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [arabicOverride, setArabicOverride] = useState<string | null>(null)
  const [mode, setMode] = useState<SearchMode>('substring')
  const [limit, setLimit] = useState(PAGE)

  useEffect(() => {
    let cancelled = false
    loadQuranData().then(
      (d) => !cancelled && setData(d),
      (e) => !cancelled && setError(e instanceof Error ? e.message : 'Failed to load Quran data'),
    )
    // Translation is an enhancement — a failed load never blocks search.
    loadTranslation().then(
      (t) => !cancelled && setTranslation(t),
      () => {},
    )
    return () => {
      cancelled = true
    }
  }, [])

  const searcher = useMemo(() => (data ? new QuranSearch(data) : null), [data])

  const isLatin = input.trim() !== '' && !containsArabic(input)
  const arabic = arabicOverride ?? (isLatin ? transliterate(input) : input)

  const hits = useMemo(() => {
    if (!searcher || arabic.trim() === '') return []
    return searcher.search(arabic, mode)
  }, [searcher, arabic, mode])

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm">
        {error} — run <code className="font-mono">npm run data</code> and restart the dev server.
      </div>
    )
  }
  if (!data) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-ink-400">
        <LoaderCircle className="animate-spin" size={18} /> Loading Quranic text and morphology…
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor="quran-query" className="mb-1 block text-sm font-medium text-ink-400">
          Search all {searcher?.tokenCount.toLocaleString()} tokens — Arabic or Latin transliteration,
          diacritics ignored
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative grow">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              id="quran-query"
              value={input}
              onChange={(e) => {
                setInput(e.target.value)
                setArabicOverride(null)
                setLimit(PAGE)
              }}
              placeholder="e.g. سلم or salaam"
              dir="auto"
              autoComplete="off"
              className="w-full rounded-xl border border-parchment-200 bg-white py-3 pl-9 pr-3 text-lg outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
            />
          </div>
          <div className="flex rounded-lg border border-parchment-200 p-0.5 dark:border-ink-700">
            {(['substring', 'exact'] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m)
                  setLimit(PAGE)
                }}
                className={`rounded-md px-3 py-1.5 text-sm capitalize transition-colors ${
                  mode === m
                    ? 'bg-gold-500/15 font-medium text-gold-600 dark:text-gold-300'
                    : 'text-ink-400 hover:text-ink-800 dark:hover:text-ink-100'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        {isLatin && arabic.trim() !== '' && (
          <div className="mt-2 flex items-center gap-2 text-sm text-ink-400">
            <span>Searching for — edit if needed:</span>
            <input
              value={arabic}
              onChange={(e) => setArabicOverride(e.target.value)}
              dir="rtl"
              className="font-arabic rounded-lg border border-parchment-200 bg-white px-3 py-1 text-lg outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
              aria-label="Converted Arabic query"
            />
          </div>
        )}
      </div>

      {arabic.trim() !== '' && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-ink-400">
            {hits.length.toLocaleString()} {hits.length === 1 ? 'match' : 'matches'}
          </p>
          {translation && (
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-400">
              <input
                type="checkbox"
                checked={showTranslation}
                onChange={(e) => setShowTranslation(e.target.checked)}
                className="accent-gold-500"
              />
              English translation (Pickthall)
            </label>
          )}
        </div>
      )}

      <div className="space-y-4">
        {hits.slice(0, limit).map((hit) => (
          <HitCard
            key={`${hit.verseIdx}-${hit.tokenIdx}`}
            hit={hit}
            data={data}
            translation={showTranslation ? translation?.[hit.verseIdx] : undefined}
          />
        ))}
      </div>

      {hits.length > limit && (
        <button
          onClick={() => setLimit((l) => l + PAGE)}
          className="w-full rounded-lg border border-parchment-200 py-2 text-sm text-ink-400 hover:bg-parchment-200 dark:border-ink-700 dark:hover:bg-ink-800"
        >
          Show {Math.min(PAGE, hits.length - limit)} more of {(hits.length - limit).toLocaleString()} remaining
        </button>
      )}
    </div>
  )
}

function HitCard({
  hit,
  data,
  translation,
}: {
  hit: QuranHit
  data: QuranData
  translation?: string
}) {
  const { add } = useLexicon()
  const [saved, setSaved] = useState(false)
  const verseText = data.verses[hit.verseIdx]
  const words = verseText.split(/\s+/)
  const tokenCalc = calculate(hit.token)
  const verseCalc = calculate(verseText)
  const rootCalc = hit.root ? calculate(hit.root) : null

  const save = () => {
    add({
      arabic: hit.token,
      root: hit.root ?? undefined,
      english: hit.gloss ?? undefined,
      notes: `Qur'an ${hit.chapter}:${hit.verse}${hit.lemma ? ` · lemma ${hit.lemma}` : ''}${hit.tag ? ` · ${hit.tag}` : ''}`,
    })
    setSaved(true)
  }

  return (
    <article className="rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-ink-700 dark:bg-ink-900">
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-400">
        <span className="rounded bg-gold-500/15 px-2 py-0.5 font-semibold text-gold-600 dark:text-gold-300">
          {hit.chapter}:{hit.verse}
        </span>
        <span className="tabular-nums">
          token {tokenCalc.mashriqi.toLocaleString()} / {tokenCalc.maghribi.toLocaleString()}
        </span>
        <span className="tabular-nums">
          verse {verseCalc.mashriqi.toLocaleString()} / {verseCalc.maghribi.toLocaleString()}
        </span>
        {hit.gloss && <span className="font-medium text-ink-600 dark:text-ink-200">“{hit.gloss}”</span>}
        {hit.tag && <span>{hit.tag}</span>}
        {hit.lemma && (
          <span>
            lemma <ArabicText text={hit.lemma} className="text-sm" />
          </span>
        )}
      </div>

      <p className="font-arabic text-2xl leading-relaxed" dir="rtl">
        {words.map((w, i) => (
          <span key={i}>
            {i === hit.tokenIdx ? (
              <mark className="rounded bg-gold-500/25 px-0.5 text-inherit dark:bg-gold-400/25">{w}</mark>
            ) : (
              w
            )}{' '}
          </span>
        ))}
      </p>

      {translation && (
        <p className="mt-2 border-t border-parchment-200 pt-2 text-sm italic text-ink-400 dark:border-ink-800">
          {translation}
        </p>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {hit.root && rootCalc && (
          <span className="tabular-nums flex items-center gap-2 rounded-lg border border-gold-500/40 bg-gold-500/10 px-3 py-1 text-sm">
            root <ArabicText text={hit.root} className="text-lg" />
            <span className="text-gold-600 dark:text-gold-300">
              {rootCalc.mashriqi} / {rootCalc.maghribi}
            </span>
          </span>
        )}
        <button
          onClick={save}
          disabled={saved}
          className="ml-auto flex items-center gap-1.5 rounded-lg border border-parchment-200 px-3 py-1.5 text-sm hover:bg-parchment-200 disabled:opacity-60 dark:border-ink-700 dark:hover:bg-ink-800"
        >
          {saved ? <Check size={14} /> : <BookmarkPlus size={14} />}
          {saved ? 'Saved' : 'Add to Lexicon'}
        </button>
      </div>
    </article>
  )
}
