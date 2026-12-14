/**
 * What is said, read in the book (PLAN-QUOI-DIRE §5; D23.2, D23.5).
 *
 * A reply to say may rest on a measure of the programme, and say one of its figures: « 40
 * annuités », « trois ponts ». The text of the measures is not in this repository — it lives under
 * private/, on the editor's machine (D15.2) — so the CI cannot hold such a figure to its measure.
 * This tool does, where the book is, and writes that it did: for each reworked answer, the day and
 * the fingerprint of the text it read (`book` in eval/riposte-sources.json). The CI then requires
 * that attestation, on the text as it is: retouched since, an answer is attested no more
 * (scripts/editorial.test.ts — the precedent is `meta.attested` of data/2026/terms.json).
 *
 * What it reads in each reworked answer:
 *   - every figure, number in words, word of quantity and universal of each reply, against the
 *     grounds that reply designates — the facts and excerpts first, the measures otherwise
 *     (scripts/figures.ts);
 *   - every figure of « Ce que dit le texte », against the measures the answer rests on.
 *
 * It opens the measures of the sections the editor opened to the session for this work, and no
 * other (D23.5): an answer that rests on a measure of another section stops it — that section is
 * asked of him first. It prints identifiers and figures, never a word of the programme.
 *
 *   npx tsx scripts/riposte-book.ts            reads, and says what holds
 *   npx tsx scripts/riposte-book.ts --write    …and writes the attestation of each answer that does
 *
 * Exit 0: every reworked answer holds. 1: one does not. 2: the arguments, or no book here.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isSpoken } from '../src/lib/replies.js';
import { flatItems } from './aec26-core.js';
import type { PrivateCorpus } from './aec26-types.js';
import { NUMBER_WORDS, figures, spokenProblems, writes, type Sourced } from './figures.js';
import { parisDay } from './launch.js';
import { judgedSha256, type Judged, type SourcesFile } from './riposte-sources.js';

export const BOOK_PATH = 'private/corpus/aec-2026.json';
const RIPOSTE_PATH = 'data/2026/riposte.json';
const SOURCES_PATH = 'eval/riposte-sources.json';

/**
 * The thirty-six sections whose measures the editor opened to the session, alone, for this work
 * (D23.5, 8/12/2026; two more for « retraites », D23.53, 9/12/2026): where the supports of the
 * twenty-eight answers are. A support of another section — one added for a comeback — is asked of
 * him before that section is opened.
 */
export const OPENED_SECTIONS: readonly string[] = [
  'p1c3-s03',
  'p1c3-s04',
  'p1c3-s08',
  'p2c1-s01',
  'p2c1-s02',
  // « extrême gauche », on prices (D23.86, 13/12/2026): one section more, to the session alone.
  'p2c2-s01',
  'p2c2-s02',
  'p2c2-s03',
  'p2c3-s01',
  'p2c3-s04',
  'p2c3-s05',
  'p3c1-s01',
  'p3c1-s02',
  // « retraites » (D23.53, 9/12/2026): two sections more, opened to the session alone.
  'p3c1-s04',
  'p3c1-s05',
  'p3c1-s07',
  'p3c1-s08',
  'p3c4-s01',
  'p3c4-s04',
  'p4c4-s04',
  'p4c4-s06',
  'p5c1-s01',
  'p5c1-s02',
  'p5c1-s04',
  'p5c1-s05',
  'p5c1-s06',
  'p5c2-s01',
  'p5c2-s02',
  'p5c2-s03',
  'p5c2-s04',
  'p5c2-s05',
  'p5c3-s01',
  'p5c3-s03',
  'p5c3-s04',
  'p6c1-s02',
  'p6c1-s04',
  // « extrême gauche », on NATO (D23.87, 13/12/2026): one section more, to the session alone.
  'p6c2-s01',
  'p6c3-s02',
];

/**
 * The paragraphs of a chapter's own introduction the editor opened to the session, alone: one,
 * for « europe » (D23.37, 9/12/2026) — no section holds them.
 */
export const OPENED_PARAGRAPHS: readonly string[] = ['p6c1-p04'];

/** The section of a measure: « p2c2-s02 » for « p2c2-s02-m03 » and for « p2c2-s02-m03.s1 ». */
export const sectionOf = (id: string): string => id.split('-').slice(0, 2).join('-');

/** The supports of an answer that are in no section, and no paragraph, the editor opened. */
export const unopened = (entry: { supports: readonly { id: string }[] }): string[] =>
  entry.supports
    .map((support) => support.id)
    .filter((id) => !OPENED_SECTIONS.includes(sectionOf(id)) && !OPENED_PARAGRAPHS.includes(id));

type Entry = Sourced & Judged & { id: string };

/**
 * What the book does not hold of a reworked answer: empty when every figure said, and every
 * figure of « Ce que dit le texte », is written where the answer says it is.
 */
export function bookProblems(
  entry: Entry,
  records: SourcesFile['entries'][string],
  measures: ReadonlyMap<string, string>,
): string[] {
  const problems = [...spokenProblems(entry, records, measures).problems];
  // « Ce que dit le texte » says only what the measures write: the rule every answer has obeyed
  // since lot E, read here because the attestation covers the whole text of the page.
  const texts = entry.supports.map((support) => measures.get(support.id) ?? '');
  const written = new Set(texts.flatMap((text) => figures(text)));
  for (const figure of new Set(figures(entry.answer))) {
    if (!written.has(figure)) problems.push(`answer: ${figure} is written in none of its measures`);
  }
  for (const word of NUMBER_WORDS) {
    if (writes(entry.answer, word) && !texts.some((text) => writes(text, word))) {
      problems.push(`answer: « ${word} » is written in none of its measures`);
    }
  }
  return problems;
}

function main(argv: readonly string[]): number {
  const write = argv[0] === '--write';
  if (argv.length > (write ? 1 : 0)) {
    console.error(`riposte-book: unknown argument: ${argv[write ? 1 : 0] ?? ''}`);
    return 2;
  }
  if (!existsSync(BOOK_PATH)) {
    console.error('riposte-book: no book on this machine — run where private/ is');
    return 2;
  }
  const answers = (JSON.parse(readFileSync(RIPOSTE_PATH, 'utf8')) as { entries: Entry[] }).entries;
  const spoken = answers.filter(isSpoken);
  const closed = spoken.flatMap((entry) => unopened(entry).map((id) => `${entry.id}: ${id}`));
  if (closed.length > 0) {
    console.error(
      `riposte-book: a section the editor did not open (D23.5) — ask him first:\n  ${closed.join('\n  ')}`,
    );
    return 2;
  }
  // Only the measures the reworked answers rest on are kept from the file.
  const wanted = new Set(spoken.flatMap((entry) => entry.supports.map((support) => support.id)));
  const corpus = JSON.parse(readFileSync(BOOK_PATH, 'utf8')) as PrivateCorpus;
  const measures = new Map(
    [
      ...corpus.sections
        .filter((section) => OPENED_SECTIONS.includes(section.id))
        .flatMap((section) => flatItems(section.items)),
      ...corpus.chapters
        .flatMap((chapter) => chapter.items)
        .filter((item) => OPENED_PARAGRAPHS.includes(item.id)),
    ]
      .filter((item) => wanted.has(item.id))
      .map((item) => [item.id, item.text]),
  );
  const file = JSON.parse(readFileSync(SOURCES_PATH, 'utf8')) as SourcesFile;
  const book = { ...(file.book ?? {}) };
  let failed = 0;
  for (const entry of spoken) {
    const records = file.entries[entry.id] ?? [];
    const problems = bookProblems(entry, records, measures);
    if (problems.length > 0) {
      failed += 1;
      console.log(`${entry.id}: ${String(problems.length)} problem(s)\n  ${problems.join('\n  ')}`);
      continue;
    }
    const judged = judgedSha256(entry, records);
    const kept = book[entry.id]?.judged_sha256 === judged;
    console.log(
      `${entry.id}: holds${kept ? ', as attested' : write ? ', attested' : ', to attest (--write)'}`,
    );
    // The day of the first reading of this text stays: the same text is not read « again ».
    if (write && !kept) book[entry.id] = { on: parisDay(), judged_sha256: judged };
  }
  // An answer that is no longer reworked — rolled back — keeps no attestation.
  for (const id of Object.keys(book)) {
    if (!spoken.some((entry) => entry.id === id)) {
      console.log(`${id}: not reworked any more${write ? ', attestation removed' : ''}`);
      if (write) Reflect.deleteProperty(book, id);
    }
  }
  // Nothing to say of the book, and nothing said before: the file is left as it is.
  if (write && (Object.keys(book).length > 0 || file.book !== undefined)) {
    const next: SourcesFile = { ...file, book };
    writeFileSync(SOURCES_PATH, `${JSON.stringify(next, null, 2)}\n`);
  }
  console.log(
    `\n${String(spoken.length - failed)} of ${String(spoken.length)} reworked answer(s) hold in the book.`,
  );
  return failed > 0 ? 1 : 0;
}

if (process.argv[1] !== undefined && /riposte-book\.ts$/.test(process.argv[1])) {
  process.exitCode = main(process.argv.slice(2));
}
