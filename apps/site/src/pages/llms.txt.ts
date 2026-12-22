// eslint-disable-next-line import/no-relative-packages
import { llmsTxt } from '../../../../tools/site-docs/llms';
import { docPages } from '../llms-pages';

import type { APIRoute } from 'astro';

/** One line per page, each linking its Markdown: `/llms.txt` (roadmap 5 phase 25, D4). */
export const GET: APIRoute = async ({ site }) =>
  new Response(llmsTxt(await docPages(), String(site)), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
