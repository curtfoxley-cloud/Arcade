// Physics for the alley roller. No rendering and no DOM here, so tests run it in Node.
// Nothing in this file is random. The same roll always ends in the same cup.
import RAPIER from '@dimforge/rapier3d-compat';
import { BALL, HALF, START, SPEED, TURN, REACH, TILT, BOARD, PROFILE, LIP, CUPS, OPEN, RAILS, SPIN, rim, toWorld, toBoard } from './lane.js';
export const STEP = 1 / 120;
const FLOOR = 1, SHEET = 2, WALL = 4, ROLLER = 8, group = (is, hits) => (is << 16) | hits, LONGEST = 9;
export const ready = () => RAPIER.init();

export class AlleyWorld {
  constructor() { this.world = null; this.ball = null; this.events = []; this.left = 0; }
  // Built for the first game, because most visits to the arcade never need it.
  build() {
    const w = this.world = new RAPIER.World({ x: 0, y: -14, z: 0 }); w.timestep = STEP; w.numSolverIterations = 8;
    // The lane and the curve are one smooth sheet, so no seam can kick the ball.
    const v = [], t = []; PROFILE.forEach(([z, y], i) => { v.push(-HALF, y, z, HALF, y, z); if (i) { const a = i * 2 - 2; t.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    w.createCollider(RAPIER.ColliderDesc.trimesh(new Float32Array(v), new Uint32Array(t), RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES).setFriction(0.7).setRestitution(0.05).setCollisionGroups(group(FLOOR, ROLLER)));
    const box = (hx, hy, hz, p, q, o = {}) => { const d = RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(p.x, p.y, p.z).setFriction(o.friction ?? 0.25).setRestitution(o.bounce ?? 0.35).setCollisionGroups(group(o.is ?? WALL, ROLLER)); if (q) d.setRotation(q); w.createCollider(d); };
    for (const s of [-1, 1]) box(0.1, 3, 6, { x: s * (HALF + 0.1), y: 2, z: -2 }, null, { friction: 0.1 });
    const lean = { x: Math.sin(TILT / 2), y: 0, z: 0, w: Math.cos(TILT / 2) }, n = BOARD.length;
    box(HALF, 0.1, n / 2, toWorld(0, n / 2, -0.1), lean, { is: SHEET, friction: 0.5, bounce: 0.05 });
    const top = toWorld(0, n, 0); box(HALF, 3, 0.1, { x: 0, y: top.y, z: top.z - 0.1 }, null, { bounce: 0.2 });
    // Rims are rings of short, thin walls. `turn` spins a wall on the slope.
    const fence = (u, v, half, turn, h, o) => { const sy = Math.sin(turn / 2), cy = Math.cos(turn / 2), { x, w: k } = lean; box(half, h / 2 + 0.2, 0.02, toWorld(u, v, h / 2 - 0.2), { x: x * cy, y: k * sy, z: x * sy, w: k * cy }, { bounce: 0.12, friction: 0.12, ...o }); };
    for (const c of CUPS) { const [a0, a1] = OPEN[c.id] ?? [0, Math.PI * 2], k = Math.round((a1 - a0) / 0.314), d = (a1 - a0) / k; for (let i = 0; i < k; i++) { const a = a0 + d * (i + 0.5); fence(c.u + Math.cos(a) * c.r, c.v + Math.sin(a) * c.r, d * c.r / 2 + 0.012, Math.PI / 2 + a, rim(c, a)); } }
    for (const { a, b, h } of RAILS) fence((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]), h);
  }
  // The first roll in a new world is slow while the browser gets ready, so spend one that nobody sees.
  warm() { if (this.world) return; this.outcome({ x: 0, turn: 0, power: 0.5 }); this.left = 0; }
  // `x` is where the ball starts, from -1 to 1. `ahead` is how far a swipe already carried it. `turn` is its direction, `power` its speed, and `spin` its curve.
  roll({ x, turn, power, spin = 0, ahead = 0 }) {
    if (!this.world) this.build(); this.clear(); const k = (q, a, b) => Math.max(a, Math.min(b, q)), a = k(turn, -1, 1) * TURN, v = SPEED[0] + k(power, 0, 1) * (SPEED[1] - SPEED[0]), vx = Math.sin(a) * v, vz = -Math.cos(a) * v;
    this.ball = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(k(x, -1, 1) * REACH, BALL, START - k(ahead, 0, 1.2)).setLinvel(vx, 0, vz).setAngvel({ x: vz / BALL, y: 0, z: -vx / BALL }).setCcdEnabled(true).setCanSleep(false));
    this.skin = this.world.createCollider(RAPIER.ColliderDesc.ball(BALL).setDensity(3).setFriction(0.5).setRestitution(0.08).setCollisionGroups(group(ROLLER, FLOOR | SHEET | WALL)), this.ball);
    this.spin = k(spin, -1, 1); this.cup = null; this.t = 0; this.left = 0; this.flown = false;
  }
  clear() { if (this.ball) this.world.removeRigidBody(this.ball); this.ball = null; this.cup = null; }
  update(dt) { this.left += Math.min(dt, 0.1); while (this.left >= STEP) { this.left -= STEP; if (this.ball) this.step(); else this.left = 0; } }
  step() {
    const b = this.ball, was = b.linvel(); if (this.spin && !this.flown) { const d = this.spin * SPIN * STEP, r = b.angvel(); b.setLinvel({ x: was.x + d, y: was.y, z: was.z }, true); b.setAngvel({ x: r.x, y: r.y, z: r.z - d / BALL }, true); } this.world.step(); this.t += STEP; const p = b.translation(), v = b.linvel(), q = toBoard(p), hit = Math.hypot(v.x - was.x, v.y - was.y, v.z - was.z);
    if (hit > 1.1) this.events.push({ type: 'knock', v: hit, ...p }); if (!this.flown && p.z < LIP[0]) { this.flown = true; this.events.push({ type: 'jump', ...p }); }
    if (this.cup) { if (q.w < -0.42 || this.t > this.cupT + 1.2) this.finish({ type: 'cup', id: this.cup.id }); return; }
    // Inside a rim and below its edge, the only way out is down. The hole opens under the ball.
    for (const c of CUPS) if (q.w < c.h && q.w > -0.1 && Math.hypot(q.u - c.u, q.v - c.v) < c.r - 0.05) { this.cup = c; this.cupT = this.t; this.skin.setCollisionGroups(group(ROLLER, WALL)); this.events.push({ type: 'drop', id: c.id, ...p }); return; }
    if (this.flown && p.y < BOARD.y - 0.25) this.finish({ type: 'gutter' });
    // Too soft for the jump. The ball rolls home and you roll it again.
    else if (!this.flown && (v.z > 0 && p.z > START - 0.2 || this.t > LONGEST)) this.finish({ type: 'short' });
    else if (this.t > LONGEST) this.finish({ type: 'gutter' });
  }
  finish(e) { const p = this.ball.translation(); this.clear(); this.events.push({ ...e, x: p.x, y: p.y, z: p.z }); }
  // Plays a whole roll at once. Tests and tuning use it.
  outcome(shot) { this.roll(shot); while (this.ball) this.step(); const e = this.events.at(-1); this.events = []; return e.type === 'cup' ? e.id : e.type; }
}
