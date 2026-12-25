// The layout of the pinball table, seen from above. x runs left to right, y runs up the table. A ball is 0.54 wide.
// The playing area is x -6 to 5.2. The launch lane is x 5.2 to 6. CX is the middle, between the flippers.
export const R = 0.27, CX = -0.4, LANE = { x: 5.6, y: 1.0, rest: 1.35 };
const mirror = ([x, y]) => [2 * CX - x, y];
export const arc = (cx, cy, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });

// Walls: lists of points. `kick` walls throw the ball back. `soft` walls take the speed out of it.
const wedge = [[-6, 6.9], [-5.3, 5.9], [-6, 5.4]], guideL = [[-5, 7.2], [-5, 9], ...arc(0, 9, 5, 180, 125, 10).slice(1)];
const guideR = [[4.2, 7.2], [4.2, 9.2], ...arc(0, 9, 5, 14, 55, 8).map(([x, y]) => [x - 0.62 * Math.max(0, 1 - (y - 9) / 4), y])];
const inlane = [[-5.15, 5.0], [-5.15, 3.86], [-2.62, 2.66]];
export const SLING = [[-4.3, 5.35], [-4.3, 4.3], [-3.0, 3.66]];
export const WALLS = [
  { id: 'outer', pts: [[6, 0.4], [6, 9], ...arc(0, 9, 6, 0, 180, 40).slice(1), [-6, 6.9]] },
  { id: 'outerLow', pts: [[-6, 5.4], [-6, -1]] }, { id: 'wedgeL', pts: wedge }, { id: 'wedgeR', pts: wedge.map(mirror) },
  { id: 'divider', pts: [[5.2, -1], [5.2, 9.3]] }, { id: 'laneFloor', pts: [[5.2, 0.4], [6, 0.4]], soft: true },
  { id: 'gate', pts: [[5.2, 9.3], [6, 9.95]], oneWay: [0.63, -0.78] }, // `oneWay` is the direction that is blocked. This one lets balls pass upward.
  // Balls from the left orbit pass. Balls from the right, and launched balls, drop into the top lanes.
  { id: 'gateTop', pts: [[-2.87, 13.1], [-3.44, 13.92]], oneWay: [-0.82, -0.57], e: 0.3 },
  { id: 'guideL', pts: guideL }, { id: 'guideR', pts: guideR },
  { id: 'inlaneL', pts: inlane, soft: true }, { id: 'inlaneR', pts: inlane.map(mirror), soft: true },
  { id: 'slingL', pts: [...SLING, SLING[0]].slice(0, 3) }, { id: 'slingR', pts: SLING.map(mirror) },
  { id: 'slingFaceL', pts: [SLING[2], SLING[0]], kick: 13, hit: 'sling' }, { id: 'slingFaceR', pts: [SLING[2], SLING[0]].map(mirror), kick: 13, hit: 'sling' },
  // Behind the drop targets and behind the hammer targets, sloped so nothing can rest there.
  { id: 'bankL', pts: [[-5, 7.2], [-4.86, 7.42], [-3.24, 8.72], [-3.2, 10.0], [-4.53, 11.1]] }, { id: 'bankR', pts: [[4.2, 7.2], [2.72, 8.28], [2.9, 9.6], [4.0, 10.7]] },
  // The mouth of the ramp. Balls that miss it bounce off its sides.
  { id: 'rampL', pts: [[0.92, 6.75], [1.0, 7.9], [1.55, 8.75]] }, { id: 'rampR', pts: [[2.12, 6.75], [2.12, 7.9], [1.55, 8.75]] },
  // The mead hall: a pocket with a door that faces the right flipper.
  { id: 'hall', pts: [[-3.24, 8.72], [-3.2, 10.0], [-1.9, 9.4], [-1.9, 8.75]], soft: true },
];
export const POSTS = [...[-1.75, -0.7, 0.35, 1.4].map(x => ({ a: [x, 12.1], b: [x, 12.75], r: 0.1 })), ...[[0.92, 6.75], [2.12, 6.75], [-5, 7.2], [4.2, 7.2], [-1.9, 8.75]].map(p => ({ a: p, b: p, r: 0.1 })), ...[[-5.15, 5.0], [4.35, 5.0]].map(p => ({ a: p, b: p, r: 0.08 }))];
export const BUMPERS = [[-1.95, 11.05], [0.75, 11.05], [-0.55, 9.75]].map(([x, y], i) => ({ id: i, x, y, r: 0.62, kick: 14 }));
const along = (a, b, n, w) => Array.from({ length: n }, (_, i) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, m = (i + 0.5) / n * L; return { a: [a[0] + ux * (m - w / 2), a[1] + uy * (m - w / 2)], b: [a[0] + ux * (m + w / 2), a[1] + uy * (m + w / 2)] }; });
// Four drop targets carry the runes O D I N. Four standing targets carry T H O R.
export const DROPS = along([-4.72, 7.3], [-3.18, 8.52], 4, 0.4), HAMMERS = along([2.72, 8.14], [4.06, 7.16], 4, 0.34);
export const SERPENT = { x: -0.55, y: 7.55, r: 0.55, kick: 5 };
export const HALL = { x: -2.45, y: 9.12, r: 0.34, out: [2.6, -9.5] };
export const FLIPPERS = [{ id: 'L', x: -2.55, y: 2.4, side: 1 }, { id: 'R', x: 1.75, y: 2.4, side: -1 }].map(f => ({ ...f, len: 1.78, r0: 0.25, r1: 0.15, rest: -0.5, up: 0.52 }));
// Places that notice a ball passing over them.
export const SENSORS = [
  ...[-1.225, -0.175, 0.875].map((x, i) => ({ id: `lane${i}`, x, y: 12.4, r: 0.36 })),
  { id: 'outL', x: -5.58, y: 4.5, r: 0.32 }, { id: 'inL', x: -4.72, y: 4.5, r: 0.32 }, { id: 'inR', x: 3.92, y: 4.5, r: 0.32 }, { id: 'outR', x: 4.78, y: 4.5, r: 0.32 },
  { id: 'orbitL', x: -5.5, y: 9.2, r: 0.42 }, { id: 'orbitR', x: 4.7, y: 8.4, r: 0.42 }, { id: 'orbitTop', x: 0, y: 14.2, r: 0.75 }, { id: 'spinner', x: -5.5, y: 7.9, r: 0.42 },
];
// The rainbow ramp is a rail: a curve the ball climbs and rolls down. z is the height above the table.
const RAIL = [[1.52, 6.7, 0], [1.55, 7.8, 0.45], [1.62, 9.2, 1.0], [1.85, 10.5, 1.4], [2.45, 11.3, 1.55], [3.15, 11.1, 1.5], [3.5, 10.2, 1.38], [3.55, 8.6, 1.15], [3.6, 7.0, 0.92], [3.78, 5.8, 0.72], [3.92, 4.95, 0.45]];
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
export const RAMP = (() => { const pts = []; for (let i = 0; i < RAIL.length - 1; i++) for (let k = 0; k < 8; k++) pts.push([0, 1, 2].map(j => cr(RAIL[Math.max(0, i - 1)][j], RAIL[i][j], RAIL[i + 1][j], RAIL[Math.min(RAIL.length - 1, i + 2)][j], k / 8))); pts.push(RAIL.at(-1)); const at = [0]; for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, at, len: at.at(-1), mouth: { x0: 1.0, x1: 2.04, y: 6.95 } }; })();
export function railAt(s) { const { pts, at, len } = RAMP; s = Math.max(0, Math.min(len, s)); let i = 1; while (i < at.length - 1 && at[i] < s) i++; const L = at[i] - at[i - 1], t = (s - at[i - 1]) / L, a = pts[i - 1], b = pts[i]; return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L, tz: (b[2] - a[2]) / L }; }
