/**
 * The proofs of our answers, read again on their documents (PLAN-OBJECTIONS §5, S4; D22.9 b).
 *
 * Every excerpt of eval/riposte-sources.json is the words of a public document — a study, a
 * decision —, copied with its page. This tool fetches each document, recognises it by its bytes,
 * draws its text page by page, and looks for each excerpt in it, at three levels it always says:
 *
 *   exact        the same words, whatever the spaces, the apostrophes and the dashes;
 *   hyphenation  the same, once the words a line cut in two are joined again;
 *   skeleton     the same letters and digits, without accents, case or punctuation.
 *
 * A FIGURE IS NEVER FUZZY: at every level, each figure of an excerpt is compared whole and in its
 * place — « 0,3 » is not « 0,38 », « 0.2 » is not « 0,2 », even where the skeleton forgives
 * accents, case and punctuation (`atoms`). A figure the page writes elsewhere proves nothing.
 *
 *   npx tsx scripts/riposte-sources.ts [--only rip-NN] [--offline] [--file <url>=<path>]…
 *                                      [--browser] [--write]
 *
 *   --only     one answer;
 *   --offline  the copies already made, and no network;
 *   --file     a copy made by hand, for the document at that address;
 *   --browser  a document the site refuses to a script is asked for by a browser of the machine
 *              (Playwright, already in the project) — some sites did, on 7/12/2026;
 *   --judged   with --only, and nothing else: the fingerprint of the answer's judged text as it
 *              is now — what `verified` records, once a verifier of another model said « ok » on
 *              that very text (S3b). Nothing is fetched.
 *   --write    each excerpt gets its attestation in eval/riposte-sources.json: the fingerprint
 *              of the document, the page, the level, the day the document was fetched, and the
 *              fingerprint of the excerpt as it is written — never the excerpt itself, never
 *              `verified`. Only when every excerpt checked is found: otherwise nothing is written.
 *
 * Exit 0: every excerpt found. 3: an excerpt not found, or a PDF that is no longer the one
 * attested. 2: the arguments. 1: it could not work — a document it could not fetch or read, or
 * nothing to check. The number of excerpts checked is always printed: « 0 checked » is not a
 * success.
 *
 * Local, on demand: NEVER RUN BY THE BUILD, NEVER BY THE CI — the CI holds only that each excerpt,
 * as written, carries an attestation (scripts/editorial.test.ts). It fetches under a generic
 * client name — not USER_AGENT of scripts/aec-common.ts, which names the project —, https only,
 * one document at a time, each bounded in size and time. The copies go to
 * scratch/riposte-sources/, which git ignores: downloads only, of which nothing is ever run —
 * `pdftotext` reads them, called without a shell. They are not under private/, so that the
 * verifier of another model reads the same bytes (§4, pass 3).
 *
 * What it catches: an excerpt retouched, a wrong page, a document replaced under the same
 * address, a dead link. What it does not: a wrong reading of a true excerpt, a newer edition, a
 * passage where the report quotes someone else — that is the verifier's work. A web page changes
 * without notice (a menu, a date): its fingerprint is noted, and a new one is no alarm — the
 * excerpt found again is what counts.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';

export const SOURCES_PATH = 'eval/riposte-sources.json';
export const RIPOSTE_PATH = 'data/2026/riposte.json';
export const COPIES_DIR = 'scratch/riposte-sources';

/** A generic client name: nothing in it says who asks, or for which site. */
const CLIENT = 'Mozilla/5.0 (compatible; document-check/1.0)';
const MAX_BYTES = 60 * 1024 * 1024;
const MAX_HOPS = 5;
const TIMEOUT_MS = 90_000;
/** Below this many letters, a PDF is an image of text: read by eye, never passed. */
const MIN_LETTERS = 200;

export type Level = 'exact' | 'hyphenation' | 'skeleton';
export const LEVELS: readonly Level[] = ['exact', 'hyphenation', 'skeleton'];
export type DocumentType = 'pdf' | 'html';

/** What --write leaves on an excerpt: that it was found, where, how, and on what. */
export interface Attestation {
  /** The day the document was fetched: the bytes the excerpt was found in. */
  on: string;
  type: DocumentType;
  /** The fingerprint of the document's bytes. */
  document_sha256: string;
  /** The page of the PDF where it was found (« 3 », or « 3-4 » across two); « 1 » for a page. */
  page: string;
  level: Level;
  /** The fingerprint of the excerpt as it is written: retouched, it is attested no more. */
  excerpt_sha256: string;
}

export interface SourceRecord {
  for: string;
  url: string;
  where: string;
  excerpt: string;
  consulted_on: string;
  /** A document of a series — a monthly count, a yearly note —: the day to read it again. */
  recheck_on?: string;
  attested?: Attestation;
}

/** What the machine that holds the book wrote of an answer (scripts/riposte-book.ts). */
export interface BookAttestation {
  /** The day, in Paris. */
  on: string;
  /** The fingerprint of the text that was checked: retouched since, it is attested no more. */
  judged_sha256: string;
}

export interface SourcesFile {
  meta: Record<string, unknown>;
  entries: Record<string, SourceRecord[]>;
  verified: Record<string, unknown>;
  /** The models that wrote each answer, from the history: its verifier is none of them. */
  written_by?: Record<string, string[]>;
  /** The figures of each spoken answer that the book holds, read in the book (D23.2). */
  book?: Record<string, BookAttestation>;
}

export const sha256 = (bytes: string | Uint8Array): string =>
  createHash('sha256').update(bytes).digest('hex');

/** A value whose objects list their keys in one order: the same content, the same JSON. */
export function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value !== null && typeof value === 'object') {
    const object = value as Record<string, unknown>;
    return Object.fromEntries(
      Object.keys(object)
        .sort()
        .map((key) => [key, canonical(object[key])]),
    );
  }
  return value;
}

/** What a verifier of another model judges of an answer (§4, pass 3; data/2026/riposte.json). */
export interface Judged {
  objection: string;
  answer: string;
  /** What not to say: the form of a page that is not reworked (src/lib/replies.ts). */
  avoid?: string;
  /** What to say, and what comes back: the form of a reworked page (D23.1). */
  reply?: unknown;
  comebacks?: unknown;
  /** The measures it rests on, each pinned by its fingerprint: the book they were read in. */
  supports: readonly unknown[];
  /** The block of proofs, the limit under a fact with it (D23.7). */
  studies?: unknown;
}

/**
 * The fingerprint of the text a verifier judged: our words — the objection, the answer, what not
 * to say or what to say and what comes back, the block of proofs —, the measures they rest on,
 * and the excerpts of the documents, each with its address and its page. Its address, its chip
 * and its review are not judged; the attestations and the days of reading are not text. A verdict
 * is worth this fingerprint only: any retouch annuls it, and scripts/editorial.test.ts refuses it
 * (S3b).
 *
 * Only the keys an answer HAS are written: an answer that is not reworked yet keeps the
 * fingerprint — and so the verdict — it had before the two forms existed (PLAN-QUOI-DIRE §5; the
 * thirteen verdicts of December are the proof that the schema changed nothing for them).
 */
export function judgedSha256(entry: Judged, records: readonly SourceRecord[]): string {
  const excerpts = records
    .map((record) => ({
      for: record.for,
      url: record.url,
      where: record.where,
      excerpt: record.excerpt,
    }))
    .map((record) => JSON.stringify(canonical(record)))
    .sort();
  const judged = {
    objection: entry.objection,
    answer: entry.answer,
    ...(entry.avoid === undefined ? {} : { avoid: entry.avoid }),
    ...(entry.reply === undefined ? {} : { reply: entry.reply }),
    ...(entry.comebacks === undefined ? {} : { comebacks: entry.comebacks }),
    supports: entry.supports,
    studies: entry.studies ?? null,
    excerpts,
  };
  return sha256(JSON.stringify(canonical(judged)).normalize('NFC'));
}

/** The fingerprint of an excerpt as it is written. */
export const excerptHash = (excerpt: string): string => sha256(excerpt.normalize('NFC'));

/**
 * One spelling of what a PDF's text never keeps: compatibility forms (ligatures, superscripts,
 * no-break spaces), apostrophes, double quotes, dashes and minus signs, and every run of spaces.
 */
export function flat(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/[\u2018\u2019\u02bc\u2032`\u00b4]/g, "'")
    .replace(/[\u201c\u201d\u201e]/g, '"')
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2212]/g, '-')
    .replace(/\s+/gu, ' ')
    .trim();
}

/** The words a line cut in two, joined again: « écono-⏎mique » is « économique ». */
export function joined(raw: string): string {
  return raw.replace(/\u00ad/g, '').replace(/(\p{L})-[ \t]*\r?\n[ \t]*(\p{Ll})/gu, '$1$2');
}

/** A figure of a flat text: digits, a French thousands separator, decimals after a comma. */
const FIGURE = /\d(?:[\d ]*\d)?(?:,\d+)?/g;
/** An atom: a figure, whole, between two brackets no text writes. */
const ATOM = /(\u27e6[^\u27e7]*\u27e7)/;

/** The figures of a text, each whole: « 1 069 » is 1069, « 0,38 » is 0,38 — never 0 and 38. */
export function figuresOf(text: string): string[] {
  return [...flat(text).matchAll(FIGURE)].map((match) => match[0].replace(/ /g, ''));
}

/**
 * Each figure of a flat text as one atom, ⟦0,38⟧. A needle that holds ⟦0,3⟧ does not match
 * ⟦0,38⟧, nor ⟦0⟧.⟦38⟧ a page that writes ⟦0,38⟧: A FIGURE IS COMPARED WHOLE AND IN PLACE, at
 * every level. A figure that the page merely writes elsewhere proves nothing (mutants of
 * 7/12/2026: « 0,3 » for « 0,38 », « 0.2 » for « 0,2 », both held by a page-wide check).
 */
export function atoms(text: string): string {
  return text.replace(FIGURE, (figure) => `\u27e6${figure.replace(/ /g, '')}\u27e7`);
}

/**
 * Letters and digits only, without accents or case: what is left when nothing else matches.
 * Its atoms stay whole, their comma and their brackets with them.
 */
export function skeleton(text: string): string {
  return text
    .split(ATOM)
    .map((part, i) =>
      i % 2 === 1
        ? part
        : part
            .normalize('NFKD')
            .replace(/\p{M}/gu, '')
            .toLowerCase()
            .replace(/[^a-z0-9]/g, ''),
    )
    .join('');
}

export interface Found {
  level: Level;
  /** « 3 », or « 3-4 » for an excerpt that runs from one page onto the next. */
  page: string;
}

export interface Search {
  found: Found | null;
  /** When not found: the figures of the excerpt that the document writes nowhere. */
  missing: string[];
}

const compare: Readonly<Record<Level, (text: string) => string>> = {
  exact: (text) => atoms(flat(text)),
  hyphenation: (text) => atoms(flat(joined(text))),
  skeleton: (text) => skeleton(atoms(flat(joined(text)))),
};

/**
 * Where an excerpt is written in a document of `pages`: the first level at which a page — or
 * two pages in a row — holds its words, each of its figures whole and in its place.
 */
export function findExcerpt(excerpt: string, pages: readonly string[]): Search {
  const windows: { page: string; text: string }[] = [
    ...pages.map((text, i) => ({ page: String(i + 1), text })),
    ...pages.slice(0, -1).map((text, i) => ({
      page: `${String(i + 1)}-${String(i + 2)}`,
      text: `${text}\n${pages[i + 1] ?? ''}`,
    })),
  ];
  for (const level of LEVELS) {
    const needle = compare[level](excerpt);
    if (needle === '') continue;
    const window = windows.find((candidate) => compare[level](candidate.text).includes(needle));
    if (window !== undefined) return { found: { level, page: window.page }, missing: [] };
  }
  const written = new Set(figuresOf(joined(pages.join('\n'))));
  return { found: null, missing: figuresOf(excerpt).filter((figure) => !written.has(figure)) };
}

/** What a document is, by its first bytes and by what the server said it was. */
export function typeOf(bytes: Uint8Array, contentType = ''): DocumentType | null {
  const head = Buffer.from(bytes.subarray(0, 1024)).toString('latin1');
  if (head.startsWith('%PDF-')) return 'pdf';
  if (/html/i.test(contentType) || /^\s*</.test(head)) return 'html';
  return null;
}

/** The text of a web page, block by block, without its scripts and styles. */
export function htmlText(html: string): string {
  const root = parse(html);
  for (const element of root.querySelectorAll('script, style, template, noscript')) {
    element.remove();
  }
  return root.structuredText;
}

/** The pages of a PDF's text as `pdftotext` writes it: one form feed after each page. */
export function pdfPages(text: string): string[] {
  const pages = text.split('\f');
  if (pages.length > 1 && (pages.at(-1) ?? '').trim() === '') pages.pop();
  return pages;
}

const letters = (pages: readonly string[]): number =>
  pages.reduce((n, page) => n + (page.match(/\p{L}/gu)?.length ?? 0), 0);

// --- What touches the disk and the network -----------------------------------------------------

interface Copy {
  url: string;
  /** Where the bytes came from: the address itself, a browser, or a file given by hand. */
  how: 'fetch' | 'browser' | 'file';
  /** The address that answered, and the redirects on the way. */
  final: string;
  hops: string[];
  type: DocumentType;
  sha256: string;
  bytes: number;
  fetched_at: string;
}

const keyOf = (url: string): string => sha256(url).slice(0, 16);
const copyPaths = (url: string, type: DocumentType): { data: string; meta: string } => ({
  data: join(COPIES_DIR, `${keyOf(url)}.${type}`),
  meta: join(COPIES_DIR, `${keyOf(url)}.json`),
});

async function bounded(response: Response): Promise<Uint8Array> {
  const reader = response.body?.getReader();
  if (reader === undefined) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error(`larger than ${String(MAX_BYTES)} bytes`);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

async function fetched(
  url: string,
): Promise<{ bytes: Uint8Array; final: string; hops: string[]; type: string }> {
  let at = url;
  const hops: string[] = [];
  for (let hop = 0; hop <= MAX_HOPS; hop += 1) {
    if (!at.startsWith('https://')) throw new Error(`not https: ${at}`);
    const response = await fetch(at, {
      redirect: 'manual',
      headers: { 'User-Agent': CLIENT, Accept: 'application/pdf,text/html;q=0.9,*/*;q=0.5' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (location === null) throw new Error(`HTTP ${String(response.status)} without a location`);
      hops.push(`${String(response.status)} ${at}`);
      at = new URL(location, at).toString();
      continue;
    }
    if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
    return {
      bytes: await bounded(response),
      final: at,
      hops,
      type: response.headers.get('content-type') ?? '',
    };
  }
  throw new Error(`more than ${String(MAX_HOPS)} redirects`);
}

/**
 * The page a bot check puts before the document (Cloudflare's « Just a moment… »). It clears
 * itself within seconds and the document loads in its place; saved as it was, it made every
 * excerpt of a page « not found » (the OECD, 8 December 2026).
 */
export const isBotCheck = (title: string): boolean => /^\s*just a moment/i.test(title);
const CHECK_WAIT_MS = 60_000;

/** The same document, asked for by a browser of the machine: a page as a page, a PDF as a download. */
async function browsed(url: string): Promise<{ bytes: Uint8Array; final: string; type: string }> {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ acceptDownloads: true });
    const page = await context.newPage();
    const download = page.waitForEvent('download', { timeout: TIMEOUT_MS }).catch(() => null);
    // A page being replaced has no title to read yet: still waiting.
    const checking = (): Promise<boolean> => page.title().then(isBotCheck, () => true);
    let html: string | null = null;
    let kept = false;
    let final = url;
    let type = '';
    try {
      const response = await page.goto(url, { waitUntil: 'load', timeout: TIMEOUT_MS });
      final = page.url();
      type = (await response?.allHeaders())?.['content-type'] ?? '';
      if (/pdf/i.test(type) && response !== null) {
        return { bytes: await response.body(), final, type };
      }
      for (let waited = 0; waited < CHECK_WAIT_MS && (await checking()); waited += 2_000) {
        await page.waitForTimeout(2_000);
      }
      kept = await checking();
      await page.waitForLoadState('networkidle', { timeout: TIMEOUT_MS }).catch(() => undefined);
      final = page.url();
      html = await page.content();
    } catch {
      // A PDF served as an attachment starts a download, and the navigation stops there.
    }
    if (kept) throw new Error('the site kept its bot check: no document to compare');
    if (html !== null) return { bytes: Buffer.from(html, 'utf8'), final, type: 'text/html' };
    const file = await download;
    if (file === null) throw new Error('the browser got neither a page nor a download');
    // Read before the context closes: it deletes what it downloaded.
    const bytes = readFileSync(await file.path());
    return { bytes, final: file.url(), type: '' };
  } finally {
    await browser.close();
  }
}

function saved(copy: Omit<Copy, 'sha256' | 'bytes' | 'fetched_at'>, bytes: Uint8Array): Copy {
  mkdirSync(COPIES_DIR, { recursive: true });
  const meta: Copy = {
    ...copy,
    sha256: sha256(bytes),
    bytes: bytes.byteLength,
    fetched_at: new Date().toISOString(),
  };
  const paths = copyPaths(copy.url, copy.type);
  writeFileSync(paths.data, bytes);
  writeFileSync(paths.meta, `${JSON.stringify(meta, null, 2)}\n`);
  return meta;
}

/** The copy made before, as it was: a copy whose bytes changed on the disk is refused. */
function kept(url: string): { copy: Copy; bytes: Uint8Array } {
  const meta = join(COPIES_DIR, `${keyOf(url)}.json`);
  if (!existsSync(meta)) throw new Error('no copy yet: run once without --offline');
  const copy = JSON.parse(readFileSync(meta, 'utf8')) as Copy;
  const bytes = readFileSync(copyPaths(url, copy.type).data);
  if (sha256(bytes) !== copy.sha256) throw new Error('the copy changed on the disk');
  return { copy, bytes };
}

async function obtained(
  url: string,
  options: { offline: boolean; browser: boolean; files: ReadonlyMap<string, string> },
): Promise<{ copy: Copy; bytes: Uint8Array }> {
  const given = options.files.get(url);
  if (given !== undefined) {
    const bytes = readFileSync(given);
    const type = typeOf(bytes);
    if (type === null) throw new Error(`${given}: neither a PDF nor a web page`);
    return { copy: saved({ url, how: 'file', final: url, hops: [], type }, bytes), bytes };
  }
  if (options.offline) return kept(url);
  let got: { bytes: Uint8Array; final: string; hops: string[]; type: string; how: Copy['how'] };
  try {
    got = { ...(await fetched(url)), how: 'fetch' };
  } catch (error) {
    if (!options.browser) throw error;
    console.log(`  ${url}: ${(error as Error).message} — asked again by a browser`);
    got = { ...(await browsed(url)), hops: [], how: 'browser' };
  }
  const type = typeOf(got.bytes, got.type);
  if (type === null) throw new Error(`neither a PDF nor a web page (${got.type || 'no type'})`);
  const copy = saved({ url, how: got.how, final: got.final, hops: got.hops, type }, got.bytes);
  return { copy, bytes: got.bytes };
}

function pagesOf(copy: Copy, bytes: Uint8Array): string[] {
  if (copy.type === 'html') return [htmlText(Buffer.from(bytes).toString('utf8'))];
  const text = execFileSync(
    'pdftotext',
    ['-enc', 'UTF-8', '-q', copyPaths(copy.url, copy.type).data, '-'],
    { maxBuffer: 256 * 1024 * 1024 },
  ).toString('utf8');
  return pdfPages(text);
}

// --- The command ----------------------------------------------------------------------------------

export interface Options {
  only: string | null;
  offline: boolean;
  browser: boolean;
  write: boolean;
  judged: boolean;
  files: Map<string, string>;
}

/** The arguments, read strictly: anything unknown stops everything before anything is read. */
export function optionsOf(argv: readonly string[]): Options | string {
  const options: Options = {
    only: null,
    offline: false,
    browser: false,
    write: false,
    judged: false,
    files: new Map(),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i] ?? '';
    if (arg === '--offline') options.offline = true;
    else if (arg === '--browser') options.browser = true;
    else if (arg === '--write') options.write = true;
    else if (arg === '--judged') options.judged = true;
    else if (arg === '--only') {
      const id = argv[(i += 1)];
      if (id === undefined || !/^rip-\d{2}$/.test(id))
        return '--only takes an answer, such as rip-16';
      if (options.only !== null) return '--only once';
      options.only = id;
    } else if (arg === '--file') {
      const pair = argv[(i += 1)] ?? '';
      // The last « = »: an address may hold one in its query, a path of the machine hardly.
      const at = pair.lastIndexOf('=');
      if (!pair.startsWith('https://') || at === -1 || at === pair.length - 1) {
        return '--file takes <address>=<path>';
      }
      options.files.set(pair.slice(0, at), pair.slice(at + 1));
    } else return `unknown argument: ${arg}`;
  }
  if (options.offline && options.browser)
    return '--offline asks nothing of the network: no --browser';
  if (
    options.judged &&
    (options.only === null ||
      options.offline ||
      options.browser ||
      options.write ||
      options.files.size > 0)
  ) {
    return '--judged takes --only rip-NN, and nothing else';
  }
  return options;
}

async function main(): Promise<number> {
  const options = optionsOf(process.argv.slice(2));
  if (typeof options === 'string') {
    console.error(`riposte-sources: ${options}`);
    return 2;
  }
  const file = JSON.parse(readFileSync(SOURCES_PATH, 'utf8')) as SourcesFile;
  if (options.judged) {
    const id = options.only ?? '';
    const answers = JSON.parse(readFileSync(RIPOSTE_PATH, 'utf8')) as {
      entries: (Judged & { id: string })[];
    };
    const entry = answers.entries.find((candidate) => candidate.id === id);
    if (entry === undefined) {
      console.error(`riposte-sources: no answer ${id} in ${RIPOSTE_PATH}`);
      return 2;
    }
    console.log(`${id}: ${judgedSha256(entry, file.entries[id] ?? [])}`);
    return 0;
  }
  const ids = Object.keys(file.entries).filter(
    (id) => options.only === null || id === options.only,
  );
  if (ids.length === 0) {
    console.error(`riposte-sources: no excerpt for ${options.only ?? 'any answer'}`);
    return 2;
  }
  for (const url of options.files.keys()) {
    if (!ids.some((id) => (file.entries[id] ?? []).some((record) => record.url === url))) {
      console.error(
        `riposte-sources: --file ${url}: no excerpt of ${options.only ?? 'any answer'} cites it`,
      );
      return 2;
    }
  }
  const byDocument = new Map<string, { id: string; record: SourceRecord }[]>();
  for (const id of ids) {
    for (const record of file.entries[id] ?? []) {
      byDocument.set(record.url, [...(byDocument.get(record.url) ?? []), { id, record }]);
    }
  }

  let checked = 0;
  let unread = 0;
  const notFound: string[] = [];
  const changed: string[] = [];
  const levels: Record<Level, number> = { exact: 0, hyphenation: 0, skeleton: 0 };
  const attest: { record: SourceRecord; attestation: Attestation }[] = [];
  for (const [url, records] of [...byDocument].sort(([a], [b]) => a.localeCompare(b))) {
    console.log(url);
    let got: { copy: Copy; bytes: Uint8Array };
    let pages: string[];
    try {
      got = await obtained(url, options);
      pages = pagesOf(got.copy, got.bytes);
    } catch (error) {
      console.log(`  could not be read: ${(error as Error).message}`);
      unread += records.length;
      continue;
    }
    const { copy } = got;
    console.log(
      `  ${copy.type}, ${String(pages.length)} page(s), ${String(copy.bytes)} bytes, sha256 ${copy.sha256.slice(0, 16)}… (${copy.how}${copy.hops.length > 0 ? `, ${String(copy.hops.length)} redirect(s)` : ''})`,
    );
    const textless = copy.type === 'pdf' && letters(pages) < MIN_LETTERS;
    if (textless) console.log('  a PDF without text: to be read by eye, never passed');
    for (const { id, record } of records) {
      checked += 1;
      const name = `${id} ${record.for} (« ${record.where} »)`;
      const before = record.attested;
      if (copy.type === 'pdf' && before !== undefined && before.document_sha256 !== copy.sha256) {
        changed.push(name);
        console.log(`  ${name}: THE PDF IS NO LONGER THE ONE ATTESTED on ${before.on}`);
      }
      const search = textless ? { found: null, missing: [] } : findExcerpt(record.excerpt, pages);
      if (search.found === null) {
        notFound.push(name);
        const why =
          search.missing.length > 0
            ? ` — the document writes nowhere ${search.missing.join(', ')}`
            : '';
        console.log(`  ${name}: NOT FOUND${why}`);
        continue;
      }
      levels[search.found.level] += 1;
      // The page we write is the printed one; the tool counts the pages of the PDF. Equal in most
      // documents, not in a report whose first pages are numbered apart: said, never refused.
      const printed = /\bp\.\s?(\d+)/.exec(record.where)?.[1];
      const elsewhere =
        copy.type === 'pdf' &&
        printed !== undefined &&
        !search.found.page.split('-').includes(printed);
      console.log(
        `  ${name}: found, page ${search.found.page} of the ${copy.type === 'pdf' ? 'PDF' : 'page'}, ${search.found.level}${elsewhere ? ` — written « p. ${printed} »: is it the printed page?` : ''}`,
      );
      attest.push({
        record,
        attestation: {
          on: copy.fetched_at.slice(0, 10),
          type: copy.type,
          document_sha256: copy.sha256,
          page: search.found.page,
          level: search.found.level,
          excerpt_sha256: excerptHash(record.excerpt),
        },
      });
    }
  }

  const found = levels.exact + levels.hyphenation + levels.skeleton;
  console.log(
    `\n${String(checked)} excerpt(s) checked: ${String(found)} found (${String(levels.exact)} exact, ${String(levels.hyphenation)} hyphenation, ${String(levels.skeleton)} skeleton), ${String(notFound.length)} not found, ${String(unread)} unread; ${String(changed.length)} on a PDF that changed.`,
  );
  const code = checked === 0 || unread > 0 ? 1 : notFound.length > 0 || changed.length > 0 ? 3 : 0;
  if (options.write && code === 0) {
    for (const { record, attestation } of attest) record.attested = attestation;
    writeFileSync(SOURCES_PATH, `${JSON.stringify(file, null, 2)}\n`);
    console.log(`${String(attest.length)} attestation(s) written to ${SOURCES_PATH}.`);
  } else if (options.write) {
    console.log('Nothing written: an attestation is written only when every excerpt is found.');
  }
  return code;
}

if (process.argv[1] !== undefined && /riposte-sources\.ts$/.test(process.argv[1])) {
  main().then(
    (code) => {
      process.exitCode = code;
    },
    (error: unknown) => {
      console.error(`riposte-sources: ${(error as Error).message}`);
      process.exitCode = 1;
    },
  );
}
