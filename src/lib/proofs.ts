/**
 * The kinds of proof a block cites, and the words it is titled and signed with (D22.8,
 * 7/12/2026).
 *
 * « Ce que disent les études : » titled the block of « exil fiscal » (D21.1). Since 7/12/2026 the
 * title names what the block cites: « Ce que disent les juges : », « Ce que disent les études et
 * les juges : » — the editor's three titles, composed here from one frame and a name per kind,
 * joined as French joins a list. A kind added later brings its name, its place in the order
 * (`PROOF_KINDS`) and its sentences, all of them his to validate (D22.9).
 *
 * A kind whose words are not written yet stops the build where they are needed, and says what
 * is missing: they are new texts, written with the lot that first cites such a document and
 * validated by the editor (D22.9). « Même étude » under a second extract of one decision, or
 * « Chiffres des études vérifiés… » under a page that cites only judges, would say something
 * false.
 *
 * Pure, without an import, and shared: the pages say these words through the kit
 * (src/lib/strings.ts, `say`), the tests through the same file (scripts/editorial.test.ts), which
 * also holds that every key named here is a key of the kit.
 */

/**
 * In the order the title names them. « report » — a public report: the Cour des comptes, a
 * haut conseil, a government annex to the budget — came with lot A (D22.9 g), its words his.
 * « statistic » — a series of the public statistics, such as the monthly count of prisoners —
 * came with lot B, where to file it being his question (PLAN-OBJECTIONS §5, S2): first, the most
 * factual of the four, and no title written before it names one. « circular » — an instruction
 * of a minister to the prefects, such as the grid of political nuances of an election — came with
 * « extrême gauche » and the 2026 senatorial elections of « radicalité » (D23.79, 10/12/2026):
 * an act of the administration, before the judges who review such acts. « parliament » — a
 * document of the Assemblée nationale, such as a resolution a group tabled — came with
 * « antisémitisme » (D23.82, D23.83, 10/12/2026): what the group asks, in the house's own record;
 * before the administration, which applies the law the house votes. « debate » — a sitting of
 * Parliament as its own record prints it — came with the rewritten « extrême gauche » (D23.91,
 * 13/12/2026): who abolished the wealth tax in 1986 and who brought it back in 1988, said across
 * the floor by senators of both sides. What was said in the house comes after what the house
 * tabled.
 */
export const PROOF_KINDS = [
  'statistic',
  'study',
  'report',
  'parliament',
  'debate',
  'circular',
  'court',
] as const;
export type ProofKind = (typeof PROOF_KINDS)[number];

/** What a source says of its kind: nothing for a study (D22.8). */
interface Cited {
  items: readonly { source: { kind?: Exclude<ProofKind, 'study'> } }[];
}

/** The kind of a source: a study, unless it says otherwise. */
export const kindOf = (source: Cited['items'][number]['source']): ProofKind =>
  source.kind ?? 'study';

/** The kinds of proof a block cites, in the order its title names them. */
export const kindsOf = (block: Cited): ProofKind[] =>
  PROOF_KINDS.filter((kind) => block.items.some((item) => kindOf(item.source) === kind));

interface KindWords {
  /** The key of what the title calls the documents of this kind: « les études ». */
  name: string;
  /** The key of what a second extract of the document above it is called: « Même étude ». */
  same: string | null;
}

/** The keys of the kit each kind is said with; null where nothing is written yet. */
export const PROOF_WORDS: Readonly<Record<ProofKind, KindWords>> = {
  statistic: { name: 'riposte.proofs_kind.statistic', same: 'riposte.proofs_same.statistic' },
  study: { name: 'riposte.proofs_kind.study', same: 'riposte.proofs_same.study' },
  report: { name: 'riposte.proofs_kind.report', same: 'riposte.proofs_same.report' },
  parliament: {
    name: 'riposte.proofs_kind.parliament',
    same: 'riposte.proofs_same.parliament',
  },
  // No page cites one sitting twice yet: what a second extract of it is called is not written.
  debate: { name: 'riposte.proofs_kind.debate', same: null },
  circular: { name: 'riposte.proofs_kind.circular', same: 'riposte.proofs_same.circular' },
  court: { name: 'riposte.proofs_kind.court', same: null },
};

/**
 * The key of the sentence under a page that says what was checked, by the set of kinds the page
 * cites — one sentence per set, since a sentence is the editor's to validate whole. A page that
 * cites only judges, or public reports and judges, came with lot D (8/12/2026): its sentence came
 * with it, his to validate (D22.9).
 */
export const PROOF_CHECKED: Readonly<Partial<Record<string, string>>> = {
  study: 'concept.authorship.studies',
  report: 'concept.authorship.reports',
  court: 'concept.authorship.courts',
  'study+report': 'concept.authorship.studies_reports',
  'statistic+report': 'concept.authorship.statistics_reports',
  'report+court': 'concept.authorship.reports_courts',
  'study+report+court': 'concept.authorship.studies_reports_courts',
  // Statistics and decisions of justice: the same validated sentence (D23.42, 9/12/2026 —
  // « industrie », Insee and the Conseil constitutionnel).
  'statistic+court': 'concept.authorship.studies_reports_courts',
  // Studies and judges (« extrême gauche », before it was rewritten); circulars and judges
  // (« radicalité », withdrawn on 14/12/2026, D23.93): D23.79, 10/12/2026, their sentences his to
  // validate with the texts. No page shows them today.
  'study+court': 'concept.authorship.studies_courts',
  'circular+court': 'concept.authorship.circulars_courts',
  // Documents of the Assemblée nationale (« antisémitisme »): D23.83, 10/12/2026, its sentence his
  // to validate with the texts.
  parliament: 'concept.authorship.parliament',
  // Public reports, a sitting of the Senate and judges (« extrême gauche »): D23.91, 13/12/2026,
  // its sentence validated with the texts.
  'report+debate+court': 'concept.authorship.reports_debates_courts',
};

/** How the kit is read: a key, and the values of its placeholders. */
export type Say = (key: string, params?: Readonly<Record<string, string>>) => string;

const unwritten = (what: string, kinds: readonly ProofKind[]): Error =>
  new Error(
    `proofs: no ${what} for « ${kinds.join(' + ')} » yet — a new text, written with the lot ` +
      'that first cites such a document and validated by the editor (D22.9)',
  );

/** « Ce que disent les études : », « … les juges : », « … les études et les juges : ». */
export function proofsTitle(kinds: readonly ProofKind[], say: Say): string {
  if (kinds.length === 0) throw unwritten('title', kinds);
  const names = kinds.map((kind) => say(PROOF_WORDS[kind].name));
  const sources = new Intl.ListFormat('fr', { type: 'conjunction' }).format(names);
  return say('riposte.proofs_label', { sources });
}

/** What a second extract of the same document is called, by its kind: « Même étude ». */
export function sameName(kind: ProofKind, say: Say): string {
  const key = PROOF_WORDS[kind].same;
  if (key === null) throw unwritten('word for a second extract of one document', [kind]);
  return say(key);
}

/** The sentence under a page that cites these kinds of proof; null for a page that cites none. */
export function checkedLine(kinds: readonly ProofKind[], say: Say): string | null {
  if (kinds.length === 0) return null;
  const key = PROOF_CHECKED[kinds.join('+')];
  if (key === undefined) throw unwritten('line saying what was checked', kinds);
  return say(key);
}
