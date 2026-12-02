// Ember Circuit: an original loop with a tight northern hairpin and a long eastern sweeper.
export const TRACK = [
  { x: 370, y: 650 }, { x: 270, y: 610 }, { x: 205, y: 525 }, { x: 225, y: 430 },
  { x: 310, y: 350 }, { x: 420, y: 315 }, { x: 490, y: 245 }, { x: 470, y: 160 },
  { x: 390, y: 125 }, { x: 320, y: 160 }, { x: 300, y: 225 }, { x: 390, y: 275 },
  { x: 575, y: 285 }, { x: 760, y: 245 }, { x: 930, y: 175 }, { x: 1080, y: 195 },
  { x: 1160, y: 285 }, { x: 1150, y: 390 }, { x: 1085, y: 480 }, { x: 975, y: 530 },
  { x: 840, y: 555 }, { x: 730, y: 610 }, { x: 650, y: 690 }, { x: 535, y: 700 },
  { x: 450, y: 655 },
];
export const ROAD_WIDTH = 94;
export const MARKERS = [
  { x: 505, y: 265, label: 'BRAKE' }, { x: 292, y: 180, label: 'LATE APEX' },
  { x: 1100, y: 240, label: 'LIFT' }, { x: 770, y: 585, label: 'BRAKE' },
];
export function nearestTrack(x, y) {
  let best = { distance: Infinity, index: 0, t: 0, x: 0, y: 0, angle: 0, progress: 0 };
  let total = 0;
  const lengths = TRACK.map((a, i) => Math.hypot(TRACK[(i + 1) % TRACK.length].x - a.x, TRACK[(i + 1) % TRACK.length].y - a.y));
  const length = lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < TRACK.length; i++) {
    const a = TRACK[i], b = TRACK[(i + 1) % TRACK.length], dx = b.x - a.x, dy = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)));
    const px = a.x + dx * t, py = a.y + dy * t, distance = Math.hypot(x - px, y - py);
    if (distance < best.distance) best = { distance, index: i, t, x: px, y: py, angle: Math.atan2(dy, dx), progress: (total + lengths[i] * t) / length };
    total += lengths[i];
  }
  return best;
}
export function pointAt(progress, offset = 0) {
  const lengths = TRACK.map((a, i) => Math.hypot(TRACK[(i + 1) % TRACK.length].x - a.x, TRACK[(i + 1) % TRACK.length].y - a.y));
  const total = lengths.reduce((a, b) => a + b, 0); let d = ((progress % 1) + 1) % 1 * total;
  for (let i = 0; i < TRACK.length; i++) {
    if (d <= lengths[i]) { const a = TRACK[i], b = TRACK[(i + 1) % TRACK.length], t = d / lengths[i], angle = Math.atan2(b.y - a.y, b.x - a.x); return { x: a.x + (b.x - a.x) * t - Math.sin(angle) * offset, y: a.y + (b.y - a.y) * t + Math.cos(angle) * offset, angle }; }
    d -= lengths[i];
  }
  return { ...TRACK[0], angle: 0 };
}
