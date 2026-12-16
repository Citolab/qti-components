import { Markdown, PureArgsTable } from '@storybook/addon-docs/blocks';
// eslint-disable-next-line import/no-unresolved -- a Vite virtual module (../generated-modules.ts)
import reference from 'virtual:host-api';

import type { ComponentProps } from 'react';
import type { ReferenceMember } from '../../../tools/host-api/host-api-reference';

/**
 * The host API, from the generator behind the Astro site's `/api/` pages
 * (`tools/host-api/host-api-reference.ts`): `plans/host-api.md` says what is public and how it is
 * grouped, and the text of a member is its JSDoc. A member that is not built yet is marked `planned`.
 */

const styles = `.api-planned {
  display: inline-block;
  margin-inline-end: 4px;
  padding: 0 6px;
  border: 1px solid currentColor;
  border-radius: 4px;
  color: #8a4600;
  font-size: 12px;
  line-height: 1.5;
  white-space: nowrap;
}
.host-api-table table.docblock-argstable :is(th, td):nth-child(1) { width: 28%; }
.host-api-table table.docblock-argstable :is(th, td):nth-child(2) { width: auto; }
.host-api-table table.docblock-argstable :is(th, td):nth-child(3) { width: 12%; }
.host-api-table.no-defaults table.docblock-argstable :is(th, td):nth-child(3) { display: none; }`;

/** The text of a page, or of one of its sections (by its heading), as written in `host-api.md`. */
export const HostApiText = ({ page: slug, section }: { page: string; section?: string }) => {
  const page = reference.pages.find(({ slug: name }) => name === slug);
  const body = section
    ? page?.body
        .split(/^(?=## )/m)
        .find(part => part.startsWith(`## ${section}\n`))
        ?.replace(/^## .*\n/, '')
    : page?.body;
  if (!body) throw new Error(`The API reference has no "${section ?? slug}" (tools/host-api/host-api-reference.ts)`);
  return (
    <>
      <style>{styles}</style>
      <Markdown>{body}</Markdown>
    </>
  );
};

type Rows = Extract<ComponentProps<typeof PureArgsTable>, { rows: unknown }>['rows'];

/** The first sentence, with the rest one click away: a table is for looking things up. */
const summaryOf = ({ description = '', names, planned }: ReferenceMember) => {
  const [first] = /^[\s\S]*?\.(?=\s+[A-Z`]|$)/.exec(description) ?? [description];
  const rest = description.slice(first.length).trim();
  const attribute = names[1] ? `Attribute: \`${names[1]}\`. ` : '';
  const badge = planned ? '<span class="api-planned">planned</span> ' : '';
  const more = rest ? `\n\n<details><summary>More</summary>\n\n${rest}\n\n</details>` : '';
  return `${badge}${attribute}${first}${more}`;
};

/** `number (ms, default 30000)` → the type and its default. */
const typeOf = (type = '') => {
  const value = /\((?:(\w+), )?default ([^)]+)\)/.exec(type);
  return {
    type: { summary: type.replace(/,? ?default [^)]+(?=\))/, '').replace(/ \(\)/, '') },
    defaultValue: value ? { summary: value[2] } : undefined
  };
};

/**
 * The members of one section in Storybook's own args table. Not its `ArgTypes` block, which lists
 * every public member of the class: only what `host-api.md` lists is for hosts.
 */
export const HostApiTable = ({ page, section }: { page: string; section: string }) => {
  const members = reference.members.filter(member => member.page === page && member.section === section);
  if (!members.length) throw new Error(`The API reference lists no members under "${section}" on "${page}"`);
  const rows: Rows = Object.fromEntries(
    members.map(member => [
      member.names[0],
      { name: member.label, description: summaryOf(member), table: typeOf(member.type) }
    ])
  );
  const hasDefaults = members.some(member => typeOf(member.type).defaultValue);
  return (
    <>
      <style>{styles}</style>
      <div className={`host-api-table${hasDefaults ? '' : ' no-defaults'}`}>
        <PureArgsTable rows={rows} />
      </div>
    </>
  );
};
