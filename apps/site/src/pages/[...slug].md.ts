// eslint-disable-next-line import/no-relative-packages
import { pageMarkdown, type DocPage } from '../../../../tools/site-docs/llms';
import { docPages } from '../llms-pages';

import type { APIRoute, GetStaticPaths } from 'astro';

/** Every page as Markdown, next to its HTML: `/qti-test/navigation.md` (roadmap 5 phase 25, D4). */
export const getStaticPaths = (async () =>
  (await docPages()).map(page => ({ params: { slug: page.id }, props: { page } }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ page: DocPage }> = ({ props }) =>
  new Response(pageMarkdown(props.page), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
