/**
 * The corrections sheet as a string, for a container's `<template><style>` or an adopted sheet.
 *
 * The dev/source half of `@qti-components/corrections/corrections-css`, as `item-css.ts` is for the
 * theme: never compiled by tsc (excluded in this package's tsconfig), because tsc would copy the
 * `?inline` specifier into `dist`. The published `dist/corrections-css.js` is generated from the
 * compiled `dist/corrections.css` by tools/build/css-text-module.mjs. Dev resolves here through the
 * root tsconfig's `@qti-components/corrections/*` mapping, and Vite runs the same postcss pipeline.
 */
import cssText from './styles/corrections.css?inline';

export default cssText;
