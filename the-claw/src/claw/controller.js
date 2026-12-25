// The claw's sequence: aim, lower, grab, lift, carry, release. It only moves the crane
// and the finger motors. Whether a prize comes along is up to the physics.
import { STEP } from './world.js';

export class ClawController {
  constructor(cw) { this.cw = cw; this.state = 'aim'; this.t = 0; this.vel = { x: 0, z: 0 }; this.onState = () => {}; }

  get bounds() { const { width: w, depth: d } = this.cw.def; return { x: w / 2 - 0.85, z: d / 2 - 0.85 }; }
  get overChute() {
    const { target: t, chutePos: c, def } = this.cw, r = def.chute.size / 2 + 0.25;
    return Math.abs(t.x - c.x) < r && Math.abs(t.z - c.z) < r;
  }
  get busy() { return this.state !== 'aim'; }
  #go(s) { this.state = s; this.t = 0; this.onState(s); }

  #sink() { this.cw.target.y = Math.max(this.stopY, this.cw.hub.translation().y - 0.4); }

  lower() { if (this.state === 'aim' && !this.overChute) { this.slackFor = 0; this.stopY = this.cw.minY; this.#go('lower'); return true; } return false; }
  grab() { if (this.state === 'lower') { this.stopY = this.cw.hub.translation().y; this.#go('settle'); return true; } return false; }

  // axes: x is right, y is toward the player.
  step(axes) {
    const { cw } = this, { claw } = cw.def, T = cw.target; this.t += STEP;
    switch (this.state) {
      case 'aim': {
        const b = this.bounds, k = Math.min(1, STEP * 9);
        this.vel.x += (axes.x * claw.speed - this.vel.x) * k; this.vel.z += (axes.y * claw.speed - this.vel.z) * k;
        T.x = Math.max(-b.x, Math.min(b.x, T.x + this.vel.x * STEP)); T.z = Math.max(-b.z, Math.min(b.z, T.z + this.vel.z * STEP));
        break;
      }
      case 'lower':
        T.y = Math.max(cw.minY, T.y - claw.lowerSpeed * Math.min(1, this.t * 3) * STEP);
        // Rest on whatever is below until the cable has been slack for a moment.
        this.slackFor = cw.slack > 0.12 && cw.hub.linvel().y > -0.12 ? this.slackFor + STEP : 0;
        T.y = Math.max(T.y, cw.hub.translation().y - 0.4);
        if (this.slackFor > 0.4 || this.t > 6 || (T.y <= cw.minY && this.t > 0.5 && Math.abs(cw.hub.linvel().y) < 0.05)) this.#go('settle');
        break;
      // The cable stays loose while the fingers close, so the claw sinks into its grip.
      case 'settle': this.#sink(); if (this.t > 0.15) { cw.setGrip(true); this.#go('close'); } break;
      case 'close': this.#sink(); if (this.t > 1) { T.y = cw.hub.translation().y; this.#go('lift'); } break;
      case 'lift':
        T.y = Math.min(cw.topY, T.y + claw.liftSpeed * Math.min(1, this.t * 2) * STEP);
        if (T.y >= cw.topY && this.t > 0.4) { this.vel.x = this.vel.z = 0; this.#go('carry'); }
        break;
      case 'carry': {
        const dx = cw.home.x - T.x, dz = cw.home.z - T.z, d = Math.hypot(dx, dz);
        if (d < 0.01) { if (this.t > 0.35) { T.x = cw.home.x; T.z = cw.home.z; this.#go('hold'); } break; }
        const sp = Math.min(claw.carrySpeed, this.t * 2.5, d * 3 + 0.05), m = Math.min(d, sp * STEP);
        T.x += dx / d * m; T.z += dz / d * m; break;
      }
      case 'hold': if (this.t > 0.35) { cw.setGrip(false); this.#go('release'); } break;
      // Wait for a prize that is still falling, so the result is never announced too early.
      case 'release': if (this.t > 1.5 && (!cw.falling || this.t > 5)) { this.vel.x = this.vel.z = 0; this.#go('aim'); } break;
    }
  }
}
