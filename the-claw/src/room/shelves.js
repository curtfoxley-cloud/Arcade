// Rules for the collection room: what may stand where. An item can be on show as many times as you own it.
import { COLLECTIONS, ITEMS } from '../data/catalog.js';
import { RARITY_ORDER } from '../data/rarity.js';
import { DISPLAYS, SHELVES, COLS } from '../data/displays.js';
export const SLOTS = SHELVES.length * COLS;
const own = d => d.home.flatMap(id => COLLECTIONS.find(c => c.id === id).items);
const each = function* (room) { for (const d of DISPLAYS) for (let i = 0; i < SLOTS; i++) { const q = room[d.id]?.[i]; if (q) yield [d.id, i, q]; } };

export class Shelves {
  constructor(store) { this.store = store; }
  get room() { return this.store.s.room; }
  at(d, i) { return this.room[d]?.[i] ?? null; }
  shown(id) { let n = 0; for (const [, , q] of each(this.room)) if (q.id === id) n++; return n; }
  spare(id) { return this.store.count(id) - this.shown(id); }
  found(d) { const l = own(d); return [l.filter(id => this.store.count(id)).length, l.length]; }
  open(d, i) { return this.found(d)[0] >= SHELVES[Math.floor(i / COLS)]; }
  #set(d, i, q) { (this.room[d] ??= Array(SLOTS).fill(null))[i] = q; }
  put(d, i, id) { if (this.spare(id) < 1 || !this.open(DISPLAYS.find(q => q.id === d), i)) return false; this.#set(d, i, { id, r: 0, fav: false }); this.store.save(); return true; }
  // Moves an item. If something is already there, the two trade places.
  move(d, i, d2, i2) { if (!this.open(DISPLAYS.find(q => q.id === d2), i2)) return false; const a = this.at(d, i), b = this.at(d2, i2); this.#set(d, i, b); this.#set(d2, i2, a); this.store.save(); return true; }
  clear(d, i) { this.#set(d, i, null); this.store.save(); }
  favorite(d, i) { const q = this.at(d, i); if (!q) return false; q.fav = !q.fav; this.store.save(); return q.fav; }
  // Fills the empty open spots of a cabinet with its own things, best first. Returns how many it placed.
  fill(d) {
    const here = new Set((this.room[d.id] ?? []).filter(Boolean).map(q => q.id)), list = own(d).filter(id => !here.has(id) && this.spare(id) > 0).sort((a, b) => RARITY_ORDER.indexOf(ITEMS.get(b).rarity) - RARITY_ORDER.indexOf(ITEMS.get(a).rarity)); let n = 0;
    for (let i = 0; i < SLOTS && list.length; i++) if (!this.at(d.id, i) && this.open(d, i)) { this.#set(d.id, i, { id: list.shift(), r: 0, fav: false }); n++; } if (n) this.store.save(); return n;
  }
}
// Drops anything from a saved room that is not owned, and copies beyond the number owned.
export function cleanRoom(room, items) {
  const out = {}, left = { ...items }; if (!room || typeof room !== 'object') return out;
  for (const [d, i, q] of each(room)) if (left[q.id] > 0) { left[q.id]--; (out[d] ??= Array(SLOTS).fill(null))[i] = { id: q.id, r: Number.isFinite(q.r) ? q.r : 0, fav: !!q.fav }; }
  return out;
}
