/**
 * The recall of the proofs that belong to a series (scripts/riposte-recall.ts): on its day, one
 * reminder; a dated document is never recalled. Nothing here depends on today's date, so the test
 * never turns red on its own.
 *
 * Run: npx tsx --test scripts/riposte-recall.test.ts
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { dueProofs, reminderAt, saidOn, type SourcesFile } from './riposte-recall.js';

const FILE: SourcesFile = {
  entries: {
    'rip-20': [
      {
        for: 'items.0',
        url: 'https://www.justice.gouv.fr/mesure-mensuelle',
        where: 'au 1er novembre 2026',
        consulted_on: '2026-12-07',
        recheck_on: '2027-01-05',
      },
      {
        for: 'items.1',
        url: 'https://www.ccomptes.fr/rapport-2023.pdf',
        where: 'p. 37',
        consulted_on: '2026-12-07',
      },
    ],
    'rip-18': [
      {
        for: 'items.1',
        url: 'https://www.securite-sociale.fr/hcfips-note-2026.pdf',
        where: 'synthèse, p. 1',
        consulted_on: '2026-12-07',
        recheck_on: '2027-01-20',
      },
    ],
  },
};

void test('an excerpt of a series is due on its day, and not a second before', () => {
  assert.deepEqual(dueProofs(FILE, new Date('2027-01-04T23:59:59Z')), []);
  assert.equal(reminderAt(FILE, new Date('2027-01-04T23:59:59Z')), null);
  assert.deepEqual(
    dueProofs(FILE, new Date('2027-01-05T00:00:00Z')).map((proof) => [proof.id, proof.for]),
    [['rip-20', 'items.0']],
  );
  // A dated document — no recheck_on — is never recalled, whatever the day.
  assert.deepEqual(
    dueProofs(FILE, new Date('2030-01-01T00:00:00Z')).map((proof) => [proof.id, proof.due_on]),
    [
      ['rip-20', '2027-01-05'],
      ['rip-18', '2027-01-20'],
    ],
  );
});

void test('one reminder per due day: its title names the latest day and the answers, its text every excerpt', () => {
  const first = reminderAt(FILE, new Date('2027-01-06T06:00:00Z'));
  assert.ok(first !== null);
  assert.match(first.title, /^\[preuves-2027-01-05\] Relire 1 preuve\(s\) — rip-20$/);
  const later = reminderAt(FILE, new Date('2027-01-21T06:00:00Z'));
  assert.ok(later !== null);
  // The latest due day: an excerpt of an earlier day still unread does not hide this one.
  assert.match(
    later.title,
    /^\[preuves-2027-01-20\] Relire 2 preuve\(s\) — rip-20, rip-18$/,
  );
  assert.notEqual(first.title.split(']')[0], later.title.split(']')[0], 'a new day, a new key');
  assert.match(
    later.body,
    /`rip-20` items\.0 \(« au 1er novembre 2026 »\) — lue le 2026-12-07, à relire le 2027-01-05/,
  );
  assert.match(later.body, /`rip-18` items\.1/);
  assert.doesNotMatch(later.body, /rapport-2023/);
  // What to do names the tool that reads the documents again, and the validation it asks again.
  assert.match(later.body, /npx tsx scripts\/riposte-sources\.ts --only <rip-NN> --write/);
  assert.match(later.body, /redemande sa validation/);
  // A series and a fact of law alike: what to look for is said for both (D22.30).
  assert.match(later.body, /dernière édition de chaque série, ou le dernier état du droit/);
  // Never a guard: the text says so.
  assert.match(later.body, /n'est pas une garde/);
});

void test('a proof that is said aloud is named as such: the replies that rest on it are read first (D23.1)', () => {
  // Invented: an answer reworked for conversation, whose reply at the top and second comeback
  // rest on the monthly count.
  const NB = String.fromCodePoint(0xa0);
  const said = saidOn([
    {
      id: 'rip-20',
      objection: `«${NB}Les prisons sont vides${NB}»`,
      answer: 'Le programme construit des places.',
      supports: [{ id: 'p9c9-s01-m01' }],
      reply: { text: 'x', rests_on: [{ on: 'p9c9-s01-m01' }, { on: 'items.0' }] },
      comebacks: [
        { heard: `«${NB}Et alors ?${NB}»`, reply: { text: 'x', rests_on: [{ on: 'items.1' }] } },
        { heard: `«${NB}Et après ?${NB}»`, reply: { text: 'x', rests_on: [{ on: 'items.0' }] } },
      ],
    },
    // An answer that is not reworked says nothing aloud.
    { id: 'rip-18', objection: 'o', answer: 'a', avoid: 'v', supports: [{ id: 'p9c9-s01-m01' }] },
  ]);
  assert.deepEqual(said, {
    'rip-20': {
      reply: ['reply'],
      'items.0': ['reply', 'comebacks.1'],
      'comebacks.0': ['comebacks.0'],
      'items.1': ['comebacks.0'],
      'comebacks.1': ['comebacks.1'],
    },
  });
  const now = new Date('2027-01-21T06:00:00Z');
  assert.deepEqual(
    dueProofs(FILE, now, said).map((proof) => [proof.id, proof.for, proof.said]),
    [
      ['rip-20', 'items.0', ['reply', 'comebacks.1']],
      ['rip-18', 'items.1', []],
    ],
  );
  const reminder = reminderAt(FILE, now, said);
  assert.ok(reminder !== null);
  assert.match(
    reminder.body,
    /`rip-20` items\.0 .+mesure-mensuelle — \*\*dite à voix haute\*\* \(reply, comebacks\.1\)\n/,
  );
  assert.match(reminder.body, /`rip-18` items\.1 .+hcfips-note-2026\.pdf\n/);
  assert.match(reminder.body, /à relire en premier/);
  // Nothing said aloud: the reminder is the one it was.
  const plain = reminderAt(FILE, now);
  assert.ok(plain !== null);
  assert.doesNotMatch(plain.body, /voix haute/);
  // An excerpt attested for a reply itself is said by that reply.
  const own: SourcesFile = {
    entries: {
      'rip-20': [
        {
          for: 'comebacks.0',
          url: 'https://www.justice.gouv.fr/mesure-mensuelle',
          where: 'p. 6',
          consulted_on: '2026-12-07',
          recheck_on: '2027-01-05',
        },
      ],
    },
  };
  assert.deepEqual(dueProofs(own, now, said)[0]?.said, ['comebacks.0']);
});

void test('the file of the repository: a day to read a series again comes after the day it was read', () => {
  const file = JSON.parse(readFileSync('eval/riposte-sources.json', 'utf8')) as SourcesFile;
  const day = /^\d{4}-\d{2}-\d{2}$/;
  for (const [id, records] of Object.entries(file.entries)) {
    for (const record of records) {
      assert.match(record.consulted_on, day, `${id} ${record.for}: consulted_on`);
      if (record.recheck_on === undefined) continue;
      assert.match(record.recheck_on, day, `${id} ${record.for}: recheck_on`);
      assert.ok(
        record.recheck_on > record.consulted_on,
        `${id} ${record.for}: read again on ${record.recheck_on}, before it was read`,
      );
    }
  }
});

void test('the scheduled workflow runs the reminder, opens it once per due day, and sees it fail', () => {
  const workflow = readFileSync('.github/workflows/watch.yml', 'utf8');
  assert.match(workflow, /npx tsx scripts\/riposte-recall\.ts > \/tmp\/proofs\.md/);
  assert.match(workflow, /steps\.proofs\.outputs\.code == '3'/);
  assert.match(
    workflow,
    /gh issue create --title "\$title" --body-file \/tmp\/proofs-body\.md --label preuves/,
  );
  // An exit other than 0 or 3 turns the job red (review 13, G2).
  assert.match(workflow, /PROOFS: \$\{\{ steps\.proofs\.outputs\.code \}\}/);
  assert.match(workflow, /"proofs:\$PROOFS"/);
});
