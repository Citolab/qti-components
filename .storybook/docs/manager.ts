import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming/create';
import { renderLabel, type TagBadgeParameters } from 'storybook-addon-tag-badges/manager-helpers';

/**
 * The look: our name as text, and the theme's own greys with its blue as the accent. Hex, because
 * Storybook cannot read `oklch()`. Light or dark follows the system, as Storybook does by default.
 */
const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const theme = create({
  base: dark ? 'dark' : 'light',
  brandTitle: 'QTI Components',
  brandUrl: 'https://github.com/Citolab/qti-components',
  brandTarget: '_blank',
  colorPrimary: dark ? '#f2f2f2' : '#181818',
  colorSecondary: '#006ebe',
  appBg: dark ? '#161616' : '#f3f3f3',
  barSelectedColor: dark ? '#60aaf3' : '#006ebe',
  barHoverColor: dark ? '#60aaf3' : '#006ebe'
});

/**
 * The host docs' manager. Of the lab's badges only `partial` is shown: an interaction the QTI support
 * matrix lists as partly supported (`../extensions/partial-tag.ts`), whose page opens with the notice
 * that says what (`../blocks/support-notice.tsx`). The lab badges a folder; here each interaction is one
 * page, so the badge sits on the page entry, and on the page itself.
 */
addons.setConfig({
  theme,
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
