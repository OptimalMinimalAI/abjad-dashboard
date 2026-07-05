import type { EntryInput, LexiconEntry } from './types'

const HEADERS = ['arabic', 'translit', 'root', 'english', 'notes', 'mashriqi', 'maghribi', 'rootMashriqi', 'rootMaghribi', 'createdAt'] as const

function escapeCell(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`
  return value
}

export function toCsv(entries: LexiconEntry[]): string {
  const rows = entries.map((e) =>
    [
      e.arabic, e.translit ?? '', e.root ?? '', e.english ?? '', e.notes ?? '',
      String(e.mashriqi), String(e.maghribi),
      e.rootMashriqi != null ? String(e.rootMashriqi) : '',
      e.rootMaghribi != null ? String(e.rootMaghribi) : '',
      e.createdAt,
    ].map(escapeCell).join(','),
  )
  // BOM so Excel detects UTF-8 and renders Arabic correctly.
  return '﻿' + [HEADERS.join(','), ...rows].join('\r\n')
}

/** Minimal RFC-4180 parser (quotes, escaped quotes, newlines in cells). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let cell = ''
  let inQuotes = false
  const src = text.replace(/^﻿/, '')
  for (let i = 0; i < src.length; i++) {
    const ch = src[i]
    if (inQuotes) {
      if (ch === '"') {
        if (src[i + 1] === '"') { cell += '"'; i++ } else inQuotes = false
      } else cell += ch
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(cell); cell = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++
      row.push(cell); cell = ''
      rows.push(row); row = []
    } else cell += ch
  }
  if (cell !== '' || row.length > 0) { row.push(cell); rows.push(row) }
  return rows.filter((r) => r.some((c) => c.trim() !== ''))
}

/**
 * Parse an uploaded CSV into entry inputs. Only text fields are read —
 * numeric values are recomputed by the engine on insert. Column order is
 * resolved from the header row; a headerless file is treated as arabic-first.
 */
export function fromCsv(text: string): EntryInput[] {
  const rows = parseCsv(text)
  if (rows.length === 0) return []
  const first = rows[0].map((h) => h.trim().toLowerCase())
  const hasHeader = first.includes('arabic')
  const idx = {
    arabic: hasHeader ? first.indexOf('arabic') : 0,
    translit: hasHeader ? first.indexOf('translit') : 1,
    root: hasHeader ? first.indexOf('root') : 2,
    english: hasHeader ? first.indexOf('english') : 3,
    notes: hasHeader ? first.indexOf('notes') : 4,
  }
  const dataRows = hasHeader ? rows.slice(1) : rows
  return dataRows
    .map((r) => ({
      arabic: idx.arabic >= 0 ? (r[idx.arabic] ?? '').trim() : '',
      translit: idx.translit >= 0 ? (r[idx.translit] ?? '').trim() : '',
      root: idx.root >= 0 ? (r[idx.root] ?? '').trim() : '',
      english: idx.english >= 0 ? (r[idx.english] ?? '').trim() : '',
      notes: idx.notes >= 0 ? (r[idx.notes] ?? '').trim() : '',
    }))
    .filter((e) => e.arabic !== '')
}
