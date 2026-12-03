// Ember Circuit: an original loop with a tight northern hairpin and a long eastern sweeper.
const ember = [
  {x:380,y:690},{x:285,y:670},{x:205,y:600},{x:170,y:510},{x:205,y:430},{x:285,y:375},{x:385,y:365},
  {x:465,y:405},{x:505,y:475},{x:490,y:535},{x:435,y:565},{x:370,y:540},{x:345,y:485},{x:380,y:430},
  {x:480,y:385},{x:610,y:370},{x:760,y:365},{x:900,y:355},{x:1030,y:325},{x:1110,y:270},{x:1130,y:205},
  {x:1080,y:145},{x:980,y:125},{x:890,y:160},{x:840,y:225},{x:770,y:265},{x:670,y:255},{x:610,y:205},
  {x:600,y:140},{x:640,y:90},{x:720,y:80},{x:795,y:115},{x:850,y:175},{x:900,y:220},{x:1000,y:240},
  {x:1080,y:290},{x:1090,y:365},{x:1030,y:430},{x:920,y:470},{x:800,y:495},{x:700,y:545},{x:630,y:620},
  {x:560,y:690},{x:470,y:710}
];
const lake = [
  {x:370,y:690},{x:270,y:665},{x:200,y:600},{x:175,y:515},{x:215,y:445},{x:300,y:410},{x:390,y:430},
  {x:450,y:485},{x:455,y:550},{x:410,y:590},{x:345,y:575},{x:315,y:525},{x:350,y:475},{x:440,y:450},
  {x:560,y:440},{x:690,y:435},{x:820,y:425},{x:950,y:405},{x:1060,y:360},{x:1125,y:295},{x:1120,y:220},
  {x:1060,y:170},{x:960,y:160},{x:870,y:195},{x:820,y:255},{x:750,y:285},{x:665,y:270},{x:615,y:220},
  {x:620,y:160},{x:680,y:115},{x:765,y:120},{x:820,y:170},{x:875,y:220},{x:960,y:250},{x:1040,y:300},
  {x:1055,y:375},{x:995,y:445},{x:900,y:495},{x:785,y:520},{x:680,y:560},{x:600,y:625},{x:520,y:685},
  {x:430,y:710}
];
const stretch=points=>points.map(p=>({x:640+(p.x-640)*1.16,y:400+(p.y-400)*1.16}));
export const TRACKS = [stretch(ember),stretch(lake.map(p=>({x:640+(p.x-640)*1.05713,y:400+(p.y-400)*1.05713})))];
export const TRACK_NAMES = ['EMBER CIRCUIT','LAKEFRONT RUN'];
export let trackIndex = 0;
export let TRACK = TRACKS[trackIndex];
export function setTrack(index) { trackIndex = (index + TRACKS.length) % TRACKS.length; TRACK = TRACKS[trackIndex]; }
export const ROAD_WIDTH = 96;
export const MARKERS = [
  { x: 505, y: 265, label: 'BRAKE' }, { x: 292, y: 180, label: 'LATE APEX' },
  { x: 1100, y: 240, label: 'LIFT' }, { x: 770, y: 585, label: 'BRAKE' },
].map(p=>({x:640+(p.x-640)*1.16,y:400+(p.y-400)*1.16,label:p.label}));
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
