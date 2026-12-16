import { useOf } from '@storybook/addon-docs/blocks';
// eslint-disable-next-line import/no-unresolved -- a Vite virtual module (../generated-modules.ts)
import gaps from 'virtual:qti-support-gaps';

import { inline } from './inline';

import type { CSSProperties } from 'react';
import type { SupportGap } from '../../../tools/qti-support/generate.mjs';

/**
 * A notice above a component's docs page: what of it QTI defines and we do not fully support. Built
 * from the support matrix (`supportGaps()` in `tools/qti-support/generate.mjs`, served by
 * `../generated-modules.ts`); nothing is typed by hand.
 *
 * - **Partly supported**: one line per decision in `plans/qti-decisions.md`, in its own words, with
 *   the attributes it names.
 * - **Not supported yet**: the XSD attributes the component's JSDoc does not declare, or marks
 *   `Not implemented.` (that note is the attribute's tooltip).
 *
 * No notice when there is no gap; the sidebar's `partial` badge follows the same data.
 */

const box: CSSProperties = {
  border: '1px solid #d4a72c',
  borderInlineStartWidth: 4,
  background: '#fff8c5',
  color: '#3b2300',
  borderRadius: 6,
  padding: '12px 16px',
  margin: '16px 0 24px',
  fontSize: 14,
  lineHeight: 1.5
};

type Decision = SupportGap['partial'][number]['decisions'][number];

/** One line per decision, with the attributes it names: Order's Q-2 names two. */
const byDecision = (rows: SupportGap['partial']) => {
  const lines = new Map<string, { decision: Decision; attributes: string[] }>();
  for (const { attribute, decisions } of rows)
    for (const decision of decisions) {
      const line = lines.get(decision.id) ?? { decision, attributes: [] };
      if (attribute) line.attributes.push(attribute);
      lines.set(decision.id, line);
    }
  return [...lines.values()];
};

export const SupportNotice = () => {
  const { csfFile } = useOf('meta', ['meta']);
  const tag = csfFile.meta.component;
  const gap = typeof tag === 'string' ? gaps[tag] : undefined;
  if (!gap) return null;
  return (
    <aside style={box} aria-label="QTI support">
      {gap.partial.length ? (
        <>
          <strong>Partly supported</strong>
          <ul style={{ margin: '4px 0 0', paddingInlineStart: 20 }}>
            {byDecision(gap.partial).map(({ decision, attributes }) => (
              <li key={decision.id}>
                {attributes.map((attribute, i) => (
                  <span key={attribute}>
                    {i > 0 ? ', ' : null}
                    <code>{attribute}</code>
                  </span>
                ))}
                {attributes.length ? ': ' : null}
                {inline(decision.title)} (
                <a href={decision.url} target="_blank" rel="noreferrer">
                  {decision.id}
                </a>
                )
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {gap.missing.length ? (
        <p style={{ margin: gap.partial.length ? '8px 0 0' : 0 }}>
          <strong>Not supported yet: </strong>
          {gap.missing.map(({ attribute, note }, i) => (
            <span key={attribute} title={note ?? undefined}>
              {i > 0 ? ', ' : null}
              <code>{attribute}</code>
            </span>
          ))}
        </p>
      ) : null}
    </aside>
  );
};
