import { html } from 'lit';
import { expect, within } from 'storybook/test';

import { getItemByUri } from '@qti-components/loader';

import { SHARED_VOCABULARY_1, SHARED_VOCABULARY_2 } from './i20-shared-vocabulary-css.fixtures';

import type { Meta, StoryObj } from '@storybook/web-components-vite';

type Story = StoryObj;
type Step = Parameters<NonNullable<Story['play']>>[0]['step'];

/**
 * The delivery criteria of the suite's "I20 Shared Vocabulary CSS" sample (Advanced profile), on its own items,
 * unmodified. The shared vocabulary classes are painted by the theme (`qti3p0.css` and its layout override),
 * so each story measures what the candidate sees: the computed style and, for alignment and layout, where
 * the text and the columns actually land.
 *
 * The suite's README gives two criteria the ID I20-L2-D3 (`qti-align-left` and `qti-valign-top`), and a
 * story is named by its ID, so the I20-L2-D3 story asserts both. I20-L2-D11 (under "Padding CSS") repeats
 * the text of I20-L2-D21 word for word, so both stories assert that text.
 */
const meta: Meta = {
  title: 'Testing/Conformance/advanced/I20 Shared Vocabulary CSS',
  parameters: { controls: { disable: true } }
};
export default meta;

const render: Story['render'] = (_args, { loaded: { xml } }) => html`<div class="item">${xml}</div>`;

const vocabulary1: Story['loaders'] = [async () => ({ xml: await getItemByUri(SHARED_VOCABULARY_1) })];
const vocabulary2: Story['loaders'] = [async () => ({ xml: await getItemByUri(SHARED_VOCABULARY_2) })];

/** The box the text of a table cell is laid out in: the cell minus its padding and borders. */
const contentBox = (cell: HTMLElement) => {
  const rect = cell.getBoundingClientRect();
  const style = getComputedStyle(cell);
  const left = rect.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
  const right = rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
  return { left, right, center: (left + right) / 2 };
};

/** Where the text of a cell is drawn. */
const textBox = (cell: HTMLElement) => {
  const range = document.createRange();
  range.selectNodeContents(cell);
  const rect = range.getBoundingClientRect();
  return { left: rect.left, right: rect.right, center: (rect.left + rect.right) / 2 };
};

const cell = (canvasElement: HTMLElement, name: string) =>
  within(canvasElement)
    .findAllByRole('cell', { name })
    .then(cells => cells[0]);

export const I20_L2_D1: Story = {
  name: 'I20-L2-D1',
  parameters: {
    docs: {
      description: {
        story:
          'For file qti-shared-vocabulary-1.xml, present the content with class of qti-underline with underlined text.'
      }
    }
  },
  render,
  loaders: vocabulary1,
  play: async ({ canvasElement, step }) => {
    const text = await within(canvasElement).findByText('underlined text');
    await step('The text with qti-underline is underlined', async () => {
      await expect(text).toHaveClass('qti-underline');
      await expect(getComputedStyle(text).textDecorationLine).toContain('underline');
    });
    await step('The rest of its sentence is not', async () => {
      await expect(getComputedStyle(text.parentElement!).textDecorationLine).toBe('none');
    });
  }
};

export const I20_L2_D2: Story = {
  name: 'I20-L2-D2',
  parameters: {
    docs: {
      description: {
        story: 'For file qti-shared-vocabulary-1.xml, present the content with class of qti-italic with an italic font.'
      }
    }
  },
  render,
  loaders: vocabulary1,
  play: async ({ canvasElement, step }) => {
    const text = await within(canvasElement).findByText('italicized text');
    await step('The text with qti-italic is in an italic font', async () => {
      await expect(text).toHaveClass('qti-italic');
      await expect(getComputedStyle(text).fontStyle).toBe('italic');
    });
    await step('The rest of its sentence is not', async () => {
      await expect(getComputedStyle(text.parentElement!).fontStyle).toBe('normal');
    });
  }
};

export const I20_L2_D3: Story = {
  name: 'I20-L2-D3',
  parameters: {
    docs: {
      description: {
        story:
          'For file qti-shared-vocabulary-1.xml, present the content with class of qti-align-left with text aligned to the left. ' +
          '(Also I20-L2-D3, the second criterion with that ID: present the content with class of qti-valign-top.)'
      }
    }
  },
  render,
  loaders: vocabulary1,
  play: async ({ canvasElement, step }) => {
    const td = await cell(canvasElement, 'I am left-aligned text in a table cell.');
    await step('The cell with qti-align-left aligns its text to the left', async () => {
      await expect(td).toHaveClass('qti-align-left');
      await expect(getComputedStyle(td).textAlign).toBe('left');
    });
    await step('The text starts at the left edge of the cell', async () => {
      await expect(Math.abs(textBox(td).left - contentBox(td).left)).toBeLessThan(1);
      await expect(textBox(td).right).toBeLessThan(contentBox(td).right - 1);
    });
    const paragraph = await within(canvasElement).findByText('I am top-valigned.');
    const image = within(paragraph).getByAltText('placeholder');
    await step('The image with qti-valign-top is aligned to the top of its line', async () => {
      await expect(image).toHaveClass('qti-valign-top');
      await expect(getComputedStyle(image).verticalAlign).toBe('top');
    });
    await step('Its top edge is the top of the paragraph, above the top of the text beside it', async () => {
      const style = getComputedStyle(paragraph);
      const box = paragraph.getBoundingClientRect();
      const lineTop = box.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
      const imageTop = image.getBoundingClientRect().top;
      await expect(Math.abs(imageTop - lineTop)).toBeLessThan(1);
      const range = document.createRange();
      range.selectNodeContents(paragraph.lastChild!);
      await expect(range.getBoundingClientRect().top).toBeGreaterThanOrEqual(imageTop);
    });
  }
};

export const I20_L2_D4: Story = {
  name: 'I20-L2-D4',
  parameters: {
    docs: {
      description: {
        story:
          'For file qti-shared-vocabulary-1.xml, present the content with class of qti-align-center with text aligned in the center.'
      }
    }
  },
  render,
  loaders: vocabulary1,
  play: async ({ canvasElement, step }) => {
    const td = await cell(canvasElement, 'I am center-aligned text in a table cell.');
    await step('The cell with qti-align-center centres its text', async () => {
      await expect(td).toHaveClass('qti-align-center');
      await expect(getComputedStyle(td).textAlign).toBe('center');
    });
    await step('The text sits in the middle of the cell', async () => {
      await expect(Math.abs(textBox(td).center - contentBox(td).center)).toBeLessThan(1);
      await expect(textBox(td).left).toBeGreaterThan(contentBox(td).left + 1);
    });
  }
};

export const I20_L2_D5: Story = {
  name: 'I20-L2-D5',
  parameters: {
    docs: {
      description: {
        story:
          'For file qti-shared-vocabulary-1.xml, present the content with class of qti-align-right with text aligned to the right.'
      }
    }
  },
  render,
  loaders: vocabulary1,
  play: async ({ canvasElement, step }) => {
    const td = await cell(canvasElement, 'I am right-aligned text in a table cell.');
    await step('The cell with qti-align-right aligns its text to the right', async () => {
      await expect(td).toHaveClass('qti-align-right');
      await expect(getComputedStyle(td).textAlign).toBe('right');
    });
    await step('The text ends at the right edge of the cell', async () => {
      await expect(Math.abs(textBox(td).right - contentBox(td).right)).toBeLessThan(1);
      await expect(textBox(td).left).toBeGreaterThan(contentBox(td).left + 1);
    });
  }
};

/** Every qti-layout-row of the item lays out all its columns inside its own box. */
const columnsStayInTheirRow = async (canvasElement: HTMLElement, step: Step) => {
  await within(canvasElement).findByText('qti-layout-row, qti-layout-col');
  // query-exception: the rows and columns are named only by their shared vocabulary class, the subject of the criterion
  const rows = [...canvasElement.querySelectorAll<HTMLElement>('.qti-layout-row')];
  await expect(rows).toHaveLength(10);

  for (const [index, row] of rows.entries()) {
    const columns = [...row.children] as HTMLElement[];
    await step(`Row ${index + 1}: its ${columns.length} columns are inside the row`, async () => {
      const box = row.getBoundingClientRect();
      for (const column of columns) {
        await expect(column.className).toMatch(/\bqti-layout-col\d+\b/);
        const rect = column.getBoundingClientRect();
        await expect(rect.left).toBeGreaterThanOrEqual(box.left - 0.5);
        await expect(rect.right).toBeLessThanOrEqual(box.right + 0.5);
        await expect(rect.top).toBeGreaterThanOrEqual(box.top - 0.5);
        await expect(rect.bottom).toBeLessThanOrEqual(box.bottom + 0.5);
      }
    });
  }
};

export const I20_L2_D11: Story = {
  name: 'I20-L2-D11',
  parameters: {
    docs: {
      description: {
        story:
          'For file qti-shared-vocabulary-2.xml, present the content with class of qti-layout-row where all the columns of content are within the div of that class.'
      }
    }
  },
  render,
  loaders: vocabulary2,
  play: ({ canvasElement, step }) => columnsStayInTheirRow(canvasElement, step)
};

export const I20_L2_D21: Story = {
  name: 'I20-L2-D21',
  parameters: {
    docs: {
      description: {
        story:
          'For file qti-shared-vocabulary-2.xml, present the content with class of qti-layout-row where all the columns of content are within the div of that class.'
      }
    }
  },
  render,
  loaders: vocabulary2,
  play: ({ canvasElement, step }) => columnsStayInTheirRow(canvasElement, step)
};
