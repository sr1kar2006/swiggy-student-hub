import { CAMPUS } from '../data/campus.js';

/** Ray-casting point-in-polygon on the local 0–100 grid. */
export function inFence(pt, fence = CAMPUS.fence) {
  const [x, y] = pt;
  let inside = false;
  for (let i = 0, j = fence.length - 1; i < fence.length; j = i++) {
    const [xi, yi] = fence[i];
    const [xj, yj] = fence[j];
    const intersects = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

export const fencePath = (fence = CAMPUS.fence) =>
  fence.map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ') + ' Z';

/** Walk time from a hostel to a drop point, in minutes. */
export function walkMins(dropPoint, hostelId) {
  return dropPoint?.walkMins?.[hostelId] ?? 6;
}

/** Master doc: "Rider ETA = walk time + 2 min" — when to nudge the student. */
export function leaveNowLeadSeconds(dropPoint, hostelId) {
  return (walkMins(dropPoint, hostelId) + 2) * 60;
}
