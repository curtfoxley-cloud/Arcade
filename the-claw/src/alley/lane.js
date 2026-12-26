// The shape of the Twelve-Bar Roll lane. The physics and the drawing both read this file, so they always agree.
// x is across, y is up, and the ball rolls toward -z. On the board, u is across, v is up the slope, and w is off the surface.
export const BALL = 0.17, HALF = 1.5, START = 3.1, SPEED = [6.9, 10.6], TURN = 0.3, REACH = 1.2;
// How hard a full spin pushes the ball sideways, for as long as it is on the lane.
export const SPIN = 4;
// Where a roll goes along the lane, as points up to the lip. The guide on the lane draws these, and the physics follows the same curve.
export const path = ({ x, turn, power = 0.5, spin = 0, ahead = 0 }, n = 12) => {
  const a = Math.max(-1, Math.min(1, turn)) * TURN, v = SPEED[0] + power * (SPEED[1] - SPEED[0]), z0 = START - ahead, T = (z0 - FLAT) / (Math.cos(a) * v), out = [];
  for (let i = 1; i <= n; i++) { const t = T * i / n, u = x * REACH + Math.sin(a) * v * t + spin * SPIN * t * t / 2; if (Math.abs(u) > HALF - BALL) break; out.push({ x: u, z: z0 - Math.cos(a) * v * t }); }
  return out;
};
export const TILT = 0.66, BOARD = { y: 0.42, z: -3.6, length: 3.75 };
// The floor from the player to the lip: flat, then a curve that throws the ball into the air.
export const FLAT = -2.05, CURVE = 1.35, LIFT = 0.92;
export const PROFILE = [[3.6, 0], [FLAT, 0], ...Array.from({ length: 14 }, (_, i) => { const a = (i + 1) / 14 * LIFT; return [FLAT - Math.sin(a) * CURVE, (1 - Math.cos(a)) * CURVE]; })];
export const LIP = PROFILE.at(-1);
// Every cup: its middle, its radius, how tall the back of its rim is, and what it is worth.
export const CUPS = [
  { id: '20', points: 20, u: 0, v: 0.72, r: 0.36, h: 0.22 },
  { id: '30', points: 30, u: 0, v: 1.5, r: 0.4, h: 0.24 },
  { id: '40', points: 40, u: 0, v: 2.28, r: 0.35, h: 0.24 },
  { id: '50', points: 50, u: 0, v: 2.99, r: 0.31, h: 0.26 },
  { id: '100L', points: 100, u: -1.1, v: 3.05, r: 0.245, h: 0.28 },
  { id: '100R', points: 100, u: 1.1, v: 3.05, r: 0.245, h: 0.28 },
];
// A rim is low at the front and tall at the back, so a ball that comes in a bit short can still hop over.
export const rim = (c, a) => c.id === '20' ? c.h : c.h * (0.62 + 0.38 * Math.sin(a));
// The rings in the middle are open at the top, so a ball that rolls back down can still drop in.
const LOW = [Math.PI, Math.PI * 2];
export const OPEN = { 20: LOW, 30: LOW, 40: LOW, 50: LOW };
// Low, straight walls: a funnel that gathers balls into the 20, and a corner piece that keeps them from wedging beside a 100.
export const RAILS = [-1, 1].flatMap(s => [
  { a: [s * 0.36, 0.72], b: [s * 1.1, 1.42], h: 0.24 },
  { a: [s * 1.5, 3.72], b: [s * 1.25, 3.42], h: 0.28 }, { a: [s * 1.25, 3.42], b: [s * 1.33, 3.1], h: 0.28 },
]);
const c = Math.cos(TILT), s = Math.sin(TILT);
export const toWorld = (u, v, w = 0) => ({ x: u, y: BOARD.y + v * s + w * c, z: BOARD.z - v * c + w * s });
export const toBoard = p => { const y = p.y - BOARD.y, z = p.z - BOARD.z; return { u: p.x, v: y * s - z * c, w: y * c + z * s }; };
