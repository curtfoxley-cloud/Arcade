// The capsule tank, crank, and tray. Capsules are real balls in a small physics world.
import RAPIER from '@dimforge/rapier3d-compat';
export const BALL = 0.3;
export const TANK = { w: 3, d: 1.7, h: 2.3, y: 4.3 };
const STEP = 1 / 60, TURN = Math.PI * 2;

export class Dispenser {
  constructor(station, rand = Math.random) {
    this.station = station; this.rand = rand; this.balls = []; this.out = null; this.angle = 0; this.turned = 0; this.unlocked = false; this.acc = 0; this.landed = false; this.still = 0;
    const w = this.world = new RAPIER.World({ x: 0, y: -16, z: 0 }); w.timestep = STEP;
    const solid = (hx, hy, hz, x, y, z, rx = 0) => w.createCollider(RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setRotation({ x: Math.sin(rx / 2), y: 0, z: 0, w: Math.cos(rx / 2) }).setFriction(0.4));
    const T = TANK, t = 0.3;
    solid(T.w / 2, t, T.d / 2, 0, T.y - t, 0); solid(T.w / 2, t, T.d / 2, 0, T.y + T.h + 1.2 + t, 0);
    for (const s of [-1, 1]) { solid(t, T.h, T.d, s * (T.w / 2 + t), T.y + 1.4, 0); solid(T.w, T.h, t, 0, T.y + 1.4, s * (T.d / 2 + t)); }
    // Ramp behind the front panel, then the tray that sticks out in front.
    solid(0.6, 0.1, 1.1, 0, 2.0, 0.55, 0.42);
    solid(0.75, 0.1, 0.6, 0, 1.5, 1.75); solid(0.75, 0.3, 0.08, 0, 1.75, 2.3);
    for (const s of [-1, 1]) solid(0.08, 1, 1.4, s * 0.72, 2.2, 0.95);
    this.rotor = w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0, T.y + 0.16, 0));
    for (const a of [0, Math.PI / 2]) w.createCollider(RAPIER.ColliderDesc.capsule(0.62, 0.1).setRotation({ x: Math.SQRT1_2 * Math.cos(a / 2), y: Math.SQRT1_2 * Math.sin(a / 2), z: Math.SQRT1_2 * -Math.sin(a / 2), w: Math.SQRT1_2 * Math.cos(a / 2) }), this.rotor);
    for (let i = 0; i < 24; i++) this.#fill(i);
    for (let i = 0; i < 200; i++) w.step();
  }
  #ball(x, y, z, color) {
    const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y, z).setAngularDamping(0.8).setCcdEnabled(true));
    this.world.createCollider(RAPIER.ColliderDesc.ball(BALL).setRestitution(0.25).setFriction(0.5), body);
    return { body, color };
  }
  #fill(i = 0) {
    const T = TANK, c = this.station.capsuleColors, r = this.rand;
    this.balls.push(this.#ball((r() - 0.5) * (T.w - 0.8), T.y + 0.6 + (i % 24) / 24 * 2.4, (r() - 0.5) * (T.d - 0.8), c[Math.floor(r() * c.length)]));
  }
  // Put an unopened capsule from the save back in the tray.
  restore(color) { this.out = this.#ball(0, 1.95, 1.8, color); this.landed = true; this.still = 0; }

  // Turn the crank by some radians. It only goes forward. Returns true on the click of a full turn.
  turn(rad) {
    if (!this.unlocked || rad <= 0) return false;
    this.still = 0; this.angle += rad; this.turned += rad;
    if (this.turned < TURN) return false;
    this.turned = 0; this.unlocked = false; this.#drop(); return true;
  }
  get progress() { return this.turned / TURN; }
  #drop() {
    // The capsule closest to the outlet at the bottom middle is the one that falls.
    const d = b => { const t = b.body.translation(); return Math.hypot(t.x, (t.y - TANK.y) * 1.5, t.z); };
    const b = this.balls.reduce((a, c) => d(c) < d(a) ? c : a);
    this.balls.splice(this.balls.indexOf(b), 1); this.out = b; this.landed = false; this.outT = 0;
    b.body.setTranslation({ x: 0, y: 3.3, z: 0.1 }, true); b.body.setLinvel({ x: 0, y: -1, z: 0.4 }, true); this.#fill(23);
  }
  take() { this.still = 0; if (this.out) { this.world.removeRigidBody(this.out.body); this.out = null; } this.landed = false; }
  // Returns 'landed' once when the capsule comes to rest in the tray.
  update(dt) {
    // Capsules at rest cost nothing: the physics stops until the crank or the tray moves.
    if (this.still > 40) return null;
    this.acc = Math.min(this.acc + dt, 0.1); let ev = null;
    while (this.acc >= STEP) {
      this.acc -= STEP; const a = this.angle / 2;
      this.rotor.setNextKinematicRotation({ x: 0, y: Math.sin(a), z: 0, w: Math.cos(a) }); this.world.step();
      this.still = (!this.out || this.landed) && [...this.balls, this.out].every(b => { if (!b) return true; const v = b.body.linvel(); return Math.hypot(v.x, v.y, v.z) < 0.06; }) ? this.still + 1 : 0;
      if (this.out && !this.landed) { this.outT += STEP; const v = this.out.body.linvel(), t = this.out.body.translation(); if ((t.z > 1.3 && Math.hypot(v.x, v.y, v.z) < 0.25) || this.outT > 4) { this.landed = true; ev = 'landed'; } }
    }
    return ev;
  }
}
