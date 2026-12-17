import { hostApiJson, reference } from '../api-loader';

import type { APIRoute } from 'astro';

/** Every member of the API reference as JSON, for tools and LLMs: `/host-api.json`. */
export const GET: APIRoute = () =>
  new Response(hostApiJson(reference()), { headers: { 'Content-Type': 'application/json' } });
