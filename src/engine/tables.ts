/** The 28 base Arabic letters in Mashriqi abjad order. */
export type AbjadLetter =
  | 'ا' | 'ب' | 'ج' | 'د' | 'ه' | 'و' | 'ز' | 'ح' | 'ط' | 'ي'
  | 'ك' | 'ل' | 'م' | 'ن' | 'س' | 'ع' | 'ف' | 'ص' | 'ق' | 'ر'
  | 'ش' | 'ت' | 'ث' | 'خ' | 'ذ' | 'ض' | 'ظ' | 'غ'

export type AbjadSystem = 'mashriqi' | 'maghribi'

/** Eastern (Mashriqi) order: ابجد هوز حطي كلمن سعفص قرشت ثخذ ضظغ */
export const MASHRIQI: Record<AbjadLetter, number> = {
  'ا': 1, 'ب': 2, 'ج': 3, 'د': 4, 'ه': 5, 'و': 6, 'ز': 7, 'ح': 8, 'ط': 9, 'ي': 10,
  'ك': 20, 'ل': 30, 'م': 40, 'ن': 50, 'س': 60, 'ع': 70, 'ف': 80, 'ص': 90, 'ق': 100,
  'ر': 200, 'ش': 300, 'ت': 400, 'ث': 500, 'خ': 600, 'ذ': 700, 'ض': 800, 'ظ': 900, 'غ': 1000,
}

/** Western (Maghribi) order: ابجد هوز حطي كلمن صعفض قرست ثخذ ظغش */
export const MAGHRIBI: Record<AbjadLetter, number> = {
  'ا': 1, 'ب': 2, 'ج': 3, 'د': 4, 'ه': 5, 'و': 6, 'ز': 7, 'ح': 8, 'ط': 9, 'ي': 10,
  'ك': 20, 'ل': 30, 'م': 40, 'ن': 50, 'ص': 60, 'ع': 70, 'ف': 80, 'ض': 90, 'ق': 100,
  'ر': 200, 'س': 300, 'ت': 400, 'ث': 500, 'خ': 600, 'ذ': 700, 'ظ': 800, 'غ': 900, 'ش': 1000,
}

export const TABLES: Record<AbjadSystem, Record<AbjadLetter, number>> = {
  mashriqi: MASHRIQI,
  maghribi: MAGHRIBI,
}

export function isAbjadLetter(ch: string): ch is AbjadLetter {
  return ch in MASHRIQI
}
