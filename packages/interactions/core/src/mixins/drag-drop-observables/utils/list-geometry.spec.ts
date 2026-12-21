import { afterEach, describe, expect, it } from 'vitest';

import { insertionIndex, insertionIndexWrapped } from './sortable.utils';
import { DROP_MAGNET, DROP_SLACK, distanceToRect, withinReach } from './collision.utils';

/** A positioned list of cards, 100x40 each, with a gap. */
const makeList = (count: number, direction: 'column' | 'row' = 'column', width = 1000) => {
  const list = document.createElement('div');
  list.style.cssText = `position: relative; display: flex; flex-direction: ${direction}; flex-wrap: wrap; gap: 8px; width: ${width}px; padding: 0; align-items: flex-start`;
  const cards = Array.from({ length: count }, () => {
    const card = document.createElement('div');
    card.style.cssText = 'height: 40px; width: 100px; flex: none';
    list.append(card);
    return card;
  });
  document.body.append(list);
  return { list, cards };
};

afterEach(() => {
  document.body.replaceChildren();
});

/** The middle of a card on an axis, from its resting layout box. */
const middle = (card: HTMLElement, axis: 'y' | 'x' = 'y') =>
  axis === 'y' ? card.offsetTop + card.offsetHeight / 2 : card.offsetLeft + card.offsetWidth / 2;

describe('insertionIndex', () => {
  it('goes before the first card whose middle lies past the pointer', () => {
    const { cards } = makeList(3);
    expect(insertionIndex(cards, 0)).toBe(0);
    expect(insertionIndex(cards, middle(cards[0]) - 1)).toBe(0);
    expect(insertionIndex(cards, middle(cards[0]) + 1)).toBe(1);
    expect(insertionIndex(cards, middle(cards[1]) - 1)).toBe(1);
    expect(insertionIndex(cards, middle(cards[1]) + 1)).toBe(2);
  });

  it('goes to the end past the last card', () => {
    const { cards } = makeList(3);
    expect(insertionIndex(cards, middle(cards[2]) + 1)).toBe(3);
  });

  it('reads the resting layout box, so a card mid-animation does not move the index', () => {
    const { cards } = makeList(3);
    const at = middle(cards[1]) - 1;
    cards[1].style.translate = '0 200px';
    expect(insertionIndex(cards, at)).toBe(1);
  });

  it('measures the horizontal axis with offsetLeft', () => {
    const { cards } = makeList(3, 'row');
    expect(insertionIndex(cards, middle(cards[0], 'x') - 1, 'horizontal')).toBe(0);
    expect(insertionIndex(cards, middle(cards[0], 'x') + 1, 'horizontal')).toBe(1);
  });

  it('is 0 in an empty list', () => {
    expect(insertionIndex([], 10)).toBe(0);
  });
});

describe('insertionIndexWrapped', () => {
  it('goes before a card on a later row, or before one past the pointer on its own row', () => {
    // Two cards a row.
    const { cards } = makeList(4, 'row', 216);
    expect(cards[2].offsetTop, 'the fixture wraps after two cards').toBeGreaterThan(cards[1].offsetTop);
    const row1 = cards[0].offsetTop + 1;
    const row2 = cards[2].offsetTop + 1;
    expect(insertionIndexWrapped(cards, middle(cards[0], 'x') - 1, row1)).toBe(0);
    expect(insertionIndexWrapped(cards, middle(cards[1], 'x') - 1, row1)).toBe(1);
    expect(insertionIndexWrapped(cards, middle(cards[1], 'x') + 1, row1)).toBe(2);
    expect(insertionIndexWrapped(cards, middle(cards[2], 'x') - 1, row2)).toBe(2);
    expect(insertionIndexWrapped(cards, middle(cards[3], 'x') + 1, row2)).toBe(4);
  });
});

describe('withinReach', () => {
  const rect = { left: 100, top: 100, right: 200, bottom: 200 };

  it('holds a point inside the target', () => {
    expect(distanceToRect(rect, 150, 150)).toBe(0);
    expect(withinReach(rect, 150, 150)).toBe(true);
  });

  it('holds a point within the slack and the magnet of an edge', () => {
    expect(withinReach(rect, 150, 200 + DROP_SLACK + DROP_MAGNET)).toBe(true);
    expect(withinReach(rect, 150, 200 + DROP_SLACK + DROP_MAGNET + 1)).toBe(false);
  });

  it('measures a corner diagonally', () => {
    expect(distanceToRect(rect, 203, 204)).toBe(5);
  });

  it('with no slack or magnet is a plain hit test', () => {
    expect(withinReach(rect, 201, 150, 0, 0)).toBe(false);
    expect(withinReach(rect, 200, 150, 0, 0)).toBe(true);
  });
});
