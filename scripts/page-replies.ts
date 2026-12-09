/**
 * A page of an objection as a build ships it, read for what it says aloud (PLAN-QUOI-DIRE §4 and
 * §5, « Build » ; D23.1, D23.2, D23.6 ; `14-risques.md` R85).
 *
 * An answer has two forms, and so has its page: the one that ends on what not to say, and the
 * one that opens on what to say. This module reads a built page as a parser reads it and says
 * what is wrong with it — pure, so that scripts/page-replies.test.ts can play each rule on
 * invented pages before it reads the builds.
 *
 * What it holds, on a page that says what to say:
 *
 *   - what is said stands in ONE block, kept out of a search engine's snippet (`data-nosnippet`),
 *     before « Ce que dit le texte » and the proofs;
 *   - the reply at the top, then each comeback of the file as it is heard and, right under it,
 *     its reply: as many as the file writes, in its order, word for word;
 *   - under each reply, in the same frame, one link per ground it names — to the official page
 *     of the measure, landing on its passage, or to the public document, at the page the fact is
 *     read on — and no link on the flat of the reply;
 *   - a link's text never leads to two places;
 *   - the close of the block of proofs, when its file names where it is read, has its own
 *     source line right under it — the document, and its page;
 *   - the page carries neither « ne pas dire » nor its label: one form or the other;
 *   - the preview of a link to the page stays what it was — « Préparé avec une IA. » then « Ce
 *     que dit le texte » — and holds nothing of what is said;
 *   - the line that says the replies come back after the vote is there, hidden, and the guard
 *     that shows it runs before the first paint.
 *
 * In the « scrutin » build the same page holds nothing of what is said, and shows that line.
 */
import { parse, type HTMLElement } from 'node-html-parser';
import { saidSentences, wordsOf } from '../src/lib/replies.js';
import { decodeEntities } from './page-tags.js';

/** A text as two of them are compared: any run of spaces as one, apostrophes straightened. */
export const plain = (text: string): string =>
  text.replace(/\s+/g, ' ').replace(/[’ʼ]/g, "'").trim();

/** A link the page must show under a reply. */
export interface SaidLink {
  /** Where it leads: the official page of the measure's section, or the public document. */
  href: string;
  /** The passage it lands on, for a measure; null for a document. */
  fragment: string | null;
  /** The page the fact is read on, which the link's text ends with; null where none is given. */
  where: string | null;
}
/** A reply of the file, and the links its grounds make. */
export interface SaidReply {
  text: string;
  links: SaidLink[];
}
/** What the file says of a page that says what to say. */
export interface SaidPage {
  reply: SaidReply;
  comebacks: { heard: string; reply: SaidReply }[];
  /** « Ce que dit le texte ». */
  answer: string;
  /** The description of a link to the page, as the build writes it. */
  description: string;
  /** The sentences of the kit that stand in a frame without being a reply of the file. */
  fixed: string[];
  /** The label of « ne pas dire »: never on this page. */
  legacyLabel: string;
  /**
   * The source line under the close of the block of proofs: the document the close quotes and
   * its page there. Null where the file names none — and then the close has no line under it.
   */
  close?: SaidLink | null;
  /**
   * The sentence the line at the foot of the page begins with: whether the page has figures to
   * check (D23.15). Unchecked where the file gives none.
   */
  authorship?: string;
  /**
   * The texts of the block of proofs, which the « scrutin » build keeps (D23.6). A reply may say
   * a fact in the words its block writes it: there, in the file of the page, it is the block's.
   */
  block?: string[];
}

/** Under this many words a sentence is no signature: « Si, des gens partent » is said anywhere. */
const SIGNATURE_WORDS = 6;

/**
 * What a page says aloud and nothing else says: each sentence of its replies and each comeback
 * as heard, without their last point — but a sentence « Ce que dit le texte » writes too, which
 * the preview of a link and the sheet of « Demander » rightly carry, and a sentence too short to
 * be anyone's.
 */
export function signatures(page: Pick<SaidPage, 'reply' | 'comebacks' | 'answer'>): string[] {
  const answer = plain(page.answer);
  const said = [
    page.reply.text,
    ...page.comebacks.flatMap((comeback) => [
      // The words of the other, without the quotation marks they are printed in.
      comeback.heard.replace(/^\s*«\s*|\s*»\s*$/g, ''),
      comeback.reply.text,
    ]),
  ]
    .flatMap(saidSentences)
    .map(plain);
  return [...new Set(said)].filter(
    (sentence) => wordsOf(sentence).length >= SIGNATURE_WORDS && !answer.includes(sentence),
  );
}

/**
 * The signatures a file holds: what is said, found where it must not be. Read twice — as a
 * reader sees the text, tags removed, so that a word set in bold does not hide its sentence;
 * and as the file is written, so that a sentence in an attribute, in a `content` or in a
 * string of data is seen too.
 */
export function saidIn(text: string, sentences: readonly string[]): string[] {
  const decoded = decodeEntities(text);
  const seen = plain(decoded.replace(/<[^>]+>/g, ' '));
  const written = plain(decoded);
  return sentences.filter((sentence) => seen.includes(sentence) || written.includes(sentence));
}

const textOf = (node: HTMLElement | null | undefined): string => plain(node?.text ?? '');
/** The head of a page as a link's preview is made of it: its title and every `content`. */
function previewOf(root: HTMLElement): string {
  return [
    root.querySelector('title')?.text ?? '',
    ...root.querySelectorAll('meta').map((meta) => meta.getAttribute('content') ?? ''),
  ].join(' \n ');
}

/** What is wrong with the built page of an answer that says what to say; empty when nothing is. */
export function spokenPageProblems(html: string, page: SaidPage): string[] {
  const problems: string[] = [];
  const root = parse(html);

  const blocks = root.querySelectorAll('.r-said');
  const said = blocks[0];
  if (blocks.length !== 1 || said === undefined) {
    return [`${String(blocks.length)} block(s) of what is said, for one`];
  }
  if (!said.hasAttribute('data-nosnippet')) {
    problems.push('what is said is not kept out of a snippet (data-nosnippet)');
  }

  // The order of the page: what is said, then the file.
  const order = root
    .querySelectorAll('.r-said, .r-file')
    .map((node) => (node.classList.contains('r-said') ? 'said' : 'file'));
  if (order.join(' ') !== 'said file') {
    problems.push('what is said does not come before « Ce que dit le texte » and the proofs');
  }
  const file = root.querySelector('.r-file');
  if (file !== null) {
    if (!textOf(file).includes(plain(page.answer))) {
      problems.push('« Ce que dit le texte » is not in the file of the page, word for word');
    }
    if (file.querySelector('.say') !== null) problems.push('a frame stands in the file');
  }

  // The close of the block of proofs: its own source line when the file names where it is read,
  // and none otherwise — a line there would give the close to a document it does not quote.
  const lines = root
    .querySelectorAll('.studies > .ref')
    .map((line) => ({ line, link: line.querySelector('a') }));
  const close = page.close ?? null;
  if (close === null) {
    if (lines.length > 0) problems.push('a source line under a close whose file names none');
  } else {
    const [first] = lines;
    const block = root.querySelector('.studies');
    if (lines.length !== 1 || first === undefined || block?.lastElementChild !== first.line) {
      problems.push('the close of the block has no source line right under it');
    } else if (first.link?.getAttribute('href') !== close.href) {
      problems.push('the source line under the close does not lead to its document');
    } else if (close.where !== null && !textOf(first.link).includes(plain(close.where))) {
      problems.push(`the source line under the close does not name « ${close.where} »`);
    }
  }

  // The frames: the reply at the top, one per comeback, then those of the kit.
  const frames = root.querySelectorAll('.say');
  const replies = [page.reply, ...page.comebacks.map((comeback) => comeback.reply)];
  if (frames.some((frame) => frame.closest('.r-said') === null)) {
    problems.push('a frame stands outside what is said');
  }
  const tops = frames.filter((frame) => frame.classList.contains('say-top'));
  if (tops.length !== 1 || tops[0] !== frames[0]) {
    problems.push('the reply at the top is not the first frame, or not the only one of its kind');
  }
  if (frames.length !== replies.length + page.fixed.length) {
    problems.push(
      `${String(frames.length)} frames for ${String(replies.length)} replies and ${String(page.fixed.length)} of the kit`,
    );
  }
  const linked = new Map<string, string>();
  replies.forEach((reply, at) => {
    const name = at === 0 ? 'the reply' : `comeback ${String(at)}`;
    const frame = frames[at];
    if (frame === undefined) return;
    if (textOf(frame.querySelector('.say-text')) !== plain(reply.text)) {
      problems.push(`${name}: the frame does not say the reply of the file, word for word`);
    }
    if (frame.querySelector('.say-fill a') !== null) {
      problems.push(`${name}: a link stands on the reply itself`);
    }
    const links = frame.querySelectorAll('.say-grounds a');
    if (links.length !== reply.links.length) {
      problems.push(
        `${name}: ${String(links.length)} link(s) under it for ${String(reply.links.length)} ground(s)`,
      );
    }
    reply.links.forEach((expected, n) => {
      const link = links[n];
      if (link === undefined) return;
      const text = textOf(link);
      const href = link.getAttribute('href') ?? '';
      const fragment = link.getAttribute('data-fragment') ?? null;
      if (href !== expected.href || fragment !== expected.fragment) {
        problems.push(`${name}: its link ${String(n + 1)} does not lead where its ground is`);
      }
      if (text === '') problems.push(`${name}: its link ${String(n + 1)} has no text`);
      if (expected.where !== null && !text.endsWith(plain(expected.where))) {
        problems.push(`${name}: its link ${String(n + 1)} does not name « ${expected.where} »`);
      }
    });
    for (const link of links) {
      const text = textOf(link);
      const href = link.getAttribute('href') ?? '';
      const known = linked.get(text);
      if (known !== undefined && known !== href) {
        problems.push(`« ${text} » leads to two places under the replies`);
      }
      linked.set(text, href);
    }
  });
  // « Où c'est écrit »: a line is written once. Two lines that read the same and lead to the same
  // place — two paragraphs of one section — said nothing more the second time (lot 3, « europe »).
  // A line with its words under it is another line: the quotation is what it adds.
  const written = new Set<string>();
  for (const line of root.querySelectorAll('.r-written > li')) {
    if (line.querySelector('.verbatim') !== null) continue;
    const key = line
      .querySelectorAll('a')
      .map(
        (link) =>
          `${textOf(link)} → ${link.getAttribute('href') ?? ''} ${link.getAttribute('data-fragment') ?? ''}`,
      )
      .join(' | ');
    if (written.has(key)) {
      problems.push(`« Où c'est écrit » writes a line twice: ${textOf(line)}`);
    }
    written.add(key);
  }
  page.fixed.forEach((sentence, n) => {
    const frame = frames[replies.length + n];
    if (frame === undefined) return;
    if (textOf(frame.querySelector('.say-text')) !== plain(sentence)) {
      problems.push(`the frame of the kit ${String(n + 1)} does not say its sentence`);
    }
    if (frame.querySelector('a') !== null) problems.push('a frame of the kit carries a link');
  });

  // What comes back: as many as the file, each as heard, its reply right under it.
  const heads = root.querySelectorAll('.r-back');
  if (heads.length !== page.comebacks.length) {
    problems.push(
      `${String(heads.length)} comeback(s) on the page, ${String(page.comebacks.length)} in the file`,
    );
  }
  page.comebacks.forEach((comeback, n) => {
    const head = heads[n];
    if (head === undefined) return;
    if (textOf(head) !== plain(comeback.heard)) {
      problems.push(`comeback ${String(n + 1)}: not the words of the file`);
    }
    if (head.closest('.r-said') === null) {
      problems.push(`comeback ${String(n + 1)}: outside what is said`);
    }
    if (head.nextElementSibling !== frames[n + 1]) {
      problems.push(`comeback ${String(n + 1)}: its reply is not right under it`);
    }
  });

  // One form or the other.
  if (root.querySelectorAll('h2').some((title) => textOf(title) === plain(page.legacyLabel))) {
    problems.push('the page says what to say AND what not to say');
  }

  // The preview of a link to the page.
  for (const selector of ['meta[name="description"]', 'meta[property="og:description"]']) {
    const content = root.querySelector(selector)?.getAttribute('content');
    if (content === undefined || plain(content) !== plain(page.description)) {
      problems.push(`${selector}: not « Préparé avec une IA. » then « Ce que dit le texte »`);
    }
  }
  for (const sentence of saidIn(previewOf(root), signatures(page))) {
    problems.push(`the preview of a link carries what is said: « ${sentence} »`);
  }

  // The line at the foot: « chiffres vérifiés » only where there is a figure to check (D23.15).
  if (page.authorship !== undefined) {
    const foot = textOf(root.querySelector('.authorship'));
    if (!foot.startsWith(plain(page.authorship))) {
      problems.push(`the line at the foot does not begin with « ${page.authorship} »`);
    }
  }

  // Electoral silence: the line that says it comes back, hidden; the guard before the paint.
  const paused = root.querySelectorAll('.r-paused');
  if (paused.length !== 1 || paused[0]?.classList.contains('r-paused-on') === true) {
    problems.push('the line of the electoral silence is not there once, hidden');
  }
  if (paused.some((line) => line.closest('.r-said') !== null)) {
    problems.push('the line of the electoral silence is inside what it replaces');
  }
  if (
    !root.querySelectorAll('head script').some((script) => script.text.includes('data-silence'))
  ) {
    problems.push('no guard of the electoral silence before the first paint');
  }
  return problems;
}

/** The same page in the « scrutin » build: nothing of what is said, and the line that says so. */
export function silentPageProblems(html: string, page: SaidPage): string[] {
  const problems: string[] = [];
  const root = parse(html);
  for (const selector of ['.r-said', '.say', '.r-back', '.r-backs', '.r-unsure']) {
    if (root.querySelector(selector) !== null) {
      problems.push(`the « scrutin » build holds « ${selector} »`);
    }
  }
  // What is said, nowhere outside the file of the page; inside it, only where the block of
  // proofs writes it too (D23.6: the proofs stay, and a reply may say a fact in their words).
  const said = [...signatures(page), ...page.fixed.map(plain)];
  const block = (page.block ?? []).map(plain);
  const rest = parse(html);
  const file = rest.querySelector('.r-file');
  const fileHtml = file?.toString() ?? '';
  file?.remove();
  const found = [
    ...saidIn(rest.toString(), said),
    ...saidIn(fileHtml, said).filter((sentence) => !block.some((text) => text.includes(sentence))),
  ];
  for (const sentence of new Set(found)) {
    problems.push(`the « scrutin » build says: « ${sentence} »`);
  }
  const paused = root.querySelectorAll('.r-paused');
  if (paused.length !== 1 || paused[0]?.classList.contains('r-paused-on') !== true) {
    problems.push('the « scrutin » build does not show the line of the electoral silence');
  }
  if (!textOf(root.querySelector('.r-file')).includes(plain(page.answer))) {
    problems.push('the « scrutin » build lost « Ce que dit le texte »');
  }
  return problems;
}

/** A page that is not reworked: nothing of the new form on it, and its own label. */
export function legacyPageProblems(html: string, legacyLabel: string): string[] {
  const problems: string[] = [];
  const root = parse(html);
  for (const selector of ['.r-said', '.say', '.r-back', '.r-paused', '.r-file', '.limit']) {
    if (root.querySelector(selector) !== null) {
      problems.push(`a page that is not reworked holds « ${selector} »`);
    }
  }
  if (!root.querySelectorAll('h2').some((title) => textOf(title) === plain(legacyLabel))) {
    problems.push('a page that is not reworked lost « ne pas dire »');
  }
  return problems;
}
