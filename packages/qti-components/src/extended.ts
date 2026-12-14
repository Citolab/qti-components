/**
 * The test plugins: bookmark, stamp, lock, timer, scoring, zoom, text-to-speech, print and the
 * rest (`@qti-components/extended`). Importing this entry registers them and exports their classes;
 * the test, items and interactions come from the package root or `/corrections`, so the two load
 * in any order.
 *
 *   import '@citolab/qti-components';
 *   import '@citolab/qti-components/extended';
 */
export * from '@qti-components/extended';
