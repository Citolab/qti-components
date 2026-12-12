import '../../register';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { TestNavigation } from './test-navigation';

/** `auto-score-items` is deprecated (roadmap 5, phase 6): honoured until 11, it warns once. */
describe('test-navigation auto-score-items', () => {
  let container: HTMLDivElement;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warn.mockRestore();
    container.remove();
  });

  const warningsAbout = (name: string) => warn.mock.calls.filter(call => String(call[0]).includes(name));

  it('warns once when it is switched on, and names submission-mode', async () => {
    const navigation = document.createElement('test-navigation') as TestNavigation;
    navigation.setAttribute('auto-score-items', '');
    container.appendChild(navigation);
    await navigation.updateComplete;
    navigation.autoScoreItems = false;
    await navigation.updateComplete;
    navigation.autoScoreItems = true;
    await navigation.updateComplete;

    expect(navigation.autoScoreItems).toBe(true);
    expect(warningsAbout('auto-score-items')).toHaveLength(1);
    expect(String(warningsAbout('auto-score-items')[0][0])).toContain('submission-mode');
  });

  it('does not warn when it is left off', async () => {
    const navigation = document.createElement('test-navigation') as TestNavigation;
    container.appendChild(navigation);
    await navigation.updateComplete;

    expect(warningsAbout('auto-score-items')).toHaveLength(0);
  });
});
