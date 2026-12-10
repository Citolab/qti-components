import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * The solution state of an item (`plans/host-api.md`, `showSolution(show)` on the item you get from
 * `item(id)`): the host asks the item to show its solution, or to leave that state again. Not built
 * yet: roadmap 5, phase 18, where the show-solution step lands.
 */
const meta: Meta = {
  title: 'API Reference/Item solution API',
  component: 'qti-item'
};
export default meta;

type Story = StoryObj;

// todo: phase 18
export const EntersAndLeavesTheSolutionState: Story = {
  name: 'Enters and leaves the solution state',
  tags: ['todo']
};
