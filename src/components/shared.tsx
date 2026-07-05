import type { Calculation } from '../engine/calculate'

export function ValueCard({
  label,
  value,
  reduced,
  accent = false,
}: {
  label: string
  value: number
  reduced?: number
  accent?: boolean
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${
        accent
          ? 'border-gold-500/40 bg-gold-500/10'
          : 'border-parchment-200 bg-white/60 dark:border-ink-700 dark:bg-ink-900'
      }`}
    >
      <div className="text-xs font-medium uppercase tracking-wider text-ink-400">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="tabular-nums text-4xl font-bold text-gold-600 dark:text-gold-300">
          {value.toLocaleString()}
        </span>
        {reduced !== undefined && value > 0 && (
          <span
            className="tabular-nums rounded-md bg-parchment-200 px-1.5 py-0.5 text-sm font-semibold text-ink-600 dark:bg-ink-700 dark:text-ink-200"
            title="Digital root (repeated digit sum)"
          >
            ↓ {reduced}
          </span>
        )}
      </div>
    </div>
  )
}

/** RTL letter-by-letter breakdown with per-letter values and normalization badges. */
export function LetterBreakdown({ calc }: { calc: Calculation }) {
  if (calc.letters.length === 0) return null
  return (
    <div className="flex flex-wrap gap-2" dir="rtl">
      {calc.letters.map((l, i) => (
        <div
          key={i}
          className="flex min-w-16 flex-col items-center rounded-lg border border-parchment-200 bg-white/60 px-3 py-2 dark:border-ink-700 dark:bg-ink-900"
        >
          <span className="font-arabic text-3xl leading-tight">{l.original}</span>
          <div className="tabular-nums mt-1 flex gap-2 text-xs" dir="ltr">
            <span className="text-gold-600 dark:text-gold-300" title="Mashriqi">
              {l.mashriqi}
            </span>
            {l.mashriqi !== l.maghribi && (
              <span className="text-ink-400" title="Maghribi">
                / {l.maghribi}
              </span>
            )}
          </div>
          {l.rules.length > 0 && (
            <div className="mt-1 flex flex-col items-center gap-0.5" dir="ltr">
              {l.rules.map((r) => (
                <span
                  key={r}
                  className="rounded bg-ink-600/10 px-1 py-px text-[10px] leading-tight text-ink-400 dark:bg-ink-700 dark:text-ink-300"
                >
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export function ArabicText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span dir="rtl" className={`font-arabic ${className}`}>
      {text}
    </span>
  )
}
