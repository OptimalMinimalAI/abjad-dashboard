# Abjad Calculator & Metaphysical Concordance

A client-only web app for researchers, scholars, and linguists studying the
numerical resonance (Abjad/Gematria values) of Arabic text. Everything runs in
the browser — no backend, no accounts; your lexicon lives in localStorage.

## Features

- **Real-time calculator** — computes both **Mashriqi** (Eastern) and
  **Maghribi** (Western) abjad values simultaneously, with digital-root
  reductions and a letter-by-letter breakdown showing every normalization rule
  applied (harakat stripping, hamza seats, ة→ه, shadda counted once, …).
- **Transliteration input** — type Latin script (`salaam`, `muHamad`, digraphs
  `sh/th/dh/kh/gh`, emphatic capitals `S/D/T/Z/H`) and get an editable Arabic
  conversion; the Arabic text is always the source of truth.
- **Concordance lexicon** — save words with roots and notes; search, filter by
  value ranges, edit, delete. Export/import as CSV (UTF-8 BOM, Excel-safe) or
  lossless JSON. Imports always recompute values from the Arabic text.
- **Metaphysical clusters** — automatically groups lexicon entries sharing a
  value (word or root, either system, or frequency); click through to the
  filtered lexicon.
- **Comparative concordance** — side-by-side comparison of any two entries
  with per-system deltas and shared-letter analysis.
- **Quran search** — diacritic-insensitive exact/substring search over all
  77,881 tokens of the Uthmani text, with **verse-level morphology**: each hit
  shows its corpus root (with abjad values), lemma, and part of speech, plus
  token and whole-verse values. One click saves a token to the lexicon with
  its root auto-filled and sura:verse provenance.

## Setup

**Prerequisites:** [Node.js](https://nodejs.org) 18 or later (required by Vite
8) and npm, which ships with Node.

```sh
git clone <this-repo-url>
cd abjad-dashboard
npm install
npm run dev     # open the printed http://localhost:5173 URL
```

That's it — the Quran datasets (`public/quran-data.json`,
`public/quran-en.json`) are committed to the repo, so the app runs immediately
with no separate download step.

Other commands you'll want:

```sh
npm test        # engine + data unit tests (vitest)
npm run build   # typecheck + production bundle
npm run data    # regenerate the Quran datasets from data/vendor/ sources
```

`npm run data` is only needed if you modify the vendored source files under
`data/vendor/`. It re-aligns the Tanzil text with the corpus morphology and
word-by-word glosses and **fails loudly on any mismatch**, so a clean run
means the data is consistent.

**Troubleshooting:** if the Quran tab shows a "Failed to load Quran data"
error, run `npm run data` and then hard-refresh the browser (the dataset is
fetched once and cached).

## Architecture

```
src/engine/      pure calculation core: abjad tables (both systems), Arabic
                 normalization, Latin→Arabic transliteration — fully unit-tested
src/store/       localStorage-backed lexicon + CSV/JSON import/export
src/quran/       Quran data loader and token search
src/components/  React views (Calculator, Lexicon, Clusters, Compare, Quran)
scripts/         data pipeline: aligns Tanzil text with corpus morphology
data/vendor/     verbatim upstream source files (see Data & attribution)
```

Stack: React 19, Vite, TypeScript, Tailwind CSS v4, lucide-react, Vitest.
Fonts (Amiri, Inter) are self-hosted via Fontsource.

## Data & attribution

This repository redistributes two scholarly datasets, **verbatim**, in
`data/vendor/`:

- **Quran text (Uthmani)** — from the [Tanzil Project](https://tanzil.net).
  Copyright © Tanzil Project. The text is carried unmodified as required by
  the Tanzil terms of use; displayed verses are never altered (normalization
  happens only on transient search keys). Check
  [tanzil.net/updates](https://tanzil.net/updates/) for text updates.
- **Morphological annotation** (roots, lemmas, POS) — from the
  [Quranic Arabic Corpus](https://corpus.quran.com) (Kais Dukes,
  version 0.4), distributed under the GNU General Public License.
- **English translation** — Marmaduke Pickthall, *The Meaning of the Glorious
  Koran* (1930, public domain), as distributed by
  [Tanzil](https://tanzil.net/trans/).
- **Word-by-word English glosses** — derived from the
  [Quranic Arabic Corpus](https://corpus.quran.com) word-by-word translation
  (GNU General Public License), vendored as per-sura JSON in
  `data/vendor/quran-wbw-en/`.

`public/quran-data.json` is a machine-derived combination of the two, produced
by `scripts/build-quran-data.mjs`, which validates token-level alignment
(6,236 verses, 77,881 tokens) and fails on any mismatch.

## Scholarly notes

- **Mashriqi vs Maghribi**: the two historical letter orders differ in exactly
  six letters — Mashriqi س60 ص90 ش300 ض800 ظ900 غ1000 vs Maghribi ص60 ض90
  س300 ظ800 غ900 ش1000.
- Normalization defaults: hamza carriers count as their seat letter
  (أ/إ/آ/ٱ/ء→1, ؤ→6, ئ→10), ة counts as ه (5), ى as ي (10), doubled
  (shadda) letters count once. Every applied rule is shown in the calculator's
  breakdown so results are auditable.

## License

GPL-3.0 — see [LICENSE](LICENSE). The bundled datasets remain under their
respective upstream terms noted above.
