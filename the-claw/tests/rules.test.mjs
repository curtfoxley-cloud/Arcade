import test from 'node:test'; import assert from 'node:assert/strict';
import { ready, ClawWorld } from '../src/claw/world.js'; import { ClawController } from '../src/claw/controller.js';
import { MACHINES, STATIONS, ITEMS } from '../src/data/catalog.js'; import { RARITY } from '../src/data/rarity.js'; import { MODELS } from '../src/render/models.js';
import { draw } from '../src/gasha/draw.js'; import { Dispenser } from '../src/gasha/dispenser.js'; import { Store } from '../src/core/store.js'; import { fill, attempt, rng } from './bot.mjs';
await ready();
const mem = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }; };
const D = MACHINES[0];

test('same setup and same inputs give the same result, every time', () => {
  const run = () => { const cw = new ClawWorld(D), r = rng(5); fill(cw, r); const ctl = new ClawController(cw), out = []; for (let i = 0; i < 3; i++) out.push(attempt(cw, ctl, { x: 0.4 * i, z: -0.3 }).wins); return JSON.stringify([out, cw.layout()]); };
  assert.equal(run(), run());
});
test('the claw code has no randomness in it', async () => {
  const { readFile } = await import('node:fs/promises'); for (const f of ['controller', 'world']) assert.doesNotMatch(await readFile(new URL(`../src/claw/${f}.js`, import.meta.url), 'utf8'), /Math\.random/);
});
test('a centered grab on a lone prize wins it, and a wide miss wins nothing', () => {
  const set = () => { const cw = new ClawWorld(D); cw.addPrize('frog', { x: 1, y: 0.7, z: 0 }); for (let i = 0; i < 300; i++) cw.step(); return cw; };
  let cw = set(); assert.deepEqual(attempt(cw, new ClawController(cw), cw.prizes[0].body.translation()).wins, ['frog']);
  cw = set(); assert.deepEqual(attempt(cw, new ClawController(cw), { x: -0.7, z: -1 }).wins, []);
});
test('a weak grip drops a heavy prize, so the grip number is real', () => {
  const weak = structuredClone(D); weak.claw.gripTorque = 0.5; const cw = new ClawWorld(weak); cw.addPrize('rock', { x: 1, y: 0.7, z: 0 }); for (let i = 0; i < 300; i++) cw.step();
  assert.deepEqual(attempt(cw, new ClawController(cw), cw.prizes[0].body.translation()).wins, []);
});
test('a saved prize layout loads back in place', () => {
  const a = new ClawWorld(D); fill(a, rng(9)); const b = new ClawWorld(D); b.loadLayout(a.layout()); for (let i = 0; i < 120; i++) b.step();
  a.layout().forEach(([id, x, y, z], i) => { const l = b.layout()[i]; assert.equal(l[0], id); assert.ok(Math.hypot(l[1] - x, l[2] - y, l[3] - z) < 0.25, id); });
});
test('every machine can be stocked, and an old one-machine save still loads', () => {
  for (const m of MACHINES) { const cw = new ClawWorld(m); fill(cw, rng(4)); assert.ok(m.pool.every(id => ITEMS.get(id)?.source === 'claw') && m.pool.length >= m.stock); assert.ok(cw.layout().filter(l => l[2] > -0.2).length >= m.stock - 2, m.id); }
  const s = mem(); s.setItem('the-claw.save', JSON.stringify({ v: 1, tickets: 9, items: { loon: 2 }, claw: { layout: [['loon', 0, 1, 0, 0, 0, 0, 1]], inPlay: 0 } })); const st = new Store(s); assert.equal(st.s.claw.layouts.northstar[0][0], 'loon'); assert.equal(st.s.tickets, 9);
  s.setItem('the-claw.save', JSON.stringify({ v: 1, gasha: { credit: null, capsule: { id: 'd-pork', color: '#fff' } } })); const g = new Store(s).s.gasha; assert.equal(g.dumpling.capsule.id, 'd-pork'); assert.deepEqual(g.northwoods, { credit: false, capsule: null });
});
test('capsule draws match the odds on the machine', () => {
  for (const s of STATIONS) {
    assert.equal(Object.values(s.odds).reduce((a, b) => a + b), 100); const n = 100000, r = rng(1), got = {}; for (let i = 0; i < n; i++) { const q = draw(s, r).rarity; got[q] = (got[q] ?? 0) + 1; }
    for (const [k, pct] of Object.entries(s.odds)) assert.ok(Math.abs(got[k] / n * 100 - pct) < 0.6, `${k}: ${got[k] / n * 100}% vs ${pct}%`);
  }
});
test('the crank only works when paid, needs a full turn, and lands a capsule', () => {
  const d = new Dispenser(STATIONS[0], rng(2)); assert.equal(d.turn(9), false); d.unlocked = true; assert.equal(d.turn(3), false); assert.equal(d.turn(3.3), true); assert.equal(d.turn(9), false);
  let landed = false; for (let i = 0; i < 300 && !landed; i++) landed = d.update(1 / 60) === 'landed'; const t = d.out.body.translation(); assert.ok(landed && t.z > 1.2 && t.y > 1.5 && t.y < 2.6, JSON.stringify(t));
});
test('saves survive, refund a cut-off play, and tolerate junk', () => {
  const s = mem(), a = new Store(s); a.collect('loon'); a.collect('loon'); a.spend(1); a.update(x => { x.claw.inPlay = 1; }); const b = new Store(s); assert.equal(b.count('loon'), 2); assert.equal(b.s.tickets, 15);
  s.setItem('the-claw.save', '{nope'); const c = new Store(s); assert.equal(c.s.tickets, 15); assert.ok(s.m.has('the-claw.save.broken')); assert.equal(new Store(null).persistent, false);
});
test('duplicates trade for tokens and tokens buy a missing capsule item', () => {
  const s = new Store(mem()); s.collect('d-pork'); assert.equal(s.tradeDuplicate('d-pork'), 0); s.collect('d-pork'); assert.equal(s.tradeDuplicate('d-pork'), RARITY.common.trade); assert.equal(s.redeem('d-gold'), false); s.update(x => { x.tokens = 30; }); assert.equal(s.redeem('d-gold'), true); assert.equal(s.redeem('loon'), false);
});
test('nobody gets stuck without tickets', () => { const s = new Store(mem()); s.spend(15); assert.ok(s.topUp(1) > 0); assert.ok(s.spend(1)); });
test('catalogue entries are complete', () => { for (const i of ITEMS.values()) { assert.ok(MODELS[i.model] && RARITY[i.rarity] && i.text && i.name, i.id); if (i.source === 'claw') assert.ok(i.mass > 0 && i.friction > 0); else if (i.source === 'dumpling') assert.ok(i.squish, i.id); } });
