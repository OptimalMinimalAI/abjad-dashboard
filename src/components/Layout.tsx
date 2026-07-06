import type { ReactNode } from 'react'
import { BookOpen, Calculator, HelpCircle, Library, Network, GitCompareArrows } from 'lucide-react'
import { ThemeToggle } from './theme'

export type Tab = 'calculator' | 'lexicon' | 'clusters' | 'compare' | 'quran'

const TABS: { id: Tab; label: string; icon: typeof Calculator }[] = [
  { id: 'calculator', label: 'Calculator', icon: Calculator },
  { id: 'lexicon', label: 'Lexicon', icon: Library },
  { id: 'clusters', label: 'Clusters', icon: Network },
  { id: 'compare', label: 'Compare', icon: GitCompareArrows },
  { id: 'quran', label: 'Quran', icon: BookOpen },
]

export function Layout({
  tab,
  onTab,
  onHelp,
  children,
}: {
  tab: Tab
  onTab: (t: Tab) => void
  onHelp: () => void
  children: ReactNode
}) {
  return (
    <div className="min-h-screen bg-parchment-50 text-ink-800 dark:bg-ink-950 dark:text-ink-100">
      <header className="border-b border-parchment-200 bg-parchment-100/80 backdrop-blur dark:border-ink-800 dark:bg-ink-900/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-baseline gap-3">
            <span className="font-arabic text-2xl leading-none text-gold-600 dark:text-gold-400" dir="rtl">
              أبجد
            </span>
            <div>
              <h1 className="text-sm font-semibold tracking-wide">Abjad Calculator</h1>
              <p className="text-xs text-ink-400">Metaphysical Concordance</p>
            </div>
          </div>
          <nav className="flex items-center gap-1" aria-label="Views">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onTab(id)}
                aria-current={tab === id ? 'page' : undefined}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  tab === id
                    ? 'bg-gold-500/15 text-gold-600 dark:text-gold-300'
                    : 'text-ink-400 hover:bg-parchment-200 hover:text-ink-800 dark:hover:bg-ink-800 dark:hover:text-ink-100'
                }`}
              >
                <Icon size={16} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
            <div className="ml-2 flex items-center gap-1 border-l border-parchment-200 pl-2 dark:border-ink-700">
              <button
                onClick={onHelp}
                className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-parchment-200 hover:text-ink-800 dark:hover:bg-ink-700 dark:hover:text-gold-300"
                aria-label="Help guide"
                title="Guide"
              >
                <HelpCircle size={18} />
              </button>
              <ThemeToggle />
            </div>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  )
}
