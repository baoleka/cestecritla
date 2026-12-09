/**
 * What an answer gives to say, held to its form, its length and its voice (src/lib/replies.ts;
 * PLAN-QUOI-DIRE §5 and §6.4).
 *
 * Every measure and every fact here is INVENTED: no word of the programme, no figure of a real
 * document. The texts of the site are held by scripts/editorial.test.ts.
 *
 * Run: npx tsx --test scripts/replies.test.ts
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  LIMITS,
  attributionProblems,
  blockTexts,
  entryTexts,
  isSpoken,
  lengthProblems,
  repliesOf,
  saidSentences,
  shapeProblems,
  spokenTexts,
  unquoted,
  voiceProblems,
  writesFigure,
  writesFigures,
  type Answer,
} from '../src/lib/replies.js';

const NB = String.fromCodePoint(0xa0);
const heard = (text: string): string => `«${NB}${text}${NB}»`;

/** An answer as every page was written until December 2026. */
const legacy: Answer = {
  objection: heard('Les ponts vont tous fermer'),
  answer: 'Le programme rouvre trois ponts. Il nomme une recette.',
  avoid: `Ne pas dire «${NB}aucun pont ne ferme${NB}».`,
  supports: [{ id: 'p9c9-s01-m01' }, { id: 'p9c9-s01-m02' }],
  studies: {
    lead: 'Le rapport ne constate pas de fermeture massive.',
    items: [
      { text: 'En 2031, 4 % des ponts étaient fermés.' },
      { text: 'En 2032, 3 % l’étaient.' },
    ],
    close: 'Les auteurs appellent à la prudence.',
  },
};

/** The same answer, reworked for conversation. */
const spoken: Answer = {
  objection: legacy.objection,
  answer: legacy.answer,
  supports: legacy.supports,
  reply: {
    text: 'Des ponts ferment, mais peu. Le programme rouvre trois ponts et nomme une recette.',
    rests_on: [{ on: 'p9c9-s01-m01' }, { on: 'items.0' }],
  },
  comebacks: [
    {
      heard: heard('Donc aucun pont ne ferme ?'),
      reply: {
        text: 'Si : des ponts ferment. Le rapport en compte peu.',
        rests_on: [{ on: 'items.0' }],
      },
    },
    {
      heard: heard('Et qui paie ?'),
      reply: {
        text: 'La mesure nomme une recette.',
        rests_on: [{ on: 'p9c9-s01-m02' }],
      },
    },
  ],
  studies: {
    lead: 'Le rapport ne constate pas de fermeture massive.',
    items: [
      {
        text: 'En 2031, 4 % des ponts étaient fermés.',
        limit: 'Le rapport ne compte que les ponts routiers.',
      },
      { text: 'En 2032, 3 % l’étaient.' },
    ],
    close: 'Les auteurs appellent à la prudence.',
  },
};

/** A copy with one thing changed. */
const withReply = (text: string): Answer => ({
  ...spoken,
  reply: { text, rests_on: spoken.reply?.rests_on ?? [] },
});
/** A copy without one of its fields — as a file that never wrote it. */
const without = (entry: Answer, key: keyof Answer): Answer =>
  Object.fromEntries(Object.entries(entry).filter(([name]) => name !== key)) as unknown as Answer;

void test('an answer has one form or the other, and each is read in the order of its page', () => {
  assert.equal(isSpoken(legacy), false);
  assert.equal(isSpoken(spoken), true);
  assert.deepEqual(shapeProblems(legacy), []);
  assert.deepEqual(shapeProblems(spoken), []);
  // A page that is not reworked: the order the three hand-typed lists had before 8/12/2026.
  assert.deepEqual(entryTexts(legacy), [
    legacy.objection,
    legacy.answer,
    legacy.avoid,
    'Le rapport ne constate pas de fermeture massive.',
    'En 2031, 4 % des ponts étaient fermés.',
    'En 2032, 3 % l’étaient.',
    'Les auteurs appellent à la prudence.',
  ]);
  // A reworked page: what is said first, then the file; a limit right under its fact.
  assert.deepEqual(entryTexts(spoken), [
    spoken.objection,
    spoken.reply?.text,
    spoken.comebacks?.[0]?.heard,
    spoken.comebacks?.[0]?.reply.text,
    spoken.comebacks?.[1]?.heard,
    spoken.comebacks?.[1]?.reply.text,
    spoken.answer,
    'Le rapport ne constate pas de fermeture massive.',
    'En 2031, 4 % des ponts étaient fermés.',
    'Le rapport ne compte que les ponts routiers.',
    'En 2032, 3 % l’étaient.',
    'Les auteurs appellent à la prudence.',
  ]);
  assert.equal(blockTexts(spoken.studies as NonNullable<Answer['studies']>).length, 5);
  assert.deepEqual(
    repliesOf(spoken).map(({ part }) => part),
    ['reply', 'comebacks.0', 'comebacks.1'],
  );
  assert.deepEqual(repliesOf(legacy), []);
  // What is said aloud — and kept out of a preview, of the sheet, of the list (D23.2, D23.6).
  assert.equal(spokenTexts(spoken).length, 5);
  assert.deepEqual(spokenTexts(legacy), []);
});

void test('a figure is a digit that is no rank, or a number in words (D23.15)', () => {
  // A rank is not a figure: « la 6e République », « le 1er janvier », « la 2nde ».
  assert.equal(writesFigure('Le texte convoque une Constituante pour la 6e République.'), false);
  assert.equal(writesFigure('Au 1er janvier, la 2nde lecture commence.'), false);
  assert.equal(writesFigure('Le texte soumet la Constitution au référendum.'), false);
  // A digit, a year, a number or a quantity in words is one.
  assert.equal(writesFigure('En 2031, les ponts étaient fermés.'), true);
  assert.equal(writesFigure('Il faut 43 GW de centrales.'), true);
  assert.equal(writesFigure('Deux mandats au plus.'), true);
  assert.equal(writesFigure('La moitié des ponts.'), true);
  // Whole words only: « quartier » is no « quart », « Centaure » no « cent ».
  assert.equal(writesFigure('Un quartier, un Centaure, une sixième.'), false);
  // A page: our words, never the objection, which is heard, not written by us.
  assert.equal(writesFigures(spoken), true);
  const none: Answer = {
    ...spoken,
    objection: 'La 6e République, c’est 20 ans de pouvoir',
    reply: { text: 'Le texte convoque une Constituante.', rests_on: [{ on: 'p1c1-s01-m01' }] },
    comebacks: [],
    answer: 'Le texte convoque une Constituante.',
  };
  delete none.studies;
  assert.equal(writesFigures(none), false);
  assert.equal(writesFigures({ ...none, answer: 'Le texte convoque trois assemblées.' }), true);
});

void test('a page is never built from half a form: each way of getting it wrong is named', () => {
  const broken: [string, Answer, RegExp][] = [
    ['both forms', { ...spoken, avoid: 'Ne pas dire.' }, /both forms/],
    ['neither', without(legacy, 'avoid'), /neither form/],
    ['comebacks alone', without(spoken, 'reply'), /without a reply/],
    ['one comeback', { ...spoken, comebacks: spoken.comebacks?.slice(0, 1) ?? [] }, /1 comeback/],
    [
      'five comebacks',
      {
        ...spoken,
        comebacks: [1, 2, 3, 4, 5].map((n) => ({
          heard: heard(`Et le pont ${String(n)} ?`),
          reply: { text: 'La mesure le nomme.', rests_on: [{ on: 'p9c9-s01-m01' }] },
        })),
      },
      /5 comeback/,
    ],
    ['no ground', { ...spoken, reply: { text: 'Le programme rouvre.', rests_on: [] } }, /0 ground/],
    [
      'a fact that does not exist',
      { ...spoken, reply: { text: 'x', rests_on: [{ on: 'p9c9-s01-m01' }, { on: 'items.7' }] } },
      /no fact « items\.7 »/,
    ],
    [
      'a measure the answer does not rest on',
      { ...spoken, reply: { text: 'x', rests_on: [{ on: 'p1c1-s01-m01' }] } },
      /no support of the answer/,
    ],
    [
      'the same support twice',
      { ...spoken, supports: [...spoken.supports, ...spoken.supports.slice(0, 1)] },
      /a support named twice/,
    ],
    [
      'the same ground twice',
      {
        ...spoken,
        reply: { text: 'x', rests_on: [{ on: 'p9c9-s01-m01' }, { on: 'p9c9-s01-m01' }] },
      },
      /named twice/,
    ],
    [
      'the top reply on a proof alone',
      { ...spoken, reply: { text: 'x', rests_on: [{ on: 'items.0' }] } },
      /rests on no measure/,
    ],
    [
      'a page on a measure',
      { ...spoken, reply: { text: 'x', rests_on: [{ on: 'p9c9-s01-m01', where: 'p. 3' }] } },
      /« where »/,
    ],
    [
      'a comeback without its quotation marks',
      {
        ...spoken,
        comebacks: [
          { heard: 'Et qui paie ?', reply: { text: 'x', rests_on: [{ on: 'items.0' }] } },
          ...(spoken.comebacks?.slice(1) ?? []),
        ],
      },
      /quotation marks/,
    ],
    [
      'a comeback of two sentences',
      {
        ...spoken,
        comebacks: [
          {
            heard: heard('Et qui paie ? Personne.'),
            reply: { text: 'x', rests_on: [{ on: 'items.0' }] },
          },
          ...(spoken.comebacks?.slice(1) ?? []),
        ],
      },
      /one sentence/,
    ],
    [
      'the objection as its own comeback',
      {
        ...spoken,
        comebacks: [
          { heard: spoken.objection, reply: { text: 'x', rests_on: [{ on: 'items.0' }] } },
          ...(spoken.comebacks?.slice(1) ?? []),
        ],
      },
      /the objection itself/,
    ],
    [
      'the same comeback twice',
      {
        ...spoken,
        comebacks: [
          ...(spoken.comebacks?.slice(0, 1) ?? []),
          ...(spoken.comebacks?.slice(0, 1) ?? []),
        ],
      },
      /same comeback twice/,
    ],
    [
      'the same support twice, on a page that is not reworked',
      { ...legacy, supports: [...legacy.supports, ...legacy.supports.slice(0, 1)] },
      /a support named twice/,
    ],
    [
      'a limit on a page that is not reworked',
      {
        ...legacy,
        studies: { lead: 'a', items: [{ text: 'b', limit: 'c' }], close: 'd' },
      },
      /not reworked/,
    ],
    [
      'a short name for a document on a page that is not reworked',
      {
        ...legacy,
        studies: {
          lead: 'a',
          items: [{ text: 'b', source: { url: 'https://example.org/a.pdf', cite: 'title' } }],
          close: 'd',
        },
      },
      /« cite »\), on a page that is not reworked/,
    ],
    [
      'a short name that is none of the two',
      {
        ...spoken,
        studies: {
          lead: 'a',
          items: [{ text: 'b', source: { url: 'https://example.org/a.pdf', cite: 'short' } }],
          close: 'd',
        },
      },
      /items\.0: « cite » is « title » or « both »/,
    ],
    [
      'one document named two ways',
      {
        ...spoken,
        studies: {
          lead: 'a',
          items: [
            { text: 'b', source: { url: 'https://example.org/a.pdf', cite: 'title' } },
            { text: 'c', source: { url: 'https://example.org/a.pdf' } },
          ],
          close: 'd',
        },
      },
      /items\.1: one document named two ways/,
    ],
    [
      'a source under the close of a page that is not reworked',
      {
        ...legacy,
        studies: {
          lead: 'a',
          items: [{ text: 'b' }],
          close: 'd',
          close_rests_on: { on: 'items.0', where: 'p. 9' },
        },
      },
      /a source under the close, on a page that is not reworked/,
    ],
    [
      'a close that quotes and does not say where',
      {
        ...spoken,
        studies: { lead: 'a', items: [{ text: 'b' }], close: `Le rapport dit ${heard('peu')}.` },
      },
      /the close quotes a document and does not say where/,
    ],
    [
      'a close that rests on no fact',
      {
        ...spoken,
        studies: {
          lead: 'a',
          items: [{ text: 'b' }],
          close: 'd',
          close_rests_on: { on: 'items.3', where: 'p. 9' },
        },
      },
      /the close: no fact « items\.3 »/,
    ],
    [
      'a close that rests on a measure',
      {
        ...spoken,
        studies: {
          lead: 'a',
          items: [{ text: 'b' }],
          close: 'd',
          close_rests_on: { on: 'p9c9-s01-m01', where: 'p. 9' },
        },
      },
      /the close: no fact « p9c9-s01-m01 »/,
    ],
    [
      'a close without its own page',
      {
        ...spoken,
        studies: {
          lead: 'a',
          items: [{ text: 'b' }],
          close: `Le rapport dit ${heard('peu')}.`,
          close_rests_on: { on: 'items.0' },
        },
      },
      /the close: its own page/,
    ],
  ];
  // A close that quotes, with the fact whose document it quotes and its own page: no problem.
  assert.deepEqual(
    shapeProblems({
      ...spoken,
      studies: {
        lead: 'a',
        items: [{ text: 'b' }],
        close: `Le rapport dit ${heard('peu')}.`,
        close_rests_on: { on: 'items.0', where: 'p. 9' },
      },
    }),
    [],
  );
  // The same document named the same way, and two documents named each its own way: no problem.
  assert.deepEqual(
    shapeProblems({
      ...spoken,
      studies: {
        lead: 'a',
        items: [
          { text: 'b', source: { url: 'https://example.org/a.pdf', cite: 'title' } },
          { text: 'c', source: { url: 'https://example.org/a.pdf', cite: 'title' } },
          { text: 'e', source: { url: 'https://example.org/b.pdf', cite: 'both' } },
        ],
        close: 'd',
      },
    }),
    [],
  );
  for (const [name, entry, expected] of broken) {
    assert.match(shapeProblems(entry).join(' ; '), expected, name);
  }
});

void test('what is said is short: a reply, a comeback, the text and the block of a reworked page', () => {
  assert.deepEqual(lengthProblems(spoken), []);
  // A page that is not reworked is what it was: nothing is measured on it.
  assert.deepEqual(lengthProblems({ ...legacy, answer: 'Mot. '.repeat(80).trim() }), []);
  const words = (n: number): string => `${'mot '.repeat(n - 1)}mot.`;
  assert.match(
    lengthProblems(withReply('Le programme rouvre trois ponts.')).join(),
    /reply: 1 sentence/,
  );
  assert.match(lengthProblems(withReply('Un. Deux. Trois. Quatre.')).join(), /reply: 4 sentence/);
  assert.match(
    lengthProblems(withReply(`${words(31)} ${words(30)}`)).join(),
    new RegExp(`reply: 61 words, ${String(LIMITS.replyWords)} at most`),
  );
  assert.deepEqual(lengthProblems(withReply(`${words(30)} ${words(30)}`)), []);
  const long: Answer = {
    ...spoken,
    comebacks: [
      {
        heard: heard(words(16).replace('.', ' ?')),
        reply: { text: 'Un. Deux. Trois. Quatre.', rests_on: [{ on: 'items.0' }] },
      },
      ...(spoken.comebacks?.slice(1) ?? []),
    ],
    answer: `${words(20)} ${words(20)} ${words(3)} ${words(3)}`,
    studies: {
      lead: words(20),
      items: [{ text: `${words(20)} ${words(20)} ${words(6)}` }, { text: words(160) }],
      close: words(10),
    },
  };
  const problems = lengthProblems(long).join(' ; ');
  assert.match(problems, /comebacks\.0: 4 sentence/);
  assert.match(problems, /comebacks\.0, as heard: 16 words/);
  assert.match(problems, /answer: 4 sentences/);
  assert.match(problems, /answer: 46 words/);
  assert.match(problems, /items\.0: 3 sentences/);
  assert.match(problems, /items\.0: 46 words/);
  assert.match(problems, /items\.1: 160 words/);
  assert.match(problems, new RegExp(`the block: 236 words, ${String(LIMITS.blockWords)} at most`));
  // The block is counted without its limits (D23.43): 230 words of facts, and two limits under them.
  const facts = {
    lead: words(20),
    items: [
      { text: `${words(20)} ${words(20)}`, limit: words(20) },
      { text: `${words(20)} ${words(20)}`, limit: words(20) },
      { text: `${words(20)} ${words(20)}` },
      { text: `${words(20)} ${words(20)}` },
    ],
    close: words(50),
  };
  const bounded: Answer = { ...spoken, studies: facts };
  assert.deepEqual(lengthProblems(bounded), []);
  const over: Answer = { ...spoken, studies: { ...facts, close: words(51) } };
  assert.match(lengthProblems(over).join(), /the block: 231 words/);
});

void test('a reply speaks in no one’s name, asks nothing, judges no one, and denies nothing of the whole programme', () => {
  const passes = [
    'Des ponts ferment, mais peu. En 2031, 4 % des ponts étaient fermés.',
    'Si : des ponts ferment. Le rapport montre qu’ils sont peu nombreux, pas qu’il n’y en a pas.',
    'C’est exact : le rapport ne mesure ni les tunnels ni les viaducs.',
    'La section ne donne pas de montant : elle fixe la durée des travaux.',
    'La personne qui traverse garde son droit de passage.',
    'Son montant est fixé par la mesure.',
    'Le ton de la mesure est clair.',
    `Les juges ont écrit : «${NB}nous ne saurions y voir une preuve${NB}». Ils ont annulé l’arrêté.`,
  ];
  for (const text of passes) assert.deepEqual(voiceProblems(text), [], text);
  const refused: [string, RegExp][] = [
    ['Nous allons rouvrir les ponts.', /first or the second person/],
    ['On va rouvrir les ponts.', /first or the second person/],
    ['Le programme rouvre les ponts, et l’on sait pourquoi.', /first or the second person/],
    ['J’ai lu la mesure.', /first or the second person/],
    ['Regarde la mesure, tu verras.', /first or the second person/],
    ['Lis la mesure sur ton téléphone.', /first or the second person/],
    ['Et alors ?', /asks a question/],
    ['Le rapport prouve que les ponts tiennent.', /proved/],
    ['C’est démontré par le rapport.', /proved/],
    ['La preuve : le rapport compte peu de fermetures.', /proved/],
    ['C’est faux : la mesure rouvre trois ponts.', /verdict/],
    ['C’est une intox.', /verdict/],
    ['Évidemment, la mesure le dit.', /verdict/],
    ['La mesure ne prévoit pas de montant.', /lacks something/],
    ['Le texte ne parle pas de tunnels.', /lacks something/],
    ['Aucune mesure ne ferme un pont.', /lacks something/],
    ['Ce n’est écrit nulle part.', /lacks something/],
    ['Il n’y a rien dans le programme sur les tunnels.', /lacks something/],
    ['Les tunnels sont absents du texte.', /lacks something/],
    ['Le programme ne ferme pas les ponts.', /whole programme/],
    ['Le programme n’interdit que les péages.', /whole programme/],
  ];
  for (const [text, why] of refused) assert.match(voiceProblems(text).join(' ; '), why, text);
  // What a reply quotes is someone else's: read apart.
  assert.equal(unquoted(`a «${NB}b${NB}» c`).replace(/\s+/g, ' '), 'a c');
});

void test('a reply that rests on a measure says where it is written', () => {
  assert.deepEqual(attributionProblems(spoken), []);
  assert.deepEqual(attributionProblems(legacy), []);
  // « Trois ponts rouvrent » reads as a fact, or as a promise: whose sentence is it?
  assert.deepEqual(
    attributionProblems(withReply('Des ponts ferment, mais peu. Trois ponts rouvrent.')),
    ['reply: rests on a measure and does not say where it is written'],
  );
  // A reply that rests on a proof alone names its source: read by the verifier, not here.
  assert.deepEqual(
    attributionProblems({
      ...spoken,
      comebacks: [
        ...(spoken.comebacks?.slice(0, 1) ?? []),
        {
          heard: heard('Et qui paie ?'),
          reply: { text: 'Peu de ponts ferment.', rests_on: [{ on: 'items.1' }] },
        },
      ],
    }),
    [],
  );
});

void test('sentences are counted as the voice gate counts them', () => {
  assert.equal(saidSentences('Si : des ponts ferment. Le rapport en compte peu.').length, 2);
  assert.equal(saidSentences(`Les auteurs écrivent : «${NB}prudence.${NB}»`).length, 1);
  assert.equal(saidSentences('En 2031, 0,2 % des ponts ; en 2032, 0,3 %.').length, 1);
});
