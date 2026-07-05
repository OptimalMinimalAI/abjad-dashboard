export const STORAGE_KEY = 'abjad-lexicon-v1'

export interface LexiconEntry {
  id: string
  /** Arabic text — the source of truth; all values derive from it. */
  arabic: string
  translit?: string
  root?: string
  notes?: string
  mashriqi: number
  maghribi: number
  rootMashriqi?: number
  rootMaghribi?: number
  createdAt: string
  updatedAt: string
}

/** Fields the user supplies; values are computed by the store. */
export interface EntryInput {
  arabic: string
  translit?: string
  root?: string
  notes?: string
}
