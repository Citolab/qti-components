import { addons } from 'storybook/manager-api';
import { renderLabel, type TagBadgeParameters } from 'storybook-addon-tag-badges/manager-helpers';

/**
 * The host docs' manager. Of the lab's badges only `partial` is shown: an interaction the QTI support
 * matrix lists as partly supported (`../extensions/partial-tag.ts`), whose page opens with the notice
 * that says what (`blocks/support-notice.tsx`). The lab badges a folder; here each interaction is one
 * page, so the badge sits on the page entry, and on the page itself.
 */
addons.setConfig({
  sidebar: { renderLabel },
  tagBadges: [
    {
      tags: 'partial',
      badge: {
        text: 'Partial',
        style: { backgroundColor: '#fff8c5', color: '#7d4e00' },
        tooltip: 'Not all of QTI yet: this page lists what'
      },
      display: { sidebar: [{ type: 'docs', skipInherited: false }], toolbar: false, mdx: true }
    }
  ] satisfies TagBadgeParameters
});
