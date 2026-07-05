import { MASHRIQI, MAGHRIBI } from './tables'
import { normalize, type NormalizedLetter } from './normalize'

export interface LetterBreakdown extends NormalizedLetter {
  mashriqi: number
  maghribi: number
}

export interface Calculation {
  /** The Arabic text that was evaluated. */
  source: string
  letters: LetterBreakdown[]
  mashriqi: number
  maghribi: number
  /** Single-digit numerological reductions (0 when the total is 0). */
  mashriqiRoot: number
  maghribiRoot: number
}

/** Repeated digit-sum until a single digit remains (digital root). */
export function digitalRoot(n: number): number {
  if (n <= 0) return 0
  return 1 + ((n - 1) % 9)
}

export function calculate(arabic: string): Calculation {
  const letters = normalize(arabic).map((l) => ({
    ...l,
    mashriqi: MASHRIQI[l.letter],
    maghribi: MAGHRIBI[l.letter],
  }))
  const mashriqi = letters.reduce((sum, l) => sum + l.mashriqi, 0)
  const maghribi = letters.reduce((sum, l) => sum + l.maghribi, 0)
  return {
    source: arabic,
    letters,
    mashriqi,
    maghribi,
    mashriqiRoot: digitalRoot(mashriqi),
    maghribiRoot: digitalRoot(maghribi),
  }
}

/** Distinct normalized letters shared between two texts. */
export function sharedLetters(a: string, b: string): string[] {
  const setA = new Set(normalize(a).map((l) => l.letter))
  const setB = new Set(normalize(b).map((l) => l.letter))
  return [...setA].filter((l) => setB.has(l))
}
