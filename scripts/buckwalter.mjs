/**
 * Extended Buckwalter → Arabic transliteration, as used by the
 * Quranic Arabic Corpus morphology files (FORM, LEM and ROOT fields).
 */
export const BUCKWALTER = {
  "'": 'ء', '>': 'أ', '&': 'ؤ', '<': 'إ', '}': 'ئ',
  A: 'ا', b: 'ب', p: 'ة', t: 'ت', v: 'ث', j: 'ج', H: 'ح', x: 'خ',
  d: 'د', '*': 'ذ', r: 'ر', z: 'ز', s: 'س', $: 'ش', S: 'ص', D: 'ض',
  T: 'ط', Z: 'ظ', E: 'ع', g: 'غ', f: 'ف', q: 'ق', k: 'ك', l: 'ل',
  m: 'م', n: 'ن', h: 'ه', w: 'و', Y: 'ى', y: 'ي',
  F: 'ً', N: 'ٌ', K: 'ٍ', a: 'َ', u: 'ُ', i: 'ِ', '~': 'ّ', o: 'ْ',
  '`': 'ٰ', '{': 'ٱ', '^': 'ٓ', '#': 'ٔ', _: 'ـ',
  // Quranic annotation symbols (appear in FORM only, not in roots/lemmas)
  ':': 'ۜ', '@': '۟', '"': '۠', '[': 'ۢ', ';': 'ۣ', ',': 'ۦ', '.': 'ۧ', '!': 'ۨ',
  '-': '۪', '+': '۫', '%': '۬', ']': 'ۭ',
}

export function buckwalterToArabic(text) {
  let out = ''
  for (const ch of text) out += BUCKWALTER[ch] ?? ch
  return out
}
