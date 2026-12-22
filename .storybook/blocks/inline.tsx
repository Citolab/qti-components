import type { ReactNode } from 'react';

/** One line of generated Markdown as React nodes: `code` in backticks and `[text](url)` links. */
export const inline = (text: string): ReactNode[] =>
  text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/).map((part, i) => {
    if (part.startsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (!link) return part;
    return (
      <a key={i} href={link[2]} target="_blank" rel="noreferrer">
        {link[1]}
      </a>
    );
  });
