import { describe, expect, it } from 'vitest';

import {
  AUTO_SCROLL_CONTAINER_EDGE,
  AUTO_SCROLL_MAX_SPEED,
  autoScrollDelta,
  autoScrollSpeed,
  scrollChain,
  startAutoScroll
} from './auto-scroll';

describe('autoScrollSpeed', () => {
  it('is 0 outside the edge zone', () => {
    expect(autoScrollSpeed(48, 48)).toBe(0);
    expect(autoScrollSpeed(200, 48)).toBe(0);
  });

  it('is the maximum at the edge itself, and beyond it', () => {
    expect(autoScrollSpeed(0, 48)).toBe(AUTO_SCROLL_MAX_SPEED);
    expect(autoScrollSpeed(-10, 48)).toBe(AUTO_SCROLL_MAX_SPEED);
  });

  it('grows with the square of the depth into the zone', () => {
    // Half way in: a quarter of the maximum.
    expect(autoScrollSpeed(24, 48)).toBeCloseTo(AUTO_SCROLL_MAX_SPEED / 4, 1);
    expect(autoScrollSpeed(12, 48)).toBeGreaterThan(autoScrollSpeed(24, 48));
  });
});

describe('autoScrollDelta', () => {
  it('scrolls back near the start edge and forward near the end edge', () => {
    expect(autoScrollDelta(5, 0, 500, AUTO_SCROLL_CONTAINER_EDGE)).toBeLessThan(0);
    expect(autoScrollDelta(495, 0, 500, AUTO_SCROLL_CONTAINER_EDGE)).toBeGreaterThan(0);
    expect(autoScrollDelta(250, 0, 500, AUTO_SCROLL_CONTAINER_EDGE)).toBe(0);
  });
});

describe('scrollChain', () => {
  it('finds the scroll containers innermost first, across a shadow boundary', () => {
    const outer = document.createElement('div');
    outer.style.cssText = 'height: 100px; overflow: auto';
    const host = document.createElement('div');
    host.style.cssText = 'height: 400px';
    outer.append(host);
    const root = host.attachShadow({ mode: 'open' });
    const inner = document.createElement('div');
    inner.style.cssText = 'height: 50px; overflow: auto';
    const tall = document.createElement('div');
    tall.style.cssText = 'height: 300px';
    inner.append(tall);
    root.append(inner);
    document.body.append(outer);
    try {
      expect(scrollChain(tall)).toEqual([inner, outer]);
    } finally {
      outer.remove();
    }
  });
});

describe('startAutoScroll', () => {
  const frame = () => new Promise<void>(resolve => requestAnimationFrame(() => resolve()));

  it('scrolls a container while the pointer is held at its edge, and stops when told', async () => {
    const box = document.createElement('div');
    box.style.cssText = 'position: fixed; top: 100px; left: 0; width: 200px; height: 100px; overflow: auto';
    const tall = document.createElement('div');
    tall.style.cssText = 'height: 1000px';
    box.append(tall);
    document.body.append(box);
    let ticks = 0;
    const scroller = startAutoScroll(tall, () => ticks++);
    try {
      scroller.update(100, 198); // 2px from the bottom edge
      await frame();
      await frame();
      expect(box.scrollTop).toBeGreaterThan(0);
      expect(ticks).toBeGreaterThan(0);

      scroller.stop();
      const stoppedAt = box.scrollTop;
      await frame();
      await frame();
      expect(box.scrollTop).toBe(stoppedAt);
    } finally {
      scroller.stop();
      box.remove();
    }
  });

  it('does not scroll while the pointer is away from every edge', async () => {
    const box = document.createElement('div');
    box.style.cssText = 'position: fixed; top: 100px; left: 0; width: 200px; height: 200px; overflow: auto';
    const tall = document.createElement('div');
    tall.style.cssText = 'height: 1000px';
    box.append(tall);
    document.body.append(box);
    const scroller = startAutoScroll(tall, () => {});
    try {
      scroller.update(100, 200);
      await frame();
      await frame();
      expect(box.scrollTop).toBe(0);
    } finally {
      scroller.stop();
      box.remove();
    }
  });
});
