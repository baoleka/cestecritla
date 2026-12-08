/**
 * The recall of the proofs that can change after they were read (PLAN-OBJECTIONS §5, S4;
 * 14-risques.md R72).
 *
 * A dated document — a study, a decision, a report — does not change: a newer one does not make
 * it false, it is cited apart. A document of a series does: a monthly count of prisoners, a
 * yearly note on fraud. Its excerpt in eval/riposte-sources.json then carries `recheck_on`, the
 * day to read the series again — its latest edition. So does the excerpt that carries a fact
 * resting on the state of the law — a law that is awaited, a circular that each election renews
 * (D22.30): the day to read the law again. Nothing on the site can do it: this script only says
 * when.
 *
 *   npx tsx scripts/riposte-recall.ts [--now 2027-02-01T06:00:00Z]
 *
 * Exit 0, and nothing printed: nothing is due. Exit 3: the title of the reminder on the first
 * line, then its text — the excerpts whose series is due for a reading. The scheduled workflow
 * (.github/workflows/watch.yml) opens one issue per due day from it. Exit 2: a wrong --now.
 *
 * What it is not: a guard. A figure that a new edition changed stays on the site until someone
 * rewrites it, and an issue is read when it is read. GitHub also suspends the scheduled
 * workflows of a repository left sixty days without activity. It asks nothing of the network
 * (D14.13): the documents are read again by scripts/riposte-sources.ts, on a machine.
 */
import { readFileSync } from 'node:fs';

export const SOURCES_PATH = 'eval/riposte-sources.json';

interface Recalled {
  for: string;
  url: string;
  where: string;
  consulted_on: string;
  recheck_on?: string;
}

export interface SourcesFile {
  entries: Record<string, readonly Recalled[]>;
}

export interface DueProof {
  /** The answer, rip-NN. */
  id: string;
  /** Where in its page: items.0, close… */
  for: string;
  url: string;
  where: string;
  read_on: string;
  due_on: string;
}

export interface Reminder {
  /** One per due day, and stable: the workflow looks for it before opening a second issue. */
  title: string;
  body: string;
}

/** The excerpts due to be read again on `now`'s day (UTC) or before: a series, or a fact of law. */
export function dueProofs(file: SourcesFile, now: Date): DueProof[] {
  const today = now.toISOString().slice(0, 10);
  const out: DueProof[] = [];
  for (const [id, records] of Object.entries(file.entries)) {
    for (const record of records) {
      if (record.recheck_on === undefined || record.recheck_on > today) continue;
      out.push({
        id,
        for: record.for,
        url: record.url,
        where: record.where,
        read_on: record.consulted_on,
        due_on: record.recheck_on,
      });
    }
  }
  return out.sort(
    (a, b) =>
      a.due_on.localeCompare(b.due_on) || a.id.localeCompare(b.id) || a.for.localeCompare(b.for),
  );
}

/** The reminder to open at `now`, or null when nothing is due. */
export function reminderAt(file: SourcesFile, now: Date): Reminder | null {
  const due = dueProofs(file, now);
  // Keyed on the LATEST due day, as the reminder of the words is (review 13, G4): an excerpt of
  // an earlier day left unread does not hide the later ones.
  const latest = due.at(-1);
  if (latest === undefined) return null;
  const ids = [...new Set(due.map((proof) => proof.id))];
  const lines = due.map(
    (proof) =>
      `- \`${proof.id}\` ${proof.for} (« ${proof.where} ») — lue le ${proof.read_on}, à relire le ${proof.due_on} : ${proof.url}`,
  );
  return {
    title: `[preuves-${latest.due_on}] Relire ${String(due.length)} preuve(s) — ${ids.join(', ')}`,
    body: [
      `Ces preuves de nos réponses aux objections ont pu changer depuis leur lecture : une série — un comptage mensuel, une note annuelle — par une édition nouvelle ; un fait qui dépend de l'état du droit — une loi attendue, une circulaire par élection — par un texte nouveau (\`${SOURCES_PATH}\`) :`,
      '',
      ...lines,
      '',
      `À faire : chercher la dernière édition de chaque série, ou le dernier état du droit. Si le chiffre ou le fait publié tient, relire le document (\`npx tsx scripts/riposte-sources.ts --only <rip-NN> --write\`), puis mettre à jour \`consulted_on\` et \`recheck_on\`. S'il a changé : réécrire le fait et son extrait, le faire vérifier par un vérificateur d'un autre modèle, et le soumettre à l'éditeur — un texte changé redemande sa validation.`,
      '',
      "Ce rappel n'est pas une garde : un chiffre périmé reste en ligne tant que personne ne l'a corrigé (`14-risques.md`, R72).",
    ].join('\n'),
  };
}

if (process.argv[1] !== undefined && /riposte-recall\.ts$/.test(process.argv[1])) {
  const at = process.argv.indexOf('--now');
  const now = at === -1 ? new Date() : new Date(process.argv[at + 1] ?? '');
  if (Number.isNaN(now.getTime())) {
    console.error('riposte-recall: --now takes a date, such as 2027-02-01T06:00:00Z');
    process.exitCode = 2;
  } else {
    const reminder = reminderAt(JSON.parse(readFileSync(SOURCES_PATH, 'utf8')) as SourcesFile, now);
    if (reminder !== null) {
      console.log(`${reminder.title}\n\n${reminder.body}`);
      process.exitCode = 3;
    }
  }
}
