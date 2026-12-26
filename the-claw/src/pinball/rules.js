// Scoring and goals for the pinball table. It reads what the ball touched and decides what that is worth.
// `notes` is what just happened, for the lights, the sounds, and the score pop-ups.
import { PINBALL as P, ticketsFor } from '../data/pinball.js';
const LANES = ['lane0', 'lane1', 'lane2'], row = n => Array(n).fill(false);

export class Rules {
  constructor(world) { this.w = world; this.notes = []; this.feats = new Set(); this.over = true; this.reset(); }
  reset() { Object.assign(this, { score: 0, ball: 1, lanes: row(3), drops: row(4), hammers: row(4), bonusX: 1, hits: 0, valkyrie: false, combo: 0, comboT: 0, hot: 0, bites: 0, ragnaroks: 0, battle: false, jackpots: 0, saga: null, done: [], nextSaga: 0, calm: false, saveT: 0, saves: 0, skill: null, orbitT: 0, orbitFrom: null, dropsT: 0, bonus: null, tilt: 0, tilted: false, played: 0, valhallas: 0, crew: row(5), voyages: 0, extra: 0, feast: 0 }); this.w.hungry = false; }
  // A calm game has no saga clock and no tilt, and the last ball always comes back. It never ends and never pays.
  start(calm = false) { this.reset(); this.calm = calm; this.over = false; this.feats = new Set(); this.w.clear(); this.w.events.length = 0; this.w.raise(); this.serve(); }
  // What to keep when the game closes. A ball in play goes back to the plunger.
  save() { const { calm, score, ball, lanes, drops, hammers, bonusX, valkyrie, bites, ragnaroks, done, nextSaga, valhallas, crew, voyages, extra } = this; return { calm, score, ball, lanes, drops, hammers, bonusX, valkyrie, bites, ragnaroks, done, nextSaga, valhallas, crew, voyages, extra }; }
  resume(d) { this.start(); Object.assign(this, structuredClone(d)); this.w.drops.forEach((q, i) => { q.up = !this.drops[i]; }); this.w.hungry = this.bites >= this.need; this.serve(); }
  serve() { this.w.clear(); this.w.serve(); this.skill = (this.ball + this.done.length) % 3; this.hits = 0; this.tilt = 0; this.tilted = false; this.fresh = true; this.saveT = 0; this.w.hungry = this.bites >= this.need; this.note('ball', { n: this.ball }); }
  note(type, o = {}) { this.notes.push({ type, ...o }); }
  get times() { return this.hot > 0 ? 2 : 1; }
  add(points, e, type, o = {}) { const n = points * this.times; this.score += n; this.note(type, { points: n, x: e?.x, y: e?.y, v: e?.v, ...o }); return n; }
  feat(id) { if (!this.feats.has(id)) { this.feats.add(id); this.note('feat', { id }); } }
  tickets() { return ticketsFor(this.score); }
  // Flippers also move the lit top lanes, so you can finish a set.
  shift(d) { this.lanes = this.lanes.map((_, i) => this.lanes[(i - d + 3) % 3]); if (this.fresh) this.skill = (this.skill + d + 3) % 3; }
  // Three quick nudges and the table gives up on you until the next ball.
  nudge(dx) { if (this.tilted || this.over) return; this.w.nudge(dx); if (this.calm) { this.note('nudge', {}); return; } this.tilt += 1; if (this.tilt > 2.6) { this.tilted = true; this.w.hungry = false; for (const f of this.w.flippers) f.on = false; this.note('tilt'); } else this.note('nudge', { warn: this.tilt > 1.7 }); }
  update(dt) {
    const ev = this.w.events; this.w.events = []; if (this.over) return; this.hot = Math.max(0, this.hot - dt); this.tilt = Math.max(0, this.tilt - dt * 0.35); this.orbitT -= dt;
    if (this.comboT > 0 && (this.comboT -= dt) <= 0) this.combo = 0; if (!this.fresh && !this.bonus && !this.w.hall && !this.w.belly) { this.saveT -= dt; if (this.feast > 0 && (this.feast = Math.max(0, this.feast - dt)) <= 0) this.note('feastOver'); if (this.saga && !this.calm && (this.saga.t -= dt) <= 0) { this.note('sagaLost', { name: this.saga.def.name }); this.saga = null; } }
    if (this.dropsT > 0 && (this.dropsT -= dt) <= 0) { this.drops = row(4); this.w.raise(); this.note('raise'); }
    if (this.bonus && (this.bonus.t -= dt) <= 0) this.nextBall();
    for (const e of ev) { this.note('raw', { e }); if (e.type === 'drain') this.drain(e); else if (!this.tilted && !this.bonus) this.hit(e); }
  }
  hit(e) {
    const p = P.points; if (e.type === 'launch') { if (this.fresh) this.saveT = P.save; return; } if (['bumper', 'drop', 'hammer', 'serpent', 'hall', 'ramp', 'sling', 'swallow'].includes(e.type)) { this.hits++; if (this.fresh) this.fresh = false; }
    if (e.type === 'bumper') { this.add(p.bumper, e, 'bumper', { i: e.id }); this.toward('bumper', e); }
    else if (e.type === 'sling') this.add(p.sling, e, 'sling', { id: e.id });
    else if (e.type === 'drop') { this.drops[e.i] = true; this.add(p.drop, e, 'drop', { i: e.i }); if (this.drops.every(Boolean)) { this.add(p.drops, e, 'drops'); this.dropsT = 1.2; this.feat('drops'); } this.toward('drop', e); }
    else if (e.type === 'hammer') { const isNew = !this.hammers[e.i]; this.hammers[e.i] = true; this.add(isNew ? p.hammer : p.hammer / 3, e, 'hammer', { i: e.i }); if (this.hammers.every(Boolean)) { this.add(p.hammers, e, 'hammers'); this.hammers = row(4); this.hot = P.hammerTime; this.feat('hammers'); } this.toward('hammer', e); }
    else if (e.type === 'serpent') { if (!e.hard) { this.note('nose', { x: e.x, y: e.y }); return; } this.add(p.serpent, e, 'serpent'); if (this.battle) { if (this.jackpots >= P.jackpots) { this.jackpots = 0; this.add(p.superJackpot, e, 'super'); this.feat('jackpot'); } } else if (!this.w.hungry && ++this.bites >= this.need) { this.w.hungry = true; this.note('hungry'); } this.board('serpent', e); this.toast(e); this.toward('serpent', e); }
    else if (e.type === 'swallow') this.ragnarok(e);
    else if (e.type === 'ramp') { this.shot(p.ramp, e, 'ramp'); this.board('ramp', e); this.toward('ramp', e); }
    else if (e.type === 'hall') this.hall(e);
    else if (e.type === 'over') this.over_(e);
  }
  over_(e) {
    const p = P.points, i = LANES.indexOf(e.id);
    if (i >= 0) { if (this.fresh && i === this.skill) this.add(p.skill, e, 'skill'); this.fresh = false; const isNew = !this.lanes[i]; this.lanes[i] = true; this.add(isNew ? p.lane : p.lane / 4, e, 'lane', { i }); if (this.lanes.every(Boolean)) { this.lanes = row(3); this.bonusX = Math.min(P.maxBonus, this.bonusX + 1); this.valkyrie = true; this.add(p.lanes, e, 'lanes', { x2: this.bonusX }); this.feat('lanes'); } }
    else if (e.id === 'spinner') { if (e.v > 3) this.add(p.spinner * Math.min(8, Math.ceil(e.v / 3)), e, 'spinner'); if (e.dir > 0) { this.orbitFrom = 'L'; this.orbitT = 2.2; } }
    else if (e.id === 'orbitR' && e.dir > 0) { this.orbitFrom = 'R'; this.orbitT = 2.2; }
    // An orbit counts when the ball goes up one side and reaches the top.
    else if (e.id === 'orbitTop' && this.orbitT > 0) { this.orbitT = 0; const from = this.orbitFrom; this.shot(p.orbit, e, 'orbit', { from }); this.board(`orbit${from}`, e); this.toward('orbit', e); }
    else if (e.id === 'inL' || e.id === 'inR') this.add(200, e, 'inlane', { id: e.id }); else if (e.id === 'outL' || e.id === 'outR') this.note('outlane', { id: e.id, safe: this.valkyrie || this.saveT > 0 });
  }
  // Ramps and orbits build a combo when they come one after another.
  shot(points, e, type, o) { this.hits++; this.fresh = false; this.combo = Math.min(P.combo.most, this.combo + 1); this.comboT = P.combo.time; this.add(points * this.combo, e, type, { combo: this.combo, ...o }); if (this.combo >= 3) this.feat('combo'); this.toast(e); if (this.battle && this.jackpots < P.jackpots) { this.jackpots++; this.add(P.points.jackpot, e, 'jackpot', { left: P.jackpots - this.jackpots }); } }
  get need() { return P.serpentHits[Math.min(this.ragnaroks, P.serpentHits.length - 1)]; }
  ragnarok(e) { this.battle = true; this.bites = 0; this.ragnaroks++; this.jackpots = 0; this.add(P.points.ragnarok, e, 'ragnarok'); this.feat('ragnarok'); this.saveT = P.save; }
  // Someone from the crew climbs aboard at each big shot. The first full crew in a game also earns an extra ball.
  board(id, e) { const i = P.crew.findIndex(q => q.id === id); if (i < 0 || this.crew[i]) return; this.crew[i] = true; this.add(P.points.crew, e, 'crew', { i, left: this.crew.filter(q => !q).length }); if (!this.crew.every(Boolean)) return; this.crew = row(5); const n = P.points.voyage + P.points.voyageMore * Math.min(3, this.voyages); if (!this.voyages && !this.calm) this.extra++; this.voyages++; this.add(n, e, 'voyage', { extra: this.voyages === 1 && !this.calm }); this.feat('crew'); }
  // In Valhalla every big shot pays.
  toast(e) { if (this.feast > 0) this.add(P.points.feast, e, 'toast'); }
  // A ball comes back through the launch lane by itself.
  back(wait = 0.6) { const b = this.w.serve(true); b.auto = wait; b.y += (this.w.balls.filter(q => q.x > 5.2).length - 1) * 0.6; }
  hall(e) { this.shot(P.points.hall, e, 'hall'); this.feat('hall'); this.board('hall', e); if (this.battle) return; if (this.saga?.def.on.includes('hall')) { this.toward('hall', e); return; } if (this.saga) { this.saga.t += 10; this.note('sagaTime'); return; } const def = P.sagas[this.nextSaga]; this.saga = { def, have: 0, t: def.time }; this.note('saga', { name: def.name, task: def.task, count: def.count }); }
  toward(type, e) {
    const s = this.saga; if (!s || !s.def.on.includes(type)) return; s.have++; if (s.have < s.def.count) { this.note('sagaStep', { have: s.have, count: s.def.count }); return; } this.saga = null; this.done.push(s.def.id); this.nextSaga = (this.nextSaga + 1) % P.sagas.length; this.add(P.points.saga, e, 'sagaWon', { name: s.def.name }); this.feat('saga');
    if (this.done.length >= P.feastAfter) { this.done = []; this.valhallas++; this.feast = P.feastTime; this.add(P.points.valhalla, e, 'valhalla'); this.feat('valhalla'); }
  }
  drain() {
    if (this.calm) { if (this.battle && this.w.balls.length < 2) { this.battle = false; this.jackpots = 0; this.note('battleOver'); } if (!this.w.balls.length) { this.combo = this.comboT = 0; this.back(); this.note('saved'); } return; }
    if (!this.tilted && (this.saveT > 0 || this.feast > 0)) { this.saves++; this.back(); this.note('saved'); return; }
    if (!this.tilted && this.valkyrie && !this.w.balls.length) { this.valkyrie = false; this.saveT = 4; this.back(); this.note('valkyrie'); return; }
    if (this.w.balls.length === 1 && this.battle) { this.battle = false; this.jackpots = 0; this.note('battleOver'); }
    if (this.w.balls.length) return; const points = this.tilted ? 0 : this.hits * P.points.perHit * this.bonusX; this.score += points; this.combo = this.comboT = 0; this.bonus = { points, hits: this.hits, x: this.bonusX, t: this.tilted ? 1.2 : 2.2 }; this.note('lost', this.bonus);
  }
  nextBall() { this.bonus = null; this.battle = false; this.bonusX = 1; this.saga = null; this.hot = this.feast = 0; if (this.extra > 0) { this.extra--; this.serve(); this.note('again'); return; } if (this.ball >= P.balls) { this.over = true; this.note('over'); return; } this.ball++; this.serve(); }
}
