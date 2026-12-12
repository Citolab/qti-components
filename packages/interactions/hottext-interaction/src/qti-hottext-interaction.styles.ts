import { css } from 'lit';

import { boxSizing, validationMessage } from '@qti-components/base/internal';

export default [
  boxSizing,
  validationMessage,
  css`
    /* The box this element already had. See the note in qti-match-interaction.styles.ts. */
    :host {
      display: block;
    }
  `
];
