import { css } from 'lit';

export default css`
  /* Support content (catalog cards) shows only when a support feature asks for it; catalogs are not
     supported yet, so none of it shows (#592). The stimulus hides its catalog the same way. */
  ::slotted(qti-catalog-info) {
    display: none;
  }
`;
