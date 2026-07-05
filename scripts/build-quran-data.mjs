/**
 * Builds public/quran-data.json from the vendored source files:
 *   data/vendor/quran-uthmani.txt                 (Tanzil project, unmodified)
 *   data/vendor/quranic-corpus-morphology-0.4.txt (Quranic Arabic Corpus, GPL)
 *
 * Output format (all arrays index-aligned in reading order):
 *   version             1
 *   chapterVerseCounts  number[114] — derive chapter:verse from a flat verse index
 *   verses              string[6236] — Uthmani text, verbatim
 *   roots, lemmas, tags, glosses — interned string tables (tags are corpus POS
 *                       codes; glosses are corpus-derived word-by-word English)
 *   tokens              per verse: flat number[] of [rootIdx, lemmaIdx, tagIdx,
 *                       glossIdx] quads per whitespace token, -1 where absent
 *
 * Run: npm run data
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buckwalterToArabic } from './buckwalter.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// ---- Parse Tanzil text -----------------------------------------------------
const tanzil = readFileSync(join(root, 'data/vendor/quran-uthmani.txt'), 'utf8')
const verses = [] // { chapter, verse, text }
for (const line of tanzil.split('\n')) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) continue
  const [c, v, text] = trimmed.split('|')
  if (!text) continue
  verses.push({ chapter: Number(c), verse: Number(v), text })
}

// Standalone Quranic annotation marks (pause marks etc.) are not corpus tokens.
const ANNOTATION_ONLY = /^[ؐ-ؚۖ-ۭ]+$/u
const tokenize = (text) => text.split(/\s+/).filter((t) => t && !ANNOTATION_ONLY.test(t))

// ---- Parse corpus morphology ----------------------------------------------
const morphText = readFileSync(join(root, 'data/vendor/quranic-corpus-morphology-0.4.txt'), 'utf8')
const byVerse = new Map() // "c:v" -> Map(tokenNum -> segments[])
let segmentCount = 0
for (const line of morphText.split('\n')) {
  if (!line.startsWith('(')) continue
  const [location, form, tag, features] = line.split('\t')
  const m = location.match(/^\((\d+):(\d+):(\d+):(\d+)\)$/)
  if (!m) continue
  segmentCount++
  const key = `${m[1]}:${m[2]}`
  const tokenNum = Number(m[3])
  if (!byVerse.has(key)) byVerse.set(key, new Map())
  const tokens = byVerse.get(key)
  if (!tokens.has(tokenNum)) tokens.set(tokenNum, [])
  tokens.get(tokenNum).push({ form, tag, features: features?.trim() ?? '' })
}

// ---- Word-by-word English glosses (corpus-derived) ---------------------------
// data/vendor/quran-wbw-en/{sura}.json: { "<verse>": [gloss per corpus token] }
const glossByVerse = new Map() // "c:v" -> string[]
for (let s = 1; s <= 114; s++) {
  const file = JSON.parse(readFileSync(join(root, `data/vendor/quran-wbw-en/${s}.json`), 'utf8'))
  for (const [v, arr] of Object.entries(file)) glossByVerse.set(`${s}:${v}`, arr)
}

// Consonantal skeleton for alignment comparison: drop all combining marks
// (harakat, Quranic annotations, dagger alif) and tatweel.
// Combining hamza (U+0654/U+0655) is promoted to standalone hamza first, and
// alif maqsura serving as a dagger-alif seat plus internal spaces (multi-word
// corpus forms) are dropped — applied symmetrically to both sides.
const skeleton = (s) => s.replace(/[ٕٔ]/gu, 'ء').replace(/ى(?=[ً-ٟ]*ٰ)/gu, '').replace(/[ً-ٰۖ-ۭـ\s]/gu, '')

// ---- Merge segments into per-token morphology -------------------------------
function tokenMorphology(segments) {
  const stem = segments.find((s) => s.features.startsWith('STEM')) ?? segments[0]
  const feat = Object.fromEntries(
    stem.features.split('|').filter((f) => f.includes(':')).map((f) => {
      const i = f.indexOf(':')
      return [f.slice(0, i), f.slice(i + 1)]
    }),
  )
  return {
    root: feat.ROOT ? buckwalterToArabic(feat.ROOT) : null,
    lemma: feat.LEM ? buckwalterToArabic(feat.LEM) : null,
    tag: stem.tag,
  }
}

// ---- Align and build output --------------------------------------------------
const intern = () => {
  const list = []
  const index = new Map()
  return {
    list,
    id(value) {
      if (value == null) return -1
      if (!index.has(value)) {
        index.set(value, list.length)
        list.push(value)
      }
      return index.get(value)
    },
  }
}
const roots = intern()
const lemmas = intern()
const tags = intern()
const glosses = intern()

const chapterVerseCounts = new Array(114).fill(0)
const outVerses = []
const outTokens = []
const mismatches = []
let tokenTotal = 0

for (const { chapter, verse, text } of verses) {
  chapterVerseCounts[chapter - 1]++
  outVerses.push(text)
  const textTokens = tokenize(text)
  const morphTokens = byVerse.get(`${chapter}:${verse}`) ?? new Map()

  // Corpus token skeletons, from concatenated segment FORMs (Buckwalter).
  const corpus = [...morphTokens.keys()].sort((a, b) => a - b).map((w) => {
    const segments = morphTokens.get(w)
    return {
      skeleton: skeleton(buckwalterToArabic(segments.map((s) => s.form).join(''))),
      morph: tokenMorphology(segments),
    }
  })

  // Word-by-word glosses are indexed by corpus token, same as `corpus` above.
  const verseGlosses = glossByVerse.get(`${chapter}:${verse}`) ?? []
  if (verseGlosses.length !== corpus.length) {
    mismatches.push(`${chapter}:${verse}: ${verseGlosses.length} glosses vs ${corpus.length} corpus tokens`)
  }

  // morph/gloss per text token (null = no corpus counterpart, e.g. prepended basmala)
  const perToken = new Array(textTokens.length).fill(null)
  const perTokenGloss = new Array(textTokens.length).fill(null)

  // Tanzil prepends the basmala to verse 1 of every sura except 1 and 9;
  // the corpus does not count those four tokens.
  let i = 0
  if (verse === 1 && chapter !== 1 && chapter !== 9 && textTokens.length >= corpus.length + 4) {
    i = 4
  }

  let j = 0
  let aligned = true
  while (j < corpus.length && i < textTokens.length) {
    const tokenSkel = skeleton(textTokens[i])
    if (corpus[j].skeleton === tokenSkel) {
      perToken[i] = corpus[j].morph
      perTokenGloss[i] = verseGlosses[j] ?? null
      i++; j++
    } else if (
      i + 1 < textTokens.length &&
      corpus[j].skeleton === tokenSkel + skeleton(textTokens[i + 1])
    ) {
      // One corpus token spanning two written words (e.g. 2:181 بَعْدَ مَا):
      // both text tokens receive the same morphology; gloss goes on the first.
      perToken[i] = corpus[j].morph
      perToken[i + 1] = corpus[j].morph
      perTokenGloss[i] = verseGlosses[j] ?? null
      i += 2; j++
    } else {
      aligned = false
      mismatches.push(`${chapter}:${verse} at text token ${i + 1}: "${tokenSkel}" vs corpus "${corpus[j].skeleton}"`)
      break
    }
  }
  if (aligned && j < corpus.length) {
    mismatches.push(`${chapter}:${verse}: ${corpus.length - j} corpus tokens unconsumed`)
  }

  const flat = []
  for (let t = 0; t < perToken.length; t++) {
    const morph = perToken[t]
    flat.push(
      roots.id(morph?.root ?? null),
      lemmas.id(morph?.lemma ?? null),
      tags.id(morph?.tag ?? null),
      glosses.id(perTokenGloss[t]),
    )
    tokenTotal++
  }
  outTokens.push(flat)
}

console.log(`verses: ${outVerses.length}`)
console.log(`tokens: ${tokenTotal}`)
console.log(`morphology segments: ${segmentCount}`)
console.log(`roots: ${roots.list.length}, lemmas: ${lemmas.list.length}, tags: ${tags.list.length}, glosses: ${glosses.list.length}`)

if (mismatches.length > 0) {
  console.error(`ALIGNMENT MISMATCHES (${mismatches.length}):`)
  for (const m of mismatches.slice(0, 20)) console.error('  ' + m)
  process.exit(1)
}
if (outVerses.length !== 6236) {
  console.error(`Expected 6236 verses, got ${outVerses.length}`)
  process.exit(1)
}

const data = {
  version: 2,
  chapterVerseCounts,
  verses: outVerses,
  roots: roots.list,
  lemmas: lemmas.list,
  tags: tags.list,
  glosses: glosses.list,
  tokens: outTokens,
}
mkdirSync(join(root, 'public'), { recursive: true })
const json = JSON.stringify(data)
writeFileSync(join(root, 'public/quran-data.json'), json)
console.log(`wrote public/quran-data.json (${(json.length / 1024 / 1024).toFixed(2)} MB)`)

// ---- English translation (Tanzil, Pickthall — public domain) ----------------
const transText = readFileSync(join(root, 'data/vendor/en.pickthall.txt'), 'utf8')
const translations = []
for (const line of transText.split('\n')) {
  const trimmed = line.trim()
  if (!trimmed || trimmed.startsWith('#')) continue
  const [c, v, text] = trimmed.split('|')
  if (!text) continue
  translations.push({ chapter: Number(c), verse: Number(v), text })
}
if (translations.length !== verses.length) {
  console.error(`Translation verse count ${translations.length} != ${verses.length}`)
  process.exit(1)
}
for (let i = 0; i < verses.length; i++) {
  if (translations[i].chapter !== verses[i].chapter || translations[i].verse !== verses[i].verse) {
    console.error(`Translation order mismatch at index ${i}`)
    process.exit(1)
  }
}
const enJson = JSON.stringify(translations.map((t) => t.text))
writeFileSync(join(root, 'public/quran-en.json'), enJson)
console.log(`wrote public/quran-en.json (${(enJson.length / 1024 / 1024).toFixed(2)} MB)`)
