import { Markdown } from '@storybook/addon-docs/blocks';

const SITE = 'https://qti-components.citolab.nl';

/**
 * A page of the Astro site (`apps/site/src/content/docs/`), shown here too, so the text has one
 * source: import the file with `?raw` and pass it on. Such a page is Markdown with MDX comments and
 * no components. Its frontmatter goes (the page here has its own title), and a link within the site
 * points at the published one.
 */
export const SitePage = ({ source }: { source: string }) => (
  <Markdown>
    {source
      .replace(/^---\n[\s\S]*?\n---\n/, '')
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
      .replace(/\]\(\//g, `](${SITE}/`)}
  </Markdown>
);
