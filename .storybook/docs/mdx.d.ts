/** An MDX file imported as a component: the autodocs template (`autodocs-template.mdx`). */
declare module '*.mdx' {
  import type { ComponentType } from 'react';

  const MDXContent: ComponentType;
  export default MDXContent;
}

/** The support matrix's gaps per element (`generated-modules.ts`). */
declare module 'virtual:qti-support-gaps' {
  import type { SupportGap } from '../../tools/qti-support/generate.mjs';

  const gaps: Record<string, SupportGap>;
  export default gaps;
}

/** The support matrix (`generated-modules.ts`). */
declare module 'virtual:qti-support-matrix' {
  import type { Matrix } from '../../tools/qti-support/generate.mjs';

  const matrix: Pick<Matrix, 'rows' | 'criterionRows'>;
  export default matrix;
}

/** The API reference (`generated-modules.ts`). */
declare module 'virtual:host-api' {
  import type { Reference } from '../../tools/host-api/host-api-reference';

  const reference: Pick<Reference, 'pages' | 'members'>;
  export default reference;
}
