/**
 * Our own writing about the 2026 edition, held to the text it rests on (lot E).
 *
 *   everywhere   every support is a proposition (or a paragraph) of the manifest, pinned by its
 *                hash; quotations are whole propositions listed in quotes.json, two per entry
 *                at most; the sentences obey the voice rules; the state of the review is said;
 *   locally      (where the private corpus is) every figure one of our sentences states is in
 *                the text of one of its supports. A number is the easiest thing to get wrong
 *                from memory and the first thing a hostile reader checks.
 *   studies      (D21.1) a figure of a study is never held to the book: every one of them is
 *                written in the excerpt of its own document (eval/riposte-sources.json), whose
 *                page is named, and a quotation in the close is in an excerpt word for word.
 *   spoken       (D23.1, D23.2) an answer reworked for conversation says what to say and what
 *                comes back: each reply is short, speaks in no one's name, and each of its
 *                figures is written in a ground it designates — a fact of its block or an
 *                attested excerpt (here), a measure (where the book is, which writes that it
 *                did: scripts/riposte-book.ts).
 *
 * Run: npx tsx --test scripts/editorial.test.ts
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  PROOF_CHECKED,
  PROOF_WORDS,
  checkedLine,
  kindsOf,
  proofsTitle,
  sameName,
  type Say,
} from '../src/lib/proofs.js';
import { namesAPerson, namesSomeone } from '../src/lib/chat-local.js';
import {
  LIMITS,
  attributionProblems,
  entryTexts,
  isSpoken,
  lengthProblems,
  repliesOf,
  sentencesOf,
  shapeProblems,
  voiceProblems,
  wordsOf,
  type Comeback,
  type Reply,
} from '../src/lib/replies.js';
import { flatItems } from './aec26-core.js';
import { NUMBER_WORDS, figures, spokenProblems } from './figures.js';
import { parisDay } from './launch.js';
import { unopened } from './riposte-book.js';
import {
  LEVELS,
  excerptHash,
  judgedSha256,
  type Attestation,
  type BookAttestation,
} from './riposte-sources.js';
import type { ExposurePolicy, Manifest, PrivateCorpus, QuotesFile } from './aec26-types.js';

interface Support {
  id: string;
  sha256: string;
  quote?: boolean;
}
interface Review {
  status: string;
  by: string | null;
  on: string | null;
}
interface Entry {
  id: string;
  supports: Support[];
  review: Review;
  /** Every sentence the entry prints. */
  texts: string[];
  /** Those that are ours: what an objection says is someone else's, and needs no support. */
  ours: string[];
  /** A short card rests on the one measure that defines its device (D20.5). */
  short: boolean;
}

const json = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));
const manifest = json('data/2026/manifest.json') as Manifest;
const quotes = json('data/2026/quotes.json') as QuotesFile;
const policy = json('data/2026/exposure-policy.json') as ExposurePolicy;

interface StudySource {
  by: string;
  title: string;
  on: string;
  url: string;
  where?: string;
  /** A court decision; a study when absent (D22.8). Read as written: the file is not typed. */
  kind?: string;
}
interface Studies {
  lead: string;
  /** `limit`: what bounds the fact, under it (D23.7) — on a reworked page only. */
  items: { text: string; limit?: string; source: StudySource }[];
  close: string;
}
interface RiposteFile {
  /** One form or the other (src/lib/replies.ts): `avoid`, or `reply` and `comebacks`. */
  entries: (Omit<Entry, 'texts' | 'ours' | 'short'> & {
    slug: string;
    theme: string;
    objection: string;
    answer: string;
    avoid?: string;
    reply?: Reply;
    comebacks?: Comeback[];
    studies?: Studies;
  })[];
}
/** eval/riposte-sources.json: the excerpts behind the figures of our blocks of studies. */
interface SourcesFile {
  entries: Record<
    string,
    {
      for: string;
      url: string;
      where: string;
      excerpt: string;
      consulted_on: string;
      recheck_on?: string;
      /** Written by scripts/riposte-sources.ts --write: found again in its document (S4). */
      attested?: Attestation;
    }[]
  >;
  verified: Record<string, { by: string; on: string; verdict: string; judged_sha256?: string }>;
  /** The models that wrote each answer, from the history: its verifier is none of them (D23.8). */
  written_by?: Record<string, string[]>;
  /** Written by scripts/riposte-book.ts: the figures the book holds, read in the book (D23.2). */
  book?: Record<string, BookAttestation>;
}
interface GlossaryFile {
  entries: (Omit<Entry, 'texts' | 'ours' | 'short'> & {
    term: string;
    plain: string;
    why?: string;
    objection?: { text: string; answer: string };
    short?: true;
    related: string[];
  })[];
}
const riposte = json('data/2026/riposte.json') as RiposteFile;
const glossary = json('data/2026/glossary.json') as GlossaryFile;

const entries: Entry[] = [
  ...riposte.entries.map((e) => ({
    ...e,
    id: `riposte:${e.id}`,
    // Every sentence the page prints, in either form (src/lib/replies.ts): the sentences of a
    // block of studies obey the voice too, and so does what is said and what comes back. Their
    // figures are held elsewhere: a block's to its documents, a reply's to the grounds it
    // designates — `ours` is what the book must carry whole.
    texts: entryTexts(e),
    ours: [e.answer, ...(e.avoid === undefined ? [] : [e.avoid])],
    short: false,
  })),
  ...glossary.entries.map((e) => ({
    ...e,
    id: `mot:${e.id}`,
    texts: [
      e.plain,
      ...(e.why === undefined ? [] : [e.why]),
      ...(e.objection === undefined ? [] : [e.objection.text, e.objection.answer]),
    ],
    ours: [
      e.plain,
      ...(e.why === undefined ? [] : [e.why]),
      ...(e.objection === undefined ? [] : [e.objection.answer]),
    ],
    short: e.short === true,
  })),
];
// A support is an item of a section — or a paragraph of a chapter's own introduction (D23.37).
const published = new Map(
  [...manifest.sections.flatMap((s) => s.items), ...manifest.chapters.flatMap((c) => c.items)].map(
    (i) => [i.id, i],
  ),
);
const NBSP = String.fromCodePoint(0xa0);

void test('every support is in the manifest, pinned by the hash it has there', () => {
  for (const entry of entries) {
    // A short card rests on the measure that defines its device (D20.5); anything else, on two.
    assert.ok(
      entry.supports.length >= (entry.short ? 1 : 2),
      `${entry.id}: rests on ${String(entry.supports.length)} support(s)`,
    );
    for (const support of entry.supports) {
      const item = published.get(support.id);
      assert.ok(item, `${entry.id}: ${support.id} is not in the manifest`);
      assert.equal(
        item.sha256,
        support.sha256,
        `${entry.id}: ${support.id} changed since it was pinned`,
      );
    }
  }
});

void test('quotations: whole propositions, listed, two per entry at most', () => {
  const listed = new Map(quotes.quotes.map((q) => [q.id, q]));
  const asked = new Set<string>();
  for (const entry of entries) {
    const quoted = entry.supports.filter((s) => s.quote === true);
    assert.ok(quoted.length <= 2, `${entry.id}: ${String(quoted.length)} quotations`);
    for (const support of quoted) {
      assert.notEqual(
        published.get(support.id)?.kind,
        'paragraph',
        `${entry.id}: prose is never quoted`,
      );
      const quote = listed.get(support.id);
      assert.ok(
        quote,
        `${entry.id}: ${support.id} is quoted but not in quotes.json (run publish-2026.ts)`,
      );
      assert.ok(
        quote.used_by.includes(entry.id),
        `${support.id}: quotes.json does not credit ${entry.id}`,
      );
      asked.add(support.id);
    }
  }
  assert.equal(asked.size, quotes.quotes.length, 'quotes.json lists a quotation nobody asks for');
  assert.ok(asked.size <= policy.max_quotes);
});

void test('identifiers and addresses are stable, unique and never collide', () => {
  const slugs = riposte.entries.map((e) => e.slug);
  const ids = riposte.entries.map((e) => e.id);
  assert.equal(new Set(slugs).size, slugs.length);
  assert.equal(new Set(ids).size, ids.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  // /r/<slug>/ and /r/<old id>/ share a prefix: an id must never be somebody's slug.
  for (const id of ids) {
    assert.match(id, /^rip-\d{2}$/);
    assert.ok(!slugs.includes(id));
  }
  const cards = glossary.entries.map((e) => e.id);
  assert.equal(new Set(cards).size, cards.length);
  for (const card of glossary.entries) {
    assert.match(card.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    for (const other of card.related) assert.ok(cards.includes(other), `${card.id} → ${other}`);
    assert.ok(!card.related.includes(card.id));
  }
});

void test('our sentences obey the voice: short, typeset, calm, and they name no machine', () => {
  for (const entry of entries) {
    for (const text of entry.texts) {
      const where = `${entry.id}: « ${text.slice(0, 40)}… »`;
      for (const sentence of sentencesOf(text)) {
        assert.ok(
          wordsOf(sentence).length <= LIMITS.sentenceWords,
          `${where}: a sentence of ${String(wordsOf(sentence).length)} words`,
        );
      }
      assert.ok(!/ [:;!?»%]/.test(text), `${where}: breaking space before punctuation`);
      assert.ok(!/« /.test(text), `${where}: breaking space after «`);
      assert.ok(
        !text.includes(String.fromCodePoint(0x202f)),
        `${where}: U+202F is absent from the fonts`,
      );
      assert.ok(!/\.\.\./.test(text), `${where}: three dots`);
      assert.ok(
        !/\d \d{3}\b/.test(text),
        `${where}: a thousands separator must be a no-break space`,
      );
      assert.ok(!/\p{Extended_Pictographic}/u.test(text), `${where}: emoji`);
      assert.ok(
        !/\b(panne|erreur|désolé|malheureusement)\b/i.test(text),
        `${where}: a word of failure`,
      );
      assert.ok(!/munition|riposte|clash/i.test(text), `${where}: campaign vocabulary`);
      assert.ok(
        !/\bIA\b|intelligence artificielle|Mistral/i.test(text),
        `${where}: names a machine`,
      );
      assert.equal(text, text.trim());
    }
  }
  // An objection is someone else's sentence: it stands in quotation marks, with their spaces.
  for (const e of riposte.entries) {
    assert.match(e.objection, new RegExp(`^«${NBSP}.+${NBSP}»$`), `${e.id}: objection`);
  }
});

void test('an answer has one form, whole: what not to say, or what to say and what comes back (D23.1)', () => {
  // The build stops on the same list (src/lib/editorial.ts, `ripostes`): a page is never built
  // from half a form. Here for the CI, which does not always build.
  for (const entry of riposte.entries) {
    assert.deepEqual(shapeProblems(entry), [], `${entry.id}: its form`);
  }
});

void test('what is said is short, speaks in no one’s name and says where it is written (D23.1)', () => {
  // The charter of a sentence to say (PLAN-QUOI-DIRE §6.4), as far as a pattern can read it:
  // two or three sentences at the top, one to three under a comeback; no « nous », no « on », no
  // address, no question; nothing « proved », no verdict, nothing denied of the whole programme;
  // a reply that rests on a measure names the text. The rest — a modal dropped, a concession
  // left alone, a promise in the future tense — is read by the verifier and the hostile readers.
  const problems: string[] = [];
  for (const entry of riposte.entries.filter(isSpoken)) {
    const where = (problem: string): string => `${entry.id}: ${problem}`;
    problems.push(...lengthProblems(entry).map(where));
    problems.push(...attributionProblems(entry).map(where));
    for (const { part, reply } of repliesOf(entry)) {
      problems.push(...voiceProblems(reply.text).map((problem) => where(`${part}: ${problem}`)));
    }
  }
  assert.deepEqual(problems, []);
});

void test('what is said names no politician and no party, and neither does a comeback as heard (D21.2, D22.2)', () => {
  // Hit the argument, never a person. The list is the one « Demander » reads a question with
  // (src/lib/chat-local.ts, `namesSomeone`): names the book holds, parties, nicknames — a law
  // that carries a name (« la taxe Zucman ») is no one. A comeback is someone else's sentence,
  // and it is ours to print: its wording names no one either (PLAN-QUOI-DIRE §6.5, R79).
  // The objections are not read here: they are as they are heard, and one of them names a man.
  //
  // One page may name parties, and still no person: « extrême gauche », whose history and
  // alliances are the history and alliances of parties (D23.79, 10/12/2026 — the editor's
  // exception to D22.2, for this page alone).
  const partiesNamed: Readonly<Record<string, string>> = { 'rip-30': 'D23.79' };
  // Three names more, each said where the editor let it be and nowhere else (13/12/2026): the
  // movement that carries the programme, in one reply of « radicalité » — « ce mouvement » left
  // readers asking which one (D23.89) — and, on « extrême gauche », two presidents of the right,
  // for what the law of France was under them: de Gaulle, who left NATO's command in 1966
  // (D23.88), and Jacques Chirac, under whom France retired at 60 and taxed wealth (D23.90).
  // History, not opponents. The list of names never held either of them: theirs are read here.
  const movement = 'La France insoumise';
  const movementSaid = { 'rip-28': 'D23.89' } as const;
  const movementPart = 'comebacks.2';
  const presidents = [
    { name: /\bGaulle\b/i, said: { 'rip-30': 'D23.88' } },
    { name: /\bChirac\b/i, said: { 'rip-30': 'D23.90' } },
  ] as const;
  for (const entry of riposte.entries) {
    const names = entry.id in partiesNamed ? namesAPerson : namesSomeone;
    for (const { part, reply, heard } of repliesOf(entry)) {
      const said =
        entry.id in movementSaid && part === movementPart
          ? reply.text.replaceAll(movement, 'ce mouvement')
          : reply.text;
      assert.ok(!names(said), `${entry.id}, ${part}: names someone`);
      if (heard !== null) assert.ok(!names(heard), `${entry.id}, ${part}, as heard: names someone`);
    }
    for (const { name, said } of presidents) {
      if (entry.id in said) continue;
      for (const text of entryTexts(entry)) {
        assert.ok(!name.test(text), `${entry.id}: names a man one page alone may name`);
      }
    }
  }
  const letBy = [
    ...Object.entries(partiesNamed),
    ...Object.entries(movementSaid),
    ...presidents.flatMap(({ said }) => Object.entries(said)),
  ];
  for (const [id, decision] of letBy) {
    assert.ok(
      riposte.entries.some((entry) => entry.id === id),
      `${id}: no such answer, and ${decision} lets it name someone`,
    );
    const decisions = readFileSync('docs/discovery/decisions.md', 'utf8');
    assert.match(
      decisions,
      new RegExp(`\\| ${decision.replace('.', '\\.')} \\|[^\\n]*${id}`),
      `${decision} does not name ${id}`,
    );
  }
  // The rule reads what it says it reads: a name, a party, and a law that carries a name.
  assert.ok(namesSomeone('Macron a dit le contraire.'));
  assert.ok(namesSomeone('Le RN vote contre.'));
  assert.ok(!namesSomeone('Le programme crée la taxe Zucman.'));
  // The exception lets a party pass, never a person.
  assert.ok(namesAPerson('Macron a dit le contraire.'));
  assert.ok(namesAPerson('Mélenchon a dit le contraire.'));
  assert.ok(!namesAPerson('Le Parti socialiste et le Parti communiste.'));
  assert.ok(!namesAPerson('Le programme crée la taxe Zucman.'));
});

void test('each figure said aloud is written in a ground its reply designates — in public here, in the book where the book is (D23.2)', () => {
  // A reply may take a figure of the block of its page (D23.2, which amends D21.1), or of a
  // measure. The public half is proved here, on the fact and on the excerpts attested for it or
  // for the reply itself. The other half needs the text of the measures: the machine that holds
  // it plays it (scripts/riposte-book.ts) and writes that it did, for the text as it was that day.
  const sources = json('eval/riposte-sources.json') as SourcesFile;
  const today = parisDay();
  const reworked = riposte.entries.filter(isSpoken);
  for (const id of Object.keys(sources.book ?? {})) {
    assert.ok(
      reworked.some((entry) => entry.id === id),
      `eval/riposte-sources.json: « book » holds ${id}, which says nothing aloud`,
    );
  }
  for (const entry of reworked) {
    const records = sources.entries[entry.id] ?? [];
    assert.deepEqual(
      spokenProblems(entry, records, null).problems,
      [],
      `${entry.id}: said aloud, and written in no ground of its reply`,
    );
    // The session opens the measures of thirty-six sections and one paragraph of a chapter, and
    // asks for any other (D23.5, D23.37, D23.53).
    assert.deepEqual(
      unopened(entry),
      [],
      `${entry.id}: a support in a section the editor did not open`,
    );
    if (entry.review.status === 'pending') continue;
    const attested = sources.book?.[entry.id];
    assert.ok(
      attested,
      `${entry.id}: its figures were never read in the book — npx tsx scripts/riposte-book.ts --write`,
    );
    assert.match(attested.on, /^\d{4}-\d{2}-\d{2}$/, `${entry.id}: read in the book when?`);
    assert.ok(attested.on <= today, `${entry.id}: read in the book on a day to come`);
    assert.equal(
      attested.judged_sha256,
      judgedSha256(entry, records),
      `${entry.id}: retouched since its figures were read in the book — npx tsx scripts/riposte-book.ts --write`,
    );
  }
});

void test('the state of each text is said, and whoever accepted or re-read it is named, with a day', () => {
  for (const entry of entries) {
    // Three states (src/lib/editorial.ts, D16.79): « accepted » is published on the editor's
    // word without a line-by-line re-reading, and only « reviewed » says a person re-read it.
    assert.ok(['pending', 'accepted', 'reviewed'].includes(entry.review.status), entry.id);
    if (entry.review.status !== 'pending') {
      assert.ok(
        entry.review.by !== null && entry.review.on !== null,
        `${entry.id}: ${entry.review.status} by whom, when?`,
      );
      assert.match(entry.review.on, /^\d{4}-\d{2}-\d{2}$/);
    }
  }
});

const skip = existsSync('private/corpus/aec-2026.json')
  ? false
  : 'no private corpus on this machine: figures are checked where the text is';

void test('every figure we state is written in one of the supports', { skip }, () => {
  const corpus = json('private/corpus/aec-2026.json') as PrivateCorpus;
  const texts = new Map(
    [
      ...corpus.sections.flatMap((s) => flatItems(s.items)),
      ...corpus.chapters.flatMap((c) => c.items),
    ].map((i) => [i.id, i.text]),
  );
  const unsupported: string[] = [];
  for (const entry of entries) {
    const source = entry.supports.map((s) => texts.get(s.id) ?? '').join(' \n ');
    const written = new Set(figures(source));
    const lower = source.toLowerCase();
    // The objection is not ours: what an opponent says needs no support.
    for (const text of entry.ours) {
      for (const figure of figures(text)) {
        if (!written.has(figure)) unsupported.push(`${entry.id}: ${figure}`);
      }
      for (const word of NUMBER_WORDS) {
        if (
          new RegExp(`\\b${word}\\b`, 'i').test(text) &&
          !new RegExp(`\\b${word}\\b`).test(lower)
        ) {
          unsupported.push(`${entry.id}: « ${word} »`);
        }
      }
    }
  }
  assert.deepEqual(unsupported, [], 'figures stated by us and written in none of the supports');
  // What is said (D23.2): each figure of a reply in a ground the reply designates — here with the
  // measures' own text, which the CI does not have.
  const sources = json('eval/riposte-sources.json') as SourcesFile;
  const said: string[] = [];
  for (const entry of riposte.entries.filter(isSpoken)) {
    const check = spokenProblems(entry, sources.entries[entry.id] ?? [], texts);
    said.push(...check.problems.map((problem) => `${entry.id}: ${problem}`));
  }
  assert.deepEqual(said, [], 'figures said aloud and written in no ground of their reply');
});

void test('a figure is read whole: its decimals and its thousands with it (S3)', () => {
  assert.deepEqual(figures('144,3 % pour 1 069 mesures'), ['144,3', '1069']);
  assert.deepEqual(figures(`en 2019, 89${NBSP}724 années`), ['2019', '89724']);
  assert.deepEqual(figures('de 0 à 0,05 %'), ['0', '0,05']);
  // What held « 144,3 » before 7/12/2026: a source that writes « 144 » and « 3 » apart.
  assert.ok(!new Set(figures('144 détenus et 3 places')).has('144,3'));
});

void test('a figure of a study is written in the excerpt of its document, named, dated and paged (D21.1)', () => {
  const sources = json('eval/riposte-sources.json') as SourcesFile;
  // The day in Paris, as decisions.md and consulted_on count it: from midnight to 1 h (2 h in
  // summer) the day in UTC is still the day before (lot B, 8/12/2026 — as A13 for decisions).
  const today = parisDay();
  const studied = riposte.entries.filter((e) => e.studies !== undefined);
  // An excerpt is for an answer that cites it, and for one of its parts.
  assert.deepEqual(
    Object.keys(sources.entries).sort(),
    studied.map((e) => e.id).sort(),
    'eval/riposte-sources.json and the answers that cite studies',
  );
  for (const entry of studied) {
    const studies = entry.studies as Studies;
    const records = sources.entries[entry.id] ?? [];
    // …a fact, the close, or — on a reworked page — a reply that says of a document more than
    // its fact writes (D23.2): « reply », « comebacks.0 »…
    const parts = new Set([
      'close',
      ...studies.items.map((_item, i) => `items.${String(i)}`),
      ...repliesOf(entry).map(({ part }) => part),
    ]);
    for (const record of records) {
      assert.ok(parts.has(record.for), `${entry.id}: an excerpt for « ${record.for} »`);
      assert.match(record.url, /^https:\/\/[^\s/]+\/\S+$/, `${entry.id}: ${record.url}`);
      assert.match(record.consulted_on, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(record.consulted_on <= today, `${entry.id}: read in the future`);
      assert.ok(
        record.where.length > 0 && record.excerpt.length > 20,
        `${entry.id}: ${record.for}`,
      );
    }
    // One to four facts until 13/12/2026; seven since (D23.91): « extrême gauche » answers with
    // facts of history, and each reply brings its own documents. What bounds a block is its words
    // (LIMITS.blockWords, D23.43), not its facts.
    assert.ok(studies.items.length >= 1 && studies.items.length <= 7, `${entry.id}: figures`);
    for (const text of [studies.lead, studies.close]) {
      // Our sentence and the authors' conclusion carry no figure of their own.
      assert.deepEqual(figures(text), [], `${entry.id}: a figure outside a figure of a study`);
    }
    studies.items.forEach((item, i) => {
      const where = `${entry.id}, figure ${String(i + 1)}`;
      const { source } = item;
      assert.ok(source.by.length > 0 && source.title.length > 0, `${where}: who, what`);
      assert.match(source.on, /^\d{4}-\d{2}(?:-\d{2})?$/, `${where}: when`);
      assert.match(source.url, /^https:\/\/[^\s/]+\/\S+$/, `${where}: ${source.url}`);
      const mine = records.filter((record) => record.for === `items.${String(i)}`);
      assert.ok(mine.length > 0, `${where}: no excerpt of its document`);
      for (const record of mine) assert.equal(record.url, source.url, `${where}: another document`);
      const excerpt = mine.map((record) => record.excerpt).join(' \n ');
      const written = new Set(figures(excerpt));
      for (const figure of figures(item.text)) {
        assert.ok(written.has(figure), `${where}: ${figure} is in no excerpt`);
      }
      for (const word of NUMBER_WORDS) {
        if (new RegExp(`\\b${word}\\b`, 'i').test(item.text)) {
          assert.ok(new RegExp(`\\b${word}\\b`, 'i').test(excerpt), `${where}: « ${word} »`);
        }
      }
      // A quotation in a figure is the document's own words, as one in the close is (S3).
      for (const match of item.text.matchAll(new RegExp(`«${NBSP}([^»]+?)${NBSP}»`, 'g'))) {
        const quoted = (match[1] ?? '').replace(/'/g, '’');
        assert.ok(excerpt.includes(quoted), `${where}: « ${quoted} » is in no excerpt of it`);
      }
    });
    // A quotation in the close is the document's own words.
    const closing = records.filter((record) => record.for === 'close');
    for (const match of studies.close.matchAll(new RegExp(`«${NBSP}([^»]+?)${NBSP}»`, 'g'))) {
      const quoted = (match[1] ?? '').replace(/'/g, '’');
      assert.ok(
        closing.some((record) => record.excerpt.includes(quoted)),
        `${entry.id}: « ${quoted} » is in no excerpt of the close`,
      );
    }
  }
});

void test('an answer with proofs, or with something to say, was checked on the text as it is by a model that did not write it (S3b, D23.8)', () => {
  // « vérifiés contre leurs documents » is what the page says of a block; a reply to say is a
  // sentence people will repeat. Published, each was read again — on the documents, on the
  // official page of its chapter — by another model than those that wrote it, and the verdict is
  // worth the text it judged: retouched since — a word, a measure, an excerpt —, it is judged no
  // more (S3b). The fingerprint of the text as it is now:
  // npx tsx scripts/riposte-sources.ts --judged --only <rip-NN>.
  //
  // Held for every answer that has a block, something to say, OR a verdict on file: until
  // 8/12/2026 the verdicts of « promesses » and « antisémitisme », which have no block, were held
  // by nothing — retouched, their page would have kept a verdict given to another text.
  const sources = json('eval/riposte-sources.json') as SourcesFile;
  const today = parisDay();
  const known = new Set(riposte.entries.map((entry) => entry.id));
  const reworkedBy = (json('eval/riposte-rework.json') as { meta: { written_by: string[] } }).meta
    .written_by;
  for (const id of [...Object.keys(sources.verified), ...Object.keys(sources.written_by ?? {})]) {
    assert.ok(known.has(id), `eval/riposte-sources.json: ${id} is no answer`);
  }
  let due = 0;
  for (const entry of riposte.entries) {
    // Who wrote it, from the history of the file (the Co-Authored-By of each commit that changed
    // its words): three models have, and a model never verifies an answer it wrote (§4, R84).
    const writers = sources.written_by?.[entry.id] ?? [];
    assert.ok(writers.length > 0, `${entry.id}: written by which model(s)?`);
    for (const writer of writers) {
      assert.match(writer, /^claude-[a-z]+-\d+-\d+$/, `${entry.id}: written by a model, named`);
    }
    // Reworked, it was written again: by a model the ledger of the rework names — forgotten in
    // this list, that model could be given the answer to verify (R84).
    if (isSpoken(entry)) {
      assert.ok(
        writers.some((writer) => reworkedBy.includes(writer)),
        `${entry.id}: reworked, and none of ${reworkedBy.join(', ')} among its writers`,
      );
    }
    const check = sources.verified[entry.id];
    if (entry.studies === undefined && !isSpoken(entry) && check === undefined) continue;
    due += 1;
    // Not published yet: it is checked before it is, on the text it will be published with.
    if (entry.review.status === 'pending') continue;
    assert.ok(check, `${entry.id}: published with proofs or a reply nobody else checked`);
    assert.match(check.by, /^claude-[a-z]+-\d+-\d+$/, `${entry.id}: checked by a model, named`);
    assert.ok(!writers.includes(check.by), `${entry.id}: checked by a model that wrote it`);
    // A reworked answer is checked by none of the models that write the rework, whichever of
    // them wrote this one: a change of writer in the middle of a lot leaves no way through (R84).
    if (isSpoken(entry)) {
      assert.ok(
        !reworkedBy.includes(check.by),
        `${entry.id}: reworked, and checked by a model that writes the rework`,
      );
    }
    assert.match(check.on, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(check.on <= today, `${entry.id}: checked on a day to come`);
    assert.equal(check.verdict, 'ok', `${entry.id}: ${check.verdict}`);
    assert.equal(
      check.judged_sha256,
      judgedSha256(entry, sources.entries[entry.id] ?? []),
      `${entry.id}: retouched since it was checked on ${check.on} — to be checked again by another model`,
    );
  }
  // « 0 checked » is no success: the thirteen of December, at least, are due a verdict.
  assert.ok(due >= 13, `${String(due)} answer(s) due a verdict`);
});

void test('every excerpt was found again in its document, as it is written now (S4)', () => {
  // The CI cannot fetch a document (D14.13): scripts/riposte-sources.ts does, on a machine, and
  // writes what it found. Here: that it found THIS excerpt — retouched since, it is attested no
  // more —, on a page, at a level, on a day that has come, in a document named by its bytes.
  const sources = json('eval/riposte-sources.json') as SourcesFile;
  const today = parisDay();
  let attested = 0;
  for (const [id, records] of Object.entries(sources.entries)) {
    for (const record of records) {
      const where = `${id} ${record.for} (« ${record.where} »)`;
      const seen = record.attested;
      assert.ok(
        seen !== undefined,
        `${where}: never found in its document — npx tsx scripts/riposte-sources.ts --only ${id} --write`,
      );
      assert.equal(
        seen.excerpt_sha256,
        excerptHash(record.excerpt),
        `${where}: the excerpt changed since it was found — read it again in its document (--write)`,
      );
      assert.ok(LEVELS.includes(seen.level), `${where}: level ${seen.level}`);
      // Read from JSON: the type says what the file should hold, not what it holds.
      assert.ok((['pdf', 'html'] as readonly string[]).includes(seen.type), `${where}: type`);
      assert.match(seen.page, seen.type === 'pdf' ? /^\d+(?:-\d+)?$/ : /^1$/, `${where}: page`);
      assert.match(seen.document_sha256, /^[0-9a-f]{64}$/, `${where}: the document's fingerprint`);
      assert.match(seen.on, /^\d{4}-\d{2}-\d{2}$/, `${where}: day`);
      assert.ok(seen.on <= today, `${where}: found on a day to come`);
      attested += 1;
    }
  }
  // « 0 checked » is no success.
  assert.ok(attested >= 6, `${String(attested)} excerpt(s) attested`);
});

void test('a proof is a study, a public report, a public statistic, a document of the Assemblée, a debate, a circular or a court decision, and one document is of one kind (D22.8)', () => {
  // A closed list: each kind brings words of its own to the page — its name in the title, what
  // a second extract of it is called, the line that says what was checked —, and those are the
  // editor's (D22.9). A study is what a source is when it says nothing: written, « study » would
  // be a second spelling of the same thing.
  for (const entry of riposte.entries) {
    const items = entry.studies?.items ?? [];
    for (const [i, { source }] of items.entries()) {
      assert.ok(
        source.kind === undefined ||
          source.kind === 'report' ||
          source.kind === 'statistic' ||
          source.kind === 'parliament' ||
          source.kind === 'debate' ||
          source.kind === 'circular' ||
          source.kind === 'court',
        `${entry.id}, figure ${String(i + 1)}: « ${String(source.kind)} » is no kind of proof`,
      );
    }
    for (const a of items) {
      for (const b of items) {
        if (a.source.url === b.source.url) {
          assert.equal(a.source.kind, b.source.kind, `${entry.id}: ${a.source.url}, two kinds`);
        }
      }
    }
  }
});

void test('the block of proofs is titled by what it cites: the editor’s three titles, word for word (D22.8)', () => {
  // The kit as the pages read it (src/lib/strings.ts, `say`): its keys, its placeholders.
  const kit = JSON.parse(readFileSync('design/strings.json', 'utf8')) as Record<string, unknown>;
  const say: Say = (key, params = {}) => {
    const value = kit[key];
    assert.ok(key !== '$meta' && typeof value === 'string', `the kit holds no « ${key} »`);
    return value.replace(/\{([a-zA-Z]+)\}/g, (_match, name: string) => params[name] ?? '');
  };
  // Every key the proofs name is a key of the kit — a missing one would stop the build.
  for (const { name, same } of Object.values(PROOF_WORDS)) {
    for (const key of [name, ...(same === null ? [] : [same])]) say(key);
  }
  for (const key of Object.values(PROOF_CHECKED)) if (key !== undefined) say(key);
  assert.equal(proofsTitle(['study'], say), `Ce que disent les études${NBSP}:`);
  assert.equal(proofsTitle(['court'], say), `Ce que disent les juges${NBSP}:`);
  assert.equal(
    proofsTitle(['study', 'court'], say),
    `Ce que disent les études et les juges${NBSP}:`,
  );
  assert.throws(() => proofsTitle([], say));
  // A public report, the third kind, came with lot A (D22.9 g): its name, its « Même rapport »
  // and its lines are new texts of that lot, his to validate word for word.
  assert.equal(proofsTitle(['report'], say), `Ce que disent les rapports publics${NBSP}:`);
  assert.equal(
    proofsTitle(['study', 'report'], say),
    `Ce que disent les études et les rapports publics${NBSP}:`,
  );
  assert.equal(sameName('report', say), 'Même rapport');
  assert.equal(
    checkedLine(['report'], say),
    'Chiffres des rapports vérifiés contre leurs documents, liés sous chacun.',
  );
  assert.equal(
    checkedLine(['study', 'report'], say),
    'Chiffres des études et des rapports vérifiés contre leurs documents, liés sous chacun.',
  );
  // A study keeps its words of 23/11/2026; the words a court decision needs beyond its title are
  // new texts, written with the lot that first cites one: until then the build stops.
  assert.equal(sameName('study', say), 'Même étude');
  assert.throws(() => sameName('court', say), /D22\.9/);
  assert.equal(
    checkedLine(['study'], say),
    'Chiffres des études vérifiés contre leurs documents, liés sous chacun.',
  );
  assert.equal(checkedLine([], say), null);
  // A study and judges had no line until « extrême gauche » cited both (D23.79): a new text, his
  // to validate word for word with that page. A study and a public statistic still have none.
  assert.equal(
    checkedLine(['study', 'court'], say),
    'Études et décisions de justice vérifiées contre leurs documents, liées sous chacune.',
  );
  assert.throws(() => checkedLine(['statistic', 'study'], say), /D22\.9/);
  // The order of the title is the order of the list, whatever the order of the figures.
  const block = (courts: boolean[]): Parameters<typeof kindsOf>[0] => ({
    items: courts.map((court) => ({ source: court ? { kind: 'court' as const } : {} })),
  });
  assert.deepEqual(kindsOf(block([true, false])), ['study', 'court']);
  assert.deepEqual(kindsOf(block([false, false])), ['study']);
  assert.deepEqual(kindsOf(block([true])), ['court']);
  const mixed: Parameters<typeof kindsOf>[0] = {
    items: [{ source: { kind: 'court' } }, { source: {} }, { source: { kind: 'report' } }],
  };
  assert.deepEqual(kindsOf(mixed), ['study', 'report', 'court']);
  // A public statistic, the fourth kind, and the first lines for a page that cites judges came
  // with lot B: new texts of that lot, his to validate word for word (D22.9). A statistic is
  // named first, before the kinds that interpret it.
  assert.equal(
    proofsTitle(['statistic', 'report'], say),
    `Ce que disent les statistiques publiques et les rapports publics${NBSP}:`,
  );
  assert.equal(sameName('statistic', say), 'Même série');
  assert.equal(
    checkedLine(['statistic', 'report'], say),
    'Chiffres des statistiques et des rapports vérifiés contre leurs documents, liés sous chacun.',
  );
  assert.equal(
    proofsTitle(['study', 'report', 'court'], say),
    `Ce que disent les études, les rapports publics et les juges${NBSP}:`,
  );
  assert.equal(
    checkedLine(['study', 'report', 'court'], say),
    'Chiffres et décisions de justice vérifiés contre leurs documents, liés sous chacun.',
  );
  // A page that cites only judges, or public reports and judges, came with lot D: new texts of
  // that lot, his to validate word for word (D22.9).
  assert.equal(
    checkedLine(['court'], say),
    'Décisions de justice vérifiées contre leurs documents, liées sous chacune.',
  );
  assert.equal(
    proofsTitle(['report', 'court'], say),
    `Ce que disent les rapports publics et les juges${NBSP}:`,
  );
  assert.equal(
    checkedLine(['report', 'court'], say),
    'Rapports et décisions de justice vérifiés contre leurs documents, liés sous chacun.',
  );
  // A circular of a minister, the fifth kind, came with the 2026 senatorial elections of
  // « radicalité » (D23.79): its name, its « Même circulaire » and its line are new texts, his to
  // validate word for word. An act of the administration comes before the judges who review it.
  assert.equal(
    proofsTitle(['circular', 'court'], say),
    `Ce que disent les circulaires et les juges${NBSP}:`,
  );
  assert.equal(sameName('circular', say), 'Même circulaire');
  assert.equal(
    checkedLine(['circular', 'court'], say),
    'Circulaires et décisions de justice vérifiées contre leurs documents, liées sous chacune.',
  );
  // A document of the Assemblée nationale, the sixth kind, came with « antisémitisme » (D23.82):
  // a resolution a group tabled (D23.83: what it asks, nothing of a vote). Its words are his to
  // validate.
  assert.equal(
    proofsTitle(['parliament'], say),
    `Ce que disent les documents de l'Assemblée nationale${NBSP}:`,
  );
  assert.equal(sameName('parliament', say), 'Même document');
  assert.equal(
    checkedLine(['parliament'], say),
    "Documents de l'Assemblée nationale vérifiés contre leurs originaux, liés sous chacun.",
  );
  assert.deepEqual(
    kindsOf({ items: [{ source: { kind: 'court' } }, { source: { kind: 'parliament' } }] }),
    ['parliament', 'court'],
  );
  // A sitting of Parliament, the seventh kind, came with the rewritten « extrême gauche »: its
  // name and the line of a page that cites reports, debates and judges were validated word for
  // word (D23.91, 13/12/2026). No page cites one sitting twice: nothing is written.
  assert.equal(
    proofsTitle(['report', 'debate', 'court'], say),
    `Ce que disent les rapports publics, les débats du Parlement et les juges${NBSP}:`,
  );
  assert.throws(() => sameName('debate', say));
  assert.equal(
    checkedLine(['report', 'debate', 'court'], say),
    'Rapports, débats et décisions de justice vérifiés contre leurs documents, liés sous chacun.',
  );
  assert.deepEqual(
    kindsOf({ items: [{ source: { kind: 'court' } }, { source: { kind: 'debate' } }] }),
    ['debate', 'court'],
  );
  const ruled: Parameters<typeof kindsOf>[0] = {
    items: [{ source: { kind: 'court' } }, { source: { kind: 'circular' } }],
  };
  assert.deepEqual(kindsOf(ruled), ['circular', 'court']);
  assert.deepEqual(
    kindsOf({ items: [{ source: { kind: 'report' } }, { source: { kind: 'statistic' } }] }),
    ['statistic', 'report'],
  );
});

void test('a card accepted under the mandate is written in decisions.md, on its day, by its name (D20.14)', () => {
  // « accepted » is published on the editor's word without a re-reading (D16.79); since
  // 19 November 2026 that word is his mandate (D20.3): each card it publishes is named in a
  // decision of the day it was accepted — a session never publishes in silence.
  const rows = readFileSync('docs/discovery/decisions.md', 'utf8')
    .split('\n')
    .filter((row) => /^\| D\d+\.\d+ \|/.test(row));
  for (const card of glossary.entries) {
    const on = card.review.on ?? '';
    if (card.review.status !== 'accepted' || on < '2026-11-19') continue;
    assert.ok(
      rows.some(
        (row) => row.includes(`| ${on} |`) && row.includes(card.id) && row.includes('D20.3'),
      ),
      `mot:${card.id}: accepted on ${on}, and no decision of that day names it under D20.3`,
    );
  }
});

void test('an answer accepted since 23 November 2026 is named in a decision of its day, by the editor (D21.10)', () => {
  // « accepted » is published on the editor's word without a re-reading (D16.79); no mandate
  // covers the answers since D20.22: his word is a decision of the day, which names the entry —
  // a session never publishes an answer in silence.
  const rows = readFileSync('docs/discovery/decisions.md', 'utf8')
    .split('\n')
    .filter((row) => /^\| D\d+\.\d+ \|/.test(row));
  for (const entry of riposte.entries) {
    const on = entry.review.on ?? '';
    // A reworked answer was validated again, word for word (D23.8): its day is the day of that
    // validation, never the day of the page it replaces. Fourteen of the first fifteen, accepted
    // before 23 November, were outside this gate: reworked, each one enters it.
    if (isSpoken(entry) && entry.review.status !== 'pending') {
      assert.ok(
        on >= '2026-12-08',
        `riposte:${entry.id}: reworked, and still dated ${on} — the day of the page it replaces`,
      );
    }
    if (entry.review.status !== 'accepted' || on < '2026-11-23') continue;
    // From 9 December 2026 his word may be his mandate to finish « Quoi dire » (D23.62), on the
    // model of D20.3: the session validates a reworked page under it, and names it in a decision
    // of that day which says so — never in his name, never in silence. The mandate covers only
    // reworked pages, and only until the content freeze of 1 March 2027.
    const underMandate = (row: string): boolean =>
      isSpoken(entry) &&
      on >= '2026-12-09' &&
      on < '2027-03-01' &&
      row.includes('DÉCISION (session, sous le mandat D23.62)');
    assert.ok(
      rows.some(
        (row) =>
          row.includes(`| ${on} |`) &&
          row.includes(entry.id) &&
          (row.includes('DÉCISION (utilisateur)') || underMandate(row)),
      ),
      `riposte:${entry.id}: accepted on ${on}, and no decision of the editor that day names it`,
    );
  }
});

void test('the counts our pages type in words are the counts of the file (review of 23/11/2026, P6)', () => {
  // « Seize objections… » (about.ai_reviewed) and « Une réponse cite aussi des études »
  // (accuracy.studies) are typed in the kit, and the pages print them as they are. Rolling an
  // answer back, or adding one, left them false with every gate green: this holds them to the
  // file. Changing the words is the editor's, whose texts they are (D21.10).
  const kit = JSON.parse(readFileSync('design/strings.json', 'utf8')) as Record<string, unknown>;
  const text = (key: string): string => {
    const value = kit[key];
    return typeof value === 'string' ? value : '';
  };
  const shown = riposte.entries.filter(
    (entry) => entry.review.status === 'accepted' || entry.review.status === 'reviewed',
  );
  // « objections » is feminine: « Vingt et une objections ». Read up to the noun — the first word
  // alone would take « Vingt et une » for « Vingt » (S3, 7/12/2026).
  const WORDS: Record<number, string> = {
    14: 'Quatorze',
    15: 'Quinze',
    16: 'Seize',
    17: 'Dix-sept',
    18: 'Dix-huit',
    19: 'Dix-neuf',
    20: 'Vingt',
    21: 'Vingt et une',
    22: 'Vingt-deux',
    23: 'Vingt-trois',
    24: 'Vingt-quatre',
    25: 'Vingt-cinq',
    26: 'Vingt-six',
    27: 'Vingt-sept',
    28: 'Vingt-huit',
    29: 'Vingt-neuf',
  };
  const said = /^(.+?) objections\b/.exec(text('about.ai_reviewed'))?.[1] ?? '';
  assert.equal(
    said,
    WORDS[shown.length],
    `about.ai_reviewed says « ${said} » for ${String(shown.length)} published answers`,
  );
  const studied = shown.filter((entry) => entry.studies !== undefined).length;
  assert.ok(
    studied > 0,
    'accuracy.studies is printed only when an answer cites studies: the test lost its object',
  );
  assert.ok(
    studied === 1 || !/^Une réponse /.test(text('accuracy.studies')),
    `accuracy.studies says « Une réponse » for ${String(studied)} answers citing studies`,
  );
});
