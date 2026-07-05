import { useMemo, useState } from 'react'
import { BookmarkPlus, Check } from 'lucide-react'
import { calculate } from '../../engine/calculate'
import { containsArabic } from '../../engine/normalize'
import { transliterate } from '../../engine/transliterate'
import { useLexicon } from '../../store/lexicon'
import { LetterBreakdown, ValueCard } from '../shared'

export function CalculatorView() {
  const { add } = useLexicon()
  const [input, setInput] = useState('')
  const [arabicOverride, setArabicOverride] = useState<string | null>(null)
  const [rootInput, setRootInput] = useState('')
  const [english, setEnglish] = useState('')
  const [notes, setNotes] = useState('')
  const [saved, setSaved] = useState(false)

  const isLatin = input.trim() !== '' && !containsArabic(input)
  const converted = isLatin ? transliterate(input) : input
  const arabic = arabicOverride ?? converted

  const rootArabic = containsArabic(rootInput) ? rootInput : transliterate(rootInput)

  const calc = useMemo(() => calculate(arabic), [arabic])
  const rootCalc = useMemo(
    () => (rootArabic.trim() ? calculate(rootArabic) : null),
    [rootArabic],
  )

  const handleInput = (value: string) => {
    setInput(value)
    setArabicOverride(null)
    setSaved(false)
  }

  const save = () => {
    if (!arabic.trim()) return
    add({
      arabic,
      translit: isLatin ? input.trim() : undefined,
      root: rootArabic.trim() || undefined,
      english: english.trim() || undefined,
      notes: notes.trim() || undefined,
    })
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="calc-input" className="mb-1 block text-sm font-medium text-ink-400">
          Word or phrase — Arabic script or Latin transliteration
        </label>
        <input
          id="calc-input"
          value={input}
          onChange={(e) => handleInput(e.target.value)}
          placeholder="e.g. بسم الله or salaam"
          className="w-full rounded-xl border border-parchment-200 bg-white px-4 py-3 text-xl outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
          dir="auto"
          autoComplete="off"
        />
        {isLatin && (
          <div className="mt-2 flex items-center gap-2 text-sm text-ink-400">
            <span>Converted — edit if needed:</span>
            <input
              value={arabic}
              onChange={(e) => {
                setArabicOverride(e.target.value)
                setSaved(false)
              }}
              dir="rtl"
              className="font-arabic rounded-lg border border-parchment-200 bg-white px-3 py-1 text-xl outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
              aria-label="Converted Arabic text"
            />
          </div>
        )}
      </div>

      {arabic.trim() !== '' && calc.letters.length > 0 && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <ValueCard label="Mashriqi (Eastern)" value={calc.mashriqi} reduced={calc.mashriqiRoot} accent />
            <ValueCard label="Maghribi (Western)" value={calc.maghribi} reduced={calc.maghribiRoot} />
          </div>

          <section>
            <h2 className="mb-2 text-sm font-medium uppercase tracking-wider text-ink-400">
              Letter breakdown
            </h2>
            <LetterBreakdown calc={calc} />
          </section>

          <section className="rounded-xl border border-parchment-200 bg-white/40 p-4 dark:border-ink-800 dark:bg-ink-900/50">
            <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-ink-400">
              Root (manual entry)
            </h2>
            <div className="flex flex-wrap items-start gap-4">
              <input
                value={rootInput}
                onChange={(e) => {
                  setRootInput(e.target.value)
                  setSaved(false)
                }}
                placeholder="e.g. سلم"
                dir="auto"
                className="rounded-lg border border-parchment-200 bg-white px-3 py-2 text-lg outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
                aria-label="Root letters"
              />
              {rootCalc && rootCalc.letters.length > 0 && (
                <div className="tabular-nums flex gap-4 pt-2 text-sm">
                  <span>
                    Mashriqi{' '}
                    <strong className="text-gold-600 dark:text-gold-300">{rootCalc.mashriqi}</strong>
                  </span>
                  <span>
                    Maghribi{' '}
                    <strong className="text-gold-600 dark:text-gold-300">{rootCalc.maghribi}</strong>
                  </span>
                </div>
              )}
            </div>
          </section>

          <section className="flex flex-wrap items-end gap-3">
            <div className="grow">
              <label htmlFor="calc-english" className="mb-1 block text-sm font-medium text-ink-400">
                English meaning (optional)
              </label>
              <input
                id="calc-english"
                value={english}
                onChange={(e) => setEnglish(e.target.value)}
                className="w-full rounded-lg border border-parchment-200 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
              />
            </div>
            <div className="grow">
              <label htmlFor="calc-notes" className="mb-1 block text-sm font-medium text-ink-400">
                Notes (optional)
              </label>
              <input
                id="calc-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-lg border border-parchment-200 bg-white px-3 py-2 outline-none focus:ring-2 focus:ring-gold-500/60 dark:border-ink-700 dark:bg-ink-900"
              />
            </div>
            <button
              onClick={save}
              disabled={saved}
              className="flex items-center gap-2 rounded-lg bg-gold-500 px-4 py-2 font-medium text-ink-950 transition-colors hover:bg-gold-400 disabled:opacity-60"
            >
              {saved ? <Check size={16} /> : <BookmarkPlus size={16} />}
              {saved ? 'Saved' : 'Save to Lexicon'}
            </button>
          </section>
        </>
      )}
    </div>
  )
}
