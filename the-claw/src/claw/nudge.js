// Pushing the machine. A tap shoves the cabinet: it tips up on one side and stops with a thump.
// Holding leans it further. Inside, the prizes feel two real things: gravity now points a little
// sideways, and the floor speeds up and stops under them. Both go into the physics as one force on every prize.
// There is no luck in here. The tilt meter is shown to the player and works the same way every time.
export const PUSH = {
  arm: 3.7,                 // How high the prize floor sits above the point the cabinet tips on.
  tip: 0.1, tipAccel: 2.2,  // First tip, in radians, and how gently it starts.
  stop: 10.5,               // How hard it stops. This is the thump that moves things.
  lean: 0.2, leanRate: 0.16, // How far a held lean goes, and how fast.
  back: 0.55,               // Seconds to settle back down, slow enough that nothing slides.
  cost: 34, holdCost: 18, cool: 16, // The tilt meter, in percent: per push, per second held, and cooling per second.
};
export class Nudge {
  constructor() { this.onEvent = () => {}; this.reset(); this.heat = 0; this.calm = false; this.locked = false; }
  reset() { this.phase = 'rest'; this.dir = { x: 0, z: 0 }; this.a = 0; this.v = 0; this.acc = 0; this.t = 0; this.want = null; }
  get active() { return this.phase !== 'rest'; }
  // dir is a unit step: x is right, z is toward the player. Returns false if the machine will not move now.
  push(dir) { if (this.locked) { this.onEvent('locked'); return false; } if (this.active) return false; this.dir = dir; this.want = null; this.phase = 'tip'; this.v = this.a = 0; this.#warm(PUSH.cost); this.onEvent('push'); return true; }
  // Called every frame with the direction being held, or null.
  hold(dir) { this.want = dir && dir.x === this.dir.x && dir.z === this.dir.z ? dir : null; }
  // Zen Mode sets `calm`: pushes move the prizes just the same, and the meter stays at zero.
  #warm(n) { if (this.calm) return; this.heat = Math.min(100, this.heat + n); if (this.heat >= 100 && !this.locked) { this.locked = true; this.onEvent('tilt'); } }
  step(dt) {
    const p = PUSH; let acc = 0;
    if (this.phase === 'tip') { acc = p.tipAccel; if (this.a >= p.tip) { this.phase = 'stop'; this.onEvent('thump'); } }
    if (this.phase === 'stop') { acc = -Math.min(p.stop, this.v / dt); if (this.v <= 1e-6) { this.v = 0; acc = 0; this.phase = 'hold'; } }
    if (this.phase === 'hold') { if (!this.want || this.locked) { this.phase = 'back'; this.t = 0; this.from = this.a; this.v = 0; } else { this.a = Math.min(p.lean, this.a + p.leanRate * dt); this.#warm(p.holdCost * dt); } }
    if (this.phase === 'back') { this.t += dt; const k = 4 * this.from / p.back ** 2; acc = this.t < p.back / 2 ? -k : k; if (this.t >= p.back) { this.phase = 'rest'; this.a = this.v = acc = 0; } }
    if (this.phase !== 'hold') { this.v += acc * dt; this.a = Math.max(0, this.a + this.v * dt); } this.acc = acc;
    if (!this.active) { this.heat = Math.max(0, this.heat - p.cool * dt); if (this.locked && this.heat === 0) { this.locked = false; this.onEvent('ready'); } }
  }
  // Gravity as felt inside the cabinet: tipped by the lean, plus the floor moving underneath.
  gravity(g) { const s = Math.sin(this.a) * g - this.acc * PUSH.arm; return { x: this.dir.x * s, y: -Math.cos(this.a) * g, z: this.dir.z * s }; }
}
