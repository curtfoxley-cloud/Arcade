// Squish-and-release. Two damped springs: one for height, one for sideways lean.
// Volume stays about the same, so a flat dumpling is a wide dumpling.
export class Squish {
  constructor({ k = 160, d = 8, soft = 0.4 } = {}) { this.k = k; this.d = d; this.soft = soft; this.c = 0; this.vc = 0; this.x = 0; this.vx = 0; this.press = 0; this.lean = 0; this.poke = 0; this.vp = 0; }
  kick(v) { this.vc += v; }
  update(dt) {
    for (let n = Math.ceil(dt / 0.004), h = dt / n, i = 0; i < n; i++) {
      this.vc += ((this.press * this.soft - this.c) * this.k - this.vc * this.d) * h; this.c += this.vc * h;
      this.vx += ((this.lean * this.soft - this.x) * this.k * 0.8 - this.vx * this.d * 0.8) * h; this.x += this.vx * h;
      this.vp += ((this.press - this.poke) * this.k * 1.4 - this.vp * this.d * 1.5) * h; this.poke += this.vp * h;
    }
    this.c = Math.max(-0.45, Math.min(0.78, this.c));
  }
  get scaleY() { return 1 - this.c; }
  get scaleXZ() { return 1 / Math.sqrt(1 - this.c); }
  get still() { return Math.abs(this.vc) + Math.abs(this.vx) < 0.01 && !this.press; }
}
