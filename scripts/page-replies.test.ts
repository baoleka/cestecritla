/**
 * What a page of an objection says aloud, as each build ships it (PLAN-QUOI-DIRE §4 and §5 ;
 * D23.1, D23.2, D23.6 ; `14-risques.md` R85).
 *
 * Two halves:
 *
 *   1. the rules of scripts/page-replies.ts on an INVENTED page — written as the template writes
 *      one, then spoilt one defect at a time: each rule is shown to see what it says it sees;
 *   2. the builds that are there (`npm run build`, `build:ask`, `build:gists`,
 *      `build:scrutin:test`): every page of an answer in the form its file gives it, and nothing
 *      of what is said anywhere but on its own page — not in the list, not on the home page, not
 *      in the texts of « En clair », not in a file of data, not in a script.
 *
 * Run: npx tsx --test scripts/page-replies.test.ts
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { test } from 'node:test';
import {
  blockTexts,
  writesFigures,
  type Answer,
  type Comeback,
  type Reply,
} from '../src/lib/replies.js';
import { readBuildScrutin } from './build-mode.js';
import {
  legacyPageProblems,
  plain,
  saidIn,
  signatures,
  silentPageProblems,
  spokenPageProblems,
  type SaidLink,
  type SaidPage,
  type SaidReply,
} from './page-replies.js';

// ---------------------------------------------------------------------------------------------
// 1. An invented page
// ---------------------------------------------------------------------------------------------

const BOOK = 'https://example.org/programme/chapitre/#guichets';
const STUDY = 'https://example.org/etude.pdf';
const LEGACY = 'Ce qu’il vaut mieux ne pas dire';

const INVENTED: SaidPage = {
  reply: {
    text: 'Le texte ouvre un guichet dans chaque canton. Une étude publique compte ces guichets, canton par canton.',
    links: [
      { href: BOOK, fragment: 'text=Ouvrir%20un%20guichet', where: null },
      { href: STUDY, fragment: null, where: 'p. 3' },
    ],
  },
  comebacks: [
    {
      heard: '« Et qui paiera tous ces guichets, au juste ? »',
      reply: {
        text: 'La mesure nomme une recette pour ces guichets. Elle ne donne pas de montant.',
        links: [{ href: BOOK, fragment: 'text=Ouvrir%20un%20guichet', where: null }],
      },
    },
    {
      heard: '« Personne ne viendra jamais dans ces guichets. »',
      reply: {
        text: 'L’étude compte les visites reçues dans les guichets déjà ouverts, année après année.',
        links: [{ href: STUDY, fragment: null, where: 'p. 7' }],
      },
    },
  ],
  answer: 'Le texte ouvre un guichet dans chaque canton. Il nomme une recette.',
  description:
    'Préparé avec une IA. Le texte ouvre un guichet dans chaque canton. Il nomme une recette.',
  fixed: ['Je vérifie, et je te montre où c’est écrit.'],
  legacyLabel: LEGACY,
  close: { href: STUDY, fragment: null, where: 'p. 9' },
  authorship: 'Préparé avec une IA. Mesures citées vérifiées contre le livre.',
};

const linkOf = (link: SaidLink, n: number): string =>
  `<li><a href="${link.href}"${link.fragment === null ? '' : ` data-fragment="${link.fragment}"`} rel="noopener noreferrer"> ${
    link.fragment === null
      ? `Une étude publique, mai 2026, ${link.where ?? ''}`
      : `Mesure ${String(n + 1)}, <span data-programme="title">Des guichets partout</span>`
  } </a></li>`;
const frameOf = (reply: SaidReply, top: boolean): string =>
  `<div class="say${top ? ' say-top' : ''}"><div class="say-fill">${
    top ? '<h2 class="say-label">Tu peux répondre&nbsp;:</h2>' : ''
  }<p class="say-text">${reply.text}</p></div><div class="say-grounds"><ul>${reply.links
    .map(linkOf)
    .join('')}</ul></div></div>`;

/** « Où c'est écrit » as Written.astro writes it: a measure, then the prose of its section. */
const WRITTEN_PROSE = `<li><p><a href="${BOOK}" rel="noopener noreferrer">Le texte de la section</a><span aria-hidden="true"> · </span><a href="/s/p1c1-s01/" data-programme="title">Des guichets</a></p></li>`;
const WRITTEN = `<h2>Où c’est écrit</h2><ul class="r-written"><li><p><a href="${BOOK}" data-fragment="text=Ouvrir" rel="noopener noreferrer">Mesure 1</a><span aria-hidden="true"> · </span><a href="/s/p1c1-s01/" data-programme="title">Des guichets</a></p></li>${WRITTEN_PROSE}</ul>`;

/** The page as src/pages/r/[slug].astro writes it, reduced to what the rules read. */
function render(page: SaidPage, scrutin = false): string {
  const said = scrutin
    ? '<p class="r-paused r-paused-on">Les réponses à dire reviennent après le vote.</p>'
    : `<p class="r-paused">Les réponses à dire reviennent après le vote.</p><div class="r-said" data-nosnippet>${frameOf(
        page.reply,
        true,
      )}<h2 class="r-backs">Si on te répond…</h2>${page.comebacks
        .map(
          (comeback) =>
            `<h3 class="r-back">${comeback.heard}</h3>${frameOf(comeback.reply, false)}`,
        )
        .join('')}<h3 class="r-unsure">Et si tu ne sais pas&nbsp;:</h3>${page.fixed
        .map(
          (sentence) =>
            `<div class="say"><div class="say-fill"><p class="say-text">${sentence}</p></div></div>`,
        )
        .join('')}</div>`;
  return `<!DOCTYPE html><html lang="fr"><head><title>Une objection</title><meta name="description" content="${page.description}"><meta property="og:description" content="${page.description}">${
    scrutin ? '' : '<script>document.documentElement.setAttribute("data-silence","")</script>'
  }</head><body><main><h1 class="r-heard">« Une objection »</h1>${said}<div class="r-file"><h2>Ce que dit le texte&nbsp;:</h2><p>${page.answer}</p>${WRITTEN}<section class="studies studies-tight"><h2>Ce que disent les études&nbsp;:</h2><p>Une ouverture.</p><ul><li><p>Un fait.</p><p class="ref"><a href="${STUDY}" rel="noopener noreferrer"> Une étude publique, mai 2026, p. 3 </a></p></li></ul><p>Une clôture qui cite « un mot ».</p>${
    page.close == null
      ? ''
      : `<p class="ref"><a href="${page.close.href}" rel="noopener noreferrer"> Même étude, ${page.close.where ?? ''} </a></p>`
  }</section></div><p class="ref authorship" data-review="accepted">${
    page.authorship ?? ''
  } Chiffres des études vérifiés contre leurs documents, liés sous chacun.</p></main></body></html>`;
}

void test('an invented page written as the template writes it has nothing wrong', () => {
  assert.deepEqual(spokenPageProblems(render(INVENTED), INVENTED), []);
  assert.deepEqual(silentPageProblems(render(INVENTED, true), INVENTED), []);
});

/** One defect at a time: what is done to the page, and what the rule must then say. */
const DEFECTS: readonly (readonly [string, (html: string) => string, RegExp])[] = [
  [
    'the foot says « chiffres vérifiés » under a page with no figure (D23.15)',
    (html) =>
      html.replace(
        'Mesures citées vérifiées contre le livre.',
        'Mesures citées et chiffres vérifiés contre le livre.',
      ),
    /the line at the foot does not begin with/,
  ],
  [
    'a line of « Où c’est écrit » is written twice',
    (h) => h.replace(WRITTEN_PROSE, `${WRITTEN_PROSE}${WRITTEN_PROSE}`),
    /writes a line twice: Le texte de la section · Des guichets/,
  ],
  ['the block may be a snippet', (h) => h.replace(' data-nosnippet', ''), /data-nosnippet/],
  [
    'the file comes first',
    (h) => {
      const file = /<div class="r-file">[\s\S]*?<\/div>/.exec(h)?.[0] ?? '';
      return h.replace(file, '').replace('<p class="r-paused">', `${file}<p class="r-paused">`);
    },
    /does not come before/,
  ],
  [
    'a word of the reply changed',
    (h) => h.replace('dans chaque canton. Une étude', 'dans chaque commune. Une étude'),
    /the reply: the frame does not say the reply of the file/,
  ],
  [
    'a word of a comeback’s reply changed',
    (h) => h.replace('Elle ne donne pas de montant.', 'Elle donne un montant.'),
    /comeback 1: the frame does not say/,
  ],
  [
    'a link on the flat',
    (h) =>
      h.replace(
        '<p class="say-text">Le texte ouvre',
        '<p class="say-text"><a href="/x">là</a> Le texte ouvre',
      ),
    /a link stands on the reply itself/,
  ],
  [
    'a ground without its link',
    (h) =>
      h.replace(
        /<li><a href="https:\/\/example\.org\/etude\.pdf"[^>]*> Une étude publique, mai 2026, p\. 3 <\/a><\/li>/,
        '',
      ),
    /the reply: 1 link\(s\) under it for 2 ground\(s\)/,
  ],
  [
    'a link that leads elsewhere',
    (h) =>
      h.replace(
        `<a href="${STUDY}" rel="noopener noreferrer"> Une étude publique, mai 2026, p. 7`,
        '<a href="https://example.org/autre.pdf" rel="noopener noreferrer"> Une étude publique, mai 2026, p. 7',
      ),
    /comeback 2: its link 1 does not lead where its ground is/,
  ],
  [
    'a link that lands on another passage',
    (h) => h.replace('data-fragment="text=Ouvrir%20un%20guichet"', 'data-fragment="text=Fermer"'),
    /the reply: its link 1 does not lead where its ground is/,
  ],
  [
    'a link that names another page of the document',
    (h) => h.replace('mai 2026, p. 7', 'mai 2026, p. 9'),
    /does not name « p\. 7 »/,
  ],
  [
    'the same words lead to two places',
    (h) =>
      h.replace(
        `<a href="${STUDY}" rel="noopener noreferrer"> Une étude publique, mai 2026, p. 7`,
        '<a href="https://example.org/autre.pdf" rel="noopener noreferrer"> Une étude publique, mai 2026, p. 3',
      ),
    /leads to two places/,
  ],
  [
    'the close lost its source line',
    (h) => h.replace(/<p class="ref"><a [^>]*> Même étude, p\. 9 <\/a><\/p>/, ''),
    /the close of the block has no source line right under it/,
  ],
  [
    'the source line of the close leads to another document',
    (h) =>
      h.replace(
        `<a href="${STUDY}" rel="noopener noreferrer"> Même étude, p. 9`,
        '<a href="https://example.org/autre.pdf" rel="noopener noreferrer"> Même étude, p. 9',
      ),
    /the source line under the close does not lead to its document/,
  ],
  [
    'the source line of the close names another page',
    (h) => h.replace('Même étude, p. 9', 'Même étude, p. 8'),
    /the source line under the close does not name « p\. 9 »/,
  ],
  [
    'something stands between the close and its source line',
    (h) => h.replace('</a></p></section>', '</a></p><p>Un mot de trop.</p></section>'),
    /the close of the block has no source line right under it/,
  ],
  [
    'a comeback is missing',
    (h) =>
      h.replace(
        /<h3 class="r-back">« Personne[\s\S]*?<h3 class="r-unsure">/,
        '<h3 class="r-unsure">',
      ),
    /1 comeback\(s\) on the page, 2 in the file/,
  ],
  [
    'a comeback in other words',
    (h) => h.replace('au juste ? »', 'exactement ? »'),
    /comeback 1: not the words of the file/,
  ],
  [
    'a comeback parted from its reply',
    (h) => h.replace('au juste ? »</h3>', 'au juste ? »</h3><p>Un mot de trop.</p>'),
    /comeback 1: its reply is not right under it/,
  ],
  [
    'both forms on a page',
    (h) => h.replace('</main>', `<h2>${LEGACY}</h2><p>Ne pas dire cela.</p></main>`),
    /what to say AND what not to say/,
  ],
  [
    'the preview says the reply',
    (h) =>
      h.replace(
        '<meta name="description" content="',
        '<meta name="description" content="Une étude publique compte ces guichets, canton par canton. ',
      ),
    /meta\[name="description"\]/,
  ],
  [
    'a comeback in the title of the page',
    (h) =>
      h.replace(
        '<title>Une objection</title>',
        '<title>« Personne ne viendra jamais dans ces guichets. »</title>',
      ),
    /the preview of a link carries what is said/,
  ],
  [
    'the line of the silence is shown',
    (h) => h.replace('class="r-paused"', 'class="r-paused r-paused-on"'),
    /the line of the electoral silence is not there once, hidden/,
  ],
  [
    'no guard',
    (h) => h.replace(/<script>[\s\S]*?<\/script>/, ''),
    /no guard of the electoral silence/,
  ],
  [
    'a frame outside the block',
    (h) =>
      h.replace(
        '</main>',
        '<div class="say"><div class="say-fill"><p class="say-text">Autre chose.</p></div></div></main>',
      ),
    /a frame stands outside what is said/,
  ],
  [
    'a frame in the file',
    (h) => h.replace('<div class="r-file">', '<div class="r-file"><div class="say"></div>'),
    /a frame stands in the file/,
  ],
  [
    'the sentence of the kit changed',
    (h) => h.replace('Je vérifie, et je te montre', 'Je sais, et je te montre'),
    /the frame of the kit 1 does not say its sentence/,
  ],
  [
    '« Ce que dit le texte » changed',
    (h) => h.replace('Il nomme une recette.</p><h2>Où', 'Il nomme deux recettes.</p><h2>Où'),
    /« Ce que dit le texte » is not in the file of the page/,
  ],
];

for (const [name, spoil, says] of DEFECTS) {
  void test(`a page that says what to say — ${name}: seen`, () => {
    const clean = render(INVENTED);
    const spoilt = spoil(clean);
    assert.notEqual(spoilt, clean, 'the defect was not planted: the page did not change');
    const problems = spokenPageProblems(spoilt, INVENTED);
    assert.ok(
      problems.some((problem) => says.test(problem)),
      `said nothing of it: ${JSON.stringify(problems)}`,
    );
  });
}

void test('the « scrutin » build says nothing: a reply, a comeback or a frame left in it is seen', () => {
  const silent = render(INVENTED, true);
  const left = silent.replace(
    '<div class="r-file">',
    `${frameOf(INVENTED.reply, true)}<div class="r-file">`,
  );
  assert.ok(silentPageProblems(left, INVENTED).some((p) => /holds « \.say »/.test(p)));
  // Not as a frame, not as a heading: as bare words, in an attribute.
  const whispered = silent.replace(
    '<main>',
    '<main data-x="Elle ne donne pas de montant. La mesure nomme une recette pour ces guichets.">',
  );
  assert.ok(silentPageProblems(whispered, INVENTED).some((p) => /says: « La mesure nomme/.test(p)));
  const kit = silent.replace('<main>', '<main><p>Je vérifie, et je te montre où c’est écrit.</p>');
  assert.ok(
    silentPageProblems(kit, INVENTED).some((p) => /says: « Je vérifie, et je te montre/.test(p)),
  );
  const hidden = silent.replace(' r-paused-on', '');
  assert.ok(silentPageProblems(hidden, INVENTED).some((p) => /does not show the line/.test(p)));
  // A reply that says a fact in the words of its block: the block stays, and so do those words —
  // in the file of the page, where the block of the file writes them, and nowhere else.
  const fact =
    'L’étude compte les visites reçues dans les guichets déjà ouverts, année après année.';
  const proved = silent.replace('<p>Un fait.</p>', `<p>${fact}</p>`);
  assert.ok(
    silentPageProblems(proved, INVENTED).some((p) => /says: « L'étude compte les visites/.test(p)),
  );
  const withBlock: SaidPage = { ...INVENTED, block: ['Une ouverture.', fact, 'Une clôture.'] };
  assert.deepEqual(silentPageProblems(proved, withBlock), []);
  const outside = proved.replace('<main>', `<main><p>${fact}</p>`);
  assert.ok(
    silentPageProblems(outside, withBlock).some((p) =>
      /says: « L'étude compte les visites/.test(p),
    ),
  );
});

void test('a page that is not reworked holds nothing of the new form, and keeps its label', () => {
  const legacy = `<main><h1>« Une objection »</h1><h2>Ce que dit le texte&nbsp;:</h2><p>Un texte.</p><h2>${LEGACY}</h2><p>Ne pas dire cela.</p></main>`;
  assert.deepEqual(legacyPageProblems(legacy, LEGACY), []);
  assert.ok(legacyPageProblems(legacy.replace(`<h2>${LEGACY}</h2>`, ''), LEGACY).length > 0);
  assert.ok(
    legacyPageProblems(legacy.replace('</main>', '<div class="say"></div></main>'), LEGACY).some(
      (p) => /holds « \.say »/.test(p),
    ),
  );
  assert.ok(
    legacyPageProblems(
      legacy.replace('</main>', '<p class="limit">Une limite.</p></main>'),
      LEGACY,
    ).some((p) => /holds « \.limit »/.test(p)),
  );
});

void test('what a page says and nothing else says: its sentences, but those of « Ce que dit le texte » and the short ones', () => {
  const found = signatures(INVENTED);
  // The first sentence of the reply is a sentence of the answer: a preview rightly carries it.
  assert.ok(!found.includes('Le texte ouvre un guichet dans chaque canton'));
  // Six words: kept, without its last point. A reply of two words is nobody's.
  assert.ok(found.includes('Elle ne donne pas de montant'));
  // A comeback as heard: the words of the other, without their quotation marks.
  assert.ok(found.includes('Personne ne viendra jamais dans ces guichets'));
  assert.deepEqual(
    signatures({ ...INVENTED, comebacks: [], reply: { text: 'Si. Elle existe.', links: [] } }),
    [],
  );
  // Found whatever the typography: an entity, a no-break space, a tag in between.
  assert.deepEqual(
    saidIn('<p>L&#39;étude… <b>Elle ne donne</b>&nbsp;pas de   montant.</p>', found),
    ['Elle ne donne pas de montant'],
  );
  // And in an attribute, where no reader sees it but a preview or a reader of screens may.
  assert.deepEqual(saidIn('<p title="Elle ne donne pas de montant.">Autre chose</p>', found), [
    'Elle ne donne pas de montant',
  ]);
  // In a string of data, as JSON writes it.
  assert.deepEqual(
    saidIn(JSON.stringify({ a: 'Personne ne viendra jamais dans ces guichets.' }), found),
    ['Personne ne viendra jamais dans ces guichets'],
  );
  assert.equal(plain('  L’étude\u00a0: \n oui '), "L'étude : oui");
});

// ---------------------------------------------------------------------------------------------
// 2. The builds
// ---------------------------------------------------------------------------------------------

const ROOTS = ['dist', 'dist-ask', 'dist-gists', 'dist-scrutin'] as const;

/**
 * The answers, the manifest and the kit as their files hold them. src/lib/editorial.ts and
 * src/lib/strings.ts read the same files for the pages, but they belong to the app: this gate
 * computes what a page must hold from the files alone, never with the page's own code.
 */
interface FileAnswer extends Answer {
  id: string;
  slug: string;
  review: { status: string };
  reply?: Reply;
  comebacks?: Comeback[];
  studies?: NonNullable<Answer['studies']> & {
    items: (NonNullable<Answer['studies']>['items'][number] & {
      source: { url: string; where?: string };
    })[];
  };
}
type SpokenAnswer = FileAnswer & { reply: Reply; comebacks: Comeback[] };
const spoken = (entry: FileAnswer): entry is SpokenAnswer =>
  entry.reply !== undefined && entry.comebacks !== undefined;
const entries = (
  JSON.parse(readFileSync('data/2026/riposte.json', 'utf8')) as { entries: FileAnswer[] }
).entries;
const said = entries.filter(spoken);

interface ManifestFile {
  sections: { url: string; items: { id: string; kind: string; locator?: string }[] }[];
  chapters: { url: string; items: { id: string; kind: string; locator?: string }[] }[];
}
/**
 * Each measure: the page of its section, and the passage its link names. A paragraph has no
 * passage of its own: its link is the link of its section's text (`prose`) — or, for a paragraph
 * of a chapter's own introduction (D23.37), of its chapter's text.
 */
const book = JSON.parse(readFileSync('data/2026/manifest.json', 'utf8')) as ManifestFile;
const measures = new Map(
  [...book.sections, ...book.chapters].flatMap((section) =>
    section.items.map(
      (item) =>
        [
          item.id,
          {
            href: section.url,
            fragment: item.locator ?? null,
            prose: item.kind === 'paragraph',
          },
        ] as const,
    ),
  ),
);
const kit = JSON.parse(readFileSync('design/strings.json', 'utf8')) as Record<string, unknown>;
const t = (key: string): string => {
  const value = kit[key];
  assert.ok(key !== '$meta' && typeof value === 'string', `the kit holds no « ${key} »`);
  return value;
};

/** What the file says of a page, computed here from the file and the manifest — not by the page's own code. */
function expected(entry: SpokenAnswer): SaidPage {
  const linksOf = (reply: Reply): SaidLink[] => {
    const seen = new Set<string>();
    return reply.rests_on.flatMap((ground) => {
      const fact = /^items\.(\d+)$/.exec(ground.on)?.[1];
      let link: SaidLink;
      let key: string;
      if (fact !== undefined) {
        const source = entry.studies?.items[Number(fact)]?.source;
        assert.ok(source !== undefined, `${entry.id}: « ${ground.on} » is no fact`);
        const where = ground.where ?? source.where ?? null;
        link = { href: source.url, fragment: null, where };
        key = `${source.url} ${where ?? ''}`;
      } else {
        const measure = measures.get(ground.on);
        assert.ok(
          measure !== undefined && entry.supports.some((support) => support.id === ground.on),
          `${entry.id}: « ${ground.on} » is no support`,
        );
        link = { href: measure.href, fragment: measure.fragment, where: null };
        // Two paragraphs of one section make one link: both read « Le texte de la section », at
        // the same address — a reader is not sent twice to the same place (lot 3, « europe »).
        key = measure.prose ? `${measure.href} prose` : ground.on;
      }
      if (seen.has(key)) return [];
      seen.add(key);
      return [link];
    });
  };
  return {
    reply: { text: entry.reply.text, links: linksOf(entry.reply) },
    comebacks: entry.comebacks.map((comeback) => ({
      heard: comeback.heard,
      reply: { text: comeback.reply.text, links: linksOf(comeback.reply) },
    })),
    answer: entry.answer,
    description: `${t('meta.ai_prepared')} ${entry.answer}`,
    fixed: [t('riposte.unsure_say')],
    legacyLabel: t('riposte.reversal_label'),
    close: closeOf(entry),
    ...(entry.studies === undefined ? {} : { block: blockTexts(entry.studies) }),
    ...(entry.review.status === 'accepted'
      ? {
          authorship: t(
            writesFigures(entry)
              ? 'concept.authorship.accepted'
              : 'concept.authorship.accepted_no_figures',
          ),
        }
      : {}),
  };
}

/** The source line the block must show under its close: the document of the fact it names. */
function closeOf(entry: SpokenAnswer): SaidLink | null {
  const ground = entry.studies?.close_rests_on;
  if (ground === undefined) return null;
  const source = entry.studies?.items[Number(/^items\.(\d+)$/.exec(ground.on)?.[1])]?.source;
  assert.ok(source !== undefined, `${entry.id}: the close rests on « ${ground.on} », no fact`);
  return { href: source.url, fragment: null, where: ground.where ?? source.where ?? null };
}

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

for (const root of ROOTS) {
  const there = existsSync(join(root, 'r', 'index.html'));
  const scrutin = root === 'dist-scrutin' || (root === 'dist' && there && readBuildScrutin());

  void test(
    `${root}: every page of an answer is in the form its file gives it`,
    { skip: !there && `no ${root}/ with our answers — build it first` },
    () => {
      const problems: string[] = [];
      for (const entry of entries) {
        const html = readFileSync(join(root, 'r', entry.slug, 'index.html'), 'utf8');
        const found = !spoken(entry)
          ? legacyPageProblems(html, t('riposte.reversal_label'))
          : scrutin
            ? silentPageProblems(html, expected(entry))
            : spokenPageProblems(html, expected(entry));
        problems.push(...found.map((problem) => `${entry.slug}: ${problem}`));
      }
      assert.deepEqual(problems, []);
      console.log(
        `  ${root}: ${String(said.length)} page(s) that say what to say${scrutin ? ' (silent here)' : ''}, ${String(entries.length - said.length)} as before`,
      );
    },
  );

  void test(
    `${root}: nothing of what is said is anywhere but on its own page (R85)`,
    { skip: !there && `no ${root}/ with our answers — build it first` },
    () => {
      const own = new Map(
        said.map((entry) => [
          join(root, 'r', entry.slug, 'index.html'),
          signatures(expected(entry)),
        ]),
      );
      const all = [...own.values()].flat();
      // The sentence of the kit stands on those pages too, and nowhere else.
      const kit = said.length === 0 ? [] : [plain(t('riposte.unsure_say'))];
      const files = walk(root).filter((file) =>
        /\.(?:html|json|js|mjs|txt|xml|svg|webmanifest|css)$/.test(file),
      );
      const problems: string[] = [];
      for (const file of files) {
        const mine = new Set(own.get(file) ?? []);
        const others = [
          ...all.filter((sentence) => !mine.has(sentence)),
          ...(own.has(file) ? [] : kit),
        ];
        if (others.length === 0) continue;
        for (const sentence of saidIn(readFileSync(file, 'utf8'), others)) {
          problems.push(`${relative(root, file)}: « ${sentence} »`);
        }
      }
      assert.deepEqual(problems, []);
      console.log(
        `  ${root}: ${String(all.length)} sentence(s) of ${String(said.length)} page(s), looked for in ${String(files.length)} files`,
      );
    },
  );
}
