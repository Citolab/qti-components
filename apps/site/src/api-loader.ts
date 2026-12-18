import { existsSync } from 'fs';
import { dirname, resolve } from 'path';

// The generator is repo tooling, not a package: the site reads it where the node specs do.
// eslint-disable-next-line import/no-relative-packages
import { buildReference, hostApiJson, readHostApi, readManifest } from '../../../tools/host-api/host-api-reference';
// eslint-disable-next-line import/no-relative-packages
import { checkHtml, checkRemovedNames, readCodeBlocks, removedNames } from '../../../tools/site-docs/code-blocks';
// eslint-disable-next-line import/no-relative-packages
import { checkSnippets } from '../../../tools/site-docs/snippets';

import type { Loader } from 'astro/loaders';

/**
 * The repo root: the folder with `pnpm-workspace.yaml`, from where Astro runs. A page is bundled
 * away from this file, so it cannot find the root from its own path.
 */
function repoRoot(from = process.cwd()): string {
  if (existsSync(resolve(from, 'pnpm-workspace.yaml'))) return from;
  const parent = dirname(from);
  if (parent === from) throw new Error('The API reference needs the repo: no pnpm-workspace.yaml above the site.');
  return repoRoot(parent);
}
const root = repoRoot();

/** The reference, from `plans/host-api.md` and the manifest as they are now. */
export const reference = () => buildReference(readHostApi(root), readManifest(root));

/**
 * Adds the API reference pages (`/api/…`) to the docs collection: built from `plans/host-api.md`
 * and the custom-elements manifest each time the site builds, so nothing generated is committed
 * (roadmap 5 phase 25, D3; `tools/host-api/host-api-reference.ts`). Run `pnpm run build` (or
 * `pnpm run cem`) first: the manifest is a build output.
 *
 * A problem in the reference (a built member without JSDoc, a plan note in published text) fails
 * the build, as a broken link does. So does code on a page that names an element, attribute or
 * member we do not ship, or one that 10.0 removed (`tools/site-docs/`): a PR that touches only the
 * site runs the build, not the tests.
 */
export function withApiReference(inner: Loader): Loader {
  return {
    name: 'docs-with-api-reference',
    load: async context => {
      await inner.load(context);
      const built = reference();
      const { pages } = built;
      const blocks = readCodeBlocks(root);
      const manifest = readManifest(root);
      const stillPublic = new Set(built.members.flatMap(member => member.names));
      const problems = [
        ...built.problems,
        ...checkHtml(blocks, manifest, root),
        ...checkRemovedNames(blocks, removedNames(readHostApi(root), stillPublic, manifest)),
        ...checkSnippets(blocks, root)
      ];
      if (problems.length) throw new Error(`The docs have problems:\n- ${problems.join('\n- ')}`);
      for (const page of pages) {
        const id = `api/${page.slug}`;
        const data = await context.parseData({
          id,
          data: { title: page.title, description: page.description, editUrl: false }
        });
        context.store.set({
          id,
          data,
          body: page.body,
          rendered: await context.renderMarkdown(page.body),
          digest: context.generateDigest(page.body)
        });
      }
    }
  };
}

export { hostApiJson };
