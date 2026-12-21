import { expect, userEvent, waitFor, within } from 'storybook/test';

import { mountWithCorrections } from './mount-with-corrections';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * Regression for #618: a select point item with a `shape="default"` area worth points drew that area
 * over the whole image when the correct response showed, so the right areas were hardly visible, and
 * a point anywhere counted as in a right area. `default` is "everywhere else": it scores a point
 * outside the other areas (#215, QTI 3 info model, area mapping), but it is not a right place, so
 * it is neither shown nor used for the marks (plans/qti-decisions.md).
 */
const meta: Meta = {
  title: 'Regression/corrections #618',
  parameters: { controls: { disable: true }, testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** The item of #83: Edinburgh a circle, London a rectangle, Manchester a polygon, and the rest worth 0.5. */
const UK_CITIES = `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"
  identifier="uk-cities" title="Cities of the United Kingdom" adaptive="false" time-dependent="false">
  <qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="point">
    <qti-correct-response>
      <qti-value>96 114</qti-value>
      <qti-value>135 230</qti-value>
      <qti-value>90 165</qti-value>
    </qti-correct-response>
    <qti-area-mapping default-value="0">
      <qti-area-map-entry shape="circle" coords="96,114,16" mapped-value="1"/>
      <qti-area-map-entry shape="rect" coords="125,220,145,240" mapped-value="1"/>
      <qti-area-map-entry shape="poly" coords="85,160,95,155,100,165,95,175,85,170,80,165,85,160" mapped-value="1"/>
      <qti-area-map-entry shape="default" coords="0,0,100%,100%" mapped-value="0.5"/>
    </qti-area-mapping>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>
  <qti-item-body>
    <qti-select-point-interaction response-identifier="RESPONSE" max-choices="3">
      <qti-prompt>Mark Edinburgh, London or Manchester on this map of the United Kingdom.</qti-prompt>
      <img src="assets/api/examples/img/uk.png" alt="UK Map" width="196" height="280"/>
    </qti-select-point-interaction>
  </qti-item-body>
  <qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/map_response_point.xml"/>
</qti-assessment-item>`;

const RIGHT_AREAS = [
  'circle 96,114,16',
  'rect 125,220,145,240',
  'poly 85,160,95,155,100,165,95,175,85,170,80,165,85,160'
];

type Host = HTMLElement & {
  xml: string | null;
  configContext: unknown;
  showCorrectResponse(show: boolean): void;
  showCandidateCorrection(show: boolean): void;
};

const mountItem = () => {
  const mounted = mountWithCorrections(`<qti-item><item-container></item-container></qti-item>`);
  const host = mounted.shadowRoot!.querySelector('qti-item') as unknown as Host;
  host.configContext = { correctResponseMode: 'full' };
  host.xml = UK_CITIES;
  return mounted;
};

/** The item once its image has loaded: a click is measured against the image's size. */
const loaded = async (canvasElement: HTMLElement) => {
  const root = canvasElement.querySelector('div')!.shadowRoot!;
  const host = root.querySelector('qti-item') as unknown as Host;
  const item = await waitFor(
    () => {
      const found = root.querySelector('item-container')?.shadowRoot?.querySelector<HTMLElement>('qti-assessment-item');
      if (!found) throw new Error('the item is not loaded yet');
      return found;
    },
    { timeout: 15000 }
  );
  const image = await within(item).findByAltText<HTMLImageElement>('UK Map');
  await waitFor(() => expect(image.complete && image.naturalWidth > 0).toBe(true));
  const interaction = item.querySelector<HTMLElement>('qti-select-point-interaction')!;
  return {
    host,
    /** The candidate clicks the image at a point in the image's own coordinates. */
    clickAt: async (x: number, y: number) => {
      const box = image.getBoundingClientRect();
      const clientX = box.left + (x * box.width) / Number(image.getAttribute('width'));
      const clientY = box.top + (y * box.height) / Number(image.getAttribute('height'));
      await userEvent.pointer({ keys: '[MouseLeft]', target: image, coords: { clientX, clientY } });
    },
    // query-exception: an area is paint over the image, with no role or text to find it by
    areas: () =>
      [...interaction.shadowRoot!.querySelectorAll<HTMLElement>('[data-correction-area]')].map(
        area => `${area.dataset.shape} ${area.dataset.coord}`
      ),
    // query-exception: the verdict on a marker is its part token, which no accessible query reads
    markers: () => [...interaction.shadowRoot!.querySelectorAll<HTMLElement>('[part~="point"]')].map(m => m.part.value)
  };
};

export const TheCorrectResponseShowsTheRightAreasNotTheDefaultArea: Story = {
  render: () => mountItem(),
  play: async ({ canvasElement, step }) => {
    const shown = await loaded(canvasElement);

    await step(
      'Candidate clicks the sea, outside every city; the correct response shows the three cities and no area over the whole map',
      async () => {
        await shown.clickAt(30, 40);
        shown.host.showCorrectResponse(true);
        await waitFor(() => expect(shown.areas()).toEqual(RIGHT_AREAS));
      }
    );
  }
};

export const APointOnlyTheDefaultAreaHoldsIsMarkedWrong: Story = {
  render: () => mountItem(),
  play: async ({ canvasElement, step }) => {
    const shown = await loaded(canvasElement);

    await step('Candidate clicks Edinburgh and the sea: Edinburgh is marked right, the sea wrong', async () => {
      await shown.clickAt(96, 114);
      await shown.clickAt(30, 40);
      shown.host.showCandidateCorrection(true);
      await waitFor(() => expect(shown.markers()).toEqual(['point candidate-correct', 'point candidate-incorrect']));
    });
  }
};
