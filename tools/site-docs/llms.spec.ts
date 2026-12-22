import { readdirSync, readFileSync } from 'fs';
import { relative, resolve } from 'path';

import { buildReference } from '../host-api/host-api-reference';
import { docsDir } from './code-blocks';
import { llmsFullTxt, llmsTxt, pageMarkdown, plainMarkdown, type DocPage } from './llms';

/** The pages as the site has them: the written ones from disk, the API reference generated. */
function pages(): DocPage[] {
  const dir = docsDir();
  const written = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile() && /\.mdx?$/.test(entry.name))
    .map(entry => {
      const path = resolve(entry.parentPath, entry.name);
      const [, front, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(readFileSync(path, 'utf8'))!;
      return {
        id: relative(dir, path).replace(/\.mdx?$/, ''),
        title: /^title: (.*)$/m.exec(front)![1],
        description: /^description: (.*)$/m.exec(front)?.[1],
        body
      };
    });
  const reference = buildReference();
  return [...written, ...reference.pages.map(page => ({ ...page, id: `api/${page.slug}` }))];
}

const site = 'https://qti-components.citolab.nl/';

describe('the docs for LLMs', () => {
  const all = pages();
  const index = llmsTxt(all, site);
  const full = llmsFullTxt(all);

  it('lists every page in llms.txt, linking its Markdown', () => {
    for (const page of all) expect(index).toContain(`${site}${page.id}.md`);
  });

  it('has every public member of the API reference in llms-full.txt', () => {
    const missing = buildReference()
      .members.flatMap(member => member.names)
      .filter(name => !full.includes(name));
    expect(missing).toEqual([]);
  });

  it('keeps no MDX import or component in a page', () => {
    expect(full).not.toMatch(/^import .* from '\.\.?\//m);
    expect(full).not.toMatch(/<(InteractionDemo|FeedbackDemo|ResponseProcessingDemo|Card|CardGrid)\b/);
  });
});

describe('plainMarkdown', () => {
  it('turns a live demo into the html it shows, and keeps imports inside code blocks', () => {
    const body = [
      "import InteractionDemo from '../components/InteractionDemo.astro';",
      '',
      '<InteractionDemo>',
      '  <qti-choice-interaction response-identifier="R"></qti-choice-interaction>',
      '</InteractionDemo>',
      '',
      '<FeedbackDemo />',
      '',
      '```js',
      "import '@citolab/qti-components';",
      '```'
    ].join('\n');
    expect(plainMarkdown(body)).toBe(
      [
        '```html',
        '<qti-choice-interaction response-identifier="R"></qti-choice-interaction>',
        '```',
        '',
        '```js',
        "import '@citolab/qti-components';",
        '```'
      ].join('\n')
    );
  });

  it('puts the title and description on top', () => {
    expect(pageMarkdown({ id: 'x', title: '<qti-test>', description: 'The test.', body: 'Text.' })).toBe(
      '# `<qti-test>`\n\n> The test.\n\nText.\n'
    );
  });
});
