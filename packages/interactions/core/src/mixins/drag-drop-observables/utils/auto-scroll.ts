/**
 * Auto-scroll while dragging: when the pointer is held near the edge of a scroll container, or of
 * the viewport, that container scrolls, faster the deeper the pointer is in the edge zone. A rAF
 * loop, so it keeps scrolling while the pointer is still.
 *
 * Numbers from the order prototype (the user's decision, 2026-12-21, which amends AS1 for order):
 * a 48px zone at the edge of a scroll container, 64px at the viewport, speed growing with the
 * square of the depth into the zone up to 18px per frame. The chain is walked innermost first
 * (AS2) and across shadow roots. The loop stops when the drag ends, on disconnect, and while the
 * pointer is in no edge zone (AS4); the caller stops it on every end path.
 */

export const AUTO_SCROLL_CONTAINER_EDGE = 48;
export const AUTO_SCROLL_VIEWPORT_EDGE = 64;
export const AUTO_SCROLL_MAX_SPEED = 18;

/**
 * Scroll speed for a pointer `distance` px from an edge, inside an `edge`-px zone: 0 outside the
 * zone, rising with the square of the depth to `max` at the edge itself.
 */
export function autoScrollSpeed(distance: number, edge: number, max = AUTO_SCROLL_MAX_SPEED): number {
  if (distance >= edge) return 0;
  const depth = Math.min(1, (edge - Math.max(distance, 0)) / edge);
  return Math.round(max * depth * depth * 100) / 100;
}

/** The scroll step on one axis: negative towards the start edge, positive towards the end edge. */
export function autoScrollDelta(pointer: number, start: number, end: number, edge: number, max?: number): number {
  const towardsStart = autoScrollSpeed(pointer - start, edge, max);
  const towardsEnd = autoScrollSpeed(end - pointer, edge, max);
  return towardsEnd - towardsStart;
}

const isScrollable = (el: Element): boolean => {
  const style = getComputedStyle(el);
  const y = /(auto|scroll|overlay)/.test(style.overflowY) && el.scrollHeight > el.clientHeight;
  const x = /(auto|scroll|overlay)/.test(style.overflowX) && el.scrollWidth > el.clientWidth;
  return x || y;
};

/** The scrollable ancestors of an element, innermost first, crossing shadow boundaries. */
export function scrollChain(from: Element): HTMLElement[] {
  const chain: HTMLElement[] = [];
  let node: Node | null = from;
  while (node) {
    if (node instanceof HTMLElement && node !== document.body && node !== document.documentElement) {
      if (isScrollable(node)) chain.push(node);
    }
    const parent: Node | null = (node as Element).assignedSlot ?? node.parentNode;
    node = parent instanceof ShadowRoot ? parent.host : parent;
  }
  return chain;
}

export interface AutoScroller {
  /** Report where the pointer is now. */
  update(clientX: number, clientY: number): void;
  stop(): void;
}

/**
 * Starts the loop. `from` is where the chain starts (the list being dragged over); `onScroll` runs
 * after every frame that scrolled, so the caller can re-run its hit testing at the same pointer.
 */
export function startAutoScroll(from: Element, onScroll: () => void): AutoScroller {
  const view = from.ownerDocument.defaultView ?? window;
  let pointer: { x: number; y: number } | null = null;
  let frame = 0;
  let stopped = false;

  const tick = () => {
    frame = 0;
    if (stopped || !pointer || !from.isConnected) return;
    let scrolled = false;
    for (const el of scrollChain(from)) {
      const r = el.getBoundingClientRect();
      const dx = autoScrollDelta(pointer.x, r.left, r.right, AUTO_SCROLL_CONTAINER_EDGE);
      const dy = autoScrollDelta(pointer.y, r.top, r.bottom, AUTO_SCROLL_CONTAINER_EDGE);
      const beforeX = el.scrollLeft;
      const beforeY = el.scrollTop;
      if (dx || dy) el.scrollBy(dx, dy);
      if (el.scrollLeft !== beforeX || el.scrollTop !== beforeY) {
        scrolled = true;
        break; // innermost first: one container per frame
      }
    }
    if (!scrolled) {
      const dx = autoScrollDelta(pointer.x, 0, view.innerWidth, AUTO_SCROLL_VIEWPORT_EDGE);
      const dy = autoScrollDelta(pointer.y, 0, view.innerHeight, AUTO_SCROLL_VIEWPORT_EDGE);
      const beforeX = view.scrollX;
      const beforeY = view.scrollY;
      if (dx || dy) view.scrollBy(dx, dy);
      scrolled = view.scrollX !== beforeX || view.scrollY !== beforeY;
    }
    if (scrolled) {
      onScroll();
      frame = view.requestAnimationFrame(tick);
    }
  };

  return {
    update(clientX, clientY) {
      pointer = { x: clientX, y: clientY };
      if (!frame && !stopped) frame = view.requestAnimationFrame(tick);
    },
    stop() {
      stopped = true;
      if (frame) view.cancelAnimationFrame(frame);
      frame = 0;
    }
  };
}
