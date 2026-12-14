/**
 * What an answer to an objection gives to SAY, and what each reply rests on (PLAN-QUOI-DIRE §5;
 * D23.1, D23.2, D23.7 — 8/12/2026).
 *
 * Until December 2026 a page ended on « Ce qu'il vaut mieux ne pas dire »: a list of things to
 * hold back. The editor asked for the opposite — an activist leaves the page knowing what to
 * say. An answer now has one of two forms, never both:
 *
 *   legacy   `avoid`, as every page was written before the rework;
 *   spoken   `reply` — two or three sentences to say as they are — and `comebacks`: what comes
 *            back, in the other person's words, each with its reply.
 *
 * Both forms live in the file while the twenty-eight answers are reworked lot by lot; a page is
 * whole in one or the other. At the closing of the plan `avoid` leaves the schema.
 *
 * A reply never floats: it names what it rests on (`rests_on`) — a measure of the entry, by its
 * identifier, or a fact of the entry's block of proofs, `items.N`, written as
 * eval/riposte-sources.json writes it. The page links each of them right under the reply, and the
 * gates hold each figure of a reply to one of them (scripts/figures.ts,
 * scripts/editorial.test.ts).
 *
 * `reply` rather than `say`, `rests_on` rather than `proofs`: `say()` reads the kit
 * (src/lib/strings.ts) and src/lib/proofs.ts names the KINDS of proof — two words already taken.
 *
 * Pure, without an import, and shared, as src/lib/proofs.ts is: the build reads it through
 * src/lib/editorial.ts, the gates and the local tools read it directly.
 *
 * Learning note — why one list of an answer's texts. Three files each typed their own copy of
 * « objection, answer, avoid, then the block » (the build's words, the vocabulary gate, the
 * voice gate). A fourth voice added in November had to be added three times; a field forgotten
 * in one of them is a sentence that reaches the page without having passed its gate.
 * `entryTexts` is that list, once.
 */

/** What a reply rests on: a measure of the entry (« p2c2-s02-m03 ») or a fact of its block (« items.0 »). */
export interface Ground {
  on: string;
  /**
   * The page of the document the reply's fact is read on, when it is not the page the fact of
   * the block names: the `where` of an excerpt attested for this reply (D23.2).
   */
  where?: string;
}
/** Sentences to say as they are, and what they rest on (one to four grounds). */
export interface Reply {
  text: string;
  rests_on: Ground[];
}
/** What comes back, as heard — in quotation marks, the other person's words —, and what to answer. */
export interface Comeback {
  heard: string;
  reply: Reply;
}

/** A fact of a block of proofs, as far as this module reads it. */
interface Fact {
  text: string;
  /** What bounds the fact, in a short line under it (D23.7): never a figure of its own. */
  limit?: string;
  /**
   * Its document, as far as the form reads it: `cite` is how the short line under a reply names
   * it — by what it is (« title ») or by who signs it, then what it is (« both »). Absent: by who
   * signs it.
   */
  source?: { url: string; cite?: string };
}
/** The ways a document is named in the short line under a reply, when its signature is too long. */
export const CITES: readonly string[] = ['title', 'both'];
/** An answer, as far as this module reads it — either form, as the file holds it. */
export interface Answer {
  objection: string;
  answer: string;
  avoid?: string;
  reply?: Reply;
  comebacks?: readonly Comeback[];
  supports: readonly { id: string }[];
  studies?: {
    lead: string;
    items: readonly Fact[];
    close: string;
    /**
     * Where the close is read, on a reworked page: the fact whose document it is, and its own
     * page there. A close that quotes says where — a block may cite two documents, and a
     * quotation left under the source line of the last fact is read as that document's.
     */
    close_rests_on?: Ground;
  };
}

/** The thresholds of what is said and of a tightened page (PLAN-QUOI-DIRE §5; pilot: lot 1). */
export const LIMITS = {
  /** A sentence of ours, anywhere (design/voice.md; the gate since lot E). */
  sentenceWords: 25,
  /** The reply at the top: two or three sentences. */
  replySentences: [2, 3],
  /** The reply to a comeback: one to three. */
  comebackSentences: [1, 3],
  /** Any reply, in words. */
  replyWords: 60,
  /** A comeback as heard: one sentence, short. */
  heardWords: 15,
  /** How many comebacks a page shows. */
  comebacks: [2, 4],
  /** What a reply may rest on: four since D23.91 — two measures, each with its precedent. */
  grounds: [1, 4],
  /** « Ce que dit le texte », tightened (D23.4). */
  answerSentences: 3,
  answerWords: 45,
  /** A fact of a tightened block, and the block whole — its limits counted apart (D23.43). */
  factSentences: 2,
  factWords: 45,
  blockWords: 230,
} as const;

/** The spoken form: a reply and its comebacks. */
export const isSpoken = (entry: Answer): boolean => entry.reply !== undefined;

const NBSP = String.fromCodePoint(0xa0);

/** The sentences of one of our texts, as the voice gate counts them. */
export const sentencesOf = (text: string): string[] =>
  text
    .split(/[.!?…]+(?=[\s»]|$)/)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
/** The words of a sentence: what holds a letter or a digit. */
export const wordsOf = (sentence: string): string[] =>
  sentence.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token));
/** The sentences that say something: a closing quotation mark left alone is none. */
export const saidSentences = (text: string): string[] =>
  sentencesOf(text).filter((sentence) => wordsOf(sentence).length > 0);

/** Every reply of an answer with the name of its part: « reply », then « comebacks.0 »… */
export function repliesOf(entry: Answer): { part: string; reply: Reply; heard: string | null }[] {
  if (entry.reply === undefined) return [];
  return [
    { part: 'reply', reply: entry.reply, heard: null },
    ...(entry.comebacks ?? []).map((comeback, i) => ({
      part: `comebacks.${String(i)}`,
      reply: comeback.reply,
      heard: comeback.heard,
    })),
  ];
}

/** A word standing alone, whatever its case: « on » is not in « son », and is in « qu'on ». */
const alone = (words: string): RegExp =>
  new RegExp(`(?<![\\p{L}\\p{N}])(?:${words})(?![\\p{L}\\p{N}])`, 'iu');

/**
 * What a reply to say never does, whatever it rests on (PLAN-QUOI-DIRE §6.4: the charter, rules
 * 3, 7 and 9). Read on the reply without what it quotes: a quotation is a document's own words,
 * held to its excerpt (scripts/figures.ts).
 *
 * Narrow on purpose: each pattern is a turn that reads, said aloud or cut out of its page, as
 * more than the page can carry. What a pattern cannot see — a promise of result in the future
 * tense, an intention lent to someone, a sentence that concedes and stops — is read by the
 * verifier and the hostile readers (annex A).
 */
const VOICE: readonly { why: string; pattern: RegExp }[] = [
  // Attributed, always: to the programme, a measure, a named source. Never a camp, never an
  // address — the page says « Tu peux répondre : », the reply itself speaks of the text.
  {
    why: 'speaks in the first or the second person',
    pattern: alone('je|me|moi|mon|ma|mes|tu|te|toi|ta|tes|nous|notre|nos|vous|votre|vos|on'),
  },
  // « ton » is also a noun: « le ton », « un ton », « ce ton ».
  {
    why: 'speaks in the first or the second person',
    pattern: /(?<![\p{L}\p{N}])(?<!(?:le|un|ce|du|au|même|autre) )ton(?![\p{L}\p{N}])/iu,
  },
  {
    why: 'speaks in the first or the second person',
    pattern: /(?<![\p{L}\p{N}])[jmt]['’](?=\p{L})/iu,
  },
  { why: 'asks a question', pattern: /\?/ },
  // The verb of the source is the verb of the sentence: a study shows, estimates, judges.
  { why: 'says that something is proved', pattern: alone('prouv\\p{L}*|démontr\\p{L}*|preuves?') },
  // A judgement on the objection or on whoever makes it, where an answer is due.
  {
    why: 'a word of verdict',
    pattern: alone(
      "faux|fausses?|mensong\\p{L}*|intox|désintox|fake|ridicules?|absurdes?|propagande|n['’]importe quoi|évidemment|bien sûr|mauvaise foi",
    ),
  },
  // The seven turns no string of the site uses (scripts/check-strings.test.ts): what the book
  // does not contain is never ours to say.
  { why: 'says the programme lacks something', pattern: /n['’]en (?:parle|dit|traite) pas/iu },
  { why: 'says the programme lacks something', pattern: /ne (?:parle|traite) pas d/iu },
  {
    why: 'says the programme lacks something',
    pattern: /ne (?:dit|prévoit|propose|contient) (?:pas|rien|ni|aucun)/iu,
  },
  {
    why: 'says the programme lacks something',
    pattern: /aucune? (?:mesure|proposition|section|passage) ne /iu,
  },
  { why: 'says the programme lacks something', pattern: /nulle part/iu },
  {
    why: 'says the programme lacks something',
    pattern: /(?:pas|rien) dans le (?:texte|programme|livre)/iu,
  },
  {
    why: 'says the programme lacks something',
    pattern: /absente?s? du (?:texte|programme|livre)/iu,
  },
  // What a measure does not fix is said of that measure, with what it fixes (charter, rule 7):
  // a denial whose subject is the whole book can only be held by reading the whole book.
  {
    why: 'denies of the whole programme: say what a measure writes',
    pattern:
      /(?<![\p{L}\p{N}])(?:le programme|le texte|le livre|l['’]avenir en commun)\s+(?:n['’]|ne\s)/iu,
  },
];

/** A text without what it quotes: the words between « and » are someone else's. */
export const unquoted = (text: string): string => text.replace(/«[^»]*»/g, ' ');

/** What is wrong with the voice of a reply, in words: empty when nothing is. */
export function voiceProblems(reply: string): string[] {
  const ours = unquoted(reply);
  const problems: string[] = [];
  for (const { why, pattern } of VOICE) {
    const found = pattern.exec(ours);
    if (found !== null) problems.push(`${why} (« ${found[0].trim()} »)`);
  }
  return problems;
}

/**
 * A reply that rests on a measure says where it is written: it names the programme, the text, the
 * measure or its section — « Le programme rétablit… », never « La retraite revient à 60 ans ».
 * Unattributed, a sentence in the present tense reads as a fact or as a promise (the lesson of
 * the red panel of 10 September 2026, 10-riposte.md: « Le SMIC monte »). A reply that rests on a
 * proof alone names its source as its signature does: that is read by the verifier, a pattern
 * cannot know a name.
 */
const NAMES_THE_TEXT = alone('programme|texte|mesures?|section|chapitre|livre');
export function attributionProblems(entry: Answer): string[] {
  const measures = new Set(entry.supports.map((support) => support.id));
  return repliesOf(entry)
    .filter(({ reply }) => reply.rests_on.some((ground) => measures.has(ground.on)))
    .filter(({ reply }) => !NAMES_THE_TEXT.test(unquoted(reply.text)))
    .map(({ part }) => `${part}: rests on a measure and does not say where it is written`);
}

/**
 * What is too long on a reworked page, in words: empty when nothing is, and for a page that is
 * not reworked — its texts are what they were (LIMITS; thresholds confirmed at the pilot).
 */
export function lengthProblems(entry: Answer): string[] {
  if (entry.reply === undefined) return [];
  const problems: string[] = [];
  const count = (text: string): number => wordsOf(text).length;
  for (const { part, reply, heard } of repliesOf(entry)) {
    const [min, max] = heard === null ? LIMITS.replySentences : LIMITS.comebackSentences;
    const sentences = saidSentences(reply.text).length;
    if (sentences < min || sentences > max) {
      problems.push(`${part}: ${String(sentences)} sentence(s), ${String(min)} to ${String(max)}`);
    }
    if (count(reply.text) > LIMITS.replyWords) {
      problems.push(
        `${part}: ${String(count(reply.text))} words, ${String(LIMITS.replyWords)} at most`,
      );
    }
    if (heard !== null && count(heard) > LIMITS.heardWords) {
      problems.push(`${part}, as heard: ${String(count(heard))} words`);
    }
  }
  if (saidSentences(entry.answer).length > LIMITS.answerSentences) {
    problems.push(`answer: ${String(saidSentences(entry.answer).length)} sentences`);
  }
  if (count(entry.answer) > LIMITS.answerWords) {
    problems.push(`answer: ${String(count(entry.answer))} words`);
  }
  if (entry.studies !== undefined) {
    entry.studies.items.forEach((fact, i) => {
      const part = `items.${String(i)}`;
      if (saidSentences(fact.text).length > LIMITS.factSentences) {
        problems.push(`${part}: ${String(saidSentences(fact.text).length)} sentences`);
      }
      if (count(fact.text) > LIMITS.factWords)
        problems.push(`${part}: ${String(count(fact.text))} words`);
    });
    // The opening, the facts and the closing; a limit under its fact is not counted (D23.43):
    // it bounds a figure, and a block that says where its figures stop is not made shorter.
    const { lead, items, close } = entry.studies;
    const block = [lead, ...items.map((item) => item.text), close].reduce(
      (sum, text) => sum + count(text),
      0,
    );
    if (block > LIMITS.blockWords) {
      problems.push(`the block: ${String(block)} words, ${String(LIMITS.blockWords)} at most`);
    }
  }
  return problems;
}

/** The sentences of a block of proofs, in the order the page shows them: a limit under its fact. */
export const blockTexts = (studies: NonNullable<Answer['studies']>): string[] => [
  studies.lead,
  ...studies.items.flatMap((item) =>
    item.limit === undefined ? [item.text] : [item.text, item.limit],
  ),
  studies.close,
];

/**
 * Every text an answer prints. A legacy answer in the order the three copies had: the objection,
 * the answer, what not to say, the block — nothing moves for a page not reworked yet. A spoken
 * one in the order of its page: the objection, what to say, what comes back, then the file.
 */
export function entryTexts(entry: Answer): string[] {
  const block = entry.studies === undefined ? [] : blockTexts(entry.studies);
  if (entry.reply === undefined) {
    return [
      entry.objection,
      entry.answer,
      ...(entry.avoid === undefined ? [] : [entry.avoid]),
      ...block,
    ];
  }
  return [
    entry.objection,
    entry.reply.text,
    ...(entry.comebacks ?? []).flatMap((comeback) => [comeback.heard, comeback.reply.text]),
    entry.answer,
    ...block,
  ];
}

/**
 * What is said aloud: the replies. Never in a link preview, the sheet of « Demander », the list
 * or the « scrutin » build (D23.2, D23.6) — the build gates read this list.
 */
export const spokenTexts = (entry: Answer): string[] =>
  repliesOf(entry).flatMap(({ reply, heard }) =>
    heard === null ? [reply.text] : [heard, reply.text],
  );

/** The numbers our sentences write in words: a compound is held by its parts. */
export const NUMBER_WORDS = [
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
 * The words that state a quantity without a digit. Said aloud, « la moitié » is a figure: a
 * line writes one only where a ground it designates writes the same word.
 */
export const QUANTITY_WORDS = [
  'cinquante',
  'soixante',
  'cent',
  'cents',
  'mille',
  'moitié',
  'tiers',
  'quart',
  'quarts',
  'double',
  'doublé',
  'triple',
  'triplé',
  'dizaine',
  'dizaines',
  'centaine',
  'centaines',
  'millier',
  'milliers',
  'million',
  'millions',
  'milliard',
  'milliards',
];

/** An ordinal written with a digit — « 6e République », « 1er janvier », « 2nde » — is a rank, not a figure. */
const ORDINAL = /\d+(?:e|er|re|nde?|ème|eme)(?![\p{L}\p{N}])/gu;
const COUNT_WORD = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${[...NUMBER_WORDS, ...QUANTITY_WORDS].join('|')})(?![\\p{L}\\p{N}])`,
  'iu',
);

/** Whether a text writes a figure: a digit that is not an ordinal, a number or a quantity in words. */
export function writesFigure(text: string): boolean {
  const ranks = text.replace(ORDINAL, ' ');
  return /\d/.test(ranks) || COUNT_WORD.test(ranks);
}

/**
 * Whether a reworked page writes a figure in our own words — what it says, what comes back, the
 * text, the block. The line at its foot says « chiffres vérifiés contre le livre » only where
 * there is one to check (D23.15, 9/12/2026: two hostile readers caught it under a page with
 * none). The objection is set aside: it is what is heard, written before us, and no gate holds
 * its words to a ground.
 */
export const writesFigures = (entry: Answer): boolean =>
  entryTexts(entry).slice(1).some(writesFigure);

/**
 * What is wrong with the FORM of an answer, in words: empty when nothing is. Read by the build
 * (src/lib/editorial.ts, `ripostes`), which stops on the first answer that has a problem — a
 * page is never built from half a form.
 */
export function shapeProblems(entry: Answer): string[] {
  const problems: string[] = [];
  const legacy = entry.avoid !== undefined;
  const spoken = entry.reply !== undefined || entry.comebacks !== undefined;
  if (legacy && spoken) problems.push('both forms: « avoid », and a reply or comebacks');
  if (!legacy && !spoken) problems.push('neither form: no « avoid », no reply');
  const facts = entry.studies?.items ?? [];
  // « Où c'est écrit » has one line a measure: named twice, it would be listed twice — in either
  // form, since both pages draw their list from the supports.
  if (new Set(entry.supports.map((support) => support.id)).size !== entry.supports.length) {
    problems.push('a support named twice');
  }
  if (!spoken) {
    // A limit is written with a tightened block (D23.7): the legacy page has no place for it.
    if (facts.some((fact) => fact.limit !== undefined)) {
      problems.push('a limit under a fact, on a page that is not reworked');
    }
    // …and no line under a reply: a short name there would move a judged text for nothing.
    if (facts.some((fact) => fact.source?.cite !== undefined)) {
      problems.push('a short name for a document (« cite »), on a page that is not reworked');
    }
    // …nor a source line under the close: the block of such a page is what it was, mark for mark.
    if (entry.studies?.close_rests_on !== undefined) {
      problems.push('a source under the close, on a page that is not reworked');
    }
    return problems;
  }
  // The words of a document always stand next to their page: a fact has its source line, a reply
  // its links — and the close, when it quotes, the document and the page it quotes.
  if (entry.studies !== undefined) {
    const ground = entry.studies.close_rests_on;
    if (ground === undefined) {
      if (/«[^»]*»/.test(entry.studies.close)) {
        problems.push('the close quotes a document and does not say where (« close_rests_on »)');
      }
    } else {
      const fact = /^items\.(\d+)$/.exec(ground.on);
      if (fact === null || Number(fact[1]) >= facts.length) {
        problems.push(`the close: no fact « ${ground.on} »`);
      }
      if (ground.where === undefined) problems.push('the close: its own page (« where »)');
    }
  }
  // One document, one name: two facts of the same document are named the same way under a reply,
  // or two links with two texts would lead to one address.
  const cited = new Map<string, string>();
  facts.forEach((fact, i) => {
    if (fact.source === undefined) return;
    const { url, cite } = fact.source;
    if (cite !== undefined && !CITES.includes(cite)) {
      problems.push(`items.${String(i)}: « cite » is ${CITES.map((c) => `« ${c} »`).join(' or ')}`);
    }
    const name = cite ?? 'by';
    const first = cited.get(url);
    if (first === undefined) cited.set(url, name);
    else if (first !== name) problems.push(`items.${String(i)}: one document named two ways`);
  });
  if (entry.reply === undefined) problems.push('comebacks without a reply at the top');
  const comebacks = entry.comebacks ?? [];
  const [fewest, most] = LIMITS.comebacks;
  if (comebacks.length < fewest || comebacks.length > most) {
    problems.push(`${String(comebacks.length)} comeback(s): ${String(fewest)} to ${String(most)}`);
  }
  const measures = new Set(entry.supports.map((support) => support.id));
  for (const { part, reply } of repliesOf(entry)) {
    const [min, max] = LIMITS.grounds;
    if (reply.rests_on.length < min || reply.rests_on.length > max) {
      problems.push(`${part}: rests on ${String(reply.rests_on.length)} ground(s)`);
    }
    const named = reply.rests_on.map((ground) => ground.on);
    if (new Set(named).size !== named.length) problems.push(`${part}: a ground named twice`);
    for (const ground of reply.rests_on) {
      const fact = /^items\.(\d+)$/.exec(ground.on);
      if (fact !== null) {
        if (Number(fact[1]) >= facts.length) problems.push(`${part}: no fact « ${ground.on} »`);
      } else if (!measures.has(ground.on)) {
        problems.push(`${part}: « ${ground.on} » is no support of the answer`);
      } else if (ground.where !== undefined) {
        problems.push(`${part}: a page (« where ») on a measure`);
      }
    }
  }
  // The centre of the page stays « c'est écrit »: the reply at the top rests on a measure.
  if (
    entry.reply !== undefined &&
    !entry.reply.rests_on.some((ground) => measures.has(ground.on))
  ) {
    problems.push('reply: rests on no measure of the programme');
  }
  const heard = comebacks.map((comeback) => comeback.heard);
  if (new Set(heard).size !== heard.length) problems.push('the same comeback twice');
  comebacks.forEach((comeback, i) => {
    const part = `comebacks.${String(i)}`;
    if (!new RegExp(`^«${NBSP}.+${NBSP}»$`, 'u').test(comeback.heard)) {
      problems.push(`${part}: what is heard stands in quotation marks, with their spaces`);
    }
    if (saidSentences(comeback.heard).length !== 1) {
      problems.push(`${part}: what is heard is one sentence`);
    }
    if (comeback.heard === entry.objection) problems.push(`${part}: the objection itself`);
  });
  return problems;
}
