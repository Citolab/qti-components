import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';

export default defineConfig({
  site: 'https://qti-components.citolab.nl',
  integrations: [
    starlight({
      title: 'QTI Components',
      description: 'Web components for rendering and running 1EdTech QTI 3.0 assessment items.',
      social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Citolab/qti-components' }],
      // Fails the build on a broken internal link or anchor in a page.
      // The API reference pages (/api/…) are added by a content loader as the site builds
      // (src/api-loader.ts), which the validator does not see, so a link to one would count as
      // broken. The generator checks those pages itself (tools/host-api/host-api-reference.spec.ts).
      plugins: [starlightLinksValidator({ exclude: ['/api/', '/api/**'] })],
      customCss: ['./src/styles/api.css'],
      sidebar: [
        {
          label: 'Getting Started',
          items: [
            { label: 'Introduction', slug: 'getting-started/introduction' },
            { label: 'Quick Start', slug: 'getting-started/quick-start' }
          ]
        },
        { label: 'CitoLab QTI Landscape', slug: 'qti-landscape' },
        { label: 'QTI Support Matrix', slug: 'qti-support' },
        {
          label: 'Guides',
          items: [
            { label: 'Authoring Response Processing', slug: 'guides/response-processing' },
            { label: 'Showing Feedback', slug: 'guides/feedback' },
            { label: 'Styling and Theming', slug: 'guides/styling' }
          ]
        },
        {
          label: 'qti-test',
          items: [
            { label: 'Overview', slug: 'qti-test/overview' },
            { label: 'Structure', slug: 'qti-test/structure' },
            { label: 'Navigation', slug: 'qti-test/navigation' },
            { label: 'Scoring & State', slug: 'qti-test/scoring-and-state' },
            { label: 'Persist & Restore', slug: 'qti-test/persist-and-restore' },
            { label: 'Time Limits', slug: 'qti-test/time-limits' },
            { label: 'Delivery Options', slug: 'qti-test/delivery-options' },
            { label: 'View Helpers', slug: 'qti-test/view-helpers' },
            { label: 'Browser Support', slug: 'qti-test/browser-support' }
          ]
        },
        {
          label: 'Interactions',
          items: [
            { label: 'Overview', slug: 'interactions/overview' },
            { label: 'Choice', slug: 'interactions/choice' },
            { label: 'Text Entry', slug: 'interactions/text-entry' },
            { label: 'Extended Text', slug: 'interactions/extended-text' },
            { label: 'Inline Choice', slug: 'interactions/inline-choice' },
            { label: 'Order', slug: 'interactions/order' },
            { label: 'Match', slug: 'interactions/match' },
            { label: 'Gap Match', slug: 'interactions/gap-match' },
            { label: 'Hottext', slug: 'interactions/hottext' },
            { label: 'Select Point', slug: 'interactions/select-point' },
            { label: 'Hotspot', slug: 'interactions/hotspot' },
            { label: 'Slider', slug: 'interactions/slider' },
            { label: 'Upload', slug: 'interactions/upload' },
            { label: 'Associate', slug: 'interactions/associate' },
            { label: 'Graphic Associate', slug: 'interactions/graphic-associate' },
            { label: 'Graphic Gap Match', slug: 'interactions/graphic-gap-match' },
            { label: 'Graphic Order', slug: 'interactions/graphic-order' },
            { label: 'Position Object', slug: 'interactions/position-object' },
            { label: 'Media', slug: 'interactions/media' },
            { label: 'Custom', slug: 'interactions/custom' },
            { label: 'Portable Custom', slug: 'interactions/portable-custom' },
            { label: 'End Attempt', slug: 'interactions/end-attempt' }
          ]
        },
        {
          label: 'API reference',
          items: [
            { label: 'The host API', slug: 'api/overview' },
            { label: '<qti-test>', slug: 'api/qti-test' },
            { label: '<qti-item>', slug: 'api/qti-item' },
            { label: 'Placement and item templates', slug: 'api/placement' },
            { label: '<test-stamp>', slug: 'api/test-stamp' },
            { label: 'Test plugins', slug: 'api/plugins' },
            { label: 'Styling', slug: 'api/styling' },
            { label: 'Types and helpers', slug: 'api/types' },
            { label: 'Removed in 10.0', slug: 'api/removed' }
          ]
        },
        { label: 'Deprecations', slug: 'deprecations' },
        { label: 'Package Reference', slug: 'packages' }
      ]
    })
  ]
});
