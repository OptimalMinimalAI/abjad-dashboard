import { isAbjadLetter, type AbjadLetter } from './tables'

export interface NormalizedLetter {
  /** The character as it appeared in the source text (with any diacritics that rode on it). */
  original: string
  /** The base abjad letter it was normalized to. */
  letter: AbjadLetter
  /** Human-readable normalization rules applied, empty if the letter passed through unchanged. */
  rules: string[]
}

/** Harakat, Quranic annotation marks and superscript alef — carry no abjad value. */
const DIACRITICS = /[ً-ٰٟۖ-ۭ]/
const TATWEEL = 'ـ'
const SHADDA = 'ّ'

const LETTER_MAP: Record<string, { letter: AbjadLetter; rule: string }> = {
  'أ': { letter: 'ا', rule: 'أ → ا' },
  'إ': { letter: 'ا', rule: 'إ → ا' },
  'آ': { letter: 'ا', rule: 'آ → ا' },
  'ٱ': { letter: 'ا', rule: 'ٱ → ا' },
  'ء': { letter: 'ا', rule: 'ء → ا' },
  'ؤ': { letter: 'و', rule: 'ؤ → و' },
  'ئ': { letter: 'ي', rule: 'ئ → ي' },
  'ة': { letter: 'ه', rule: 'ة → ه' },
  'ى': { letter: 'ي', rule: 'ى → ي' },
}

/**
 * Normalize Arabic text into a sequence of base abjad letters, annotating each
 * with the rules that were applied. Non-Arabic characters and whitespace are dropped.
 */
export function normalize(text: string): NormalizedLetter[] {
  const out: NormalizedLetter[] = []
  for (const ch of text) {
    if (ch === SHADDA) {
      // Doubled letter counted once; flag it on the preceding letter.
      const prev = out[out.length - 1]
      if (prev && !prev.rules.includes('shadda: counted once')) {
        prev.rules.push('shadda: counted once')
        prev.original += ch
      }
      continue
    }
    if (DIACRITICS.test(ch)) {
      const prev = out[out.length - 1]
      if (prev) {
        if (!prev.rules.includes('harakat stripped')) prev.rules.push('harakat stripped')
        prev.original += ch
      }
      continue
    }
    if (ch === TATWEEL) continue
    const mapped = LETTER_MAP[ch]
    if (mapped) {
      out.push({ original: ch, letter: mapped.letter, rules: [mapped.rule] })
    } else if (isAbjadLetter(ch)) {
      out.push({ original: ch, letter: ch, rules: [] })
    }
    // Anything else (spaces, Latin, punctuation, digits) carries no value.
  }
  return out
}

/** True if the string contains any Arabic-block characters. */
export function containsArabic(text: string): boolean {
  return /[؀-ۿ]/.test(text)
}
