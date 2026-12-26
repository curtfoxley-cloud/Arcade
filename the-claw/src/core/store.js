// Local save data plus the few rules that touch it: tickets, tokens, and what you own.
import { AlleyRules } from '../alley/rules.js';
import { BONUS, today } from '../data/bonuses.js';
import { ITEMS, STATIONS, ARCADE, COLLECTIONS } from '../data/catalog.js';
import { RARITY } from '../data/rarity.js';
import { PULLTAB, ticketId } from '../data/pulltabs.js';
import { cleanChallenges } from '../challenge/goals.js';
import { cleanArmy } from '../army/table.js';
import { cleanRoom } from '../room/shelves.js';
import { award, readTicket, validTicket } from '../pulltab/print.js';
const KEY = 'the-claw.save';
const fresh = () => ({
  v: 1, cooled: true, day: today(),
  // Collection marks already paid, paid plays since the last dropped tickets, and the tickets on the carpet.
  marks: {}, sincedrop: 0, floor: [],
  tickets: 15, tokens: 0, items: {},
  // Zen Mode: plays are free, and wins still pay.
  zen: false,
  claw: { layouts: {}, inPlay: 0, stocked: 0 },
  // Per station: a paid turn not used yet, and a capsule not opened yet.
  gasha: Object.fromEntries(STATIONS.map(s => [s.id, { credit: false, capsule: null }])),
  // Per station with a build: the parts in place on the current model. Finished models are in `items`.
  builds: Object.fromEntries(STATIONS.filter(s => s.build).map(s => [s.id, []])),
  // A bought ticket that is not fully open yet, and the tickets in the three frames.
  pull: { ticket: null }, frames: [],
  // The collection room: for each cabinet, what stands in each spot, how it is turned, and if it has a star.
  room: {},
  // The War Table: for each formation, the troop on each spot.
  army: {},
  // Pinball: the best score, games played, and a game that is not over yet.
  pinball: { best: 0, games: 0, game: null },
  // The alley roller keeps the same three things.
  alley: { best: 0, games: 0, game: null },
  // Per challenge: finished, paid, and the best score. `opened` is the last few pull-tab designs, oldest first.
  challenges: {}, opened: [],
  settings: { volume: 0.7, rumble: true, quality: 'auto', music: true },
  stats: { plays: 0, wins: 0, capsules: 0, squeezes: 0, stomps: 0 }, seenHelp: false, seenPush: false,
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
    for (const k of ['claw', 'gasha', 'builds', 'pull', 'pinball', 'alley', 'settings', 'stats']) s[k] = { ...f[k], ...d[k] };
    // Full graphics used to be the default, and phones ran hot. Everyone starts again on auto.
    if (!d.cooled && s.settings.quality === 'high') s.settings.quality = 'auto'; s.cooled = true;
    // A save from before the daily tickets gets them now.
    s.day = typeof d.day === 'string' ? d.day : ''; s.floor = (Array.isArray(s.floor) ? s.floor : []).filter(id => ARCADE.includes(id)).slice(0, BONUS.floor.max); s.marks = Object.fromEntries(Object.entries(s.marks ?? {}).filter(([id, n]) => COLLECTIONS.some(c => c.id === id) && n > 0)); s.sincedrop = s.sincedrop > 0 ? Math.floor(s.sincedrop) : 0;
    // The first version had one machine and one layout.
    if (s.claw.layout) s.claw.layouts = { northstar: s.claw.layout, ...s.claw.layouts }; delete s.claw.layout;
    // Before there were several stations, the dumpling one was stored flat.
    if ('credit' in s.gasha) { s.gasha.dumpling = { credit: !!s.gasha.credit, capsule: s.gasha.capsule ?? null }; delete s.gasha.credit; delete s.gasha.capsule; }
    for (const g of Object.values(s.gasha)) if (g.capsule && !ITEMS.has(g.capsule.id)) g.capsule = null;
    s.items = Object.fromEntries(Object.entries(d.items ?? {}).filter(([id, n]) => ITEMS.has(id) && n > 0));
    for (const t of STATIONS) if (t.build) { const p = s.builds[t.id]; s.builds[t.id] = Array.isArray(p) ? t.build.slots.map(q => q.id).filter(id => p.includes(id)) : []; }
    if (!validTicket(s.pull.ticket)) s.pull.ticket = null; s.frames = (Array.isArray(s.frames) ? s.frames : []).filter(id => ITEMS.get(id)?.art && s.items[id]).slice(0, 3);
    s.room = cleanRoom(s.room, s.items); s.army = cleanArmy(s.army, s.items); s.challenges = cleanChallenges(s.challenges); s.opened = (Array.isArray(s.opened) ? s.opened : []).filter(id => PULLTAB.designs.some(q => q.id === id)).slice(-10);
    for (const k of ['tickets', 'tokens']) s[k] = Number.isFinite(s[k]) ? Math.max(0, Math.floor(s[k])) : f[k];
    s.alley.game = AlleyRules.clean(s.alley.game); s.zen = s.zen === true; if (!s.zen && s.pinball.game?.calm) s.pinball.game = null;
    return s;
  }
  save() { try { this.storage?.setItem(KEY, JSON.stringify(this.s)); } catch (e) { this.persistent = false; } for (const f of this.listeners) f(this.s); }
  update(fn) { fn(this.s); this.save(); }
  reset() { const { settings } = this.s; this.s = { ...fresh(), settings }; this.save(); }

  count(id) { return this.s.items[id] ?? 0; }
  // Turning Zen off ends an endless pinball game, because it can never pay.
  setZen(on) { this.s.zen = on; if (!on && this.s.pinball.game?.calm) this.s.pinball.game = null; this.save(); }
  spend(n) { if (this.s.zen) return true; if (this.s.tickets < n) return false; this.s.tickets -= n; this.save(); return true; }
  // The house always keeps you playing. Broke means a small gift, not a wait.
  topUp(need) { if (this.s.zen || this.s.tickets >= need) return 0; const gift = need + 4 - this.s.tickets; this.s.tickets += gift; this.save(); return gift; }
  collect(id) { const isNew = !this.count(id); this.s.items[id] = this.count(id) + 1; this.save(); return isNew; }
  // True when an extra is free to go: not on a shelf in the Room, and not standing on the War Table.
  canTrade(id) { if (this.count(id) < 2) return false; const items = { ...this.s.items, [id]: this.count(id) - 1 }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b); return same(cleanRoom(this.s.room, items), cleanRoom(this.s.room, this.s.items)) && same(cleanArmy(this.s.army, items), cleanArmy(this.s.army, this.s.items)); }
  tradeDuplicate(id) { if (this.count(id) < 2) return 0; const n = RARITY[ITEMS.get(id).rarity].trade; this.s.items[id]--; this.s.tokens += n; this.s.room = cleanRoom(this.s.room, this.s.items); this.s.army = cleanArmy(this.s.army, this.s.items); this.save(); return n; }
  // Printed pull-tab tickets stay in the album. Everything else has a buyer.
  sellPrice(id) { return this.count(id) > 1 && ITEMS.get(id).source !== PULLTAB.id ? RARITY[ITEMS.get(id).rarity].sell : 0; }
  sellDuplicate(id) { const n = this.sellPrice(id); if (!n) return 0; this.s.items[id]--; this.s.tickets += n; this.s.room = cleanRoom(this.s.room, this.s.items); this.s.army = cleanArmy(this.s.army, this.s.items); this.save(); return n; }
  // Something won in play. A `free` play, made in Zen Mode, keeps nothing and pays nothing.
  win(id, tickets = 0, free = false) { if (free) return { isNew: false, tickets: 0, free }; this.s.tickets += tickets; return { isNew: this.collect(id), tickets, free }; }
  // A capsule item. A new one pays.
  discover(id, free = false) { if (free) return this.win(id, 0, true); const isNew = !this.count(id), n = isNew ? RARITY[ITEMS.get(id).rarity].find : 0; this.s.tickets += n; this.collect(id); return { isNew, tickets: n }; }
  // The first visit of a day. The clock can jump, so any other day counts.
  daily(day = today()) { if (this.s.day === day) return 0; this.s.day = day; this.s.tickets += BONUS.daily; this.save(); return BONUS.daily; }
  // Pays every collection mark that is reached and not paid yet.
  payMarks() {
    const out = []; for (const c of COLLECTIONS) { if (c.items.length < BONUS.markSize) continue; const have = c.items.filter(i => this.count(i)).length; for (let k = this.s.marks[c.id] ?? 0; k < BONUS.marks.length && have >= Math.ceil(c.items.length * BONUS.marks[k].part); k++) { out.push({ name: c.name, ...BONUS.marks[k] }); this.s.marks[c.id] = k + 1; this.s.tickets += BONUS.marks[k].tickets; } }
    if (out.length) this.save(); return out;
  }
  // Counts a paid play, and drops tickets on the carpet every few plays.
  played(machine) { const f = BONUS.floor; if (!this.s.zen && ++this.s.sincedrop >= f.every) { this.s.sincedrop = 0; if (this.s.floor.length < f.max) this.s.floor.push(machine); } this.save(); }
  // Picks up one strip, or all of them.
  pickUp(i) { const n = (i == null ? this.s.floor.splice(0) : this.s.floor.splice(i, 1)).length * BONUS.floor.tickets; this.s.tickets += n; this.save(); return n; }
  redeemPrice(id) { const i = ITEMS.get(id); return i.source === 'claw' || i.source === 'challenge' || i.built ? null : RARITY[i.rarity].redeem; }
  redeem(id) { const p = this.redeemPrice(id); if (p == null || this.count(id) || this.s.tokens < p) return false; this.s.tokens -= p; this.collect(id); return true; }
  // Every tab is open: the ticket goes in the album, and a win pays.
  finishTicket(rand = Math.random) {
    const t = this.s.pull.ticket; if (!t || !t.open.every(Boolean)) return null; const { row, prize } = readTicket(t), id = ticketId(t.design, t.finish); this.s.pull.ticket = null; if (t.free) { this.save(); return { row, prize, id, isNew: false, extra: null, extraNew: false, free: true }; } this.s.tickets += prize.tickets ?? 0; this.s.opened = [...this.s.opened, t.design].slice(-10);
    const list = { special: PULLTAB.trinkets, commemorative: PULLTAB.rare }[prize.id], extra = list ? award(list, i => this.count(i), rand).id : null, isNew = this.collect(id); return { row, prize, id, isNew, extra, extraNew: extra ? this.collect(extra) : false };
  }
  // Three frames. A fourth favorite replaces the oldest.
  frame(id) { const f = this.s.frames; this.s.frames = f.includes(id) ? f.filter(q => q !== id) : [...f, id].slice(-3); this.save(); return this.s.frames.includes(id); }
  // Building a model out of parts.
  building(station) { return station.build?.models.find(m => !this.count(m.id)) ?? null; }
  needed(station) { return this.building(station) ? station.build.slots.map(q => q.id).filter(id => !this.s.builds[station.id].includes(id)) : []; }
  // Puts a part in place. Returns the finished model when it was the last one.
  addPart(station, slot) { if (!this.needed(station).includes(slot)) return null; const m = this.building(station), done = this.needed(station).length === 1; this.s.builds[station.id] = done ? [] : [...this.s.builds[station.id], slot]; if (done) this.collect(m.id); else this.save(); return done ? m.id : null; }
}
