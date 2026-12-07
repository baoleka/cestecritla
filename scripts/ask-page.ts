/**
 * What the page does at the gesture « Demander », in Node — for the bench and for the tests.
 *
 * The page searches by itself, and what it sends is what its search found. Whoever wants to
 * ask what the page would ask has to search as the page does: the same public index, the same
 * synonyms, the same options, the same functions. Only public files are read: this runs
 * anywhere, CI included.
 *
 *   rows    what the sheet of the chat shows and names to `/api/gists` (src/lib/chat-local.ts):
 *           the three measures the search ranks best;
 *   asked   what the bench of the written answer names to `/api/bench` (src/lib/ask-local.ts):
 *           measures and words of the book — the request of D16.22, kept for the bench;
 *   own     one measure per best section: what the page of D16.22 showed by itself.
 */
import { readFileSync } from 'node:fs';
import MiniSearch from 'minisearch';
import { MAX_SELECTED } from '../src/lib/ask-contract.js';
import { askedOf, type Asked, type LocalHit } from '../src/lib/ask-local.js';
import {
  lexiconOf,
  measuresFor,
  rowsOf,
  type Found,
  type Lexicon,
  type Ranked,
} from '../src/lib/chat-local.js';
import {
  INDEX_OPTIONS,
  asWritten,
  buildQuery,
  credited,
  expand,
  fillerOnly,
  groupBySection,
  inBookWords,
  joinWords,
  lookAlikeOnly,
  searchOptions,
  spelled,
  terms,
  type BookWording,
  type SearchDoc,
  type SynonymGroup,
} from '../src/lib/search-core.js';
import { wordLists } from '../src/lib/word-lists.js';
import type { Manifest } from './aec26-types.js';

export interface PageAsk {
  /** The measures the sheet shows, best first. Empty: nothing is sent, « rien trouvé ». */
  rows: string[];
  /**
   * How the sheet shows them when no objection of ours is recognised: with our sentences, or
   * as links — a question that names someone, or holds a word the search does not know.
   */
  shown: Found;
  /** What the bench sends for a written answer. */
  asked: Asked;
  /** What the page shows by itself when no model answers: one measure per best section. */
  own: string[];
}

const json = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));

/** What the sheet reads a question with, as the page has it: its search, its words, the book. */
export interface Sheet {
  /** What the search finds for a question, as the sheet reads it — and the bench. */
  find: (asked: string) => (Ranked & LocalHit)[];
  /** What the sheet knows of words, as its own file gives it. */
  lexicon: Lexicon;
  /** True for a measure of the book the page can name. */
  knows: (id: string) => boolean;
  /** The order of the book: propositions only. */
  order: string[];
}

export function loadSheet(): Sheet {
  const file = json('data/2026/search-index.json') as { index: unknown };
  const index = MiniSearch.loadJS<SearchDoc>(
    file.index as Parameters<typeof MiniSearch.loadJS>[0],
    INDEX_OPTIONS,
  );
  const synonyms = json('data/2026/synonyms.json') as {
    groups: SynonymGroup[];
    book_words?: BookWording[];
  };
  const groups = synonyms.groups;
  const bookWords = synonyms.book_words ?? [];
  // What the sheet knows of words, as its own file gives it (src/lib/chat-data.ts).
  const lexicon = lexiconOf(wordLists(), (word) => terms(expand(word, groups)));
  // The order of the book, as the titles file of the page lists it: propositions only.
  const manifest = json('data/2026/manifest.json') as Manifest;
  const order = manifest.sections.flatMap((section) =>
    section.items.filter((item) => item.kind !== 'paragraph').map((item) => item.id),
  );
  // What the search finds for a question, as the sheet reads it.
  const find = (asked: string): (Ranked & LocalHit)[] => {
    // Letters typed apart are one word, for the search as for the rules (`spelled`).
    // A phrase the book writes in other words is searched in its words (D21.8).
    const book = inBookWords(joinWords(spelled(asked)), bookWords);
    const question = book.text;
    const query = buildQuery(question, expand(question, groups));
    const typed = new Set(terms(question));
    return index.search(query as Parameters<typeof index.search>[0], searchOptions()).map((r) => ({
      id: String(r.id),
      score: r.score,
      terms: r.terms,
      near: lookAlikeOnly(r.terms, r.queryTerms),
      weak: fillerOnly(r.queryTerms),
      by: credited(
        r.queryTerms.filter((term) => typed.has(term) && asWritten(term, r.terms)),
        book.credit,
      ),
      via: r.queryTerms.filter((term) => asWritten(term, r.terms)),
      on: r.terms.filter((found) => [...typed].some((term) => asWritten(term, [found]))),
    }));
  };
  const known = new Set(order);
  return { find, lexicon, knows: (id) => known.has(id), order };
}

export function loadPage(): (question: string) => PageAsk {
  const { find, lexicon, knows, order } = loadSheet();
  return (asked) => {
    const hits = find(asked);
    return {
      rows: rowsOf(hits, knows),
      shown: measuresFor(asked, [], hits, knows, lexicon, null, find),
      asked: askedOf(hits, order),
      own: groupBySection(hits)
        .slice(0, MAX_SELECTED)
        .flatMap((section) => section.items.slice(0, 1)),
    };
  };
}
