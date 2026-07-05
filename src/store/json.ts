import type { EntryInput, LexiconEntry } from './types'

export function toJson(entries: LexiconEntry[]): string {
  return JSON.stringify({ format: 'abjad-lexicon', version: 1, entries }, null, 2)
}

/** Accepts our backup format or a bare array; values are recomputed on insert. */
export function fromJson(text: string): EntryInput[] {
  const parsed = JSON.parse(text)
  const list: unknown[] = Array.isArray(parsed) ? parsed : parsed?.entries
  if (!Array.isArray(list)) throw new Error('Unrecognized JSON backup format')
  return list
    .filter((e): e is Record<string, unknown> => typeof e === 'object' && e !== null)
    .map((e) => ({
      arabic: typeof e.arabic === 'string' ? e.arabic : '',
      translit: typeof e.translit === 'string' ? e.translit : undefined,
      root: typeof e.root === 'string' ? e.root : undefined,
      english: typeof e.english === 'string' ? e.english : undefined,
      notes: typeof e.notes === 'string' ? e.notes : undefined,
    }))
    .filter((e) => e.arabic.trim() !== '')
}

export function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
