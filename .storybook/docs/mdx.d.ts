/** An MDX file imported as a component: the autodocs template (`autodocs-template.mdx`). */
declare module '*.mdx' {
  import type { ComponentType } from 'react';

  const MDXContent: ComponentType;
  export default MDXContent;
}

/** The support matrix's gaps per element, built at start-up (`main.ts`). */
declare module 'virtual:qti-support-gaps' {
  import type { SupportGap } from '../../tools/qti-support/generate.mjs';

  const gaps: Record<string, SupportGap>;
  export default gaps;
}
