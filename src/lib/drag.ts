// Small pure helpers for dragging, so the rules can be tested without a browser.

export type Zone = { key: string; left: number; top: number; right: number; bottom: number };

/** The drop zone closest to the pointer. The pointer does not have to be exactly on it. */
export function nearestZone(zones: Zone[], x: number, y: number): string {
  let best = '', min = Infinity;
  for (const z of zones) {
    const d = Math.hypot(Math.max(z.left - x, 0, x - z.right), Math.max(z.top - y, 0, y - z.bottom));
    if (d < min) { min = d; best = z.key; }
  }
  return best;
}

/** Limits a move so a box stays inside its page. All values are shares of the page (0 to 1). */
export function keepInside(delta: number, start: number, size: number): number {
  const a = -start, b = 1 - start - size; // the moves that touch each edge
  return Math.min(Math.max(a, b), Math.max(Math.min(a, b), delta));
}
