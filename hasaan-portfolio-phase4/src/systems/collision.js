import { colliders, edgeRadius } from '../world/island.js';

const BODY = .45;

// Push the player out of solid objects and keep them on the island.
export function resolve(p) {
  for (let pass = 0; pass < 3; pass++) {
    for (const c of colliders) {
      const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + BODY;
      if (d < min && d > 1e-6) {
        p.x = c.x + dx / d * min;
        p.z = c.z + dz / d * min;
      }
    }
  }
  const d = Math.hypot(p.x, p.z), max = edgeRadius(Math.atan2(p.z, p.x)) - 1;
  if (d > max) { p.x *= max / d; p.z *= max / d; }
}

// True if p still overlaps something, e.g. squeezed between two close objects.
export const blocked = p =>
  colliders.some(c => Math.hypot(p.x - c.x, p.z - c.z) < c.r + BODY - .02);
