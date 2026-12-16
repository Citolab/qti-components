import { expect, userEvent, waitFor, within } from 'storybook/test';

import { mountWithCorrections } from './mount-with-corrections';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * Regression for #598: with `correctResponseMode: 'full'` a select point item shows its right areas
 * on the candidate's own image. A copy of the image with one marker does not say how far the right
 * area reaches, and an item that declares only areas (no correct response) showed nothing at all.
 * The areas show next to a right answer too: they are not a copy of the answer.
 */
const meta: Meta = {
  title: 'Regression/corrections #598',
  parameters: { controls: { disable: true }, testTimeout: 30000 }
};
export default meta;

type Story = StoryObj;

/** A circle of 16 round 102,113 and that point as the correct response. */
const UK = { url: '/assets/api/examples/items/select_point.xml', image: 'UK Map', area: '102,113,16' };
/** Monaco: a circle of 10 round 191,393, and no correct response. */
const EUROPE = { url: '/assets/api/kennisnet/ITEM016.xml', image: 'Kaart van Europa', area: '191,393,10' };

type Host = HTMLElement & { configContext: unknown; showCorrectResponse(show: boolean): void };

const mountFull = (url: string) => {
  const mounted = mountWithCorrections(`<qti-item><item-container item-url="${url}"></item-container></qti-item>`);
  const host = mounted.shadowRoot!.querySelector('qti-item') as unknown as Host;
  host.configContext = { correctResponseMode: 'full' };
  return mounted;
};

/** The item once its image has loaded: a click is measured against the image's size. */
const loaded = async (canvasElement: HTMLElement, imageName: string) => {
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
  const image = await within(item).findByAltText<HTMLImageElement>(imageName);
  await waitFor(() => expect(image.complete && image.naturalWidth > 0).toBe(true));
  const interaction = item.querySelector<HTMLElement>('qti-select-point-interaction')!;
  return {
    host,
    interaction,
    /** The candidate clicks the image at a point in the image's own coordinates. */
    clickAt: async (x: number, y: number) => {
      const box = image.getBoundingClientRect();
      const clientX = box.left + (x * box.width) / Number(image.getAttribute('width'));
      const clientY = box.top + (y * box.height) / Number(image.getAttribute('height'));
      await userEvent.pointer({ keys: '[MouseLeft]', target: image, coords: { clientX, clientY } });
    },
    // query-exception: an area is paint over the image, with no role or text to find it by
    areas: () => [...interaction.shadowRoot!.querySelectorAll<HTMLElement>('[data-correction-area]')],
    images: () => within(item).getAllByAltText(imageName)
  };
};

type Loaded = Awaited<ReturnType<typeof loaded>>;

const expectArea = async ({ areas, images, interaction }: Loaded, coords: string) => {
  await waitFor(() => expect(areas().map(area => area.dataset.coord)).toEqual([coords]));
  const area = areas()[0].getBoundingClientRect();
  await expect(area.width, 'the area has a size on the image').toBeGreaterThan(0);
  await expect(images(), 'no copy of the image').toHaveLength(1);
  await expect(interaction.matches(':state(answer-key-shown)'), 'no outline: that is the inline mode').toBe(false);
};

export const AWrongPointGetsTheRightAreaOnTheImage: Story = {
  render: () => mountFull(UK.url),
  play: async ({ canvasElement, step }) => {
    const shown = await loaded(canvasElement, UK.image);

    await step(
      'Candidate clicks a wrong place; the correct response shows the right area on the same image',
      async () => {
        await shown.clickAt(140, 230);
        shown.host.showCorrectResponse(true);
        await expectArea(shown, UK.area);
      }
    );

    await step('The correct response is hidden: the area goes', async () => {
      shown.host.showCorrectResponse(false);
      await waitFor(() => expect(shown.areas()).toHaveLength(0));
    });

    await step('The correct response is shown again: the area is back', async () => {
      shown.host.showCorrectResponse(true);
      await expectArea(shown, UK.area);
    });
  }
};

export const AnItemWithOnlyAreasShowsItsRightArea: Story = {
  render: () => mountFull(EUROPE.url),
  play: async ({ canvasElement, step }) => {
    const shown = await loaded(canvasElement, EUROPE.image);

    await step('Candidate clicks a wrong country; the correct response shows the area round Monaco', async () => {
      await shown.clickAt(300, 200);
      shown.host.showCorrectResponse(true);
      await expectArea(shown, EUROPE.area);
    });
  }
};

export const ARightPointGetsTheAreaToo: Story = {
  render: () => mountFull(UK.url),
  play: async ({ canvasElement, step }) => {
    const shown = await loaded(canvasElement, UK.image);

    await step(
      'Candidate clicks inside the area, beside its centre: right, and the correct response shows how far the area reaches',
      async () => {
        await shown.clickAt(108, 119);
        shown.host.showCorrectResponse(true);
        await expectArea(shown, UK.area);
      }
    );
  }
};

export const ARightPointInTheOnlyAreaGetsTheAreaToo: Story = {
  render: () => mountFull(EUROPE.url),
  play: async ({ canvasElement, step }) => {
    const shown = await loaded(canvasElement, EUROPE.image);

    await step('Candidate clicks just beside Monaco, inside its area: right, and the area shows', async () => {
      await shown.clickAt(194, 396);
      shown.host.showCorrectResponse(true);
      await expectArea(shown, EUROPE.area);
    });
  }
};
