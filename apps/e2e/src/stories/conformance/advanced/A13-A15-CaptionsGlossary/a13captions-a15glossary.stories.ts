import { expect, waitFor } from 'storybook/test';

import { getItemByUri } from '@qti-components/loader';

import { todo } from '../../conformance-todo';
import { GLOSSARY_CAPTIONS } from './a13captions-a15glossary.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;

/**
 * The delivery criteria of the suite's "A13captions_A15glossary" sample (Advanced profile), on its own item,
 * unmodified: `qti-glossary-captions.xml`. A video with an English captions track (`media/QTI2018captions.vtt`),
 * and a choice interaction whose prompt marks "acronym" as a glossary term (`data-catalog-idref="glosscat"`,
 * a `qti-card` with `support="glossary-on-screen"` in the item's `qti-catalog-info`).
 */
const meta: Meta = {
  title: 'Testing/Conformance/advanced/A13captions_A15glossary',
  parameters: { controls: { disable: true } }
};
export default meta;

export const A13_L2_D1: Story = {
  name: 'A13-L2-D1',
  parameters: {
    docs: {
      description: {
        story:
          'For the item qti-glossary-captions.xml -- has the ability to display captions for the included video when requested by the candidate.'
      }
    }
  },
  loaders: [async () => ({ xml: await getItemByUri(GLOSSARY_CAPTIONS) })],
  render: (_, { loaded: { xml } }) => xml,
  play: async ({ canvasElement, step }) => {
    // query-exception: a video has no role, and its captions track is no element a candidate reaches by name.
    const video = canvasElement.querySelector('video')!;
    // query-exception: as above.
    const track = canvasElement.querySelector('track')!;

    await step('The video is on screen with its own controls, which offer captions', async () => {
      await expect(video).toBeVisible();
      await expect(video.controls).toBe(true);
      await expect(track.kind).toBe('captions');
      await expect(track.srclang).toBe('en');
      await expect(track.label).toBe('English');
    });

    await step('The captions file is found next to the item', async () => {
      await expect(new URL(track.src).pathname).toBe(
        new URL('media/QTI2018captions.vtt', new URL(GLOSSARY_CAPTIONS, location.href)).pathname
      );
      await expect((await fetch(track.src)).ok).toBe(true);
    });

    await step('The candidate turns captions on: the video has the captions to show', async () => {
      // The captions button of the video's own controls sets the track's mode to "showing"; the controls are
      // the browser's, out of reach of a story, so the story sets the mode the same way.
      track.track.mode = 'showing';
      await waitFor(() => expect(track.readyState).toBe(HTMLTrackElement.LOADED), { timeout: 10000 });
      const cues = [...(track.track.cues ?? [])] as VTTCue[];
      await expect(cues.map(cue => cue.text.replace(/\s+/g, ' ').trim())).toEqual([
        'The IMS is releasing a new version',
        'of the Question and Test Interoperability Standard in 2019',
        '[bell clangs twice]'
      ]);
    });
  }
};

export const A15_L2_D1: Story = {
  name: 'A15-L2-D1',
  // todo: after roadmap 5, accessibility catalogs and PNP: qti-catalog-info, qti-catalog, qti-card (plans/ROADMAP.md → Not yet in a sub-roadmap)
  tags: ['todo'],
  ...todo(
    'A15-L2-D1',
    'For the item qti-glossary-captions.xml -- Has the ability to present the glossary term provided for the word "acronym" when requested by the candidate. The glossary-on-screen feature can be activated in the delivery system either by a candidate\'s PNP or by the test administration system settings.',
    'qti3.0/Advanced/A13captions_A15glossary/README.md'
  )
};

export const A15_L2_D2: Story = {
  name: 'A15-L2-D2',
  // todo: after roadmap 5, accessibility catalogs and PNP: qti-catalog-info, qti-catalog, qti-card (plans/ROADMAP.md → Not yet in a sub-roadmap)
  tags: ['todo'],
  ...todo(
    'A15-L2-D2',
    'Presentation of the glossary-on-screen term should not trap keyboard users (trap = users are unable to escape the glossary window using keyboard only).',
    'qti3.0/Advanced/A13captions_A15glossary/README.md'
  )
};
