/**
 * What is said, read in the book: the half of the figures gate that only the machine holding the
 * text can play (scripts/riposte-book.ts; PLAN-QUOI-DIRE §5, D23.2, D23.5).
 *
 * Every measure here is INVENTED: no word of the programme.
 *
 * Run: npx tsx --test scripts/riposte-book.test.ts
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  OPENED_PARAGRAPHS,
  OPENED_SECTIONS,
  bookProblems,
  sectionOf,
  unopened,
} from './riposte-book.js';

const NB = String.fromCodePoint(0xa0);
const BOOK = new Map([
  ['p9c9-s01-m01', 'Rouvrir trois ponts fermés.'],
  ['p9c9-s01-m02', 'Financer les travaux par une taxe de 2 % sur les péages.'],
]);
const entry = {
  id: 'rip-99',
  objection: `«${NB}Les ponts vont tous fermer${NB}»`,
  answer: 'Le programme rouvre trois ponts. Il les finance par une taxe de 2 % sur les péages.',
  supports: [{ id: 'p9c9-s01-m01' }, { id: 'p9c9-s01-m02' }],
  reply: {
    text: 'Le programme rouvre trois ponts. Il nomme une recette.',
    rests_on: [{ on: 'p9c9-s01-m01' }],
  },
  comebacks: [
    {
      heard: `«${NB}Et qui paie ?${NB}»`,
      reply: {
        text: 'La mesure nomme une taxe de 2 % sur les péages.',
        rests_on: [{ on: 'p9c9-s01-m02' }],
      },
    },
    {
      heard: `«${NB}Et les tunnels ?${NB}»`,
      reply: { text: 'La mesure porte sur les ponts.', rests_on: [{ on: 'p9c9-s01-m01' }] },
    },
  ],
};

void test('a section is named by the first two parts of a measure’s identifier', () => {
  assert.equal(sectionOf('p2c2-s02-m03'), 'p2c2-s02');
  assert.equal(sectionOf('p2c2-s02-m03.s1'), 'p2c2-s02');
  assert.equal(sectionOf('p3c1-s07-k01'), 'p3c1-s07');
  // The thirty-four sections of D23.5, the two of D23.53, those of D23.86 and D23.87, each once.
  assert.equal(OPENED_SECTIONS.length, 38);
  assert.equal(new Set(OPENED_SECTIONS).size, 38);
  for (const section of OPENED_SECTIONS) assert.match(section, /^p[1-6]c\d-s\d{2}$/);
  assert.deepEqual(unopened({ supports: [{ id: 'p2c2-s02-m03' }, { id: 'p3c1-s07-k01' }] }), []);
  // A support of another section is asked of the editor before that section is opened.
  assert.deepEqual(unopened({ supports: [{ id: 'p2c2-s02-m03' }, { id: 'p4c1-s01-m02' }] }), [
    'p4c1-s01-m02',
  ]);
  // One paragraph of a chapter's own introduction, for « europe » (D23.37) — that one, no other.
  assert.deepEqual(OPENED_PARAGRAPHS, ['p6c1-p04']);
  assert.deepEqual(unopened({ supports: [{ id: 'p6c1-p04' }, { id: 'p6c1-s02-m01' }] }), []);
  assert.deepEqual(unopened({ supports: [{ id: 'p6c1-p03' }, { id: 'p6c1-s02-m01' }] }), [
    'p6c1-p03',
  ]);
});

void test('each figure said, and each figure of « Ce que dit le texte », is in a measure', () => {
  assert.deepEqual(bookProblems(entry, [], BOOK), []);
  // A figure the designated measure does not write, though another measure of the answer does.
  const crossed = {
    ...entry,
    reply: {
      text: 'Le programme rouvre trois ponts, par une taxe de 2 %.',
      rests_on: [{ on: 'p9c9-s01-m01' }],
    },
  };
  assert.deepEqual(bookProblems(crossed, [], BOOK), [
    'reply: 2 is written in no ground the line rests on',
  ]);
  // « Ce que dit le texte » is held to all the measures of the answer.
  assert.deepEqual(
    bookProblems(
      { ...entry, answer: 'Le programme rouvre quatre ponts, pour 5 % de plus.' },
      [],
      BOOK,
    ),
    [
      'answer: 5 is written in none of its measures',
      'answer: « quatre » is written in none of its measures',
    ],
  );
  // A measure the book does not hold.
  assert.match(
    bookProblems(entry, [], new Map([['p9c9-s01-m01', 'Rouvrir trois ponts fermés.']])).join(' ; '),
    /the book has no « p9c9-s01-m02 »/,
  );
});
