// Local save data plus the few rules that touch it: tickets, tokens, and what you own.
import { ITEMS, STATIONS } from '../data/catalog.js';
import { RARITY } from '../data/rarity.js';
const KEY = 'the-claw.save';
const fresh = () => ({
  v: 1, tickets: 15, tokens: 0, items: {},
  claw: { layouts: {}, inPlay: 0 },
  // Per station: a paid turn not used yet, and a capsule not opened yet.
  gasha: Object.fromEntries(STATIONS.map(s => [s.id, { credit: false, capsule: null }])),
  settings: { volume: 0.7, rumble: true, quality: 'high' },
  stats: { plays: 0, wins: 0, capsules: 0 }, seenHelp: false,
});

export class Store {
  constructor(storage) {
    this.storage = storage; this.persistent = true; this.listeners = new Set(); this.s = fresh();
    try { const raw = storage?.getItem(KEY); if (raw) this.s = Store.migrate(JSON.parse(raw)); if (!storage) this.persistent = false; }
    catch (e) { console.warn('Could not read the save', e); if (e instanceof SyntaxError) try { storage.setItem(KEY + '.broken', storage.getItem(KEY)); } catch {} else this.persistent = false; }
    // A play that was cut off by closing the game gets its tickets back.
    if (this.s.claw.inPlay) { this.s.tickets += this.s.claw.inPlay; this.s.claw.inPlay = 0; }
    this.save();
  }
  static migrate(d) {
    const f = fresh(); const s = { ...f, ...d };
    for (const k of ['claw', 'gasha', 'settings', 'stats']) s[k] = { ...f[k], ...d[k] };
    // The first version had one machine and one layout.
    if (s.claw.layout) s.claw.layouts = { northstar: s.claw.layout, ...s.claw.layouts }; delete s.claw.layout;
    // Before there were several stations, the dumpling one was stored flat.
    if ('credit' in s.gasha) { s.gasha.dumpling = { credit: !!s.gasha.credit, capsule: s.gasha.capsule ?? null }; delete s.gasha.credit; delete s.gasha.capsule; }
    for (const g of Object.values(s.gasha)) if (g.capsule && !ITEMS.has(g.capsule.id)) g.capsule = null;
    s.items = Object.fromEntries(Object.entries(d.items ?? {}).filter(([id, n]) => ITEMS.has(id) && n > 0));
    for (const k of ['tickets', 'tokens']) s[k] = Number.isFinite(s[k]) ? Math.max(0, Math.floor(s[k])) : f[k];
    return s;
  }
  save() { try { this.storage?.setItem(KEY, JSON.stringify(this.s)); } catch (e) { this.persistent = false; } for (const f of this.listeners) f(this.s); }
  update(fn) { fn(this.s); this.save(); }
  reset() { const { settings } = this.s; this.s = { ...fresh(), settings }; this.save(); }

  count(id) { return this.s.items[id] ?? 0; }
  spend(n) { if (this.s.tickets < n) return false; this.s.tickets -= n; this.save(); return true; }
  // The house always keeps you playing. Broke means a small gift, not a wait.
  topUp(need) { if (this.s.tickets >= need) return 0; const gift = need + 4 - this.s.tickets; this.s.tickets += gift; this.save(); return gift; }
  collect(id) { const isNew = !this.count(id); this.s.items[id] = this.count(id) + 1; this.save(); return isNew; }
  tradeDuplicate(id) { if (this.count(id) < 2) return 0; const n = RARITY[ITEMS.get(id).rarity].trade; this.s.items[id]--; this.s.tokens += n; this.save(); return n; }
  redeemPrice(id) { const i = ITEMS.get(id); return i.source === 'claw' ? null : RARITY[i.rarity].redeem; }
  redeem(id) { const p = this.redeemPrice(id); if (p == null || this.count(id) || this.s.tokens < p) return false; this.s.tokens -= p; this.collect(id); return true; }
}
