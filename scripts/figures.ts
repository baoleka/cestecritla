/**
 * The figures of our sentences, and what holds each of them (PLAN-QUOI-DIRE §5; D23.2).
 *
 * A number is the easiest thing to get wrong from memory and the first thing a hostile reader
 * checks. Until December 2026 two rules held them: a figure of « Ce que dit le texte » is written
 * in one of the measures the answer rests on (checked where the book is), and a figure of a block
 * of proofs is written in the excerpt of its document (checked everywhere). A reply to SAY now
 * may take a figure of the block of its page (D23.2, which amends D21.1): this module holds each
 * figure of a reply to a ground the reply itself designates —
 *
 *   in public   the fact of the block it rests on, or an excerpt attested for that fact or for
 *               the reply itself (eval/riposte-sources.json) — proved in CI;
 *   in the book the text of a measure it rests on — proved on the machine that holds the book,
 *               which writes that it did (scripts/riposte-book.ts; `book` in the sources file).
 *
 * What it catches: a figure, a number in words, a word of quantity or a universal (« jamais »,
 * « tous ») that no designated ground writes; a quotation that no document carries; a figure
 * taken from a dated sentence and said without its year; a figure of a series about to be
 * published again; a comeback that puts on the page a figure the reply under it cannot source.
 * What it does not: a wrong reading of a true figure, another unit, a rounding — the verifier of
 * another model reads each sentence against its document (PLAN-QUOI-DIRE, annex A).
 *
 * Pure: no file is read here. The gates and the local tool give it what they read.
 */
import {
  NUMBER_WORDS,
  QUANTITY_WORDS,
  repliesOf,
  saidSentences,
  type Answer,
  type Ground,
} from '../src/lib/replies.js';

// The two lists live with the schema, where the page reads them too (D23.15): one copy.
export { NUMBER_WORDS, QUANTITY_WORDS };

/**
 * The words that state a share without a figure. In a reply, « la plupart des études » is a
 * claim, held as a figure is; in a comeback as heard it is the other person's way of speaking.
 */
export const SHARE_WORDS = ['majorité', 'plupart'];

const NBSP = String.fromCodePoint(0xa0);

/**
 * The figures of a text, each whole: « 1 069 » is 1069, « 144,3 » is 144,3. A decimal was read as
 * two figures, 144 and 3, and a source that wrote « 144 » and « 3 » apart held it (S3, 7/12/2026).
 *
 * A space inside a figure is a thousands separator and nothing else: one to three digits, then
 * groups of exactly three. Any run of digits and spaces used to be one figure, and the row of a
 * table — « 1995 2 636 1 446 7,3 », a year and its three columns — was a single number that held
 * none of its cells: a fact could not rest on a series a statistics office publishes as a table
 * (lot 3, 9/12/2026). Two cells that look together like one grouped number (« 1 962 600 ») are
 * still read as one: no reader of a flattened row can tell them apart, and such a cell is then
 * held by a sentence of the document, or not at all.
 */
export const figures = (text: string): string[] =>
  [...text.matchAll(/(?:\d{1,3}(?:\s\d{3})+(?!\d)|\d+)(?:,\d+)?/g)].map((m) =>
    m[0].replace(/\s/g, ''),
  );

/**
 * The years a text writes: four digits standing alone. « 2 017 » is a count and « 0,2017 » a
 * decimal; « En 2017, » is a year followed by a comma.
 */
export const yearsOf = (text: string): string[] =>
  [...text.matchAll(/(?<!\d|\d,|\d\s)(?:19|20)\d{2}(?!\d|,\d|\s\d{3})/g)].map((m) => m[0]);

/** A word, whole, whatever its case: « moitié » is not in « moitiés ». */
const whole = (word: string): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])${word}(?![\\p{L}\\p{N}])`, 'iu');
/** Whether a text writes a word, whole. */
export const writes = (text: string, word: string): boolean => whole(word).test(text);

/**
 * The words that say « all » or « none ». « Personne ne part », « ça ne coûte jamais rien »:
 * no document holds such a sentence, and it is the first thing that is contradicted. A reply
 * writes one only where a ground it designates writes it — « tous les salariés » where the
 * measure says « tous » (PLAN-QUOI-DIRE §5; the lesson of September 2026, 10-riposte.md: « il
 * supprime uniquement… » said of the whole programme). « personne » is the pronoun, not the noun.
 */
export const UNIVERSALS: readonly { name: string; pattern: RegExp }[] = [
  { name: 'jamais', pattern: whole('jamais') },
  { name: 'aucun', pattern: whole('aucune?') },
  { name: 'tous', pattern: whole('tou(?:s|tes)') },
  // Not `whole`: what follows « personne n' » is a letter.
  { name: 'personne ne', pattern: /(?<![\p{L}\p{N}])personne\s+n(?:e\s|['’])/iu },
  { name: 'uniquement', pattern: whole('uniquement') },
  { name: 'seulement', pattern: whole('seulement') },
];

/** What a text quotes: the words between « and », as a document would print them. */
export const quotations = (text: string): string[] =>
  [...text.matchAll(new RegExp(`«${NBSP}([^»]+?)${NBSP}»`, 'g'))].map((match) =>
    (match[1] ?? '').replace(/'/g, '’'),
  );

/** A public text a line may rest on: a fact of the block, or an excerpt of a document. */
export interface Shown {
  text: string;
  /** From a series whose next edition is near: its figures are shown, never said. */
  fleeting: boolean;
}

/** What holds a line. */
export interface Held {
  shown: readonly Shown[];
  /** The texts of the measures the line designates; null where the book is not on the machine. */
  book: readonly string[] | null;
  /** Whether the line designates a measure at all. */
  measures: boolean;
}

export interface LineCheck {
  problems: string[];
  /** What only the book can hold, where the book is absent: checked by scripts/riposte-book.ts. */
  fromBook: string[];
}

/**
 * Each figure, number in words and word of quantity of a line, against what holds it: a public
 * text first, the book otherwise. `said`: the line is ours to say — its words of share and its
 * universals are held too; a comeback as heard is someone else's sentence, held for its figures
 * only.
 */
export function lineProblems(line: string, held: Held, said = true): LineCheck {
  const problems: string[] = [];
  const fromBook: string[] = [];
  const lasting = held.shown.filter((shown) => !shown.fleeting).map((shown) => shown.text);
  const fleeting = held.shown.filter((shown) => shown.fleeting).map((shown) => shown.text);
  const settle = (
    what: string,
    inPublic: (texts: readonly string[]) => boolean,
    inBook: (texts: readonly string[]) => boolean,
  ): void => {
    if (inPublic(lasting)) return;
    if (held.measures && held.book === null) {
      fromBook.push(what);
      return;
    }
    if (held.measures && held.book !== null && inBook(held.book)) return;
    problems.push(
      inPublic(fleeting)
        ? `${what} comes from a series about to be published again: shown under its fact, never said`
        : `${what} is written in no ground the line rests on`,
    );
  };
  for (const figure of new Set(figures(line))) {
    const has = (texts: readonly string[]): boolean =>
      texts.some((text) => figures(text).includes(figure));
    settle(figure, has, has);
  }
  for (const word of [...NUMBER_WORDS, ...QUANTITY_WORDS, ...(said ? SHARE_WORDS : [])]) {
    if (!writes(line, word)) continue;
    const has = (texts: readonly string[]): boolean => texts.some((text) => writes(text, word));
    settle(`« ${word} »`, has, has);
  }
  if (said) {
    for (const { name, pattern } of UNIVERSALS) {
      if (!pattern.test(line)) continue;
      const has = (texts: readonly string[]): boolean => texts.some((text) => pattern.test(text));
      settle(`« ${name} »`, has, has);
    }
  }
  return { problems, fromBook };
}

/** An excerpt of a document, as far as this module reads eval/riposte-sources.json. */
export interface Excerpt {
  for: string;
  url: string;
  where: string;
  excerpt: string;
  consulted_on: string;
  recheck_on?: string;
}

/** An answer with the address of each proof: what a reply's page is checked against. */
export type Sourced = Omit<Answer, 'studies'> & {
  studies?: {
    lead: string;
    close: string;
    close_rests_on?: Ground;
    items: readonly { text: string; limit?: string; source: { url: string } }[];
  };
};

/** Days between two ISO days. */
const daysBetween = (from: string, to: string): number =>
  (Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000;

/**
 * A document of a series whose next edition is due within two months of its reading — a monthly
 * count, a yearly note weeks before its next issue. Its figure is true on the page, dated in its
 * sentence; learnt by heart, it is out of date before it is said (PLAN-QUOI-DIRE §5: « jamais un
 * chiffre d'une série mensuelle », read from the days the file already holds).
 */
export const FLEETING_DAYS = 60;
export const isFleeting = (record: Pick<Excerpt, 'consulted_on' | 'recheck_on'>): boolean =>
  record.recheck_on !== undefined &&
  daysBetween(record.consulted_on, record.recheck_on) <= FLEETING_DAYS;

export interface SpokenCheck {
  problems: string[];
  /** Per part, what only the book can hold. Empty where the book was given. */
  fromBook: string[];
}

/**
 * The places a ground shows, one by one: « p. 17 » is one page, « p. 1 et 5 » and « p. 3, 9 et
 * 17 » are several. Any other way of saying where — a hearing, the recitals of a decision — is
 * one place, compared whole.
 */
export function pagesShown(where: string): string[] {
  const listed = /^p\. (\d+(?:, \d+)*(?: et \d+)?)$/.exec(where)?.[1];
  return listed === undefined ? [where] : listed.split(/, | et /).map((page) => `p. ${page}`);
}

/**
 * Everything said on a spoken answer's page, against what it designates: each reply, each
 * comeback as heard, each limit under a fact.
 *
 * `measures`: the text of each measure by its identifier where the book is on the machine, null
 * elsewhere — the figures only the book can hold are then listed, not judged.
 */
export function spokenProblems(
  entry: Sourced,
  records: readonly Excerpt[],
  measures: ReadonlyMap<string, string> | null,
): SpokenCheck {
  const problems: string[] = [];
  const fromBook: string[] = [];
  const facts = entry.studies?.items ?? [];
  const supports = new Set(entry.supports.map((support) => support.id));
  const excerptsFor = (part: string): Excerpt[] => records.filter((record) => record.for === part);

  for (const { part, reply, heard } of repliesOf(entry)) {
    const shown: Shown[] = [];
    const factTexts: string[] = [];
    const urls = new Set<string>();
    const book: string[] = [];
    let designatesMeasure = false;
    for (const ground of reply.rests_on) {
      const index = /^items\.(\d+)$/.exec(ground.on)?.[1];
      if (index === undefined) {
        if (!supports.has(ground.on)) continue;
        designatesMeasure = true;
        const text = measures?.get(ground.on);
        if (text !== undefined) book.push(text);
        else if (measures !== null) problems.push(`${part}: the book has no « ${ground.on} »`);
        continue;
      }
      const fact = facts[Number(index)];
      if (fact === undefined) continue;
      const mine = excerptsFor(ground.on);
      const fleeting = mine.some(isFleeting);
      shown.push({ text: fact.text, fleeting });
      for (const record of mine) shown.push({ text: record.excerpt, fleeting });
      factTexts.push(fact.text);
      urls.add(fact.source.url);
      // The page shown under the reply, when it is not the page of the fact: an excerpt attested
      // for THIS reply, in the document the fact cites. A reply that says two things of one
      // document shows both pages in one link (« p. 1 et 5 »): each is held the same way.
      if (ground.where !== undefined) {
        const attested = new Set(
          excerptsFor(part)
            .filter((record) => record.url === fact.source.url)
            .map((record) => record.where),
        );
        for (const page of pagesShown(ground.where)) {
          if (attested.has(page)) continue;
          problems.push(`${part}: « ${page} » is the page of no excerpt attested for it`);
        }
      }
    }
    // What the reply says of a document beyond the fact of the block: its own attested excerpt,
    // from a document the block already cites.
    for (const record of excerptsFor(part)) {
      if (!urls.has(record.url)) {
        problems.push(`${part}: an excerpt of a document none of its facts cites (${record.url})`);
      }
      shown.push({ text: record.excerpt, fleeting: isFleeting(record) });
    }
    const held: Held = {
      shown,
      book: measures === null ? null : book,
      measures: designatesMeasure,
    };
    const lines: { name: string; line: string; said: boolean }[] = [
      { name: part, line: reply.text, said: true },
      // What comes back is someone else's sentence: it puts on the page no figure that the
      // reply under it cannot source.
      ...(heard === null ? [] : [{ name: `${part}, as heard`, line: heard, said: false }]),
    ];
    for (const { name, line, said } of lines) {
      const check = lineProblems(line, held, said);
      problems.push(...check.problems.map((problem) => `${name}: ${problem}`));
      fromBook.push(...check.fromBook.map((what) => `${name}: ${what}`));
    }
    // A quotation said aloud is a document's own words: the block or an attested excerpt carries
    // it. The programme's words are never quoted here — they are printed by Quote.astro alone.
    for (const quoted of quotations(reply.text)) {
      if (!shown.some(({ text }) => text.replace(/'/g, '’').includes(quoted))) {
        problems.push(`${part}: « ${quoted} » is in no fact or excerpt it rests on`);
      }
    }
    // A figure taken from a dated sentence keeps its year, in the sentence that says it.
    for (const fact of factTexts) {
      for (const dated of saidSentences(fact)) {
        const years = yearsOf(dated);
        if (years.length === 0) continue;
        const counted = figures(dated).filter((figure) => !years.includes(figure));
        for (const sentence of saidSentences(reply.text)) {
          const said = figures(sentence).filter((figure) => counted.includes(figure));
          if (said.length > 0 && !yearsOf(sentence).some((year) => years.includes(year))) {
            problems.push(
              `${part}: ${said.join(', ')} said without the year of its fact (${years.join(', ')})`,
            );
          }
        }
      }
    }
  }

  // The source line under the close: the document of the fact it names, and pages that are each
  // the page of an excerpt attested for the close in that document. Nothing of the close is read
  // in another document than the one its line names.
  const closing = entry.studies?.close_rests_on;
  if (closing !== undefined) {
    const fact = facts[Number(/^items\.(\d+)$/.exec(closing.on)?.[1])];
    if (fact !== undefined) {
      const mine = excerptsFor('close');
      for (const record of mine) {
        if (record.url !== fact.source.url) {
          problems.push(
            `close: an excerpt of another document than its line names (${record.url})`,
          );
        }
      }
      const attested = new Set(
        mine.filter((record) => record.url === fact.source.url).map((record) => record.where),
      );
      for (const page of closing.where === undefined ? [] : pagesShown(closing.where)) {
        if (attested.has(page)) continue;
        problems.push(`close: « ${page} » is the page of no excerpt attested for it`);
      }
    }
  }

  // A limit bounds its fact and states nothing of its own: no figure the fact does not write, no
  // quotation its document does not carry.
  facts.forEach((fact, i) => {
    if (fact.limit === undefined) return;
    const part = `items.${String(i)}`;
    const written = new Set(figures(fact.text));
    for (const figure of figures(fact.limit)) {
      if (!written.has(figure)) problems.push(`${part}, limit: ${figure} is not in its fact`);
    }
    for (const word of [...NUMBER_WORDS, ...QUANTITY_WORDS, ...SHARE_WORDS]) {
      if (writes(fact.limit, word) && !writes(fact.text, word)) {
        problems.push(`${part}, limit: « ${word} » is not in its fact`);
      }
    }
    const excerpts = excerptsFor(part).map((record) => record.excerpt);
    for (const quoted of quotations(fact.limit)) {
      if (!excerpts.some((excerpt) => excerpt.includes(quoted))) {
        problems.push(`${part}, limit: « ${quoted} » is in no excerpt of its fact`);
      }
    }
  });
  return { problems, fromBook };
}
