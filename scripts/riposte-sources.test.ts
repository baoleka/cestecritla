/**
 * The tool that reads the proofs of our answers on their documents (scripts/riposte-sources.ts),
 * held without the network: its pure functions, on strings. Where it found the six excerpts of
 * « exil fiscal » on 7/12/2026, and the mutants it caught there, are in PLAN-OBJECTIONS.md.
 *
 * Run: npx tsx --test scripts/riposte-sources.test.ts
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  atoms,
  canonical,
  excerptHash,
  figuresOf,
  findExcerpt,
  flat,
  htmlText,
  isBotCheck,
  joined,
  judgedSha256,
  optionsOf,
  pdfPages,
  skeleton,
  typeOf,
  type SourceRecord,
} from './riposte-sources.js';

const NBSP = String.fromCodePoint(0xa0);
const NNBSP = String.fromCodePoint(0x202f);
const SOFT = String.fromCodePoint(0xad);

void test('what a PDF never keeps is spelled one way: spaces, apostrophes, dashes, ligatures', () => {
  assert.equal(flat(`l\u2019exil${NBSP}:  une${NNBSP}%\n part`), "l'exil : une % part");
  assert.equal(flat('\ufb01scal'), 'fiscal');
  assert.equal(flat('\u22120,03 \u2013 fin'), '-0,03 - fin');
});

void test('a word a line cut in two is joined again — and two words are not', () => {
  assert.equal(joined('écono-\nmique'), 'économique');
  assert.equal(joined(`écono${SOFT}mique`), 'économique');
  // A capital after the cut is a name of its own: « Jean-⏎Pierre » keeps its hyphen.
  assert.equal(joined('Jean-\nPierre'), 'Jean-\nPierre');
});

void test('a figure is read whole, and becomes one atom that no part of another matches', () => {
  assert.deepEqual(figuresOf(`0,38 % de 1${NBSP}069 et 89 724`), ['0,38', '1069', '89724']);
  assert.equal(atoms('soit 0,38 %'), 'soit \u27e60,38\u27e7 %');
  assert.ok(!atoms('soit 0,38 %').includes(atoms('soit 0,3')));
  assert.ok(!atoms('soit 0,38 %').includes(atoms('soit 0.38')));
  // The skeleton forgives accents, case and punctuation — never the atoms.
  // Without its atoms, a skeleton is letters and digits only: « 0,2 » would be « 02 ».
  assert.equal(skeleton('Élevé, À 0,2 % !'), 'elevea02');
});

void test('the skeleton keeps each figure whole, its comma and its brackets with it', () => {
  assert.equal(skeleton(atoms(flat('Élevé, à 0,2 % !'))), 'elevea\u27e60,2\u27e7');
  assert.notEqual(skeleton(atoms(flat('à 0,2 %'))), skeleton(atoms(flat('à 0.2 %'))));
});

void test('an excerpt is found at the first level that holds it, on its page', () => {
  const pages = [
    'Page de garde.',
    `Seulement 0,2 % du top 1 % s\u2019expatrie chaque année, soit deux fois moins (0,38${NBSP}%).`,
    'Les effets sont faibles : une baisse de -0,05 % de la va-\nleur ajoutée.',
  ];
  const exact = findExcerpt("Seulement 0,2 % du top 1 % s'expatrie chaque année", pages);
  assert.deepEqual(exact.found, { level: 'exact', page: '2' });
  const hyphenated = findExcerpt('une baisse de -0,05 % de la valeur ajoutée.', pages);
  assert.deepEqual(hyphenated.found, { level: 'hyphenation', page: '3' });
  const skeletal = findExcerpt('SEULEMENT 0,2 % DU TOP 1 % S EXPATRIE', pages);
  assert.deepEqual(skeletal.found, { level: 'skeleton', page: '2' });
  // A sentence that runs from one page onto the next.
  const across = findExcerpt('(0,38 %). Les effets sont faibles', pages);
  assert.deepEqual(across.found, { level: 'exact', page: '2-3' });
});

void test('A FIGURE IS NEVER FUZZY: an excerpt with a figure altered is found at no level', () => {
  const pages = [
    'Ailleurs sur la page : 0,3 point, puis 2 graphiques et 0 cas.',
    'soit deux fois moins que la population (0,38 %), et 0,2 % du top.',
  ];
  for (const mutant of [
    'soit deux fois moins que la population (0,3', // a decimal cut short
    'soit deux fois moins que la population (0,39 %)', // a digit changed
    'et 0.2 % du top', // a comma made a point: « 0 » and « 2 » are written elsewhere
    'et 2 % du top', // a figure cut short
  ]) {
    assert.equal(findExcerpt(mutant, pages).found, null, mutant);
  }
  // What a figure written nowhere is: said, for whoever reads the report.
  assert.deepEqual(findExcerpt('la population (0,39 %)', pages).missing, ['0,39']);
});

void test('a document is recognised by its bytes, and its text is drawn page by page', () => {
  assert.equal(typeOf(Buffer.from('%PDF-1.7\n…')), 'pdf');
  assert.equal(typeOf(Buffer.from('  <!doctype html><html>')), 'html');
  assert.equal(typeOf(Buffer.from('{"json": true}'), 'text/html; charset=utf-8'), 'html');
  assert.equal(typeOf(Buffer.from('PK\u0003\u0004 a zip')), null);
  assert.deepEqual(pdfPages('one\ftwo\f'), ['one', 'two']);
  assert.deepEqual(pdfPages('alone'), ['alone']);
  const text = htmlText(
    '<html><head><style>p{}</style><script>var x = "texte caché";</script></head>' +
      '<body><p>Il nous est <em>assez</em> difficile.</p><p>Ainsi.</p></body></html>',
  );
  assert.match(flat(text), /Il nous est assez difficile\. ?Ainsi\./);
  assert.ok(!text.includes('caché'), 'a script is no text of the page');
});

void test('a bot check is waited out, never saved as the document (the OECD, 8/12/2026)', () => {
  assert.ok(isBotCheck('Just a moment...'));
  assert.ok(isBotCheck('  just a moment…'));
  assert.ok(!isBotCheck('Use of drugs among adolescents and adults | Health at a Glance'));
  assert.ok(!isBotCheck(''));
});

void test('an excerpt is fingerprinted as it is written, whatever its Unicode form', () => {
  assert.equal(excerptHash('\u00e9'), excerptHash('e\u0301'));
  assert.notEqual(excerptHash('0,38 %'), excerptHash('0,3 %'));
});

void test('the arguments are read strictly: anything unknown stops everything', () => {
  assert.equal(typeof optionsOf(['--bogus']), 'string');
  assert.equal(typeof optionsOf(['--only', 'exil-fiscal']), 'string');
  assert.equal(typeof optionsOf(['--only']), 'string');
  assert.equal(typeof optionsOf(['--only', 'rip-16', '--only', 'rip-17']), 'string');
  assert.equal(typeof optionsOf(['--file', 'https://example.org/a.pdf']), 'string');
  assert.equal(typeof optionsOf(['--file', 'http://example.org/a.pdf=/x']), 'string');
  assert.equal(typeof optionsOf(['--offline', '--browser']), 'string');
  const options = optionsOf([
    '--only',
    'rip-16',
    '--write',
    '--file',
    'https://example.org/a.pdf=/tmp/a.pdf',
    '--file',
    'https://example.org/doc?id=3=/tmp/b.html',
  ]);
  assert.ok(typeof options !== 'string');
  assert.equal(options.only, 'rip-16');
  assert.equal(options.write, true);
  assert.equal(options.files.get('https://example.org/a.pdf'), '/tmp/a.pdf');
  assert.equal(options.files.get('https://example.org/doc?id=3'), '/tmp/b.html');
});

void test('a verdict is worth the text it judged: a retouch changes it, the bookkeeping does not (S3b)', () => {
  const entry = {
    objection: '« Ils vont tous partir »',
    answer: 'Le programme crée un impôt plancher de 2 % du patrimoine.',
    avoid: 'Ne pas avancer de recette.',
    supports: [{ id: 'p2c2-s02-m03', sha256: 'a'.repeat(64), quote: true }],
    studies: {
      lead: 'L’étude ne montre aucun départ massif.',
      items: [{ text: 'Chaque année, 0,2 % part.', source: { by: 'CAE', where: 'p. 3' } }],
      close: 'Fin.',
    },
  };
  const records: SourceRecord[] = [
    {
      for: 'items.0',
      url: 'https://a.org/a.pdf',
      where: 'p. 3',
      excerpt: '0,2 %',
      consulted_on: '2026-11-23',
    },
    {
      for: 'close',
      url: 'https://a.org/a.pdf',
      where: 'p. 16',
      excerpt: 'cible',
      consulted_on: '2026-11-23',
    },
  ];
  const judged = judgedSha256(entry, records);
  assert.match(judged, /^[0-9a-f]{64}$/);
  // The same text: keys in another order, records in another order, attested, read again later.
  const reordered = canonical({
    ...entry,
    supports: [{ quote: true, sha256: 'a'.repeat(64), id: 'p2c2-s02-m03' }],
  });
  assert.equal(judgedSha256(reordered as typeof entry, [...records].reverse()), judged);
  const kept = records.map((record) => ({
    ...record,
    consulted_on: '2026-12-07',
    recheck_on: '2027-07-01',
    attested: {
      on: '2026-12-07',
      type: 'pdf' as const,
      document_sha256: 'b'.repeat(64),
      page: '3',
      level: 'exact' as const,
      excerpt_sha256: 'c'.repeat(64),
    },
  }));
  assert.equal(judgedSha256(entry, kept), judged);
  // Another text: a word, a figure, a measure read in another book, an excerpt, its page.
  const retouched = [
    judgedSha256({ ...entry, answer: entry.answer.replace('plancher', 'minimal') }, records),
    judgedSha256({ ...entry, studies: { ...entry.studies, close: 'Fin !' } }, records),
    judgedSha256(
      { ...entry, supports: [{ id: 'p2c2-s02-m03', sha256: 'd'.repeat(64), quote: true }] },
      records,
    ),
    judgedSha256(entry, [
      { ...records[0], excerpt: '0,3 %' } as SourceRecord,
      records[1] as SourceRecord,
    ]),
    judgedSha256(entry, [
      { ...records[0], where: 'p. 4' } as SourceRecord,
      records[1] as SourceRecord,
    ]),
    judgedSha256(entry, records.slice(0, 1)),
  ];
  for (const other of retouched) assert.notEqual(other, judged);
  assert.equal(new Set(retouched).size, retouched.length);
  // An answer that is not reworked keeps the fingerprint it had before the two forms existed
  // (8/12/2026): computed by the function as it was at 1400f3b, on this same text. The thirteen
  // verdicts of December are held to it by scripts/editorial.test.ts.
  assert.equal(judged, 'd8f56039d84efe4a0c54f40214e096f155b4a01411937962a214d91298d21d8b');
});

void test('a verdict covers what is said: the reply, each comeback, each ground, a limit under a fact (D23.1, D23.7)', () => {
  const NB = String.fromCodePoint(0xa0);
  const entry = {
    objection: `«${NB}Ils vont tous partir${NB}»`,
    answer: 'Le programme crée un impôt plancher de 2 % du patrimoine.',
    supports: [{ id: 'p2c2-s02-m03', sha256: 'a'.repeat(64), quote: true }],
    reply: {
      text: 'Des départs existent, mais peu. Le programme crée un impôt plancher.',
      rests_on: [{ on: 'p2c2-s02-m03' }, { on: 'items.0' }],
    },
    comebacks: [
      {
        heard: `«${NB}Donc personne ne part ?${NB}»`,
        reply: { text: 'Si : des départs existent.', rests_on: [{ on: 'items.0', where: 'p. 3' }] },
      },
    ],
    studies: {
      lead: 'L’étude ne montre pas de départ massif.',
      items: [
        {
          text: 'Chaque année, 0,2 % part.',
          limit: 'L’étude ne porte pas sur cet impôt.',
          source: { by: 'CAE', where: 'p. 3' },
        },
      ],
      close: 'Fin.',
    },
  };
  const records: SourceRecord[] = [
    {
      for: 'items.0',
      url: 'https://a.org/a.pdf',
      where: 'p. 3',
      excerpt: '0,2 %',
      consulted_on: '2026-11-23',
    },
    {
      for: 'comebacks.0',
      url: 'https://a.org/a.pdf',
      where: 'p. 3',
      excerpt: 'des départs existent',
      consulted_on: '2026-12-08',
    },
  ];
  const judged = judgedSha256(entry, records);
  const [comeback] = entry.comebacks;
  assert.ok(comeback !== undefined);
  const [fact] = entry.studies.items;
  assert.ok(fact !== undefined);
  const retouched = [
    // A word of the reply, a ground it rests on, the page shown under it.
    judgedSha256(
      { ...entry, reply: { ...entry.reply, text: entry.reply.text.replace('peu', 'rares') } },
      records,
    ),
    judgedSha256(
      { ...entry, reply: { ...entry.reply, rests_on: [{ on: 'p2c2-s02-m03' }] } },
      records,
    ),
    judgedSha256(
      {
        ...entry,
        comebacks: [
          {
            ...comeback,
            reply: { ...comeback.reply, rests_on: [{ on: 'items.0', where: 'p. 4' }] },
          },
        ],
      },
      records,
    ),
    // A comeback as heard, its reply, one comeback more.
    judgedSha256(
      { ...entry, comebacks: [{ ...comeback, heard: `«${NB}Donc aucun départ ?${NB}»` }] },
      records,
    ),
    judgedSha256(
      { ...entry, comebacks: [{ ...comeback, reply: { ...comeback.reply, text: 'Si.' } }] },
      records,
    ),
    judgedSha256({ ...entry, comebacks: [comeback, comeback] }, records),
    // The limit under a fact, and its withdrawal.
    judgedSha256(
      {
        ...entry,
        studies: { ...entry.studies, items: [{ ...fact, limit: 'L’étude porte sur 2017.' }] },
      },
      records,
    ),
    judgedSha256(
      {
        ...entry,
        studies: { ...entry.studies, items: [{ text: fact.text, source: fact.source }] },
      },
      records,
    ),
    // The excerpt attested for a reply.
    judgedSha256(entry, records.slice(0, 1)),
  ];
  for (const other of retouched) assert.notEqual(other, judged);
  assert.equal(new Set(retouched).size, retouched.length);
  // The same page with « ne pas dire » beside what it says is another text — and no page at all:
  // the build refuses both forms at once (src/lib/replies.ts).
  assert.notEqual(judgedSha256({ ...entry, avoid: 'Ne pas dire.' }, records), judged);
});
