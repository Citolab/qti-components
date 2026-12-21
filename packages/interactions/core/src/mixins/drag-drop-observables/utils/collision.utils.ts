/**
 * Collision detection algorithms for drag and drop interactions
 * Based on dnd-kit collision detection strategies
 */

export type CollisionDetectionAlgorithm =
  | 'pointerWithin'
  | 'rectangleIntersection'
  | 'closestCenter'
  | 'closestCorners'
  | 'closestCornersWithInventoryPriority';

export interface CollisionDetectionOptions {
  algorithm: CollisionDetectionAlgorithm;
}

export interface CollisionDetectionStrategy {
  (
    dropzones: HTMLElement[],
    clientX: number,
    clientY: number,
    dragElement?: HTMLElement | null,
    dragContainers?: HTMLElement[]
  ): HTMLElement | null;
}

/**
 * Pointer Within Algorithm
 * Only registers collision when the pointer is contained within the bounding rectangle
 * of the droppable container. Best for high-precision interfaces.
 */
export function pointerWithinCollision(dropzones: HTMLElement[], clientX: number, clientY: number): HTMLElement | null {
  const activeZones = dropzones.filter(zone => !zone.hasAttribute('disabled'));

  for (const zone of activeZones) {
    const rect = zone.getBoundingClientRect();
    if (clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom) {
      return zone;
    }
  }

  return null;
}

/**
 * Rectangle Intersection Algorithm
 * Ensures there is no gap between any of the 4 sides of the rectangles.
 * A draggable is considered over a droppable only when their bounding boxes physically intersect.
 */
export function rectangleIntersectionCollision(
  dropzones: HTMLElement[],
  _clientX: number,
  _clientY: number,
  dragElement?: HTMLElement | null
): HTMLElement | null {
  if (!dragElement) return null;

  const activeZones = dropzones.filter(zone => !zone.hasAttribute('disabled'));
  const dragRect = dragElement.getBoundingClientRect();

  for (const zone of activeZones) {
    const dropRect = zone.getBoundingClientRect();

    // Check if rectangles intersect
    const intersects = !(
      dragRect.right < dropRect.left ||
      dragRect.left > dropRect.right ||
      dragRect.bottom < dropRect.top ||
      dragRect.top > dropRect.bottom
    );

    if (intersects) {
      return zone;
    }
  }

  return null;
}

/**
 * Closest Center Algorithm
 * Identifies the droppable container whose center is closest to the center
 * of the bounding rectangle of the active draggable item.
 * Recommended for sortable lists.
 */
export function closestCenterCollision(
  dropzones: HTMLElement[],
  clientX: number,
  clientY: number,
  dragElement?: HTMLElement | null
): HTMLElement | null {
  const activeZones = dropzones.filter(zone => !zone.hasAttribute('disabled'));
  if (activeZones.length === 0) return null;

  // Calculate drag center (use pointer or element center)
  let dragCenterX: number;
  let dragCenterY: number;

  if (dragElement) {
    const dragRect = dragElement.getBoundingClientRect();
    dragCenterX = dragRect.left + dragRect.width / 2;
    dragCenterY = dragRect.top + dragRect.height / 2;
  } else {
    dragCenterX = clientX;
    dragCenterY = clientY;
  }

  let closestZone: HTMLElement | null = null;
  let minDistance = Infinity;

  for (const zone of activeZones) {
    const rect = zone.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distance = Math.sqrt(Math.pow(dragCenterX - centerX, 2) + Math.pow(dragCenterY - centerY, 2));

    if (distance < minDistance) {
      minDistance = distance;
      closestZone = zone;
    }
  }

  return closestZone;
}

/**
 * Closest Corners Algorithm
 * Measures the distance between all four corners of the active draggable item
 * and the four corners of each droppable container.
 * Preferred for Kanban boards and interfaces with stacked droppable containers.
 *
 * Uses average corner distance rather than minimum to reduce flickering.
 */
export function closestCornersCollision(
  dropzones: HTMLElement[],
  clientX: number,
  clientY: number,
  dragElement?: HTMLElement | null
): HTMLElement | null {
  const activeZones = dropzones.filter(zone => !zone.hasAttribute('disabled'));
  if (activeZones.length === 0) return null;

  // Get drag corners (use pointer or element corners)
  let dragCorners: { x: number; y: number }[];

  if (dragElement) {
    const dragRect = dragElement.getBoundingClientRect();
    dragCorners = [
      { x: dragRect.left, y: dragRect.top },
      { x: dragRect.right, y: dragRect.top },
      { x: dragRect.left, y: dragRect.bottom },
      { x: dragRect.right, y: dragRect.bottom }
    ];
  } else {
    // If no drag element, use pointer as all corners
    dragCorners = [
      { x: clientX, y: clientY },
      { x: clientX, y: clientY },
      { x: clientX, y: clientY },
      { x: clientX, y: clientY }
    ];
  }

  let closestZone: HTMLElement | null = null;
  let minAverageDistance = Infinity;

  for (const zone of activeZones) {
    const rect = zone.getBoundingClientRect();
    const dropCorners = [
      { x: rect.left, y: rect.top },
      { x: rect.right, y: rect.top },
      { x: rect.left, y: rect.bottom },
      { x: rect.right, y: rect.bottom }
    ];

    // Calculate average distance between all corner pairs
    let totalDistance = 0;
    let pairCount = 0;

    for (const dragCorner of dragCorners) {
      for (const dropCorner of dropCorners) {
        const distance = Math.sqrt(Math.pow(dragCorner.x - dropCorner.x, 2) + Math.pow(dragCorner.y - dropCorner.y, 2));
        totalDistance += distance;
        pairCount++;
      }
    }

    const averageDistance = totalDistance / pairCount;

    // Use average distance to reduce sensitivity and flickering
    if (averageDistance < minAverageDistance) {
      minAverageDistance = averageDistance;
      closestZone = zone;
    }
  }

  return closestZone;
}

/** Is the point within the zone's bounding box? Size-independent, unlike corner distance. */
function containsPoint(zone: HTMLElement, x: number, y: number): boolean {
  const rect = zone.getBoundingClientRect();
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

/**
 * Closest Corners with Inventory Priority Algorithm
 * Similar to closestCorners but gives priority to drag containers (inventory slots).
 * When a draggable is within reasonable range of a drag container, it will prefer
 * the drag container over other dropzones. This makes it easier to return items
 * to the inventory without having to drag them far away from other drop zones.
 *
 * Uses a threshold-based approach:
 * - If drag container distance is within a threshold multiplier, prefer it
 * - Otherwise, use standard closest corners logic
 */
export function closestCornersWithInventoryPriorityCollision(
  dropzones: HTMLElement[],
  clientX: number,
  clientY: number,
  dragElement?: HTMLElement | null,
  dragContainers?: HTMLElement[]
): HTMLElement | null {
  // Separate drag containers from regular droppables BEFORE filtering by disabled
  // Drag containers (inventory) should always be available for dropping
  // Use the provided dragContainers array if available, otherwise fall back to detecting by attributes
  const identifiedDragContainers =
    dragContainers && dragContainers.length > 0
      ? dropzones.filter(zone => dragContainers.includes(zone))
      : dropzones.filter(
          zone =>
            zone.tagName === 'SLOT' &&
            zone.hasAttribute('part') &&
            zone.getAttribute('part')?.split(/\s+/).includes('bank')
        );
  const allRegularDroppables = dropzones.filter(zone => !identifiedDragContainers.includes(zone));

  // Keep disabled droppables in collision resolution.
  // They remain non-droppable via allowDrop(), but this lets drag-end detect
  // "attempted drop on disabled target" and trigger proper invalid/max messaging.
  const regularDroppables = allRegularDroppables;

  if (identifiedDragContainers.length === 0 && regularDroppables.length === 0) return null;

  // Get drag corners (use pointer or element corners)
  let dragCorners: { x: number; y: number }[];

  if (dragElement) {
    const dragRect = dragElement.getBoundingClientRect();
    dragCorners = [
      { x: dragRect.left, y: dragRect.top },
      { x: dragRect.right, y: dragRect.top },
      { x: dragRect.left, y: dragRect.bottom },
      { x: dragRect.right, y: dragRect.bottom }
    ];
  } else {
    // If no drag element, use pointer as all corners
    dragCorners = [
      { x: clientX, y: clientY },
      { x: clientX, y: clientY },
      { x: clientX, y: clientY },
      { x: clientX, y: clientY }
    ];
  }

  const calculateAverageDistance = (zone: HTMLElement): number => {
    const rect = zone.getBoundingClientRect();
    const dropCorners = [
      { x: rect.left, y: rect.top },
      { x: rect.right, y: rect.top },
      { x: rect.left, y: rect.bottom },
      { x: rect.right, y: rect.bottom }
    ];

    let totalDistance = 0;
    let pairCount = 0;

    for (const dragCorner of dragCorners) {
      for (const dropCorner of dropCorners) {
        const distance = Math.sqrt(Math.pow(dragCorner.x - dropCorner.x, 2) + Math.pow(dragCorner.y - dropCorner.y, 2));
        totalDistance += distance;
        pairCount++;
      }
    }

    return totalDistance / pairCount;
  };

  // Find closest drag container
  let closestDragContainer: HTMLElement | null = null;
  let minDragContainerDistance = Infinity;

  for (const container of identifiedDragContainers) {
    const distance = calculateAverageDistance(container);
    if (distance < minDragContainerDistance) {
      minDragContainerDistance = distance;
      closestDragContainer = container;
    }
  }

  // Find closest regular droppable
  let closestDroppable: HTMLElement | null = null;
  let minDroppableDistance = Infinity;

  for (const droppable of regularDroppables) {
    const distance = calculateAverageDistance(droppable);
    if (distance < minDroppableDistance) {
      minDroppableDistance = distance;
      closestDroppable = droppable;
    }
  }

  // FIRST: Check if pointer/drag is actually INSIDE any drag container
  // If the user is hovering directly over inventory, give it absolute priority
  if (closestDragContainer && dragElement) {
    const dragRect = dragElement.getBoundingClientRect();
    const containerRect = closestDragContainer.getBoundingClientRect();

    // Check if drag element's center is inside the container
    const dragCenterX = dragRect.left + dragRect.width / 2;
    const dragCenterY = dragRect.top + dragRect.height / 2;

    const isInsideContainer =
      dragCenterX >= containerRect.left &&
      dragCenterX <= containerRect.right &&
      dragCenterY >= containerRect.top &&
      dragCenterY <= containerRect.bottom;

    if (isInsideContainer) {
      return closestDragContainer;
    }
  }

  // SECOND: if the drop point is inside the closest droppable, that droppable wins outright.
  //
  // The threshold below ranks by AVERAGE corner distance, which grows with a zone's own
  // dimensions: the corners of a wide target are far from the drag even when the drag sits dead
  // centre in it. A target spanning the full width of an interaction — a match set holding a
  // single target renders full-width — therefore lost to the inventory container beside it, and
  // the chip sprang back instead of dropping (issue #145). Containment is size-independent, and
  // mirrors the absolute priority the inventory container already gets above.
  //
  // Deliberately scoped to `closestDroppable`: this decides droppable-vs-inventory only, and
  // never which droppable wins. Overlapping targets — a filled hotspot that has grown over its
  // neighbour, say — stay the corner-distance ranking's business.
  if (closestDroppable && containsPoint(closestDroppable, clientX, clientY)) {
    return closestDroppable;
  }

  // THIRD: Use distance-based priority with threshold.
  // For drags that originate from a dropzone, avoid over-prioritizing inventory:
  // users typically expect the item to remain in/return to a dropzone unless they
  // explicitly drag into the inventory container.
  const dragOrigin = dragElement?.getAttribute('data-drag-origin');
  const inventoryPriorityThreshold = dragOrigin === 'droppable' ? 0.85 : 1.5;

  if (closestDragContainer && closestDroppable) {
    // If drag container is close enough, prefer it
    if (minDragContainerDistance <= minDroppableDistance * inventoryPriorityThreshold) {
      return closestDragContainer;
    }
    return closestDroppable;
  }

  // Return whichever is available
  const result = closestDragContainer || closestDroppable;
  return result;
}

/**
 * Get the collision detection strategy based on the algorithm name
 */
export function getCollisionDetectionStrategy(algorithm: CollisionDetectionAlgorithm): CollisionDetectionStrategy {
  switch (algorithm) {
    case 'pointerWithin':
      return pointerWithinCollision;
    case 'rectangleIntersection':
      return rectangleIntersectionCollision;
    case 'closestCenter':
      return closestCenterCollision;
    case 'closestCorners':
      return closestCornersCollision;
    case 'closestCornersWithInventoryPriority':
      return closestCornersWithInventoryPriorityCollision;
    default:
      return pointerWithinCollision;
  }
}

/**
 * Main collision detection function that delegates to the appropriate strategy
 */
export function detectCollision(
  dropzones: HTMLElement[],
  clientX: number,
  clientY: number,
  dragElement?: HTMLElement | null,
  algorithm: CollisionDetectionAlgorithm = 'pointerWithin',
  dragContainers?: HTMLElement[]
): HTMLElement | null {
  const strategy = getCollisionDetectionStrategy(algorithm);
  return strategy(dropzones, clientX, clientY, dragElement, dragContainers);
}

/** Default reach of a target, in CSS pixels (the prototype's numbers). */
export const DROP_SLACK = 6;
export const DROP_MAGNET = 48;

/**
 * How far a point lies outside a rectangle (0 inside it), in CSS pixels.
 */
export function distanceToRect(rect: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>, x: number, y: number): number {
  const dx = Math.max(rect.left - x, 0, x - rect.right);
  const dy = Math.max(rect.top - y, 0, y - rect.bottom);
  return Math.hypot(dx, dy);
}

/**
 * Is a point within reach of a target: inside it, or within `slack` + `magnet` of its edge? The
 * slack forgives a release a hair outside; the magnet lets a small target win from a little way off.
 */
export function withinReach(
  rect: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>,
  x: number,
  y: number,
  slack = DROP_SLACK,
  magnet = DROP_MAGNET
): boolean {
  return distanceToRect(rect, x, y) <= slack + magnet;
}
