// Rules for the War Table: which troops you have, and where they may stand. No drawing in here.
// Each formation keeps its own arrangement, so setting one up never empties another.
import { STATIONS, ITEMS } from '../data/catalog.js';
import { FORMATIONS } from '../data/formations.js';
export const CAMP = STATIONS.find(s => s.army), ARMY = CAMP.army;
const minis = CAMP.items.filter(i => i.troop), kindOf = t => Object.keys(ARMY.kinds).find(k => ARMY.kinds[k].troops.includes(t));
export const miniOf = t => minis.find(i => i.troop === t).id;
const strength = (t, count) => count(miniOf(t)) * ARMY.kinds[kindOf(t)].each;

export class WarTable {
  constructor(store) { this.store = store; }
  men(form) { return this.store.s.army[form] ?? FORMATIONS[form].map(() => null); }
  // The troops this formation uses, in the order of its spots.
  troops(form) { return [...new Set(FORMATIONS[form].map(q => q.kind))].flatMap(k => ARMY.kinds[k].troops); }
  left(form, t) { return strength(t, id => this.store.count(id)) - this.men(form).filter(m => m === t).length; }
  // The next empty spot for a troop, looking from `from` onward and then from the start.
  spotFor(form, t, from = 0) { const m = this.men(form), n = m.length, k = kindOf(t); for (let j = 0; j < n; j++) { const i = (from + j) % n; if (!m[i] && FORMATIONS[form][i].kind === k) return i; } return -1; }
  empty(form, from = 0) { const m = this.men(form); for (let j = 0; j < m.length; j++) { const i = (from + j) % m.length; if (!m[i]) return i; } return -1; }
  #set(form, men) { this.store.s.army[form] = men; this.store.save(); }
  place(form, i, t) { if (FORMATIONS[form][i]?.kind !== kindOf(t) || this.men(form)[i] || this.left(form, t) < 1) return false; const m = [...this.men(form)]; m[i] = t; this.#set(form, m); return true; }
  remove(form, i) { const t = this.men(form)[i]; if (!t) return null; const m = [...this.men(form)]; m[i] = null; this.#set(form, m); return t; }
  clear(form) { this.#set(form, FORMATIONS[form].map(() => null)); }
  // Puts everyone you have into the empty spots. Returns how many it placed.
  fill(form) { let n = 0; for (const t of this.troops(form)) for (let i; this.left(form, t) > 0 && (i = this.spotFor(form, t)) >= 0;) { if (!this.place(form, i, t)) break; n++; } return n; }
  full(form) { return this.men(form).every(Boolean); }
  // What is still missing, by kind: empty spots, and how many more miniatures that takes.
  missing(form) { return Object.entries(ARMY.kinds).map(([k, q]) => { const open = this.men(form).filter((m, i) => !m && FORMATIONS[form][i].kind === k).length, spare = q.troops.reduce((n, t) => n + this.left(form, t), 0); return { kind: k, name: q.name, open, minis: Math.max(0, Math.ceil((open - spare) / q.each)), each: q.each }; }).filter(q => q.open); }
  // The first time a formation is full, it pays and joins the collection.
  finish(f) { if (!this.full(f.form) || this.store.count(f.id)) return 0; this.store.s.tickets += ARMY.reward; this.store.collect(f.id); return ARMY.reward; }
}
// Drops bad entries from a saved table, and any troops beyond what is owned.
export function cleanArmy(army, items) {
  const out = {}; if (!army || typeof army !== 'object') return out;
  for (const [form, spots] of Object.entries(FORMATIONS)) if (Array.isArray(army[form])) { const used = {}; out[form] = spots.map((q, i) => { const t = army[form][i]; if (!t || !ARMY.kinds[q.kind].troops.includes(t)) return null; used[t] = (used[t] ?? 0) + 1; return used[t] <= strength(t, id => items[id] ?? 0) ? t : null; }); }
  return out;
}
