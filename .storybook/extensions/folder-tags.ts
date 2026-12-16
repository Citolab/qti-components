import { addons, type API } from 'storybook/manager-api';
import { renderLabel } from 'storybook-addon-tag-badges/manager-helpers';

/**
 * Folder badges for the sidebar.
 *
 * Storybook gives sidebar folders (groups) an empty `tags` list, so the tag-badges addon never badges a
 * folder. Use `renderFolderLabel` as `sidebar.renderLabel` in the manager config and give folders the
 * tags computed here; the badge itself is a normal `tagBadges` entry with `display.sidebar: [{ type: 'group' }]`.
 *
 * `partial`: an `Interactions/<Name>` folder whose main story carries `partial` (set at indexing by
 * `partial-tag.ts`, from the QTI support matrix).
 *
 * Manager code is not hot-reloaded: restart Storybook after changing this file.
 */
let storybookApi: API | undefined;
addons.register('qti/folder-tags', api => {
  storybookApi = api;
});

type IndexEntry = { title: string; type: string; tags?: string[] };

const sanitize = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
const folderTags = (id: string): string[] => {
  const entries = Object.values(storybookApi?.getIndex()?.entries ?? {}) as IndexEntry[];
  const inFolder = entries.filter(({ title }) => {
    const [root, folder] = title.split('/');
    return root === 'Interactions' && folder && sanitize(`${root}-${folder}`) === id;
  });
  return inFolder.some(({ tags = [] }) => tags.includes('partial')) ? ['partial'] : [];
};

export const renderFolderLabel: typeof renderLabel = item =>
  renderLabel(item.type === 'group' ? { ...item, tags: folderTags(item.id) } : item);
