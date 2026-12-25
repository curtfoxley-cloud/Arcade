// Keeps track of challenges in the save: which are finished, which are paid, and the best scores.
import { COLLECTIONS } from '../data/catalog.js';
import { COLS } from '../data/displays.js';
import { ROUNDS, GOALS, TROPHIES, AGAIN } from '../data/challenges.js';
export const CHALLENGES = [...ROUNDS, ...GOALS];
const find = id => CHALLENGES.find(c => c.id === id);

// How far along a goal is, from 0 to its count.
const KINDS = {
  // Different things found, from a list or a whole collection.
  find: (g, s) => (g.ids ?? COLLECTIONS.find(c => c.id === g.collection).items).filter(id => s.items[id]).length,
  // The best single shelf in the room: different things from the list, or any five things.
  shelf: (g, s) => { let best = 0; for (const slots of Object.values(s.room)) for (let i = 0; i < slots.length; i += COLS) { const row = slots.slice(i, i + COLS).filter(Boolean).map(q => q.id); best = Math.max(best, g.ids ? new Set(row.filter(id => g.ids.includes(id))).size : row.length); } return best; },
  // Different pull-tab designs in a row, counting back from the last one opened.
  streak: (g, s) => { const seen = new Set(); for (const d of [...s.opened].reverse()) { if (seen.has(d)) break; seen.add(d); } return seen.size; },
  // The longest start of the list that matches the last tickets opened.
  order: (g, s) => { for (let n = g.ids.length; n; n--) if (s.opened.length >= n && g.ids.slice(0, n).every((d, i) => s.opened[s.opened.length - n + i] === d)) return n; return 0; },
};

export class Challenges {
  constructor(store) { this.store = store; store.listeners.add(() => this.check()); this.check(); }
  get(id) { return this.store.s.challenges[id] ?? {}; }
  done(id) { return !!this.get(id).done; }
  // Finished, with tickets still to collect.
  ready(id) { const c = this.get(id); return !!c.done && !c.paid; }
  get waiting() { return CHALLENGES.filter(c => this.ready(c.id)); }
  get finished() { return CHALLENGES.filter(c => this.done(c.id)).length; }
  progress(c) { return this.done(c.id) ? c.count : Math.min(c.count, KINDS[c.kind](c, this.store.s)); }
  // Once a goal is met it stays met, even if the shelf is moved around later.
  check() { const { s } = this.store; let hit = false; for (const g of GOALS) if (!this.done(g.id) && KINDS[g.kind](g, s) >= g.count) { s.challenges[g.id] = { ...s.challenges[g.id], done: true }; hit = true; } if (hit) this.store.save(); }
  // Pays the first finish. Returns the tickets, and a trophy if that was the last one it needed.
  collect(id) { if (!this.ready(id)) return null; const c = find(id); this.store.update(s => { s.challenges[id].paid = true; s.tickets += c.reward; }); const t = TROPHIES.find(q => q.needs.includes(id) && !this.store.count(q.id) && q.needs.every(n => this.get(n).paid)); if (t) this.store.collect(t.id); return { tickets: c.reward, trophy: t?.id ?? null }; }
  // A finished round. Returns how it went against the best score.
  finishRound(round) {
    if (round.state !== 'won') return null; const { id } = round.def, was = this.get(id), best = was.best == null || round.score < was.best, again = !!was.done;
    this.store.update(s => { s.challenges[id] = { ...was, done: true, best: best ? round.score : was.best }; if (again) s.tickets += AGAIN; }); return { best: best && again, again: again ? AGAIN : 0 };
  }
}
export function cleanChallenges(c) { const out = {}; for (const { id } of CHALLENGES) { const q = c?.[id]; if (q && typeof q === 'object') out[id] = { done: !!q.done, paid: !!q.done && !!q.paid, ...(Number.isFinite(q.best) ? { best: q.best } : {}) }; } return out; }
