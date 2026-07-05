/**
 * Latin → Arabic phonetic conversion (greedy longest-match).
 *
 * Conventions: digraphs sh/th/dh/kh/gh; emphatic capitals S=ص D=ض T=ط Z=ظ H=ح;
 * ' = hamza, ` = ʿayn; aa/ā = alif. Internal short vowels (a/i/u) are dropped
 * as harakat; a word-initial vowel becomes alif. Output is meant as an editable
 * seed — the Arabic text remains the source of truth.
 */

const MULTI: [string, string][] = [
  ['sh', 'ش'], ['th', 'ث'], ['dh', 'ذ'], ['kh', 'خ'], ['gh', 'غ'],
  ['aa', 'ا'], ['ee', 'ي'], ['ii', 'ي'], ['oo', 'و'], ['uu', 'و'],
]

// Case-sensitive singles checked before lowercasing (emphatics).
const EMPHATIC: Record<string, string> = {
  S: 'ص', D: 'ض', T: 'ط', Z: 'ظ', H: 'ح',
}

const SINGLE: Record<string, string> = {
  b: 'ب', t: 'ت', j: 'ج', d: 'د', r: 'ر', z: 'ز', s: 'س',
  f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', h: 'ه',
  w: 'و', y: 'ي', g: 'غ', c: 'ك', p: 'ب', v: 'ف', x: 'كس',
  "'": 'ء', '`': 'ع', 'ʿ': 'ع', 'ʾ': 'ء',
  'ā': 'ا', 'ī': 'ي', 'ū': 'و',
  'ṣ': 'ص', 'ḍ': 'ض', 'ṭ': 'ط', 'ẓ': 'ظ', 'ḥ': 'ح', 'ġ': 'غ',
}

const SHORT_VOWELS = new Set(['a', 'i', 'u', 'e', 'o'])

export function transliterate(input: string): string {
  const words = input.split(/\s+/)
  return words.map(transliterateWord).join(' ').trim()
}

function transliterateWord(word: string): string {
  let out = ''
  let i = 0
  let atStart = true
  while (i < word.length) {
    const two = word.slice(i, i + 2).toLowerCase()
    const multi = MULTI.find(([k]) => k === two)
    if (multi) {
      out += multi[1]
      i += 2
      atStart = false
      continue
    }
    const ch = word[i]
    if (ch in EMPHATIC) {
      out += EMPHATIC[ch]
      i += 1
      atStart = false
      continue
    }
    const lower = ch.toLowerCase()
    if (SHORT_VOWELS.has(lower)) {
      // Word-initial vowel seats on an alif; internal short vowels are harakat (dropped).
      if (atStart) out += 'ا'
      i += 1
      atStart = false
      continue
    }
    if (lower in SINGLE) {
      out += SINGLE[lower]
      atStart = false
    }
    i += 1
  }
  return out
}
