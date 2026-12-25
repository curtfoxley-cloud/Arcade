// Squish-and-release. Two damped springs: one for height, one for sideways lean.
// Volume stays about the same, so a flat dumpling is a wide dumpling.
export class Squish {
  constructor({ k = 160, d = 8, soft = 0.4, slow = 0, jelly = 0 } = {}) { this.slow = slow; this.jelly = jelly; this.side = 1; this.k = k; this.d = d; this.soft = soft; this.c = 0; this.vc = 0; this.x = 0; this.vx = 0; this.press = 0; this.lean = 0; this.poke = 0; this.vp = 0; }
  kick(v) { this.vc += v; }
  // Letting go. Jelly goes sideways a little, first one way and next time the other.
  release() { if (this.press && this.jelly) { this.vx += this.side * this.jelly * 2.6 * Math.max(0.3, this.c); this.side = -this.side; } this.press = 0; this.lean = 0; }
  update(dt) {
    for (let n = Math.ceil(dt / 0.004), h = dt / n, i = 0; i < n; i++) {
      // Foam gives fast and rises slowly.
      const d = this.slow && !this.press && this.c > 0 ? this.d + this.slow * Math.sqrt(this.k) * 3 : this.d;
      this.vc += ((this.press * this.soft - this.c) * this.k - this.vc * d) * h; this.c += this.vc * h;
      this.vx += ((this.lean * this.soft - this.x) * this.k * 0.8 - this.vx * this.d * 0.8) * h; this.x += this.vx * h;
      this.vp += ((this.press - this.poke) * this.k * 1.4 - this.vp * this.d * 1.5) * h; this.poke += this.vp * h;
    }
    this.c = Math.max(-0.45, Math.min(0.78, this.c));
  }
  get scaleY() { return 1 - this.c; }
  get scaleXZ() { return 1 / Math.sqrt(1 - this.c); }
  get still() { return Math.abs(this.vc) + Math.abs(this.vx) < 0.01 && !this.press; }
}
