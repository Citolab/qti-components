import { useId, useMemo, useState } from 'react';
// eslint-disable-next-line import/no-unresolved -- a Vite virtual module (../generated-modules.ts)
import gaps from 'virtual:qti-support-gaps';
// eslint-disable-next-line import/no-unresolved -- a Vite virtual module (../generated-modules.ts)
import matrix from 'virtual:qti-support-matrix';

import { inline } from './inline';

import type { CSSProperties, ReactNode } from 'react';

/**
 * The QTI support matrix, to search and filter. The rows are those of the Astro site's page
 * (`buildMatrix()` in `tools/qti-support/generate.mjs`), with notes for a host: a partial row says
 * which difference from QTI we decided on, a "not supported" attribute what QTI means it to do (its
 * `Not implemented.` line in the class JSDoc). Which of our files reads an attribute is left out.
 */

type Row = { name: string; status: string; notes: string };

/** A row's note: the decisions behind `partial`, or the text after `Not implemented.`. */
const noteOf = ({ name, notes }: Row) => {
  const [element, attribute = null] = name.split('@');
  const gap = gaps[element];
  const decisions = gap?.partial.filter(row => row.attribute === attribute).flatMap(row => row.decisions) ?? [];
  if (decisions.length) return decisions.map(({ id, title, url }) => `${title} ([${id}](${url}))`).join('; ');
  const missing = gap?.missing.find(row => row.attribute === attribute)?.note;
  return missing ?? notes.replace(/read by `[^`]+`(?:, )?/g, '');
};

const elementRows: Row[] = matrix.rows.map(row => ({ ...row, notes: noteOf(row) }));

const criterionRows: Row[] = matrix.criterionRows.map(row => ({
  name: row.id,
  status: row.status,
  notes: `${row.profile}, ${row.folder}`
}));

const colors: Record<string, CSSProperties> = {
  supported: { background: '#dafbe1', color: '#0f5323' },
  pass: { background: '#dafbe1', color: '#0f5323' },
  partial: { background: '#fff8c5', color: '#7d4e00' },
  'not supported': { background: '#ffebe9', color: '#a40e26' }
};
const badge: CSSProperties = { padding: '2px 8px', borderRadius: 10, fontSize: 12, whiteSpace: 'nowrap' };
const code: CSSProperties = { fontSize: 13 };
const other: CSSProperties = { background: '#eaeef2', color: '#424a53' };

const Status = ({ status }: { status: string }) => (
  <span style={{ ...badge, ...(colors[status] ?? other) }}>{status}</span>
);

/** `qti-x@y` as an indented `y` under its element's row. */
const Name = ({ name }: { name: string }) => {
  const [element, attribute] = name.split('@');
  return attribute ? (
    <span style={{ paddingInlineStart: 20 }}>
      <span style={{ position: 'absolute', clipPath: 'inset(50%)', width: 1, height: 1, overflow: 'hidden' }}>
        {element}{' '}
      </span>
      <code style={code}>{attribute}</code>
    </span>
  ) : (
    <strong>
      <code style={code}>{element}</code>
    </strong>
  );
};

const Filtered = ({ rows, first, children }: { rows: Row[]; first: string; children?: ReactNode }) => {
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const id = useId();
  const statuses = useMemo(() => [...new Set(rows.map(row => row.status))], [rows]);

  const shown = useMemo(() => {
    const needle = text.trim().toLowerCase();
    const hits = rows.filter(row => (!status || row.status === status) && row.name.toLowerCase().includes(needle));
    // An attribute is listed under its element, also when only the attribute matches.
    const names = new Set(hits.flatMap(row => [row.name, row.name.split('@')[0]]));
    return { count: hits.length, rows: rows.filter(row => names.has(row.name)) };
  }, [rows, text, status]);

  return (
    <>
      {children}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'end', margin: '16px 0' }}>
        <label htmlFor={`${id}-text`}>
          Search
          <br />
          <input
            id={`${id}-text`}
            type="search"
            value={text}
            onChange={event => setText(event.target.value)}
            style={{ padding: '6px 8px', font: 'inherit', border: '1px solid #6e7781', borderRadius: 4 }}
          />
        </label>
        <label htmlFor={`${id}-status`}>
          Status
          <br />
          <select
            id={`${id}-status`}
            value={status}
            onChange={event => setStatus(event.target.value)}
            style={{ padding: '6px 8px', font: 'inherit', border: '1px solid #6e7781', borderRadius: 4 }}
          >
            <option value="">All ({rows.length})</option>
            {statuses.map(value => (
              <option key={value} value={value}>
                {value} ({rows.filter(row => row.status === value).length})
              </option>
            ))}
          </select>
        </label>
        <span role="status">
          {shown.count} of {rows.length}
        </span>
      </div>
      <table style={{ width: '100%' }}>
        <thead>
          <tr>
            <th scope="col">{first}</th>
            <th scope="col">Status</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody>
          {shown.rows.map(row => (
            <tr key={row.name}>
              <td style={{ position: 'relative' }}>
                <Name name={row.name} />
              </td>
              <td>
                <Status status={row.status} />
              </td>
              <td>{inline(row.notes)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
};

/** Every QTI 3 element and attribute. */
export const ElementMatrix = () => <Filtered rows={elementRows} first="Element or attribute" />;

/** Every Basic and Advanced delivery criterion of the 1EdTech suite. */
export const CriterionMatrix = () => <Filtered rows={criterionRows} first="Criterion" />;
