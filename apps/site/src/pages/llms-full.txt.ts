// eslint-disable-next-line import/no-relative-packages
import { llmsFullTxt } from '../../../../tools/site-docs/llms';
import { docPages } from '../llms-pages';

import type { APIRoute } from 'astro';

/** Every page in one file: `/llms-full.txt` (roadmap 5 phase 25, D4). */
export const GET: APIRoute = async () =>
  new Response(llmsFullTxt(await docPages()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
