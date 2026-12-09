/**
 * The figures of what is said, held to what each reply designates (scripts/figures.ts;
 * PLAN-QUOI-DIRE §5, D23.2).
 *
 * Every measure, every fact and every document here is INVENTED: no word of the programme, no
 * figure of a real document. The texts of the site are held by scripts/editorial.test.ts.
 *
 * Run: npx tsx --test scripts/figures.test.ts
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  FLEETING_DAYS,
  figures,
  isFleeting,
  lineProblems,
  pagesShown,
  quotations,
  spokenProblems,
  writes,
  yearsOf,
  type Excerpt,
  type Sourced,
} from './figures.js';

const NB = String.fromCodePoint(0xa0);
const heard = (text: string): string => `«${NB}${text}${NB}»`;
const URL_A = 'https://example.org/rapport-ponts.pdf';
const URL_B = 'https://example.org/comptage-mensuel.pdf';

/** The book, invented: what the machine that holds it would read. */
const BOOK = new Map([
  ['p9c9-s01-m01', 'Rouvrir trois ponts fermés et garantir le passage à tous les piétons.'],
  ['p9c9-s01-m02', 'Financer les travaux par une taxe de 2 % sur les péages.'],
]);

const entry: Sourced = {
  objection: heard('Les ponts vont tous fermer'),
  answer: 'Le programme rouvre trois ponts. Il nomme une recette.',
  supports: [{ id: 'p9c9-s01-m01' }, { id: 'p9c9-s01-m02' }],
  reply: {
    text: 'Des ponts ferment, mais peu : en 2031, 4 % des ponts étaient fermés. Le programme rouvre trois ponts.',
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
        text: 'La mesure nomme une recette : une taxe de 2 % sur les péages.',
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
        source: { url: URL_A },
      },
      { text: 'Au 1er novembre 2032, 3 % l’étaient.', source: { url: URL_B } },
    ],
    close: 'Les auteurs appellent à la prudence.',
  },
};

const records: Excerpt[] = [
  {
    for: 'items.0',
    url: URL_A,
    where: 'p. 3',
    excerpt: 'En 2031, 4 % des ponts routiers du pays étaient fermés à la circulation.',
    consulted_on: '2032-12-01',
  },
  {
    for: 'items.1',
    url: URL_B,
    where: 'p. 1',
    excerpt: 'Au 1er novembre 2032, 3 % des ponts routiers étaient fermés.',
    consulted_on: '2032-12-01',
    recheck_on: '2032-12-31',
  },
];

/** The entry with another reply at the top. */
const saying = (text: string, on: string[] = ['p9c9-s01-m01', 'items.0']): Sourced => ({
  ...entry,
  reply: { text, rests_on: on.map((ground) => ({ on: ground })) },
});
const problemsOf = (candidate: Sourced, recs = records, book: typeof BOOK | null = BOOK): string =>
  spokenProblems(candidate, recs, book).problems.join(' ; ');

void test('a figure is read whole, a year is a year, a word is a whole word', () => {
  assert.deepEqual(figures(`144,3 % pour 1${NB}069 mesures`), ['144,3', '1069']);
  // A space inside a figure is a thousands separator, and nothing else. The row of a table — a
  // year and its three columns — is four figures: read as one, it held none of its cells (lot 3).
  assert.deepEqual(figures('1995 2 636 1 446 7,3'), ['1995', '2636', '1446', '7,3']);
  assert.deepEqual(figures('en 2019 89 724 années, soit 1 234 567,5'), [
    '2019',
    '89724',
    '1234567,5',
  ]);
  // Four digits after a space are no group of thousands; two numbers apart are never one decimal.
  assert.deepEqual(figures('12 3456 et 7 12'), ['12', '3456', '7', '12']);
  assert.ok(!figures('144 détenus et 3 places').includes('144,3'));
  // What no reader of a flattened row can tell apart stays one figure: the cell is held elsewhere.
  assert.deepEqual(figures('2024 1 962 600 2,2'), ['2024', '1962600', '2,2']);
  assert.deepEqual(yearsOf(`En 2017, puis en 2031 : 2${NB}017 ponts et 20171 câbles.`), [
    '2017',
    '2031',
  ]);
  assert.ok(writes('La moitié des ponts', 'moitié'));
  assert.ok(!writes('Les moitiés', 'moitié'));
  assert.ok(writes('Deux ponts', 'deux'));
  assert.deepEqual(quotations(`Ils écrivent «${NB}c'est rare${NB}».`), ['c’est rare']);
});

void test('each figure of a reply is written in a ground the reply designates', () => {
  // As written: the fact holds the year and the share, the measure holds « trois ».
  assert.equal(problemsOf(entry), '');
  // A figure no ground writes; a number in words; a word of quantity; a word of share.
  assert.match(
    problemsOf(saying('Le programme rouvre trois ponts. En 2031, 5 % étaient fermés.')),
    /reply: 5 is written in no ground/,
  );
  assert.match(
    problemsOf(saying('Le programme rouvre quatre ponts. Il nomme une recette.')),
    /« quatre » is written in no ground/,
  );
  assert.match(
    problemsOf(saying('Le programme rouvre la moitié des ponts. Il nomme une recette.')),
    /« moitié »/,
  );
  assert.match(
    problemsOf(saying('Le programme rouvre la plupart des ponts. Il nomme une recette.')),
    /« plupart »/,
  );
  // A figure that another measure of the answer writes, and that this reply does not designate.
  assert.match(
    problemsOf(saying('Le programme rouvre trois ponts. Il taxe les péages à 2 %.')),
    /reply: 2 is written in no ground/,
  );
  assert.equal(
    problemsOf(
      saying('Le programme rouvre trois ponts. Il taxe les péages à 2 %.', [
        'p9c9-s01-m01',
        'p9c9-s01-m02',
      ]),
    ),
    '',
  );
  // The excerpt holds what the fact does not write: « routiers » is no figure, « 4 » is in both.
  assert.equal(
    problemsOf(saying('En 2031, 4 % des ponts étaient fermés. Le programme en rouvre trois.')),
    '',
  );
});

void test('a universal is said only where a ground writes it', () => {
  // « tous les piétons » is the measure's word.
  assert.equal(
    problemsOf(
      saying('Le programme garantit le passage à tous les piétons. Il rouvre trois ponts.'),
    ),
    '',
  );
  assert.match(
    problemsOf(saying('Le programme rouvre trois ponts. Aucun pont ne ferme.')),
    /« aucun » is written in no ground/,
  );
  assert.match(
    problemsOf(saying('Le programme rouvre trois ponts. Personne ne paie.')),
    /« personne ne »/,
  );
  assert.match(
    problemsOf(saying('Le programme rouvre trois ponts. Les ponts ne ferment jamais.')),
    /« jamais »/,
  );
  assert.match(
    problemsOf(saying('Le programme rouvre uniquement trois ponts. Il nomme une recette.')),
    /« uniquement »/,
  );
  // « personne » the noun is no universal.
  assert.equal(
    problemsOf(saying('Le programme rouvre trois ponts. Chaque personne garde son passage.')),
    '',
  );
  // What comes back is someone else's sentence: its universal is the point of the comeback.
  assert.equal(problemsOf(entry), '');
  assert.ok(/aucun/.test(entry.comebacks?.[0]?.heard ?? ''));
});

void test('a comeback puts on the page no figure that the reply under it cannot source', () => {
  const pushed: Sourced = {
    ...entry,
    comebacks: [
      {
        heard: heard('Il y a 900 ponts fermés !'),
        reply: { text: 'Le rapport en compte peu.', rests_on: [{ on: 'items.0' }] },
      },
      ...(entry.comebacks?.slice(1) ?? []),
    ],
  };
  assert.match(problemsOf(pushed), /comebacks\.0, as heard: 900 is written in no ground/);
  // A figure its reply's ground writes may be thrown back.
  const thrown: Sourced = {
    ...entry,
    comebacks: [
      {
        heard: heard('4 %, c’est déjà trop.'),
        reply: {
          text: 'Le rapport compte 4 % de ponts fermés en 2031.',
          rests_on: [{ on: 'items.0' }],
        },
      },
      ...(entry.comebacks?.slice(1) ?? []),
    ],
  };
  assert.equal(problemsOf(thrown), '');
});

void test('a figure taken from a dated sentence keeps its year', () => {
  assert.match(
    problemsOf(
      saying(
        'Des ponts ferment, mais peu : 4 % des ponts étaient fermés. Le programme rouvre trois ponts.',
      ),
    ),
    /reply: 4 said without the year of its fact \(2031\)/,
  );
  // The year in another sentence does not date the figure.
  assert.match(
    problemsOf(
      saying(
        'Le rapport date de 2031. Il compte 4 % de ponts fermés. Le programme rouvre trois ponts.',
      ),
    ),
    /said without the year/,
  );
});

void test('a figure of a series about to be published again is shown under its fact, never said', () => {
  assert.equal(isFleeting({ consulted_on: '2032-12-01', recheck_on: '2032-12-31' }), true);
  assert.equal(isFleeting({ consulted_on: '2032-12-01', recheck_on: '2033-06-01' }), false);
  assert.equal(isFleeting({ consulted_on: '2032-12-01' }), false);
  assert.equal(FLEETING_DAYS, 60);
  assert.match(
    problemsOf(
      saying(
        'Au 1er novembre 2032, 3 % des ponts étaient fermés. Le programme rouvre trois ponts.',
        ['p9c9-s01-m01', 'items.1'],
      ),
    ),
    /reply: 3 comes from a series about to be published again/,
  );
  // The same fact, from a document that does not change.
  const lasting = records.map(({ for: part, url, where, excerpt, consulted_on }) => ({
    for: part,
    url,
    where,
    excerpt,
    consulted_on,
  }));
  assert.equal(
    problemsOf(
      saying(
        'Au 1er novembre 2032, 3 % des ponts étaient fermés. Le programme rouvre trois ponts.',
        ['p9c9-s01-m01', 'items.1'],
      ),
      lasting,
    ),
    '',
  );
});

void test('what a reply says of a document beyond its fact has its own attested excerpt', () => {
  const tunnels = {
    heard: heard('Et les tunnels ?'),
    reply: {
      text: `Le rapport écrit que les tunnels «${NB}ne sont pas comptés${NB}». Il compte 12 tunnels fermés en 2031.`,
      rests_on: [{ on: 'items.0', where: 'p. 17' }],
    },
  };
  const others = entry.comebacks?.slice(1) ?? [];
  const more: Sourced = { ...entry, comebacks: [tunnels, ...others] };
  // Nothing attested for the reply: the quotation, the figure and the page are held by nothing.
  const bare = problemsOf(more);
  assert.match(bare, /comebacks\.0: « p\. 17 » is the page of no excerpt attested for it/);
  assert.match(bare, /comebacks\.0: 12 is written in no ground/);
  assert.match(bare, /comebacks\.0: « ne sont pas comptés » is in no fact or excerpt/);
  const own: Excerpt = {
    for: 'comebacks.0',
    url: URL_A,
    where: 'p. 17',
    excerpt: 'Les tunnels ne sont pas comptés dans ce rapport ; 12 tunnels étaient fermés en 2031.',
    consulted_on: '2032-12-01',
  };
  assert.equal(problemsOf(more, [...records, own]), '');
  // An excerpt of a document that none of its facts cites is no ground.
  assert.match(
    problemsOf(more, [...records, { ...own, url: 'https://example.org/autre.pdf' }]),
    /an excerpt of a document none of its facts cites/,
  );
  // Two things said of one document: one link shows both pages, and each is held the same way.
  const both = { ...tunnels.reply, rests_on: [{ on: 'items.0', where: 'p. 3 et 17' }] };
  const twoPages: Sourced = { ...entry, comebacks: [{ ...tunnels, reply: both }, ...others] };
  const half = problemsOf(twoPages, [...records, own]);
  assert.match(half, /comebacks\.0: « p\. 3 » is the page of no excerpt attested for it/);
  assert.doesNotMatch(half, /« p\. 17 » is the page/);
  const other: Excerpt = { ...own, where: 'p. 3', excerpt: 'Ce rapport compte les ponts fermés.' };
  assert.equal(problemsOf(twoPages, [...records, own, other]), '');
});

void test('the source line under a close names the document and the pages it is read on', () => {
  const closed = (where: string): Sourced => ({
    ...entry,
    studies: {
      lead: entry.studies?.lead ?? '',
      items: entry.studies?.items ?? [],
      close: `Le rapport juge ces fermetures ${heard('peu nombreuses')}.`,
      close_rests_on: { on: 'items.0', where },
    },
  });
  const quoted: Excerpt = {
    for: 'close',
    url: URL_A,
    where: 'p. 21',
    excerpt: 'Ces fermetures restent peu nombreuses.',
    consulted_on: '2032-12-01',
  };
  // The page under the close is the page of an excerpt attested for the close, in that document.
  assert.equal(problemsOf(closed('p. 21'), [...records, quoted]), '');
  assert.match(
    problemsOf(closed('p. 22'), [...records, quoted]),
    /close: « p\. 22 » is the page of no excerpt attested for it/,
  );
  assert.match(
    problemsOf(closed('p. 21 et 22'), [...records, quoted]),
    /close: « p\. 22 » is the page of no excerpt attested for it/,
  );
  // Nothing of the close is read in another document than the one its line names.
  assert.match(
    problemsOf(closed('p. 21'), [...records, quoted, { ...quoted, url: URL_B }]),
    /close: an excerpt of another document than its line names/,
  );
});

void test('the places a ground shows are read one by one, and only pages are split', () => {
  assert.deepEqual(pagesShown('p. 17'), ['p. 17']);
  assert.deepEqual(pagesShown('p. 1 et 5'), ['p. 1', 'p. 5']);
  assert.deepEqual(pagesShown('p. 3, 9 et 17'), ['p. 3', 'p. 9', 'p. 17']);
  // A range is one place, and so is anything that is no list of pages.
  assert.deepEqual(pagesShown('p. 3 à 6'), ['p. 3 à 6']);
  assert.deepEqual(pagesShown('considérants 38, 40 et 47'), ['considérants 38, 40 et 47']);
  assert.deepEqual(pagesShown('compte rendu n° 11, 8 avril 2031'), [
    'compte rendu n° 11, 8 avril 2031',
  ]);
});

void test('a limit states nothing of its own', () => {
  const limited = (limit: string): Sourced => ({
    ...entry,
    studies: {
      lead: 'a',
      close: 'b',
      items: [{ text: 'En 2031, 4 % des ponts étaient fermés.', limit, source: { url: URL_A } }],
    },
    comebacks: (entry.comebacks ?? []).map((comeback) => ({
      ...comeback,
      reply: {
        ...comeback.reply,
        rests_on: comeback.reply.rests_on.filter((g) => g.on !== 'items.1'),
      },
    })),
  });
  assert.equal(problemsOf(limited('Le rapport ne compte que les ponts routiers.')), '');
  assert.equal(problemsOf(limited('Ces 4 % ne comptent que les ponts routiers.')), '');
  assert.match(
    problemsOf(limited('Sur 900 ponts routiers seulement.')),
    /items\.0, limit: 900 is not in its fact/,
  );
  assert.match(
    problemsOf(limited('La moitié des ponts sont des ponts routiers.')),
    /limit: « moitié »/,
  );
  assert.match(
    problemsOf(limited(`Le rapport parle de «${NB}ponts de fortune${NB}».`)),
    /limit: « ponts de fortune » is in no excerpt of its fact/,
  );
  assert.equal(
    problemsOf(limited(`Le rapport compte les «${NB}ponts routiers du pays${NB}».`)),
    '',
  );
});

void test('where the book is not on the machine, what only it can hold is listed, not judged', () => {
  const check = spokenProblems(entry, records, null);
  assert.deepEqual(check.problems, []);
  // « trois » and « 2 » are the measures': the public texts hold neither.
  assert.deepEqual(check.fromBook.sort(), ['comebacks.1: 2', 'reply: « trois »']);
  // With the book, nothing is left to attest.
  assert.deepEqual(spokenProblems(entry, records, BOOK).fromBook, []);
  // A reply that rests on proofs alone is judged everywhere.
  const proofOnly: Sourced = {
    ...entry,
    comebacks: [
      {
        heard: heard('Donc aucun pont ne ferme ?'),
        reply: { text: 'Si : 9 % des ponts ferment.', rests_on: [{ on: 'items.0' }] },
      },
      ...(entry.comebacks?.slice(1) ?? []),
    ],
  };
  assert.match(
    spokenProblems(proofOnly, records, null).problems.join(),
    /comebacks\.0: 9 is written in no ground/,
  );
  // The book lacks a measure the reply designates.
  assert.match(
    spokenProblems(
      entry,
      records,
      new Map([['p9c9-s01-m01', BOOK.get('p9c9-s01-m01') ?? '']]),
    ).problems.join(),
    /the book has no « p9c9-s01-m02 »/,
  );
});

void test('a line alone: public first, the book otherwise', () => {
  const held = {
    shown: [{ text: 'En 2031, 4 % des ponts.', fleeting: false }],
    book: ['trois ponts'],
    measures: true,
  };
  assert.deepEqual(lineProblems('En 2031, 4 % et trois ponts.', held), {
    problems: [],
    fromBook: [],
  });
  assert.deepEqual(lineProblems('Six ponts.', held).problems, [
    '« six » is written in no ground the line rests on',
  ]);
});
