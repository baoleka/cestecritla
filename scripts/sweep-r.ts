/**
 * A sweep of the pages of the objections at phone sizes (PLAN-QUOI-DIRE §4 and §10): what the
 * design promises, measured on every reworked page and on the list — after any change of a
 * reply, of a comeback, or of the layout.
 *
 * Under Chromium, on the pages whose answer says what to say (data/2026/riposte.json):
 *
 *   - the first screen: at 390 × 844 — the criterion of the plan — and at 390 × 664, the window
 *     a phone leaves once its bars are shown, the objection and the WHOLE text of the reply are
 *     in the window without scrolling, under the header of the site;
 *   - at five sizes: nothing overflows sideways, no text is drawn under 12 px, and every link
 *     of the page is a target of 44 px;
 *   - no link stands on the flat of the reply at the top;
 *   - on paper the flat falls, and with forced colours the frame is still drawn;
 *   - in a window of electoral silence, on the clock of the device: what is said is not shown,
 *     and the line that says it comes back is (D23.6).
 *
 * On the list: one card per answer, each a target, one column on a phone and two beyond.
 *
 * `--shots <dir>` also writes the captures the editor judges the design on — the first screen and
 * the whole page, in light and in dark — for every reworked page, for the list, and for each
 * page named with `--page` (a page that is not reworked is captured, never measured).
 *
 * It prints identifiers and numbers only, never a sentence, and exits with 1 when a criterion
 * fails.
 *
 * Run: npm run build && npm run sweep:r                       (dist/ by default)
 *      npx tsx scripts/sweep-r.ts --root dist-gists --shots <dir> --page /r/retraites/
 */
import { mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium, type Browser, type Page } from 'playwright';
import { silenceWindows } from '../src/lib/silence.js';
import { heldContext, serve } from './e2e-kit.js';

const argv = process.argv.slice(2);
const option = (name: string): string | null => {
  const at = argv.indexOf(name);
  return at === -1 ? null : (argv[at + 1] ?? null);
};
const every = (name: string): string[] =>
  argv.flatMap((arg, at) => (arg === name ? [argv[at + 1] ?? ''] : [])).filter((v) => v !== '');

const root = resolve(option('--root') ?? 'dist');
const shots = option('--shots');
const named = every('--page');

/** Width × height, as a phone shows a page: small and old, small, common, large — and a tablet. */
const SIZES = [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 915],
  [768, 1024],
] as const;
/** The sizes at which the first screen holds the objection and the whole reply. */
const FIRST_SCREEN = [
  [390, 844],
  [390, 664],
] as const;
const TARGET = 44;
const SMALLEST = 12;

interface Answer {
  slug: string;
  reply?: unknown;
  comebacks?: unknown[];
}
const answers = (
  JSON.parse(readFileSync('data/2026/riposte.json', 'utf8')) as { entries: Answer[] }
).entries;
const reworked = answers.filter((answer) => answer.reply !== undefined);

interface Screen {
  /** How far the foot of the reply's text is under the window: 0 or less, it is whole in it. */
  under: number;
  /** The objection starts under the header of the site. */
  heard: boolean;
  sideways: number;
  /** The links whose box is under the size of a target, as « text-length@height ». */
  small: string[];
  /** The smallest size a text of the page is drawn at. */
  smallest: number;
  /** Links on the flat of the reply at the top. */
  onFlat: number;
  comebacks: number;
}
const SCREEN = `(() => {
  const header = document.querySelector('header.site').getBoundingClientRect().bottom;
  const heard = document.querySelector('main h1');
  const text = document.querySelector('.say-top .say-text');
  const small = [];
  for (const link of document.querySelectorAll('main a, footer.site a, header.site a')) {
    const box = link.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) continue;
    // A link stretched over its block by a pseudo-element is as tall as that block.
    const after = getComputedStyle(link, '::after');
    const stretched = after.position === 'absolute' && after.content !== 'none';
    const height = stretched ? link.parentElement.getBoundingClientRect().height : box.height;
    if (height < ${String(TARGET)} - 0.5) small.push(String(link.textContent.trim().length) + '@' + String(Math.round(height)));
  }
  let smallest = Infinity;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (node.textContent.trim() === '') continue;
    const parent = node.parentElement;
    if (parent === null || parent.closest('script, style, .sr-only') !== null) continue;
    if (parent.getClientRects().length === 0) continue;
    smallest = Math.min(smallest, parseFloat(getComputedStyle(parent).fontSize));
  }
  return {
    under: text === null ? 9999 : Math.round(text.getBoundingClientRect().bottom - innerHeight),
    heard: heard !== null && heard.getBoundingClientRect().top >= header - 1,
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    small,
    smallest,
    onFlat: document.querySelectorAll('.say-top .say-fill a').length,
    comebacks: document.querySelectorAll('.r-said .r-back').length,
  };
})()`;

const failures: string[] = [];
const fail = (what: string): void => {
  failures.push(what);
};

async function open(
  browser: Browser,
  url: string,
  width: number,
  height: number,
  options: { dark?: boolean; at?: Date } = {},
): Promise<Page> {
  const context = await heldContext(
    browser,
    {
      viewport: { width, height },
      deviceScaleFactor: 2,
      reducedMotion: 'reduce',
      locale: 'fr-FR',
      colorScheme: options.dark === true ? 'dark' : 'light',
    },
    options.at === undefined,
  );
  if (options.at !== undefined) await context.clock.setFixedTime(options.at);
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate('document.fonts.ready');
  return page;
}

const nameOf = (path: string): string =>
  path === '/r/' ? 'liste' : path.replace(/^\/r\/|\/$/g, '').replace(/\//g, '-');

async function capture(browser: Browser, origin: string, path: string, dir: string): Promise<void> {
  for (const dark of [false, true]) {
    const page = await open(browser, `${origin}${path}`, 390, 844, { dark });
    const tone = dark ? 'sombre' : 'clair';
    await page.screenshot({ path: join(dir, `${nameOf(path)}-${tone}-ecran.png`) });
    await page.screenshot({ path: join(dir, `${nameOf(path)}-${tone}-page.png`), fullPage: true });
    await page.context().close();
  }
}

async function main(): Promise<void> {
  const { server, origin } = await serve(root);
  const browser = await chromium.launch();
  console.log(
    `${String(answers.length)} answers, ${String(reworked.length)} to say — ${root.split('/').at(-1) ?? root}`,
  );
  try {
    for (const answer of reworked) {
      const path = `/r/${answer.slug}/`;
      const expected = (answer.comebacks ?? []).length;
      for (const [width, height] of FIRST_SCREEN) {
        const page = await open(browser, `${origin}${path}`, width, height);
        const screen = await page.evaluate<Screen>(SCREEN);
        const size = `${String(width)} × ${String(height)}`;
        if (!screen.heard) fail(`${answer.slug} at ${size}: the objection is under the header`);
        if (screen.under > 0) {
          fail(
            `${answer.slug} at ${size}: the reply ends ${String(screen.under)} px under the window`,
          );
        }
        console.log(
          `  ${answer.slug} at ${size}: ${String(-screen.under)} px left under the reply`,
        );
        await page.context().close();
      }
      for (const [width, height] of SIZES) {
        const page = await open(browser, `${origin}${path}`, width, height);
        const screen = await page.evaluate<Screen>(SCREEN);
        const size = `${String(width)} × ${String(height)}`;
        if (screen.sideways > 0)
          fail(`${answer.slug} at ${size}: ${String(screen.sideways)} px sideways`);
        if (screen.small.length > 0) {
          fail(
            `${answer.slug} at ${size}: links under ${String(TARGET)} px — ${screen.small.join(', ')}`,
          );
        }
        if (screen.smallest < SMALLEST) {
          fail(`${answer.slug} at ${size}: a text at ${String(screen.smallest)} px`);
        }
        if (screen.onFlat > 0) fail(`${answer.slug}: ${String(screen.onFlat)} link(s) on the flat`);
        if (screen.comebacks !== expected) {
          fail(
            `${answer.slug}: ${String(screen.comebacks)} comebacks shown, ${String(expected)} written`,
          );
        }
        await page.context().close();
      }
      // On paper the flat falls; with forced colours the frame is still drawn.
      const page = await open(browser, `${origin}${path}`, 390, 844);
      await page.emulateMedia({ media: 'print' });
      const printed = await page.evaluate<string>(
        "getComputedStyle(document.querySelector('.say-top .say-fill')).backgroundColor",
      );
      if (!/rgba\(0, 0, 0, 0\)|transparent/.test(printed)) {
        fail(`${answer.slug}: on paper the flat is ${printed}`);
      }
      await page.emulateMedia({ media: 'screen', forcedColors: 'active' });
      const frame = await page.evaluate<string>(
        "(() => { const s = getComputedStyle(document.querySelector('.say')); return s.borderTopStyle + ' ' + s.borderTopWidth; })()",
      );
      if (frame !== 'solid 2px') fail(`${answer.slug}: with forced colours the frame is ${frame}`);
      await page.context().close();
      // In a window of electoral silence, on the clock of the device.
      const window = silenceWindows()[0];
      if (window === undefined) throw new Error('no window of electoral silence in the calendar');
      const during = new Date(window.startUtc.getTime() + 3_600_000);
      const silent = await open(browser, `${origin}${path}`, 390, 844, { at: during });
      const [said, line] = await silent.evaluate<[string, string]>(
        "[getComputedStyle(document.querySelector('.r-said') ?? document.body).display, getComputedStyle(document.querySelector('.r-paused')).display]",
      );
      const built = await silent.evaluate<boolean>("document.querySelector('.r-said') !== null");
      if (built && said !== 'none')
        fail(`${answer.slug}: during the silence what is said is shown`);
      if (line === 'none') fail(`${answer.slug}: during the silence no line says it comes back`);
      await silent.context().close();
      console.log(
        `  ${answer.slug}: ${String(expected)} comebacks, five sizes, paper, forced colours, silence`,
      );
    }

    // The list: a card per answer, each a target; one column on a phone, two beyond.
    for (const [width, height] of SIZES) {
      const page = await open(browser, `${origin}/r/`, width, height);
      const list = await page.evaluate<{
        cards: number;
        small: number;
        columns: number;
        sideways: number;
      }>(
        `(() => {
          const cards = [...document.querySelectorAll('.r-cards .r-card')];
          const lefts = new Set(cards.map((card) => Math.round(card.getBoundingClientRect().left)));
          return {
            cards: cards.length,
            small: cards.filter((card) => card.getBoundingClientRect().height < ${String(TARGET)}).length,
            columns: lefts.size,
            sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          };
        })()`,
      );
      const size = `${String(width)} × ${String(height)}`;
      if (list.cards !== answers.length) fail(`the list at ${size}: ${String(list.cards)} cards`);
      if (list.small > 0) fail(`the list at ${size}: ${String(list.small)} card(s) under a target`);
      if (list.sideways > 0) fail(`the list at ${size}: ${String(list.sideways)} px sideways`);
      const columns = width >= 640 ? 2 : 1;
      if (list.columns !== columns) fail(`the list at ${size}: ${String(list.columns)} column(s)`);
      await page.context().close();
    }
    console.log(`  the list: ${String(answers.length)} cards, five sizes`);

    if (shots !== null) {
      const dir = resolve(shots);
      mkdirSync(dir, { recursive: true });
      const paths = [...reworked.map((answer) => `/r/${answer.slug}/`), '/r/', ...named];
      for (const path of [...new Set(paths)]) await capture(browser, origin, path, dir);
      console.log(`  captures: ${String(new Set(paths).size * 4)} files in ${dir}`);
    }
  } finally {
    await browser.close();
    server.close();
  }
  for (const failure of failures) console.log(`  ✖ ${failure}`);
  console.log(
    failures.length === 0
      ? 'sweep:r — nothing to report'
      : `sweep:r — ${String(failures.length)} failure(s)`,
  );
  if (failures.length > 0) process.exitCode = 1;
}

await main();
