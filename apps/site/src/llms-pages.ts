// eslint-disable-next-line import/no-unresolved -- a virtual module of Astro's, resolved as the site builds
import { getCollection } from 'astro:content';

// eslint-disable-next-line import/no-relative-packages
import type { DocPage } from '../../../tools/site-docs/llms';

/** Every page of the docs collection, the API reference included, as the LLM files read it. */
export async function docPages(): Promise<DocPage[]> {
  return (await getCollection('docs')).map(entry => ({
    id: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    body: entry.body ?? ''
  }));
}
