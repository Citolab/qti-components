import { bundledByUmbrella, umbrellaShortfall } from './umbrella-bump.mjs';

// A workspace shaped like ours: the umbrella bundles test (devDependency), test reaches base and
// an interaction; extended has the umbrella as a peer and is published on its own.
const manifests = {
  '@citolab/qti-components': { devDependencies: { '@qti-components/test': 'workspace:^' } },
  '@qti-components/test': {
    dependencies: { '@qti-components/base': 'workspace:^', '@qti-components/choice-interaction': 'workspace:^' },
    devDependencies: { '@qti-components/extended': 'workspace:^' }
  },
  '@qti-components/base': {},
  '@qti-components/choice-interaction': { peerDependencies: { '@qti-components/base': 'workspace:^' } },
  '@qti-components/extended': { peerDependencies: { '@citolab/qti-components': 'workspace:^' } }
};

const release = (name: string, type: string) => ({
  name,
  type,
  oldVersion: '1.0.0',
  newVersion: '1.0.1',
  changesets: []
});

describe('bundledByUmbrella', () => {
  it('reaches every package the umbrella bundles, also through other packages', () => {
    expect([...bundledByUmbrella(manifests)].sort()).toEqual([
      '@qti-components/base',
      '@qti-components/choice-interaction',
      '@qti-components/test'
    ]);
  });

  it('leaves out extended, which has the umbrella as a peer, also when a package has it as a devDependency', () => {
    expect(bundledByUmbrella(manifests).has('@qti-components/extended')).toBe(false);
  });
});

describe('umbrellaShortfall', () => {
  const bundled = bundledByUmbrella(manifests);

  it('asks nothing of the umbrella for a release of extended alone', () => {
    expect(umbrellaShortfall([release('@qti-components/extended', 'minor')], bundled)).toBeNull();
  });

  it('asks a bump as large as the largest bump of a bundled package', () => {
    const shortfall = umbrellaShortfall(
      [
        release('@qti-components/extended', 'major'),
        release('@qti-components/base', 'patch'),
        release('@qti-components/test', 'minor')
      ],
      bundled
    );
    expect(shortfall?.needed).toBe('minor');
    expect(shortfall?.driving.map(r => r.name)).toEqual(['@qti-components/test']);
  });

  it('is satisfied when the umbrella is bumped at least that much', () => {
    expect(
      umbrellaShortfall(
        [release('@qti-components/base', 'patch'), release('@citolab/qti-components', 'minor')],
        bundled
      )
    ).toBeNull();
    expect(
      umbrellaShortfall(
        [release('@qti-components/base', 'minor'), release('@citolab/qti-components', 'patch')],
        bundled
      )?.needed
    ).toBe('minor');
  });

  it('ignores releases of none', () => {
    expect(umbrellaShortfall([release('@qti-components/base', 'none')], bundled)).toBeNull();
  });
});
