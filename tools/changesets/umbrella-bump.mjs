// The umbrella-bump policy. Pure on purpose: used by check-umbrella-bump.mjs and by its spec.
// Why the policy exists at all is told at the top of check-umbrella-bump.mjs.

export const UMBRELLA = '@citolab/qti-components';

/** Bump types, smallest first — the index is the comparison rank. */
export const BUMPS = ['patch', 'minor', 'major'];

const rank = bump => BUMPS.indexOf(bump);

/**
 * The workspace packages whose code ends up in the umbrella's dist: every package it reaches,
 * directly through any of its own dependency fields (the bundled ones are devDependencies) and
 * from there through `dependencies` and `peerDependencies`. A package's devDependencies are not
 * followed below the umbrella: they are its build and test tools, not code the umbrella imports.
 *
 * `@qti-components/extended` is the package this leaves out: it has the umbrella as a peer and
 * is published on its own, so its release asks nothing of the umbrella.
 *
 * @param {Record<string, { dependencies?: object, devDependencies?: object, peerDependencies?: object }>} manifests
 *   the workspace's package.json files, by package name
 * @returns {Set<string>}
 */
export function bundledByUmbrella(manifests) {
  const bundled = new Set();
  const queue = [UMBRELLA];
  while (queue.length) {
    const name = queue.shift();
    const manifest = manifests[name] ?? {};
    const fields =
      name === UMBRELLA
        ? [manifest.dependencies, manifest.devDependencies, manifest.peerDependencies]
        : [manifest.dependencies, manifest.peerDependencies];
    for (const dependency of fields.flatMap(field => Object.keys(field ?? {}))) {
      if (dependency in manifests && dependency !== UMBRELLA && !bundled.has(dependency)) {
        bundled.add(dependency);
        queue.push(dependency);
      }
    }
  }
  return bundled;
}

/**
 * What the umbrella's bump falls short of, or null when it covers the release: its bump must be
 * at least as large as the largest bump of a package it bundles. Releases of `none` and of
 * packages outside the umbrella do not count.
 *
 * @param {{ name: string, type: string }[]} releases  the release plan's releases
 * @param {Set<string>} bundled  from bundledByUmbrella
 * @returns {null | { needed: string, driving: object[], umbrella: object | undefined }}
 */
export function umbrellaShortfall(releases, bundled) {
  const real = releases.filter(release => release.type !== 'none');
  const umbrella = real.find(release => release.name === UMBRELLA);
  const inside = real.filter(release => bundled.has(release.name));

  const required = inside.reduce((largest, release) => Math.max(largest, rank(release.type)), -1);
  const covered = umbrella ? rank(umbrella.type) : -1;
  if (required === -1 || covered >= required) return null;

  return {
    needed: BUMPS[required],
    driving: inside.filter(release => rank(release.type) === required),
    umbrella
  };
}
