/*
 * A minimal PCI bound to a response with record cardinality, for tests.
 *
 * Clicking "Answer" reports the record from its data-time / data-x / data-y properties as
 * QTI Appendix C JSON through a qti-interaction-changed event:
 *   { record: [{ name: 'time', base: { float } }, { name: 'point', base: { point: [x, y] } }] }
 * A field whose properties are not set is reported as NULL (`base: null`), as a PCI does for a
 * field the candidate left empty.
 * It shows the boundTo it was constructed with, so a restored record can be checked.
 */
define(['qtiCustomInteractionContext'], function (ctx) {
  'use strict';

  ctx.register({
    typeIdentifier: 'urn:fdc:qti-components:test:recordPci',
    getInstance: function (dom, config) {
      var properties = config.properties || {};
      var response = (config.boundTo && config.boundTo[config.responseIdentifier]) || undefined;

      var output = document.createElement('pre');
      output.setAttribute('data-testid', 'bound-to');
      output.textContent = JSON.stringify(response || null);

      var button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Answer';
      button.addEventListener('click', function () {
        var hasTime = properties.time !== undefined;
        var hasPoint = properties.x !== undefined && properties.y !== undefined;
        response = {
          record: [
            { name: 'time', base: hasTime ? { float: parseFloat(properties.time) } : null },
            { name: 'point', base: hasPoint ? { point: [parseFloat(properties.x), parseFloat(properties.y)] } : null }
          ]
        };
        dom.dispatchEvent(new CustomEvent('qti-interaction-changed', { bubbles: true, detail: { value: response } }));
      });

      dom.appendChild(button);
      dom.appendChild(output);

      var instance = {
        typeIdentifier: 'urn:fdc:qti-components:test:recordPci',
        getResponse: function () {
          return response;
        },
        getState: function () {
          return '';
        },
        setState: function () {},
        oncompleted: function () {}
      };
      config.onready(instance);
      return instance;
    }
  });
});
