import { css } from 'lit';

import { boxSizing } from '@qti-components/base/internal';

export default [
  boxSizing,
  css`
    /* The box this element already had. See the note in qti-match-interaction.styles.ts. */
    :host {
      display: block;
    }
  `
];
