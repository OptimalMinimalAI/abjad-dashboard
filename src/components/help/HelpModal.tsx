import { Modal } from '../shared'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-300">
        {title}
      </h3>
      <div className="space-y-2 text-sm leading-relaxed text-ink-600 dark:text-ink-200">{children}</div>
    </section>
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-ink-600/10 px-1.5 py-0.5 font-mono text-xs dark:bg-ink-700">
      {children}
    </code>
  )
}

export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Guide" onClose={onClose} wide>
      <div className="space-y-6">
        <Section title="Calculator">
          <p>
            Every word is evaluated in both historical letter orders at once: <strong>Mashriqi</strong>{' '}
            (Eastern) and <strong>Maghribi</strong> (Western) — they agree on 22 letters and differ on six
            (س ص ش ض ظ غ).
          </p>
          <p>
            Type Arabic directly, or type Latin and it converts automatically: digraphs{' '}
            <Kbd>sh th dh kh gh</Kbd>, emphatic capitals <Kbd>S D T Z H</Kbd> for ص ض ط ظ ح, and{' '}
            <Kbd>'</Kbd> / <Kbd>`</Kbd> for hamza / ʿayn. The converted Arabic is editable — it's always
            the source of truth, not the Latin you typed.
          </p>
          <p>
            The small tags under a letter tile explain what changed during normalization, e.g.{' '}
            <em>harakat stripped</em>, <em>shadda: counted once</em>, or <em>ة → ه</em> — so every value
            is auditable back to the original text.
          </p>
        </Section>

        <Section title="Lexicon">
          <p>
            Search matches Arabic, transliteration, root, English meaning, and notes together. The Mashriqi
            / Maghribi range filters narrow by value.
          </p>
          <p>
            <strong>CSV</strong> export includes a UTF-8 BOM so Arabic opens correctly in Excel;{' '}
            <strong>JSON</strong> is a lossless backup. Both imports always recompute values from the
            Arabic text — nothing is trusted from the file.
          </p>
          <p>
            The <strong>Qur'an</strong> column shows how many times the exact word appears (×count), and,
            when a root is set, how many times that root appears. Click the column header to sort by word
            frequency; click again to reverse, a third time to return to normal order.
          </p>
        </Section>

        <Section title="Clusters">
          <p>
            Groups your saved entries that share the same value on a chosen dimension — Mashriqi or
            Maghribi word value, either system's root value, or identical word (frequency). Only groups of
            two or more show up. Click a cluster to jump to the Lexicon filtered to just those entries.
          </p>
        </Section>

        <Section title="Compare">
          <p>
            Pick any two saved entries to see the absolute difference (Δ) between their values in both
            systems, for both the word and its root, plus which normalized letters the two words share.
          </p>
        </Section>

        <Section title="Qur'an">
          <p>
            Searches all 77,881 tokens of the Uthmani text, ignoring diacritics — <strong>Exact</strong>{' '}
            matches the whole word, <strong>Substring</strong> matches anywhere inside it. Each result
            shows the verse with the match highlighted, its English translation, and — when available —
            the word's corpus root, lemma, part of speech, and word-by-word English gloss.
          </p>
          <p>
            <strong>Add to Lexicon</strong> saves the token with its root and English gloss pre-filled
            (both editable) and a note recording the sura:verse it came from.
          </p>
        </Section>
      </div>
    </Modal>
  )
}
