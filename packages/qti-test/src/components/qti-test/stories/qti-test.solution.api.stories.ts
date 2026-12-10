import type { Meta, StoryObj } from '@storybook/web-components-vite';

/**
 * The solution state of a test (`plans/host-api.md`, `showSolution(show)`): the host asks the test
 * to show the solution of the current item, or to leave that state again. Not built yet: roadmap
 * 5, phase 18, where the show-solution step lands.
 */
const meta: Meta = {
  title: 'API Reference/Test solution API',
  component: 'qti-test'
};
export default meta;

type Story = StoryObj;

// todo: phase 18
export const EntersAndLeavesTheSolutionState: Story = {
  name: 'Enters and leaves the solution state',
  tags: ['todo']
};
