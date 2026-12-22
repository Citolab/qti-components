import { globSync } from 'fs';
import { relative, resolve } from 'path';

import docs from './main.ts';
import lab from '../main.ts';

import type { StorybookConfig } from '@storybook/web-components-vite';

const root = resolve(import.meta.dirname, '../..');

/** The story and MDX files a Storybook config picks up, as repo paths. */
const filesOf = (config: StorybookConfig, configDir: string) => {
  const entries = config.stories as { directory: string; files: string }[];
  return entries.flatMap(({ directory, files }) => {
    const cwd = resolve(root, configDir, directory);
    return globSync(files, { cwd, exclude: name => name === 'node_modules' || name === 'dist' }).map(file =>
      relative(root, resolve(cwd, file))
    );
  });
};

describe('the docs Storybook', () => {
  it('shows only files the lab shows too', () => {
    const inDocs = filesOf(docs, '.storybook/docs');
    const inLab = new Set(filesOf(lab, '.storybook'));
    expect(inDocs.length).toBeGreaterThan(20);
    expect(inDocs.filter(file => !inLab.has(file))).toEqual([]);
  });

  it('every entry finds a file', () => {
    const entries = docs.stories as { directory: string; files: string }[];
    const empty = entries.filter(entry => filesOf({ ...docs, stories: [entry] }, '.storybook/docs').length === 0);
    expect(empty).toEqual([]);
  });
});
