import { LitElement } from 'lit';

import type { PropertyValueMap } from 'lit';

/**
 * An item's or stimulus's stylesheet.
 *
 * @attr {string} href - Required. The stylesheet's URL. It is fetched and applied inside an
 *   `@scope` on the parent element.
 * @attr {string} type - Not implemented. QTI: the stylesheet's MIME type; it is always applied as
 *   CSS.
 * @attr {string} media - Not implemented. QTI: the media the stylesheet applies to; it is always
 *   applied as `screen`.
 * @attr {string} title - Not read: an optional name for the stylesheet, with no behaviour in QTI.
 *
 * @public
 */
export class QtiStylesheet extends LitElement {
  #styleElement: HTMLStyleElement | null = null;

  protected override firstUpdated(_changedProperties: PropertyValueMap<any> | Map<PropertyKey, unknown>): void {
    super.firstUpdated(_changedProperties);

    const link = this.getAttribute('href');

    if (link !== null) {
      // Fetch the stylesheet content
      fetch(link)
        .then(response => response.text())
        .then(cssContent => {
          // Minify the CSS content by removing whitespace and comments
          const minifiedCss = this.#minifyCss(cssContent);

          // Create a <style> element with @scope surrounding the minified CSS
          this.#styleElement = document.createElement('style');
          this.#styleElement.media = 'screen';
          this.#styleElement.textContent = `@scope {${minifiedCss}}`;

          // Append the style element to the parent element of this component
          if (this.parentElement) {
            this.parentElement.appendChild(this.#styleElement);
          } else {
            console.warn('No parent element to append the scoped stylesheet to.');
          }
        })
        .catch(error => {
          console.error('Failed to load stylesheet:', error);
        });
    }

    if (this.textContent !== null && this.textContent.trim() !== '') {
      // Minify the inline CSS content
      const minifiedCss = this.#minifyCss(this.textContent);

      // Directly create a <style> element with the @scope surrounding the minified inline styles
      this.#styleElement = document.createElement('style');
      this.#styleElement.media = 'screen';
      this.#styleElement.textContent = `@scope {${minifiedCss}}`;

      // Append the style element to the parent element of this component
      if (this.parentElement) {
        this.parentElement.appendChild(this.#styleElement);
      } else {
        console.warn('No parent element to append the scoped stylesheet to.');
      }
    }
  }

  #minifyCss(cssContent: string): string {
    // Remove comments, whitespace, and newline characters
    return cssContent
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
      .replace(/\s+/g, ' ') // Collapse whitespace
      .replace(/\s*([{}:;])\s*/g, '$1') // Remove spaces around {}, :, ;
      .trim(); // Trim leading/trailing whitespace
  }

  override disconnectedCallback() {
    if (this.#styleElement) {
      try {
        this.#styleElement.remove();
      } catch (error) {
        console.error('Could not remove stylesheet:', error);
      }
    }
    super.disconnectedCallback();
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'qti-stylesheet': QtiStylesheet;
  }
}
