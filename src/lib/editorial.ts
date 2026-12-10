/**
 * Our own writing about the 2026 edition: the answers to objections and the concept cards
 * (data/2026/riposte.json, data/2026/glossary.json).
 *
 * Every sentence there is ours, and rests on propositions of the book cited by identifier and
 * pinned by hash. This module turns those identifiers into what a page shows: a link into the
 * official page for each support, and the whole text for the few that are quoted
 * (data/2026/quotes.json, written by the publisher from the private corpus).
 *
 * Nothing is published that the editor has not accepted (D0.27, amended by D16.79):
 * `review.status` travels with each entry, the page says which it is, and the launch gate
 * refuses a pending entry. THREE states, and the site never says more than the file does:
 *   pending   written, not accepted — not published
 *   accepted  the editor accepted its publication WITHOUT re-reading it line by line; the
 *             page says « prepared with an AI », names no reader (D16.79, 15/11/2026)
 *   reviewed  a person re-read it, and the page may name who (`by`)
 * Until 15/11/2026 the twenty entries said « reviewed » on dates written by default
 * (D16.34) — a re-reading that had not taken place (14-risques.md, R44).
 */
import { readFileSync } from 'node:fs';
import {
  manifest,
  numberOf,
  quotes,
  type ManifestItem,
  type Quote,
  type Section,
} from './edition.ts';
import type { ProofKind } from './proofs.ts';
import { shapeProblems, type Comeback, type Ground, type Reply } from './replies.ts';
import { frWhen, t } from './strings.ts';

export interface Support {
  id: string;
  sha256: string;
  quote?: boolean;
}
export interface Review {
  status: 'pending' | 'accepted' | 'reviewed';
  by: string | null;
  on: string | null;
}
/**
 * Where a figure of a proof comes from: a public document, named as it signs, dated, linked —
 * and the page in it, so that anyone can find the sentence (D21.1).
 */
export interface StudySource {
  /** Who published or said it: « Conseil d'analyse économique », « Camille Landais ». */
  by: string;
  /** What it is: « Focus n° 118 », « audition à l'Assemblée nationale ». */
  title: string;
  /** When: an ISO day, or an ISO month. */
  on: string;
  /** The public document. */
  url: string;
  /** Where in it: « p. 3 ». */
  where?: string;
  /**
   * What the document is (D22.8, 7/12/2026): a court decision, a public report (lot A), a
   * series of the public statistics (lot B); a study when absent — what « exil fiscal »
   * cites —, and never written « study ». A closed list (src/lib/proofs.ts): each kind brings
   * words of its own to the page, the editor's to validate (D22.9).
   */
  kind?: Exclude<ProofKind, 'study'>;
  /**
   * How the document is named in the short line under a reply (PLAN-QUOI-DIRE §4): by who signs
   * it, unless this says otherwise. « title »: by what it is — a study signed by six people is
   * « Focus n° 118 du Conseil d'analyse économique ». « both »: who, then what — a hearing is
   * nothing without the one who is heard. Never a new word: the names the block already prints.
   */
  cite?: 'title' | 'both';
}
/** One figure of a study, in our words. */
export interface Study {
  text: string;
  source: StudySource;
  /**
   * What bounds the fact, in a short line under it (D23.7, 8/12/2026): a caveat that « ne pas
   * dire » held and that cannot be said aloud. Written with a tightened block — never on a page
   * that is not reworked (src/lib/replies.ts, `shapeProblems`).
   */
  limit?: string;
}
/**
 * « Ce que disent les études » (D21.1, 23/11/2026): a fourth voice, under the measures and never
 * under « Ce que dit le texte » (design/voice.md §0). Our sentence on what the figures say
 * together, the figures, and what their authors conclude. Each figure is held to the excerpt of
 * its document (eval/riposte-sources.json, scripts/editorial.test.ts), never to the book. Since
 * 7/12/2026 the block is titled by the kinds of document it cites — « Ce que disent les juges : »
 * for court decisions (D22.8, src/lib/proofs.ts); its fields keep their first name.
 */
export interface Studies {
  lead: string;
  items: Study[];
  close: string;
  /**
   * Where the close is read, on a reworked page (lot 1, 9/12/2026): the fact whose document it
   * quotes, and its own page there. The block prints it as a source line under the close — a
   * block may cite two documents, and a quotation left under the source line of the last fact is
   * read as that document's. Held like a reply's page: an excerpt attested for the close, in
   * that document, on that page (scripts/figures.ts).
   */
  close_rests_on?: Ground;
}
interface RiposteBase {
  id: string;
  slug: string;
  theme: string;
  objection: string;
  answer: string;
  supports: Support[];
  /** Figures of public studies, in a block of their own (D21.1) — only where an answer needs them. */
  studies?: Studies;
  review: Review;
}
/** An answer as every page was written until December 2026: it ends on what not to say. */
export interface LegacyRiposte extends RiposteBase {
  avoid: string;
}
/**
 * An answer reworked for conversation (D23.1, 8/12/2026): what to say, at the top, and what
 * comes back, each with its reply — src/lib/replies.ts says what each rests on.
 */
export interface SpokenRiposte extends RiposteBase {
  reply: Reply;
  comebacks: Comeback[];
}
/**
 * One form or the other, never both: the twenty-eight answers are reworked lot by lot
 * (PLAN-QUOI-DIRE §7), and a page is whole in one form. At the closing of the plan: the spoken
 * form alone.
 */
export type Riposte = LegacyRiposte | SpokenRiposte;

/** The spoken form, for the compiler: `'reply' in entry` narrows where a page needs it. */
export const spoken = (entry: Riposte): entry is SpokenRiposte => 'reply' in entry;
export interface Card {
  id: string;
  term: string;
  plain: string;
  /** Why it matters — a short card has none (PLAN-MOTS, D20.5, D20.14). */
  why?: string;
  /** What is said against it, and our answer — optional since D20.14. */
  objection?: { text: string; answer: string };
  /** A short card: a device of the programme that one measure defines (D20.5). */
  short?: true;
  supports: Support[];
  related: string[];
  review: Review;
}

/** True when an entry may be shown: the editor accepted it, re-read or not. */
export const published = (review: { status: string }): boolean =>
  review.status === 'accepted' || review.status === 'reviewed';

/** A published JSON file. The caller names the shape it expects: the cast is visible there. */
function read(path: string): unknown {
  return JSON.parse(readFileSync(path, 'utf8'));
}

/**
 * Our answers to objections. An answer whose form is wrong stops the build, and says what is
 * wrong: a page is never built from half a form (src/lib/replies.ts, `shapeProblems`).
 */
export function ripostes(): Riposte[] {
  const { entries } = read('data/2026/riposte.json') as { entries: Riposte[] };
  for (const entry of entries) {
    const problems = shapeProblems(entry);
    if (problems.length > 0) throw new Error(`riposte:${entry.id}: ${problems.join(' ; ')}`);
  }
  return entries;
}
export const cards = (): Card[] => (read('data/2026/glossary.json') as { entries: Card[] }).entries;

/** Our own sentences are typed with straight apostrophes; the page shows typographic ones. */
export const prose = (text: string): string => text.replace(/'/g, '’');

export interface ResolvedSupport {
  /**
   * The section it is written in — null for a paragraph of a chapter's own introduction, which
   * no section holds (« europe », D23.37): its line has no page of a section on this site.
   */
  section: Section | null;
  /** The official page its line leads to: its section's, or its chapter's. */
  url: string;
  /** The programme's title over that page: its section's, or its chapter's. */
  title: string;
  item: ManifestItem;
  /** "Mesure clé", "Mesure 7.2", "Le texte de la section", or "Le texte du chapitre". */
  label: string;
  /** The whole proposition, when the entry quotes it. */
  quote: Quote | null;
}

/**
 * Looks every support up in the manifest: in a section, or in a chapter's own introduction. A
 * support whose hash no longer matches stops the build: the sentence it backed was written
 * against another text.
 */
export function resolve(owner: string, supports: readonly Support[]): ResolvedSupport[] {
  const listed = new Map(quotes().quotes.map((q) => [q.id, q]));
  return supports.map((support) => {
    for (const section of manifest().sections) {
      const item = section.items.find((i) => i.id === support.id);
      if (item === undefined) continue;
      if (item.sha256 !== support.sha256) {
        throw new Error(`${owner}: ${support.id} changed since it was pinned`);
      }
      const n = numberOf(item);
      const label =
        item.kind === 'paragraph'
          ? t('support.prose')
          : n === null
            ? t('measure.key_label')
            : t('pointer.item', { n });
      const quote = support.quote === true ? (listed.get(support.id) ?? null) : null;
      if (support.quote === true && quote === null) {
        throw new Error(`${owner}: ${support.id} is quoted but absent from quotes.json`);
      }
      return { section, url: section.url, title: section.title, item, label, quote };
    }
    // A paragraph of a chapter's introduction (D23.37): never quoted — it is prose, and the
    // quotations are whole propositions (D15.7).
    for (const chapter of manifest().chapters) {
      const item = chapter.items.find((i) => i.id === support.id);
      if (item === undefined) continue;
      if (item.sha256 !== support.sha256) {
        throw new Error(`${owner}: ${support.id} changed since it was pinned`);
      }
      if (support.quote === true) throw new Error(`${owner}: ${support.id} is prose, never quoted`);
      const label = t('support.chapter');
      return { section: null, url: chapter.url, title: chapter.title, item, label, quote: null };
    }
    throw new Error(`${owner}: ${support.id} is not in the manifest`);
  });
}

/**
 * « Où c'est écrit », line by line, on the page of a reworked answer: one line per support — and
 * two supports whose lines would read the same and lead to the same place are one line. Two
 * paragraphs of one section are both « Le texte de la section », and a paragraph has no passage of
 * its own to open: listed twice, the same words led twice to the same address (lot 3, « europe »,
 * 9/12/2026). A support quoted in full always keeps its line: its words are printed under it.
 */
export function writtenLines(supports: readonly ResolvedSupport[]): ResolvedSupport[] {
  const sameLine = (a: ResolvedSupport, b: ResolvedSupport): boolean =>
    a.url === b.url && a.label === b.label && (a.item.locator ?? null) === (b.item.locator ?? null);
  return supports.filter(
    (support, at) =>
      support.quote !== null || !supports.slice(0, at).some((before) => sameLine(before, support)),
  );
}

/**
 * What a reply rests on, as its page links it right under the reply (D23.1, D23.2; PLAN-QUOI-DIRE
 * §4): one link per ground, straight to the official page of the measure or to the public
 * document (D23.8 g).
 */
export interface GroundLink {
  /** The official page of the measure's section, or the public document. */
  href: string;
  /** `text=…`, for a measure the link can land on; null for a document. */
  fragment: string | null;
  /** « Mesure 3 », or the document: who signs it, when, and the page the fact is read on. */
  label: string;
  /** The title of the measure's section (or chapter): the programme's words, marked as such. */
  title: string | null;
}

/**
 * The links under a reply, in the order the reply names its grounds. A ground the entry does not
 * hold stops the build: `shapeProblems` refused it already (src/lib/replies.ts), and a reply is
 * never printed above a link that leads nowhere.
 *
 * A document is named in one short line — who signs it (or what it is: `cite`), when, and the
 * page: the page of the reply's own fact when the ground gives one (`where`, an excerpt attested
 * for this reply), the page of the fact of the block otherwise. Its full name is in the block,
 * lower on the same page.
 *
 * Two grounds that make the same link — two facts read on the same page of the same document —
 * are one link: a reader is not sent twice to the same place.
 */
export function groundsOf(
  entry: SpokenRiposte,
  supports: readonly ResolvedSupport[],
  reply: Reply,
): GroundLink[] {
  const links = reply.rests_on.map((ground): GroundLink => {
    const fact = /^items\.(\d+)$/.exec(ground.on);
    if (fact !== null) {
      const source = entry.studies?.items[Number(fact[1])]?.source;
      if (source === undefined) {
        throw new Error(`riposte:${entry.id}: a reply rests on « ${ground.on} », which is no fact`);
      }
      const where = ground.where ?? source.where;
      return {
        href: source.url,
        fragment: null,
        label: [
          ...(source.cite === 'title' ? [] : [source.by]),
          ...(source.cite === undefined ? [] : [source.title]),
          frWhen(source.on),
          ...(where === undefined ? [] : [where]),
        ]
          .map(prose)
          .join(', '),
        title: null,
      };
    }
    const support = supports.find((candidate) => candidate.item.id === ground.on);
    if (support === undefined) {
      throw new Error(
        `riposte:${entry.id}: a reply rests on « ${ground.on} », which is no support`,
      );
    }
    return {
      href: support.url,
      fragment: support.item.locator ?? null,
      label: support.label,
      title: support.title,
    };
  });
  const same = (a: GroundLink, b: GroundLink): boolean =>
    a.href === b.href && a.fragment === b.fragment && a.label === b.label && a.title === b.title;
  return links.filter((link, at) => links.findIndex((other) => same(other, link)) === at);
}
