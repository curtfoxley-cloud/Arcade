// The rules of one claw round. No physics and no DOM in here.
import { ClawWorld } from '../claw/world.js';

export class Round {
  constructor(def) { this.def = def; this.got = []; this.all = []; this.plays = 0; this.time = 0; this.running = false; }
  get have() { return this.got.length; }
  get left() { const { plays, seconds } = this.def.limit; return plays ? plays - this.plays : Math.max(0, seconds - this.time); }
  get timed() { return !!this.def.limit.seconds; }
  get met() { return this.have >= this.def.goal.count; }
  // The clock waits for the first move, and a play already under way when it runs out still counts.
  tick(dt) { if (this.timed && this.running) this.time += dt; }
  start() { this.running = true; }
  play() { this.start(); this.plays++; }
  // Returns true when this prize counts toward the goal.
  win(id) { this.all.push(id); const { from, each } = this.def.goal; if (this.met || (from && !from.includes(id)) || (each && this.got.includes(id))) return false; this.got.push(id); return true; }
  // Asked only when the claw is at rest.
  get state() { return this.met ? 'won' : this.left <= 0 ? 'lost' : 'on'; }
  // Lower is better: seconds for a timed round, plays for the rest.
  get score() { return this.timed ? Math.round(this.time * 10) / 10 : this.plays; }
}

function seeded(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Drops the round's prizes into a spare machine and returns where they come to rest. The same every time.
const made = new Map();
export function roundLayout(machine, def) {
  if (made.has(def.id)) return made.get(def.id); const cw = new ClawWorld(machine), r = seeded(def.seed); const inside = p => { const t = p.body.translation(); return t.y > -0.2 && t.y < 4 && Math.abs(t.x) < machine.width / 2 && Math.abs(t.z) < machine.depth / 2; };
  let list = [...def.stock]; for (let tries = 0; list.length && tries < 6; tries++) { for (const id of list) { cw.addPrize(id, ...cw.dropSpot(r)); for (let i = 0; i < 50; i++) cw.step(); } for (let i = 0; i < 300; i++) cw.step(); list = []; for (const p of [...cw.prizes]) if (!inside(p)) { list.push(p.id); cw.removePrize(p); } }
  const out = cw.layout(); cw.world.free(); made.set(def.id, out); return out;
}
