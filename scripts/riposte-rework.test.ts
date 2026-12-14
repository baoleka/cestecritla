/**
 * Nothing of yesterday's pages disappears in silence (scripts/riposte-rework.ts,
 * eval/riposte-rework.json; PLAN-QUOI-DIRE §5 and §6.6 — 14-risques.md R80).
 *
 *   the ledger    holds one row per sentence of « Ce que dit le texte », of « ne pas dire » and of
 *                 the blocks of proofs as the site served them on the day it was frozen, and those
 *                 sentences are not retouched: their fingerprint says so;
 *   as served     an answer that is not reworked yet says today what its rows say — or what a
 *                 correction decided by the editor made of them;
 *   reworked      an answer that says what to say has no row without a destination, each
 *                 destination exists on its page, and what has no sentence of its own any more —
 *                 a rule of writing, the order of the reply, a withdrawal — says why;
 *   withdrawn     an answer the editor took off the site keeps its rows: the ledger still says
 *                 what was served that day, and which decision ended it.
 *
 * Run: npx tsx --test scripts/riposte-rework.test.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isSpoken, type Answer } from '../src/lib/replies.js';
import { parisDay } from './launch.js';
import {
  LEDGER_PATH,
  destinationProblems,
  frozenSha256,
  partOfRow,
  rowsOf,
  servedProblems,
  wholeSentences,
  type Ledger,
  type Row,
} from './riposte-rework.js';

const NB = String.fromCodePoint(0xa0);
const ledger = JSON.parse(readFileSync(LEDGER_PATH, 'utf8')) as Ledger;
const answers = (
  JSON.parse(readFileSync('data/2026/riposte.json', 'utf8')) as {
    entries: (Answer & { id: string })[];
  }
).entries;
/**
 * Answers the site did not serve on the day the ledger was frozen: they have no sentence of
 * yesterday, so no row — a closed list, each with the editor's decision that brought it. The
 * ledger itself is not retouched (« frozen once »).
 */
const BORN_AFTER_FREEZE: Readonly<Record<string, string>> = { 'rip-30': 'D23.79' };
/**
 * Answers the site served that day and no longer has — a closed list, each with the editor's
 * decision that withdrew it. Their rows stay: what was served is not rewritten.
 */
const WITHDRAWN_SINCE: Readonly<Record<string, string>> = { 'rip-28': 'D23.93' };
const served = answers.filter((entry) => !(entry.id in BORN_AFTER_FREEZE));

void test('the ledger holds the sentences that were served, frozen once', () => {
  const { meta, entries } = ledger;
  assert.match(meta.frozen_on, /^\d{4}-\d{2}-\d{2}$/);
  assert.ok(meta.frozen_on <= parisDay(), 'frozen on a day to come');
  assert.match(meta.served_at, /^[0-9a-f]{7,40}$/);
  // Who writes the rework: named, so that the verifier of a reworked answer is another model.
  assert.ok(meta.written_by.length > 0, 'who writes the rework?');
  for (const model of meta.written_by) assert.match(model, /^claude-[a-z]+-\d+-\d+$/);
  // A frozen sentence is not retouched: where it went is written beside it, never over it.
  assert.equal(
    frozenSha256(entries),
    meta.frozen_sha256,
    'a frozen sentence or its identifier changed: the ledger is what the site served that day',
  );
  // Every answer served that day, in the order of the file, and no other — but those withdrawn.
  assert.deepEqual(
    Object.keys(entries).filter((id) => !(id in WITHDRAWN_SINCE)),
    served.map((entry) => entry.id),
  );
  // An answer born after the freeze exists, is written in the form that says what to say, and
  // was brought by a decision of the editor.
  const decisions = readFileSync('docs/discovery/decisions.md', 'utf8');
  for (const [id, decision] of Object.entries(BORN_AFTER_FREEZE)) {
    const entry = answers.find((candidate) => candidate.id === id);
    assert.ok(entry !== undefined, `${id}: born after the freeze, and no such answer`);
    assert.ok(isSpoken(entry), `${id}: a new answer says what to say`);
    assert.ok(
      decisions.split('\n').some((line) => line.startsWith(`| ${decision} |`) && line.includes(id)),
      `${id}: no row ${decision} in decisions.md that names it`,
    );
  }
  // A withdrawn answer has its rows, has no page, and was withdrawn by a decision of the editor.
  for (const [id, decision] of Object.entries(WITHDRAWN_SINCE)) {
    assert.ok((entries[id] ?? []).length > 0, `${id}: withdrawn, and no row of what it said`);
    assert.ok(!answers.some((entry) => entry.id === id), `${id}: withdrawn, and still an answer`);
    assert.ok(
      decisions
        .split('\n')
        .some(
          (line) =>
            line.startsWith(`| ${decision} |`) &&
            line.includes(id) &&
            line.includes('DÉCISION (utilisateur)'),
        ),
      `${id}: no decision ${decision} of the editor that names it`,
    );
  }
  let rows = 0;
  for (const [id, list] of Object.entries(entries)) {
    const seen = new Set<string>();
    for (const row of list) {
      assert.match(
        row.from,
        /^(?:answer|avoid|studies\.lead|studies\.items\.\d+|studies\.close)\.[1-9]\d*$/,
        `${id}: « ${row.from} »`,
      );
      assert.ok(!seen.has(row.from), `${id}: « ${row.from} » twice`);
      seen.add(row.from);
      assert.ok(row.text.trim() === row.text && row.text.length > 0, `${id} ${row.from}: empty`);
      if (row.corrected !== undefined) {
        assert.match(row.corrected.on, /^\d{4}-\d{2}-\d{2}$/, `${id} ${row.from}: corrected when?`);
        assert.ok(
          row.corrected.on >= meta.frozen_on,
          `${id} ${row.from}: corrected before the freeze`,
        );
      }
      rows += 1;
    }
    // Every answer had something to say, and something not to say.
    assert.ok(
      list.some((row) => partOfRow(row) === 'answer'),
      `${id}: no row of its answer`,
    );
    assert.ok(
      list.some((row) => partOfRow(row) === 'avoid'),
      `${id}: no row of « ne pas dire »`,
    );
  }
  // « 0 rows » is no success: 358 sentences were frozen on 8/12/2026.
  assert.ok(rows >= 358, `${String(rows)} row(s)`);
});

void test('an answer that is not reworked yet says what its rows say', () => {
  let held = 0;
  for (const entry of answers.filter((candidate) => !isSpoken(candidate))) {
    assert.deepEqual(
      servedProblems(entry, ledger.entries[entry.id] ?? []),
      [],
      `${entry.id}: a page that is not reworked changed — a correction is the editor's, and is written on its row`,
    );
    held += 1;
  }
  assert.ok(held + answers.filter(isSpoken).length === answers.length);
});

void test('a reworked answer has no sentence of yesterday without a destination', () => {
  for (const entry of served.filter(isSpoken)) {
    const rows = ledger.entries[entry.id] ?? [];
    assert.ok(rows.length > 0, `${entry.id}: no row`);
    const problems = rows.flatMap((row) => destinationProblems(row, entry));
    assert.deepEqual(problems, [], `${entry.id}: where did these sentences go?`);
  }
});

// What follows is held on INVENTED answers: no word of the programme.
const legacy: Answer = {
  objection: `«${NB}Les ponts vont tous fermer${NB}»`,
  answer: 'Le programme rouvre trois ponts. Il nomme une recette.',
  avoid: `Ne pas dire «${NB}aucun pont ne ferme.${NB}» Ne pas avancer de coût : la mesure n'en donne pas.`,
  supports: [{ id: 'p9c9-s01-m01' }],
  studies: {
    lead: 'Le rapport ne constate pas de fermeture massive.',
    items: [
      { text: 'En 2031, 4 % des ponts étaient fermés. Le rapport compte les ponts routiers.' },
    ],
    close: 'Les auteurs appellent à la prudence.',
  },
};
const spoken: Answer = {
  objection: legacy.objection,
  answer: 'Le programme rouvre trois ponts.',
  supports: legacy.supports,
  reply: { text: 'Le programme rouvre trois ponts.', rests_on: [{ on: 'p9c9-s01-m01' }] },
  comebacks: [
    {
      heard: `«${NB}Et qui paie ?${NB}»`,
      reply: { text: 'La mesure le dit.', rests_on: [{ on: 'p9c9-s01-m01' }] },
    },
    {
      heard: `«${NB}Et les tunnels ?${NB}»`,
      reply: { text: 'La mesure le dit.', rests_on: [{ on: 'p9c9-s01-m01' }] },
    },
  ],
  studies: {
    lead: 'Le rapport ne constate pas de fermeture massive.',
    items: [
      {
        text: 'En 2031, 4 % des ponts étaient fermés.',
        limit: 'Le rapport compte les ponts routiers.',
      },
    ],
    close: 'Les auteurs appellent à la prudence.',
  },
};

void test('a text is cut into whole sentences, and joined they are the text', () => {
  assert.deepEqual(wholeSentences(legacy.avoid ?? ''), [
    `Ne pas dire «${NB}aucun pont ne ferme.${NB}»`,
    "Ne pas avancer de coût : la mesure n'en donne pas.",
  ]);
  assert.deepEqual(wholeSentences('Un. Deux ! Trois ? Quatre…'), [
    'Un.',
    'Deux !',
    'Trois ?',
    'Quatre…',
  ]);
  assert.deepEqual(wholeSentences('En 2031, 0,2 % des ponts ; en 2032, 0,3 %.'), [
    'En 2031, 0,2 % des ponts ; en 2032, 0,3 %.',
  ]);
  assert.deepEqual(wholeSentences('Sans point final'), ['Sans point final']);
  // Cut where the voice gate cuts, an abbreviation too: none of the 358 sentences frozen on
  // 8/12/2026 has one, and joined the pieces are the text all the same.
  assert.equal(wholeSentences('Voir p. 3 du rapport.').join(' '), 'Voir p. 3 du rapport.');
  const rows = rowsOf(legacy);
  assert.deepEqual(
    rows.map((row) => row.from),
    [
      'answer.1',
      'answer.2',
      'avoid.1',
      'avoid.2',
      'studies.lead.1',
      'studies.items.0.1',
      'studies.items.0.2',
      'studies.close.1',
    ],
  );
  assert.deepEqual(servedProblems(legacy, rows), []);
});

void test('a page that is not reworked does not change in silence', () => {
  const rows = rowsOf(legacy);
  const retouched: Answer = {
    ...legacy,
    answer: 'Le programme rouvre quatre ponts. Il nomme une recette.',
  };
  assert.deepEqual(servedProblems(retouched, rows), [
    'answer: changed since it was frozen, and no row says so',
  ]);
  // A correction the editor decided is written on its row, with its day.
  const corrected = rows.map((row): Row =>
    row.from === 'answer.1'
      ? { ...row, corrected: { on: '2031-01-02', text: 'Le programme rouvre quatre ponts.' } }
      : row,
  );
  assert.deepEqual(servedProblems(retouched, corrected), []);
  // A sentence withdrawn by such a decision keeps its row.
  const withdrawn = rows.map((row): Row =>
    row.from === 'answer.2' ? { ...row, corrected: { on: '2031-01-02', text: '' } } : row,
  );
  assert.deepEqual(
    servedProblems({ ...legacy, answer: 'Le programme rouvre trois ponts.' }, withdrawn),
    [],
  );
  // A destination is written when the page is reworked, not before.
  assert.match(
    servedProblems(
      legacy,
      rows.map((row, i): Row => (i === 0 ? { ...row, to: 'reply' } : row)),
    ).join(),
    /a destination, on a page that is not reworked/,
  );
});

void test('each destination exists on the reworked page, and a withdrawal says why', () => {
  const row = (to?: string, why?: string): Row => ({
    from: 'avoid.1',
    text: 'x',
    ...(to === undefined ? {} : { to }),
    ...(why === undefined ? {} : { why }),
  });
  for (const to of [
    'reply',
    'answer',
    'comebacks.0',
    'comebacks.1',
    'studies.lead',
    'studies.items.0',
    'studies.items.0.limit',
    'studies.close',
  ]) {
    assert.deepEqual(destinationProblems(row(to), spoken), [], to);
  }
  assert.deepEqual(destinationProblems(row(), spoken), ['avoid.1: no destination']);
  assert.match(
    destinationProblems(row('comebacks.2'), spoken).join(),
    /no « comebacks\.2 » on the page/,
  );
  assert.match(
    destinationProblems(row('studies.items.1'), spoken).join(),
    /no « studies\.items\.1 »/,
  );
  assert.match(destinationProblems(row('elsewhere'), spoken).join(), /is no destination/);
  const noLimit: Answer = {
    ...spoken,
    studies: { lead: 'a', items: [{ text: 'b' }], close: 'c' },
  };
  assert.match(destinationProblems(row('studies.items.0.limit'), noLimit).join(), /has no limit/);
  const noBlock = Object.fromEntries(
    Object.entries(spoken).filter(([name]) => name !== 'studies'),
  ) as unknown as Answer;
  assert.match(destinationProblems(row('studies.close'), noBlock).join(), /no block/);
  // What has no sentence of its own any more says why — in more than a word.
  for (const to of ['rule', 'order', 'dropped']) {
    assert.match(destinationProblems(row(to), spoken).join(), /without its reason/, to);
    assert.match(destinationProblems(row(to, 'oui'), spoken).join(), /without its reason/, to);
    assert.deepEqual(
      destinationProblems(row(to, 'La consigne d’ordre devient l’ordre de la réponse.'), spoken),
      [],
    );
  }
});
