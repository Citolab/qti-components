import { css } from 'lit';

import { boxSizing } from '@qti-components/base/internal';

export default [
  boxSizing,
  css`
    :host {
      display: flex;
      user-select: none;
      position: absolute;
    }

    /*
     * Graphic-order paints an order pin anchored to this hotspot, and the pin sits outside the
     * hotspot's own box. Both are keyed on the attributes the interaction writes to the host.
     */
    :host([data-order]) {
      overflow: visible;
    }

    :host([data-order-correct]) {
      display: grid;
      place-content: center;
    }
  `
];
