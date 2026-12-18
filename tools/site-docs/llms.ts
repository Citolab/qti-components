/**
 * The docs site for LLMs (roadmap 5 phase 25, D4): `llms.txt` (one line per page), `llms-full.txt`
 * (every page in one file) and a `.md` next to every page, made from the same pages as the HTML
 * each time the site builds (`apps/site/src/pages/`). `host-api.json` is D3's.
 *
 * A page is its Markdown with what only a browser uses taken out: the MDX imports, the card grid
 * (its cards become bold lines) and the live demos (an `InteractionDemo` becomes the `html` block
 * of the item it shows; the other demos are left out).
 */

import { PAGES } from '../host-api/host-api-reference';

export type DocPage = { id: string; title: string; description?: string; body: string };

const CARD = /^[ \t]*<Card title="([^"]+)"[^>]*>\n([\s\S]*?)^[ \t]*<\/Card>[ \t]*\n/gm;
const DEMO = /^<(\w*Demo)\b[^>]*?(?:\/>|>\n([\s\S]*?)^<\/\1>)[ \t]*\n?/gm;

/** Dedents a block by its least indented line. */
function dedent(text: string): string {
  const lines = text.replace(/\s+$/, '').split('\n');
  const indent = Math.min(...lines.filter(line => line.trim()).map(line => /^ */.exec(line)![0].length));
  return lines.map(line => line.slice(indent)).join('\n');
}

/** A page's Markdown, without what only a browser uses. Code blocks are kept as written. */
export function plainMarkdown(body: string): string {
  // Split on the fences, so an `import` inside a code block stays.
  const parts = body.split(/(^```[\s\S]*?^```[ \t]*$)/m);
  return parts
    .map((part, index) => {
      if (index % 2 === 1) return part;
      return part
        .replace(/^import .*\n/gm, '')
        .replace(DEMO, (_, name: string, inner?: string) =>
          name === 'InteractionDemo' && inner ? `\`\`\`html\n${dedent(inner)}\n\`\`\`\n` : ''
        )
        .replace(/^[ \t]*<\/?CardGrid>[ \t]*\n/gm, '')
        .replace(CARD, (_, title: string, inner: string) => `**${title}**\n\n${dedent(inner)}\n\n`);
    })
    .join('')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Where a page's `.md` is served: `qti-test/navigation.md`, `index.md` for the home page. */
export const markdownPath = (id: string) => `${id}.md`;

/** A page as its own Markdown file: its title, its description, its text. */
export function pageMarkdown(page: DocPage): string {
  const head = [`# ${titled(page.title)}`, ...(page.description ? ['', `> ${page.description}`] : [])].join('\n');
  return `${head}\n\n${plainMarkdown(page.body)}\n`;
}

/** The order of `llms.txt`: the home page, the guides, then the API reference. */
/**
 * The support matrix is long (every QTI element and attribute) and generated from the XSD: it is
 * linked under "Optional" in `llms.txt` and left out of `llms-full.txt`.
 */
const OPTIONAL = new Set(['qti-support']);

/** Pages in the order a reader takes them: the home page first, the API pages as `PAGES` has them. */
const rank = (id: string) => {
  if (id === 'index') return -1;
  const api = PAGES.findIndex(page => `api/${page.slug}` === id);
  return api === -1 ? PAGES.length : api;
};

const GROUPS: { title: string; matches: (id: string) => boolean }[] = [
  { title: 'Start', matches: id => id === 'index' || id.startsWith('getting-started/') },
  { title: 'API reference', matches: id => id.startsWith('api/') },
  { title: '`<qti-test>`', matches: id => id.startsWith('qti-test/') },
  { title: 'Interactions', matches: id => id.startsWith('interactions/') },
  { title: 'Guides', matches: id => id.startsWith('guides/') },
  { title: 'More', matches: () => true }
];

function grouped(pages: DocPage[]): { title: string; pages: DocPage[] }[] {
  const left = pages
    .filter(page => !OPTIONAL.has(page.id))
    .sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
  return GROUPS.map(group => {
    const own = left.filter(page => group.matches(page.id));
    for (const page of own) left.splice(left.indexOf(page), 1);
    return { title: group.title, pages: own };
  }).filter(group => group.pages.length);
}

const INTRO = [
  '# QTI Components',
  '',
  '> A QTI 3 player built as web components (Lit): `<qti-test>` runs a whole test, `<qti-item>` one',
  '> item. Every page below is also served as Markdown; `llms-full.txt` has them all in one file.',
  '',
  'What a host may use is the API reference: every public element, attribute, property, method,',
  'event, hook, token and type, generated from what the packages ship. `host-api.json` has the same',
  'members as JSON. A name that is not there is not public.'
].join('\n');

/** A title that is an element name, `<qti-test>`, as code, so Markdown does not read it as HTML. */
const titled = (title: string) => (title.startsWith('<') ? `\`${title}\`` : title);

const line = (page: DocPage, site: string) =>
  `- [${titled(page.title)}](${new URL(markdownPath(page.id), site)})${page.description ? `: ${page.description}` : ''}`;

/** `llms.txt`: one line per page, linking its Markdown. */
export function llmsTxt(pages: DocPage[], site: string): string {
  const sections = grouped(pages).map(group =>
    [`## ${group.title}`, '', ...group.pages.map(page => line(page, site))].join('\n')
  );
  const optional = [
    ...pages.filter(page => OPTIONAL.has(page.id)).map(page => line(page, site)),
    `- [host-api.json](${new URL('host-api.json', site)}): every public member as JSON.`
  ];
  return [INTRO, ...sections, ['## Optional', '', ...optional].join('\n')].join('\n\n') + '\n';
}

/** `llms-full.txt`: every page, in the order of `llms.txt`. */
export function llmsFullTxt(pages: DocPage[]): string {
  const all = grouped(pages).flatMap(group => group.pages);
  return all.map(pageMarkdown).join('\n---\n\n');
}
