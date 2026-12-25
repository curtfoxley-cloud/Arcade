// Pinball physics. Everything happens on the flat table, 1,000 steps a second, with no randomness.
// What the ball does depends only on where it is hit and how hard. `events` says what it touched.
import { R, LANE, WALLS, POSTS, BUMPERS, DROPS, HAMMERS, SERPENT, HALL, FLIPPERS, SENSORS, RAMP, railAt } from './table.js';
export const STEP = 1 / 1000, G = 17, VMAX = 40, PULL = 22;
const UP = 17, DOWN = 11, SPIN_UP = 1800; // Flipper speed, in radians a second, and how fast it gets there.
const seg = (a, b, o) => ({ ax: a[0], ay: a[1], bx: b[0], by: b[1], r: 0, e: 0.42, ...o });

export class PinWorld {
  constructor() {
    this.balls = []; this.events = []; this.t = 0; this.acc = 0; this.pull = 0; this.next = 1; this.live = true;
    this.segs = WALLS.flatMap(w => w.pts.slice(1).map((p, i) => seg(w.pts[i], p, { kick: w.kick, hit: w.hit, id: w.id, oneWay: w.oneWay, e: w.e ?? (w.soft ? 0.12 : 0.42) })));
    for (const p of POSTS) this.segs.push(seg(p.a, p.b, { r: p.r, e: 0.55, id: 'post' }));
    this.drops = DROPS.map((d, i) => seg(d.a, d.b, { r: 0.07, e: 0.35, drop: i, up: true, hit: 'drop' })); this.hammers = HAMMERS.map((d, i) => seg(d.a, d.b, { r: 0.07, e: 0.6, hammer: i, hit: 'hammer' })); this.segs.push(...this.drops, ...this.hammers);
    this.flippers = FLIPPERS.map(f => ({ ...f, a: f.rest, w: 0, on: false })); this.hall = null; this.hallWait = 0;
  }
  // A new ball on the plunger.
  serve(auto = false) { const b = { id: this.next++, x: LANE.x, y: LANE.rest + R, vx: 0, vy: 0, rail: null, inside: new Set(), still: 0, auto: auto ? 0.45 : 0 }; this.balls.push(b); return b; }
  get waiting() { return this.balls.find(b => b.x > 5.2 && b.y < LANE.rest + R + 0.15 && Math.abs(b.vy) < 1); }
  // Power runs from 0 to 1.
  launch(power) { const b = this.waiting; if (!b) return false; b.vy = 12 + 20 * power; b.auto = 0; this.emit('launch', b, { power }); return true; }
  flip(id, on) { const f = this.flippers[id === 'L' ? 0 : 1]; if (f.on !== on) { f.on = on; if (on) this.events.push({ type: 'flip', id }); } }
  nudge(dx, dy = 3.2) { for (const b of this.balls) if (b.rail == null && b.x < 5.2 && !b.held) { b.vx += dx; b.vy += dy; } }
  emit(type, b, o = {}) { this.events.push({ type, x: b.x, y: b.y, v: Math.hypot(b.vx, b.vy), ball: b.id, ...o }); }
  raise() { for (const d of this.drops) d.up = true; }
  update(dt) { this.acc = Math.min(0.12, this.acc + dt); while (this.acc >= STEP) { this.acc -= STEP; this.step(); } }
  step() {
    this.t += STEP;
    for (const f of this.flippers) { const goal = f.on ? f.up : f.rest, dir = Math.sign(goal - f.a), top = f.on ? UP : DOWN; if (Math.abs(goal - f.a) < 1e-6) f.w = 0; else { f.w = Math.max(-top, Math.min(top, f.w + dir * SPIN_UP * STEP)); const n = f.a + f.w * STEP; if ((goal - n) * dir <= 0) { f.a = goal; f.w = 0; } else f.a = n; } }
    if (this.hall && (this.hallWait -= STEP) <= 0) { const b = this.hall; this.hall = null; b.held = false; [b.vx, b.vy] = HALL.out; b.free = 0.35; this.emit('hallOut', b); }
    for (const b of [...this.balls]) this.move(b);
    const n = this.balls.length; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) this.meet(this.balls[i], this.balls[j]);
  }
  move(b) {
    if (b.held) return; b.free = Math.max(0, (b.free ?? 0) - STEP);
    if (b.auto && (b.auto -= STEP) <= 0) { b.auto = 0; if (this.waiting) this.launch(0.9); }
    if (b.rail != null) { this.ride(b); return; }
    b.vy -= G * STEP; const v = Math.hypot(b.vx, b.vy); if (v > VMAX) { b.vx *= VMAX / v; b.vy *= VMAX / v; } b.vx *= 1 - 0.06 * STEP; b.vy *= 1 - 0.06 * STEP;
    b.x += b.vx * STEP; b.y += b.vy * STEP;
    // The plunger.
    if (b.x > 5.2 && b.y < LANE.rest + R) { b.y = LANE.rest + R; if (b.vy < 0) b.vy = b.vy < -2 ? -b.vy * 0.25 : 0; }
    for (const s of this.segs) {
      if (s.up === false) continue; const dx = s.bx - s.ax, dy = s.by - s.ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((b.x - s.ax) * dx + (b.y - s.ay) * dy) / L)) : 0, nx = b.x - s.ax - dx * t, ny = b.y - s.ay - dy * t, d2 = nx * nx + ny * ny, rr = R + s.r; if (d2 >= rr * rr || d2 < 1e-12) continue;
      if (s.oneWay && b.vx * s.oneWay[0] + b.vy * s.oneWay[1] < 0) { b.pass = this.t; b.gate = s; continue; } if (s.oneWay && b.gate === s && this.t - b.pass < 0.06) { b.pass = this.t; continue; }
      const d = Math.sqrt(d2), ux = nx / d, uy = ny / d, vn = b.vx * ux + b.vy * uy; b.x += ux * (rr - d); b.y += uy * (rr - d); if (vn >= 0) continue;
      let out = -vn * (vn > -0.7 ? 0 : s.e); if (s.kick && vn < -1.6) { out = Math.max(out, s.kick); this.emit(s.hit, b, { id: s.id }); }
      b.vx += ux * (out - vn); b.vy += uy * (out - vn);
      if (s.drop != null) { if (vn < -1.5) { s.up = false; this.emit('drop', b, { i: s.drop }); } } else if (s.hammer != null) { if (vn < -1.5) this.emit('hammer', b, { i: s.hammer }); } else if (vn < -4 && !s.kick) this.emit('wall', b, { v: -vn });
    }
    for (const c of BUMPERS) this.round(b, c, 'bumper');
    this.round(b, SERPENT, 'serpent');
    for (const f of this.flippers) this.bat(b, f);
    this.sense(b);
    // The hall holds a ball that is slow enough to stay, or that comes straight in.
    if (!this.hall && !b.free && Math.hypot(b.x - HALL.x, b.y - HALL.y) < HALL.r && Math.hypot(b.vx, b.vy) < 26) { this.hall = b; b.held = true; b.vx = b.vy = 0; b.x = HALL.x; b.y = HALL.y; this.hallWait = 1.1; this.emit('hall', b); }
    const m = RAMP.mouth; if (b.vy > 3 && b.x > m.x0 && b.x < m.x1 && b.y > m.y && b.y < m.y + 0.5) { b.rail = 0.25; b.speed = b.vy; this.emit('rampIn', b); }
    if (b.y < -0.6 && b.x < 5.2) { this.balls.splice(this.balls.indexOf(b), 1); this.emit('drain', b); return; }
    // A ball that has stopped somewhere odd gets a small shake, the same one every time.
    if (Math.hypot(b.vx, b.vy) < 0.25 && b.x < 5.2 && !this.flippers.some(f => f.on)) { if ((b.still += STEP) > 2.5) { b.still = 0; b.vx += 2.4; b.vy += 5; this.emit('shake', b); } } else b.still = 0;
  }
  round(b, c, type) {
    const nx = b.x - c.x, ny = b.y - c.y, d = Math.hypot(nx, ny), rr = R + c.r; if (d >= rr) return; const ux = nx / d, uy = ny / d, vn = b.vx * ux + b.vy * uy; b.x = c.x + ux * rr; b.y = c.y + uy * rr; if (vn >= 0) return;
    const out = vn < -1 ? Math.max(c.kick, -vn * 0.5) : -vn * 0.3; b.vx += ux * (out - vn); b.vy += uy * (out - vn); if (vn < -1) this.emit(type, b, { id: c.id, hard: vn < -7 });
  }
  // A flipper is a bar that is thick at the pivot and thin at the tip. A moving flipper hands its speed to the ball.
  bat(b, f) {
    const c = Math.cos(f.a) * f.side, s = Math.sin(f.a), rx = b.x - f.x, ry = b.y - f.y, t = Math.max(0, Math.min(1, (rx * c + ry * s) / f.len)), px = c * f.len * t, py = s * f.len * t, nx = rx - px, ny = ry - py, rr = R + f.r0 + (f.r1 - f.r0) * t, d = Math.hypot(nx, ny); if (d >= rr || d < 1e-9) return;
    const ux = nx / d, uy = ny / d; b.x += ux * (rr - d); b.y += uy * (rr - d); const w = f.w * f.side, sx = -w * py, sy = w * px, vn = (b.vx - sx) * ux + (b.vy - sy) * uy; if (vn >= 0) return; const e = vn < -1.2 ? (f.w ? 0.32 : 0.38) : 0; b.vx -= ux * vn * (1 + e); b.vy -= uy * vn * (1 + e); if (vn < -6) this.emit('bat', b, { id: f.id, v: -vn });
  }
  sense(b) { for (const q of SENSORS) { const on = Math.hypot(b.x - q.x, b.y - q.y) < q.r; if (on && !b.inside.has(q.id)) { b.inside.add(q.id); this.emit('over', b, { id: q.id, dir: Math.sign(b.vy) }); } else if (!on && b.inside.size) b.inside.delete(q.id); } }
  // On the ramp the ball only moves along the rail. Too slow, and it rolls back out of the mouth.
  ride(b) {
    const p = railAt(b.rail); b.speed += (-G * p.ty - PULL * p.tz) * STEP; b.speed *= 1 - 0.12 * STEP; b.rail += b.speed * STEP; const q = railAt(b.rail); b.x = q.x; b.y = q.y; b.z = q.z; b.vx = q.tx * b.speed; b.vy = q.ty * b.speed;
    if (!b.crest && b.rail > RAMP.len * 0.5) { b.crest = true; this.emit('ramp', b); }
    if (b.rail <= 0) { b.rail = null; b.z = 0; b.y = RAMP.mouth.y - 0.3; b.vy = Math.min(-2, b.vy); this.emit('rampBack', b); } else if (b.rail >= RAMP.len) { b.rail = null; b.crest = false; b.z = 0; const v = Math.min(7, Math.abs(b.speed)); b.vx = q.tx * v; b.vy = q.ty * v; this.emit('rampOut', b); }
  }
  meet(a, b) {
    if (a.held || b.held || (a.rail != null) !== (b.rail != null)) return; const nx = b.x - a.x, ny = b.y - a.y, d = Math.hypot(nx, ny); if (d >= 2 * R || d < 1e-9) return; const ux = nx / d, uy = ny / d, over = (2 * R - d) / 2, vn = (b.vx - a.vx) * ux + (b.vy - a.vy) * uy;
    if (a.rail != null) { if (vn < 0) [a.speed, b.speed] = [b.speed, a.speed]; return; }
    a.x -= ux * over; a.y -= uy * over; b.x += ux * over; b.y += uy * over; if (vn >= 0) return; const j = vn * 0.95; a.vx += ux * j; a.vy += uy * j; b.vx -= ux * j; b.vy -= uy * j; if (vn < -3) this.emit('clack', a, { v: -vn });
  }
}
