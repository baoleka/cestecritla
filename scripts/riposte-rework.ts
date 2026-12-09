/**
 * The ledger of the rework: where each sentence of yesterday went (PLAN-QUOI-DIRE §5, §6.6;
 * D23.4, D23.7 — 14-risques.md R80).
 *
 * The twenty-eight answers are rewritten for conversation: « Ce qu'il vaut mieux ne pas dire »
 * becomes sentences to say, « Ce que dit le texte » and the blocks of proofs are tightened. A
 * shorter page can lose, without anyone deciding it, a caveat that bounded a figure or a fact
 * that a fact-checker of December had required. eval/riposte-rework.json is what prevents it: one
 * row per sentence of « ne pas dire », of « Ce que dit le texte » and of the blocks AS SERVED ON
 * 8 DECEMBER 2026, frozen once, and for each row of a reworked answer the place where it went —
 *
 *   reply, comebacks.N                  said, at the top or under a comeback;
 *   answer                              in « Ce que dit le texte »;
 *   studies.lead, studies.items.N,
 *   studies.close                       in the block of proofs;
 *   studies.items.N.limit               the limit under the fact it bounds (D23.7);
 *   rule, order                         no sentence of the page: a rule of writing, or the order
 *                                       of the reply — `why` says which;
 *   dropped                             nowhere: `why` says why, and it is the editor's decision.
 *
 * The gate (scripts/riposte-rework.test.ts): the frozen sentences are the frozen sentences; an
 * answer that is not reworked yet is, sentence for sentence, what the ledger froze; a reworked one
 * has no row without a destination, and each destination exists on its page.
 *
 * A page that is not reworked yet does not change in silence either. If the editor decides a
 * correction on one of them before its turn (a finding of the first independent verification,
 * 14-risques.md R83), the row keeps what was served and says what is served now: `corrected`,
 * with its day — an empty text for a sentence that was withdrawn.
 *
 *   npx tsx scripts/riposte-rework.ts                     where each answer stands (numbers only)
 *   npx tsx scripts/riposte-rework.ts --freeze <commit>   writes the ledger, once: it refuses to
 *                                                         write over one.
 *
 * Exit 0; 2: the arguments, or a ledger that already exists.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { isSpoken, wordsOf, type Answer } from '../src/lib/replies.js';
import { parisDay } from './launch.js';
import { canonical, sha256 } from './riposte-sources.js';

export const LEDGER_PATH = 'eval/riposte-rework.json';
/**
 * The models that write the rework (D23.8): Fable 5.2, as the ledger was frozen with it; Opus 5.5
 * from 9 December 2026 (lot 4 on), at the editor's switch of the session's model. Neither ever
 * verifies a reworked answer (R84).
 */
const REWORK_WRITERS = ['claude-fable-5-2', 'claude-opus-5-5'];
const RIPOSTE_PATH = 'data/2026/riposte.json';
const NBSP = String.fromCodePoint(0xa0);

/** One sentence as it was served, and where it went. */
export interface Row {
  /** « avoid.3 »: the third sentence of what not to say; « studies.items.0.2 »… */
  from: string;
  text: string;
  /** Where it went — absent until the answer is reworked. */
  to?: string;
  /** Why, for what has no sentence of its own on the new page. */
  why?: string;
  /** What the page says instead since a correction the editor decided, before its rework. */
  corrected?: { on: string; text: string };
}

export interface Ledger {
  meta: {
    note_fr: string;
    frozen_on: string;
    /** The commit production was built from when the sentences were frozen. */
    served_at: string;
    /** The fingerprint of every row's identifier and text: a frozen sentence is not retouched. */
    frozen_sha256: string;
    /**
     * The model or models that write the rework. Each reworked answer counts them among its
     * writers (eval/riposte-sources.json), so that its verifier is none of them (D23.8, R84). A
     * model that takes over is added here in the commit where it starts.
     */
    written_by: string[];
  };
  entries: Record<string, Row[]>;
}

/**
 * The sentences of a text, each with its punctuation. Cut where the voice gate cuts
 * (src/lib/replies.ts, `sentencesOf`): a closing quotation mark goes with the sentence it closes.
 * An abbreviation with a full stop would be cut too — the texts frozen on 8/12/2026 have none —,
 * and joined by a space the pieces are the text, which is what the gate compares.
 */
export function wholeSentences(text: string): string[] {
  const pieces: string[] = [];
  let from = 0;
  for (const match of text.matchAll(/[.!?…]+(?=[\s»]|$)/g)) {
    const end = match.index + match[0].length;
    pieces.push(text.slice(from, end));
    from = end;
  }
  if (from < text.length) pieces.push(text.slice(from));
  const out: string[] = [];
  for (const raw of pieces) {
    let piece = raw.trim();
    const last = out.length - 1;
    if (piece.startsWith('»') && last >= 0) {
      out[last] = `${out[last] ?? ''}${NBSP}»`;
      piece = piece.slice(1).trim();
    }
    if (piece.length === 0) continue;
    // What is left without a word — a bracket, a dash — goes with the sentence before it.
    if (wordsOf(piece).length === 0 && last >= 0) out[last] = `${out[last] ?? ''} ${piece}`;
    else out.push(piece);
  }
  return out;
}

/** The texts of a legacy answer that the ledger follows, each under the name of its part. */
export function partsOf(entry: Answer): [part: string, text: string][] {
  const parts: [string, string][] = [['answer', entry.answer]];
  if (entry.avoid !== undefined) parts.push(['avoid', entry.avoid]);
  if (entry.studies !== undefined) {
    parts.push(['studies.lead', entry.studies.lead]);
    entry.studies.items.forEach((item, i) => {
      parts.push([`studies.items.${String(i)}`, item.text]);
    });
    parts.push(['studies.close', entry.studies.close]);
  }
  return parts;
}

/** The rows of a legacy answer: its answer, what not to say, its block — sentence by sentence. */
export const rowsOf = (entry: Answer): Row[] =>
  partsOf(entry).flatMap(([part, text]) =>
    wholeSentences(text).map((sentence, i) => ({
      from: `${part}.${String(i + 1)}`,
      text: sentence,
    })),
  );

/** The part a row comes from: « avoid » for « avoid.3 ». */
export const partOfRow = (row: Row): string => row.from.replace(/\.\d+$/, '');

/**
 * What a page that is not reworked says today, against its rows: each text is its sentences as
 * frozen — or as corrected since on the editor's decision —, joined. Empty when they agree.
 */
export function servedProblems(entry: Answer, rows: readonly Row[]): string[] {
  const problems: string[] = [];
  const parts = partsOf(entry);
  const named = new Set(parts.map(([part]) => part));
  for (const row of rows) {
    if (!named.has(partOfRow(row)))
      problems.push(`${row.from}: the page has no such text any more`);
    if (row.to !== undefined)
      problems.push(`${row.from}: a destination, on a page that is not reworked`);
  }
  for (const [part, text] of parts) {
    const frozen = rows
      .filter((row) => partOfRow(row) === part)
      .map((row) => row.corrected?.text ?? row.text)
      .filter((sentence) => sentence.length > 0)
      .join(' ');
    if (frozen !== text) problems.push(`${part}: changed since it was frozen, and no row says so`);
  }
  return problems;
}

/** The fingerprint of what was frozen: every answer, every row's identifier and text, in order. */
export const frozenSha256 = (entries: Ledger['entries']): string =>
  sha256(
    JSON.stringify(
      canonical(
        Object.entries(entries).map(([id, rows]) => [id, rows.map((row) => [row.from, row.text])]),
      ),
    ).normalize('NFC'),
  );

/** The destinations that are no sentence of the page: each needs its reason. */
const UNWRITTEN = ['rule', 'order', 'dropped'];

/** What is wrong with a row of a reworked answer: empty when it has a destination that exists. */
export function destinationProblems(row: Row, entry: Answer): string[] {
  const { to } = row;
  if (to === undefined) return [`${row.from}: no destination`];
  if (UNWRITTEN.includes(to)) {
    return row.why === undefined || row.why.trim().length < 10
      ? [`${row.from}: « ${to} » without its reason`]
      : [];
  }
  const facts = entry.studies?.items ?? [];
  const comeback = /^comebacks\.(\d+)$/.exec(to);
  const fact = /^studies\.items\.(\d+)(\.limit)?$/.exec(to);
  if (to === 'reply') return entry.reply === undefined ? [`${row.from}: no reply`] : [];
  if (to === 'answer') return [];
  if (comeback !== null) {
    return Number(comeback[1]) < (entry.comebacks ?? []).length
      ? []
      : [`${row.from}: no « ${to} » on the page`];
  }
  if (to === 'studies.lead' || to === 'studies.close') {
    return entry.studies === undefined ? [`${row.from}: the page has no block`] : [];
  }
  if (fact !== null) {
    const item = facts[Number(fact[1])];
    if (item === undefined) return [`${row.from}: no « ${to} » on the page`];
    return fact[2] !== undefined && item.limit === undefined
      ? [`${row.from}: that fact has no limit`]
      : [];
  }
  return [`${row.from}: « ${to} » is no destination`];
}

function main(argv: readonly string[]): number {
  const answers = (
    JSON.parse(readFileSync(RIPOSTE_PATH, 'utf8')) as { entries: (Answer & { id: string })[] }
  ).entries;
  if (argv[0] === '--freeze') {
    const served = argv[1] ?? '';
    if (argv.length !== 2 || !/^[0-9a-f]{7,40}$/.test(served)) {
      console.error('riposte-rework: --freeze takes the commit production is built from');
      return 2;
    }
    if (existsSync(LEDGER_PATH)) {
      console.error(`riposte-rework: ${LEDGER_PATH} exists — a ledger is frozen once`);
      return 2;
    }
    const reworked = answers.filter(isSpoken).map((entry) => entry.id);
    if (reworked.length > 0) {
      console.error(
        `riposte-rework: already reworked, nothing left to freeze: ${reworked.join(', ')}`,
      );
      return 2;
    }
    const entries = Object.fromEntries(answers.map((entry) => [entry.id, rowsOf(entry)]));
    const ledger: Ledger = {
      meta: {
        note_fr:
          "Le registre de la refonte des réponses aux objections (PLAN-QUOI-DIRE §5 et §6.6 ; D23.4, D23.7). Une ligne par phrase de « Ce que dit le texte », de « Ce qu'il vaut mieux ne pas dire » et des blocs de preuves, telles que le site les servait le jour du gel (« frozen_on », commit « served_at ») ; « frozen_sha256 » est l'empreinte de ces phrases, qui ne se retouchent plus. Quand une réponse est refaite, chaque ligne reçoit sa destination (« to ») : « reply » ou « comebacks.N » (dite), « answer », « studies.lead », « studies.items.N », « studies.close » (dans le dossier), « studies.items.N.limit » (la limite sous sa preuve), « rule » ou « order » (une règle d'écriture, l'ordre de la réponse : « why » dit laquelle), « dropped » (retirée : « why » dit pourquoi, et c'est une décision de l'éditeur). La porte (scripts/riposte-rework.test.ts) refuse une réponse refaite dont une ligne n'a pas de destination. « written_by » nomme le ou les modèles qui écrivent cette refonte : chaque réponse refaite les compte parmi ses auteurs (eval/riposte-sources.json, « written_by »), et son vérificateur n'est aucun d'eux (D23.8 ; 14-risques.md R84). Ce ne sont pas des textes du programme.",
        frozen_on: parisDay(),
        served_at: served,
        frozen_sha256: frozenSha256(entries),
        written_by: [...REWORK_WRITERS],
      },
      entries,
    };
    writeFileSync(LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`);
    const rows = Object.values(entries).reduce((n, list) => n + list.length, 0);
    console.log(
      `${String(rows)} sentence(s) of ${String(answers.length)} answer(s) frozen in ${LEDGER_PATH}.`,
    );
    return 0;
  }
  if (argv.length > 0) {
    console.error(`riposte-rework: unknown argument: ${argv[0] ?? ''}`);
    return 2;
  }
  const ledger = JSON.parse(readFileSync(LEDGER_PATH, 'utf8')) as Ledger;
  let done = 0;
  for (const entry of answers) {
    const rows = ledger.entries[entry.id] ?? [];
    const placed = rows.filter((row) => row.to !== undefined).length;
    if (isSpoken(entry)) done += 1;
    console.log(
      `${entry.id}: ${isSpoken(entry) ? 'reworked' : 'as served'}, ${String(rows.length)} sentence(s), ${String(placed)} with a destination`,
    );
  }
  console.log(`\n${String(done)} of ${String(answers.length)} answer(s) reworked.`);
  return 0;
}

if (process.argv[1] !== undefined && /riposte-rework\.ts$/.test(process.argv[1])) {
  process.exitCode = main(process.argv.slice(2));
}
