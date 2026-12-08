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
import { flatItems } from './aec26-core.js';
import { parisDay } from './launch.js';
import { LEVELS, excerptHash, judgedSha256, type Attestation } from './riposte-sources.js';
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
  items: { text: string; source: StudySource }[];
  close: string;
}
interface RiposteFile {
  entries: (Omit<Entry, 'texts'> & {
    slug: string;
    theme: string;
    objection: string;
    answer: string;
    avoid: string;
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
}
const studyTexts = (studies: Studies): string[] => [
  studies.lead,
  ...studies.items.map((item) => item.text),
  studies.close,
];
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
    // The sentences of a block of studies obey the voice too; their figures are held to their
    // documents, not to the book (`ours` is what the book must carry).
    texts: [
      e.objection,
      e.answer,
      e.avoid,
      ...(e.studies === undefined ? [] : studyTexts(e.studies)),
    ],
    ours: [e.answer, e.avoid],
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
const published = new Map(manifest.sections.flatMap((s) => s.items).map((i) => [i.id, i]));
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

const sentencesOf = (text: string): string[] =>
  text
    .split(/[.!?…]+(?=[\s»]|$)/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
const wordsOf = (sentence: string): string[] =>
  sentence.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token));

void test('our sentences obey the voice: short, typeset, calm, and they name no machine', () => {
  for (const entry of entries) {
    for (const text of entry.texts) {
      const where = `${entry.id}: « ${text.slice(0, 40)}… »`;
      for (const sentence of sentencesOf(text)) {
        assert.ok(
          wordsOf(sentence).length <= 25,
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

const NUMBER_WORDS = [
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
  'vingt',
  'trente',
  'quarante',
];
/**
 * The figures of a text, each whole: « 1 069 » is 1069, « 144,3 » is 144,3. A decimal was read as
 * two figures, 144 and 3, and a source that wrote « 144 » and « 3 » apart held it (S3, 7/12/2026).
 */
const figures = (text: string): string[] =>
  [...text.matchAll(/\d(?:[\d\s]*\d)?(?:,\d+)?/g)].map((m) => m[0].replace(/\s/g, ''));

const skip = existsSync('private/corpus/aec-2026.json')
  ? false
  : 'no private corpus on this machine: figures are checked where the text is';

void test('every figure we state is written in one of the supports', { skip }, () => {
  const corpus = json('private/corpus/aec-2026.json') as PrivateCorpus;
  const texts = new Map(
    corpus.sections.flatMap((s) => flatItems(s.items)).map((i) => [i.id, i.text]),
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
    const parts = new Set(['close', ...studies.items.map((_item, i) => `items.${String(i)}`)]);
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
    assert.ok(studies.items.length >= 1 && studies.items.length <= 4, `${entry.id}: figures`);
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
    // Published, its figures were read again on their documents by another model than the one
    // that wrote them — what « vérifiés contre leurs documents » says on the page.
    if (entry.review.status !== 'pending') {
      const check = sources.verified[entry.id];
      assert.ok(check, `${entry.id}: published with figures nobody else checked`);
      assert.notEqual(check.by, 'session', `${entry.id}: checked by the one who wrote it`);
      assert.match(check.by, /^claude-[a-z]+-\d+-\d+$/, `${entry.id}: checked by a model, named`);
      // Every answer with a block was written by Opus 5.5 — the sixteenth (6a09927, 13e1df6) and
      // those of PLAN-OBJECTIONS, at the editor's request —: its verifier is another model (§4).
      assert.notEqual(
        check.by,
        'claude-opus-5-5',
        `${entry.id}: checked by the model that wrote it`,
      );
      assert.match(check.on, /^\d{4}-\d{2}-\d{2}$/);
      assert.ok(check.on <= today, `${entry.id}: checked on a day to come`);
      assert.equal(check.verdict, 'ok', `${entry.id}: ${check.verdict}`);
      // A verdict is worth the text it judged: retouched since — a word, a measure, an excerpt —,
      // it is judged no more (S3b). The fingerprint of the text as it is now:
      // npx tsx scripts/riposte-sources.ts --judged --only <rip-NN>.
      assert.equal(
        check.judged_sha256,
        judgedSha256(entry, records),
        `${entry.id}: retouched since it was checked on ${check.on} — to be checked again by another model`,
      );
    }
  }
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

void test('a proof is a study, a public report, a public statistic or a court decision, and one document is of one kind (D22.8)', () => {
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
  assert.throws(() => checkedLine(['study', 'court'], say), /D22\.9/);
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
    if (entry.review.status !== 'accepted' || on < '2026-11-23') continue;
    assert.ok(
      rows.some(
        (row) =>
          row.includes(`| ${on} |`) &&
          row.includes(entry.id) &&
          row.includes('DÉCISION (utilisateur)'),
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
