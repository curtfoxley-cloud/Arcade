// Physics world for one claw machine. No rendering and no DOM here, so tests run it in Node.
import RAPIER from '@dimforge/rapier3d-compat';
import { buildModel } from '../render/models.js';
import { Nudge } from './nudge.js';
import { ITEMS } from '../data/catalog.js';

export const STEP = 1 / 120;
const GRAVITY = -18;
const G_WALL = 1, G_CLAW = 2, G_PRIZE = 4;
const groups = (is, hits) => (is << 16) | hits;
const wallG = groups(G_WALL, G_CLAW | G_PRIZE), clawG = groups(G_CLAW, G_WALL | G_PRIZE), prizeG = groups(G_PRIZE, 7);

// Finger outline in its own plane: x is outward from the hub, y is up. Pivot at PIVOT.
export const PIVOT = 0.3;
export const FINGER = [[0.3, 0], [0.78, -0.5], [0.72, -0.95], [0.12, -1.32]];
export const HUB = { r: 0.34, h: 0.3 };

export const ready = () => RAPIER.init();

export class ClawWorld {
  constructor(def) {
    this.def = def; this.prizes = []; this.fingers = []; this.solids = []; this.nextUid = 1; this.nudge = new Nudge();
    this.world = new RAPIER.World({ x: 0, y: GRAVITY, z: 0 });
    this.world.timestep = STEP; this.world.numSolverIterations = 8;
    this.#cabinet(); this.#claw();
  }

  get chutePos() {
    const { width: w, depth: d, chute: c } = this.def;
    return { x: -w / 2 + c.size / 2, z: d / 2 - c.size / 2 };
  }

  #solid(hx, hy, hz, x, y, z, { rot, friction = 0.6, look } = {}) {
    if (look) this.solids.push({ size: [hx * 2, hy * 2, hz * 2], pos: [x, y, z], rot, look }); // The renderer draws these.
    const c = RAPIER.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setFriction(friction).setCollisionGroups(wallG);
    if (!friction || look === 'floor' && this.def.floorFriction) c.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Min); // Clean glass never grabs anything.
    if (rot) c.setRotation(rot);
    return this.world.createCollider(c);
  }

  #cabinet() {
    const { width: w, depth: d, height: h, chute: { size: s, wall } } = this.def, t = 0.5, slick = { friction: 0 };
    // Floor in two slabs that leave the chute hole open.
    this.#solid((w - s) / 2, t, d / 2, s / 2, -t, 0, { look: 'floor', friction: this.def.floorFriction });
    this.#solid(s / 2, t, (d - s) / 2, -w / 2 + s / 2, -t, -s / 2, { look: 'floor', friction: this.def.floorFriction });
    // Glass, from the bottom of the chute shaft to the roof.
    const H = (h + 4) / 2, y = h - H;
    this.#solid(t, H, d / 2 + 1, -w / 2 - t, y, 0, slick); this.#solid(t, H, d / 2 + 1, w / 2 + t, y, 0, slick);
    this.#solid(w / 2 + 1, H, t, 0, y, -d / 2 - t, slick); this.#solid(w / 2 + 1, H, t, 0, y, d / 2 + t, slick);
    // Clear walls around the chute, and the shaft below the floor.
    const th = 0.05, down = 3, hh = (wall + down) / 2, yy = (wall - down) / 2;
    this.#solid(th, hh, s / 2, -w / 2 + s + th, yy, d / 2 - s / 2, { friction: 0, look: 'chute' });
    this.#solid(s / 2 + th, hh, th, -w / 2 + s / 2 + th, yy, d / 2 - s - th, { friction: 0, look: 'chute' });
    // Sloped skirt so prizes roll away from the glass instead of hiding in corners.
    const a = 0.55, q = (x, z) => { const k = Math.sin(a / 2); return { x: x * k, y: 0, z: z * k, w: Math.cos(a / 2) }; };
    this.#solid(w / 2, 0.1, 0.5, 0, 0.12, -d / 2 + 0.2, { rot: q(1, 0), look: 'skirt' });
    this.#solid(0.5, 0.1, d / 2, w / 2 - 0.2, 0.12, 0, { rot: q(0, 1), look: 'skirt' });
    this.#solid((w - s) / 2, 0.1, 0.5, s / 2 + th * 2, 0.12, d / 2 - 0.2, { rot: q(-1, 0), look: 'skirt' });
    this.#solid(0.5, 0.1, (d - s) / 2, -w / 2 + 0.2, 0.12, -s / 2 - th * 2, { rot: q(0, -1), look: 'skirt' });
  }

  #claw() {
    const { claw, height } = this.def, { x, z } = this.chutePos;
    this.topY = height - 0.9; this.minY = 1.37;
    const w = this.def.width / 2 - 1.15, d = this.def.depth / 2 - 1.15;
    this.home = { x: Math.max(x, -w), y: this.topY, z: Math.min(z, d) }; // Over the chute, with room for the fingers to open.
    this.hub = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(this.home.x, this.topY, this.home.z).lockRotations().setGravityScale(0).setCanSleep(false).setCcdEnabled(true));
    this.world.createCollider(RAPIER.ColliderDesc.cylinder(HUB.h / 2, HUB.r).setMass(3).setFriction(0.4).setCollisionGroups(clawG), this.hub);
    for (let i = 0; i < claw.fingers; i++) {
      const a = Math.PI / 2 + i * 2 * Math.PI / claw.fingers, c = Math.cos(a), s = Math.sin(a);
      const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(this.home.x, this.topY, this.home.z).setGravityScale(0).setAngularDamping(1).setCanSleep(false));
      const seg = (p0, p1, half, m) => {
        // A flat bar between two outline points, as a convex hull.
        const pts = [], len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), nx = -(p1[1] - p0[1]) / len * 0.05, ny = (p1[0] - p0[0]) / len * 0.05;
        for (const [px, py] of [p0, p1]) for (const o of [-1, 1]) for (const w of [-half, half]) {
          const X = px + nx * o, Y = py + ny * o; pts.push(c * X - s * w, Y, s * X + c * w);
        }
        this.world.createCollider(RAPIER.ColliderDesc.convexHull(new Float32Array(pts)).setMass(m).setFriction(claw.fingerFriction).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Average).setCollisionGroups(clawG), body);
      };
      seg(FINGER[0], FINGER[1], 0.07, 0.12); seg(FINGER[1], FINGER[2], 0.1, 0.12); seg(FINGER[2], FINGER[3], claw.tipWidth / 2, 0.12);
      const pv = { x: c * PIVOT, y: 0, z: s * PIVOT };
      const j = this.world.createImpulseJoint(RAPIER.JointData.revolute(pv, pv, { x: -s, y: 0, z: c }), this.hub, body, true);
      j.setLimits(0, claw.openAngle); j.configureMotorModel(RAPIER.MotorModel.ForceBased); j.setMotorMaxForce(claw.gripTorque); j.setContactsEnabled(false);
      this.fingers.push({ body, joint: j, angle: a });
    }
    this.setGrip(false);
    this.target = { ...this.home };
  }

  // The whole grip: a motor with a fixed torque limit that pulls each finger shut.
  setGrip(closed) {
    this.closed = closed;
    for (const f of this.fingers) f.joint.configureMotorPosition(closed ? -0.6 : this.def.claw.openAngle, 60, 6);
  }

  // Drag the hub toward the target with limited force. Pushing down is weak, like a claw
  // on a cable: when it lands on something, it stops.
  #driveHub() {
    const p = this.hub.translation(), v = this.hub.linvel(), t = this.target, { claw } = this.def, out = {};
    for (const k of ['x', 'y', 'z']) {
      const want = Math.max(-4, Math.min(4, (t[k] - p[k]) * 14));
      const push = k === 'y' && want < v.y ? claw.weight : 420, max = push * STEP / 3.5;
      out[k] = v[k] + Math.max(-max, Math.min(max, want - v[k]));
    }
    this.hub.setLinvel(out, true);
  }
  // How far the claw is held up above where the cable wants it.
  get slack() { return this.hub.translation().y - this.target.y; }

  addPrize(id, pos, rot = { x: 0, y: 0, z: 0, w: 1 }) {
    const item = ITEMS.get(id), { hulls } = buildModel(item); if (!hulls.length) throw new Error(`${id} has no solid shape, so the claw could not touch it`);
    const body = this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(pos.x, pos.y, pos.z).setRotation(rot).setAngularDamping(0.7).setLinearDamping(0.08).setCcdEnabled(true));
    const k = this.def.prizeScale;
    const cols = hulls.map(h => this.world.createCollider(RAPIER.ColliderDesc.convexHull(h.map(n => n * k)).setFriction(item.friction).setFrictionCombineRule(RAPIER.CoefficientCombineRule.Average).setRestitution(0.1).setCollisionGroups(prizeG), body));
    const vol = cols.reduce((n, c) => n + c.volume(), 0);
    for (const c of cols) c.setDensity(item.mass / vol);
    const prize = { uid: this.nextUid++, id, body }; this.prizes.push(prize); return prize;
  }
  removePrize(p) { this.world.removeRigidBody(p.body); this.prizes.splice(this.prizes.indexOf(p), 1); }

  // Advance one fixed step. Returns prizes that just fell down the chute.
  step() {
    // Only the prizes feel a push. The crane is bolted to the cabinet and moves with it.
    const n = this.nudge, was = n.active; n.step(STEP); if (was || n.active) { this.world.gravity = n.gravity(-GRAVITY); for (const p of this.prizes) p.body.wakeUp(); }
    this.#driveHub(); this.world.step();
    let won = null;
    for (const p of this.prizes) {
      const t = p.body.translation();
      if (t.y < -0.9 || (t.y < -0.5 && this.overHole(t) && this.#still(p))) (won ??= []).push(p);
    }
    return won;
  }

  overHole({ x, z }) { const c = this.chutePos, r = this.def.chute.size / 2 + 0.06; return Math.abs(x - c.x) < r && Math.abs(z - c.z) < r; }
  #still(p) { const v = p.body.linvel(); return Math.hypot(v.x, v.y, v.z) < 0.05; }
  // True while any prize is on its way down the chute. A play is not over until this is false.
  get falling() { return this.prizes.some(p => { const t = p.body.translation(); return this.overHole(t) && (t.y < -0.3 || p.body.linvel().y < -0.1); }); }

  // Height of whatever is directly under the claw. Drives the target ring.
  surfaceBelow(x, z) {
    const hit = this.world.castRay(new RAPIER.Ray({ x, y: this.topY - 1.6, z }, { x: 0, y: -1, z: 0 }), 8, true, undefined, groups(G_CLAW, G_WALL | G_PRIZE), undefined, undefined, c => !this.isClaw(c));
    return hit ? this.topY - 1.6 - hit.timeOfImpact : 0;
  }
  isClaw(c) { const h = c.parent()?.handle; return h === this.hub.handle || this.fingers.some(f => f.body.handle === h); }

  layout() {
    return this.prizes.map(p => { const t = p.body.translation(), r = p.body.rotation(), f = n => +n.toFixed(4); return [p.id, f(t.x), f(t.y), f(t.z), f(r.x), f(r.y), f(r.z), f(r.w)]; });
  }
  loadLayout(list) { for (const [id, x, y, z, a, b, c, w] of list) if (ITEMS.has(id)) this.addPrize(id, { x, y, z }, { x: a, y: b, z: c, w }); }

  dropSpot(rng) {
    const { width: w, depth: d, height, chute } = this.def; let x, z;
    do { x = (rng() - 0.5) * (w - 1.8); z = (rng() - 0.5) * (d - 1.8); } while (x < -w / 2 + chute.size + 0.8 && z > d / 2 - chute.size - 0.8);
    const a = rng() * Math.PI, t = (rng() - 0.5) * 0.7, s = Math.sin(a / 2), c = Math.cos(a / 2), st = Math.sin(t / 2), ct = Math.cos(t / 2);
    // Yaw by a, then tip by t. A unit quaternion.
    return [{ x, y: height * 0.55, z }, { x: s * st, y: s * ct, z: c * st, w: c * ct }];
  }
}
