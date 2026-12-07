/**
 * What the sheet of « Demander » is built with (PLAN-CHAT §1) — computed at build time, from
 * public data and from the kit, and from nothing else:
 *
 *   - in the page, what the phone recognises a card by: its term;
 *   - the texts the sheet shows that are not sentences of the base, as one static file, fetched
 *     with the sheet and never with the page: those of « En clair » — ours —, our answers with
 *     what each is recognised by and the measures it rests on, and what the sheet knows of
 *     words (src/lib/word-lists.ts).
 *
 * The explained words left this file on 19 November 2026 for three of their own
 * (src/lib/words-data.ts; PLAN-MOTS, lot 3): how they are found, at the first question; what
 * they mean and their examples, the first time one is opened. The answers left the page for
 * this file on 7 December 2026 (D22.7): the home page carried their wordings and measures for
 * every arrival, the sheet needs them only once a question is asked — and « En clair » waits
 * for the search anyway (src/lib/chat-view.ts, `viewOf`), so nothing shows later.
 */
import type { ReviewedEntry } from './ask-reviewed.ts';
import { cards, prose, ripostes } from './editorial.ts';
import { canonicalHash } from './fingerprint.ts';
import { knownOf, type NotionEntry } from './notions.ts';
import type { WordLists } from './chat-local.ts';
import { wordLists } from './word-lists.ts';

/** A key measure, a measure or a sub-measure — not a paragraph of the book. */
const MEASURE = /-[km]\d{2}(?:\.s\d{1,2})?$/;

/** One of our published answers, as the sheet recognises it and shows it. */
export interface PlainObjection extends ReviewedEntry {
  /** The measures the answer rests on, in its order — a paragraph of the book is left out. */
  supports: string[];
  answer: string;
}

/** `/data/clair-<fingerprint>.json`: the long texts, by the identifier the phone recognised. */
export interface ChatPlain {
  cards: Record<string, { plain: string }>;
  /**
   * Our published answers, in the order of the file: when a question holds two wordings as
   * well, the first one wins (src/lib/ask-reviewed.ts) — the sixteen first published stay first.
   */
  objections: PlainObjection[];
  /**
   * What the sheet knows of words (src/lib/word-lists.ts): the ordinary words a question is
   * made of, and the sensitive subjects — a word the search does not know and that is not one
   * of the first withholds our sentences, and so does one of the second that is not asked
   * alone (src/lib/chat-local.ts, `measuresFor`).
   */
  words: WordLists;
}

export function chatPlain(): { data: ChatPlain; fingerprint: string } {
  const written = ripostes();
  const known = knownOf(cards(), written);
  const data: ChatPlain = { cards: {}, objections: [], words: wordLists() };
  for (const card of known.cards) data.cards[card.id] = { plain: prose(card.plain) };
  for (const { slug, objection, answer } of known.objections) {
    data.objections.push({
      slug,
      objection: prose(objection),
      // The measures the answer rests on, in its order — a paragraph of the book has no
      // sentence of ours, and is left to the page of the answer.
      supports: (written.find((entry) => entry.slug === slug)?.supports ?? [])
        .map((support) => support.id)
        .filter((id) => MEASURE.test(id)),
      answer: prose(answer),
    });
  }
  return { data, fingerprint: canonicalHash(data).slice(0, 16) };
}

/**
 * What a question is recognised by in the page, before anything is fetched: the terms of the
 * cards, and nothing longer. The objections are recognised once the texts of « En clair » are
 * there (`chatPlain`, D22.7). The Worker reads the cards from the same two files
 * (src/lib/notions.ts, `knownOf`).
 */
export function recognisable(): { cards: NotionEntry[] } {
  return { cards: knownOf(cards(), ripostes()).cards.map(({ id, term }) => ({ id, term })) };
}
