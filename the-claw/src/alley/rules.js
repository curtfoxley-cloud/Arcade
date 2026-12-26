// Scoring for the alley roller. The physics says where a ball ended up, and this decides what it is worth.
// `notes` is what just happened, for the lights, the sounds, and the score pop-ups.
import { ALLEY as A, alleyTickets } from '../data/alley.js';
const ringOf = cup => cup.replace(/[LR]$/, '');
export class AlleyRules {
  constructor() { this.notes = []; this.over = true; this.reset(); }
  reset() { Object.assign(this, { ball: 1, score: 0, band: [], sides: [], gutters: 0, free: false, feats: new Set() }); }
  // A free game, started in Zen Mode, pays nothing.
  start(free = false) { this.reset(); this.free = free; this.over = false; this.notes = []; }
  get lit() { return A.lit[this.ball - 1]; }
  get last() { return this.ball === A.balls; }
  // What the ring would pay for this ball.
  worth(ring) { return +ring * (ring === this.lit ? 2 : 1) * (this.last ? 2 : 1); }
  note(type, o = {}) { this.notes.push({ type, ...o }); }
  feat(id) { if (!this.feats.has(id)) { this.feats.add(id); this.note('feat', { id }); } }
  // `cup` is a cup id or 'gutter'. A ball that never made the jump comes back, so it does not get here.
  land(cup, at = {}) {
    if (this.over) return; if (cup === 'gutter') { const points = A.gutter * (this.last ? 2 : 1); this.score += points; this.gutters++; this.note('gutter', { points, ...at }); if (this.gutters === 3) this.feat('gutters'); }
    else {
      const ring = ringOf(cup), lit = ring === this.lit, points = this.worth(ring); this.score += points; this.note('ring', { ring, cup, lit, points, last: this.last, ...at }); if (lit) this.feat(`lit${ring}`);
      if (ring === '100' && !this.sides.includes(cup)) { this.sides.push(cup); if (this.sides.length === 2) this.feat('crossroads'); }
      const who = A.band.find(b => b.ring === ring); if (!this.band.includes(who.id)) { this.band.push(who.id); this.note('join', { who }); if (this.band.length === A.band.length) { this.score += A.full; this.note('full', { points: A.full }); this.feat('band'); } }
    }
    for (const g of A.gigs) if (g.score && this.score >= g.score) this.feat(g.feat);
    if (this.last) { this.over = true; this.note('over'); } else { this.ball++; this.note('ball', { n: this.ball, last: this.last }); }
  }
  tickets() { return this.free ? 0 : alleyTickets(this.score); }
  // What to keep when the game closes. A ball that is still rolling goes back to you.
  save() { const { ball, score, band, sides, gutters, free } = this; return { free, ball, score, band: [...band], sides: [...sides], gutters }; }
  resume(d) { this.start(); Object.assign(this, structuredClone(d)); }
  static clean(d) {
    if (!d || !Number.isInteger(d.ball) || d.ball < 1 || d.ball > A.balls || !(d.score >= 0)) return null; const only = (list, ok) => [...new Set(Array.isArray(list) ? list : [])].filter(q => ok.includes(q));
    return { free: d.free === true, ball: d.ball, score: Math.floor(d.score), band: only(d.band, A.band.map(b => b.id)), sides: only(d.sides, ['100L', '100R']), gutters: d.gutters > 0 ? Math.floor(d.gutters) : 0 };
  }
}
