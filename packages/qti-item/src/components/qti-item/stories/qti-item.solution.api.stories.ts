import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * The solution state of an item (`plans/host-api.md`, `showSolution(show)` on the item you get from
 * `item(id)`): the host asks the item to show its solution, or to leave that state again. Not built
 * yet: roadmap 5, phase 8, once `<qti-item>` has an item session (moved from phase 18, decided
 * 2026-12-10).
 */
const meta: Meta = {
  title: 'API Reference/Item solution API',
  component: 'qti-item'
};
export default meta;

type Story = StoryObj;

// todo: phase 8
export const EntersAndLeavesTheSolutionState: Story = {
  name: 'Enters and leaves the solution state',
  tags: ['todo']
};
