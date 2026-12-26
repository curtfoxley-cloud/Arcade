import test from 'node:test'; import assert from 'node:assert/strict';
import { ready, ClawWorld } from '../src/claw/world.js'; import { ClawController } from '../src/claw/controller.js';
import { PINBALL, MACHINES, STATIONS, ITEMS, ARCADE, GROUPS, SPOTS } from '../src/data/catalog.js'; import { RARITY } from '../src/data/rarity.js'; import { MODELS } from '../src/render/models.js';
import { PULLTAB, averageReturn } from '../src/data/pulltabs.js'; import { printTicket, readTicket, award } from '../src/pulltab/print.js';
import { draw, drawPart } from '../src/gasha/draw.js'; import { Dispenser } from '../src/gasha/dispenser.js'; import { Squish } from '../src/gasha/squish.js'; import { Store } from '../src/core/store.js'; import { Challenges } from '../src/challenge/goals.js'; import { Round, roundLayout } from '../src/challenge/round.js'; import { ROUNDS, GOALS, TROPHIES } from '../src/data/challenges.js'; import { lowest, outline, reach } from '../src/render/support.js'; import { buildModel } from '../src/render/models.js'; import * as THREE from 'three'; import { Shelves, SLOTS } from '../src/room/shelves.js'; import { DISPLAYS } from '../src/data/displays.js'; import { COLLECTIONS } from '../src/data/catalog.js'; import { fill, attempt, rng } from './bot.mjs';
import { WarTable, ARMY, cleanArmy } from '../src/army/table.js'; import { FORMATIONS } from '../src/data/formations.js';
import { nextPrize, most } from '../src/claw/stock.js';
import { PinWorld } from '../src/pinball/world.js'; import { Rules } from '../src/pinball/rules.js';
import { AlleyWorld } from '../src/alley/world.js'; import { AlleyRules } from '../src/alley/rules.js'; import { CUPS, path } from '../src/alley/lane.js';
import { readSwipe, launch } from '../src/alley/swipe.js'; import { ALLEY, alleyTickets } from '../src/data/alley.js';
import { cleanRoom } from '../src/room/shelves.js';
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
test('catalogue entries are complete', () => { for (const i of ITEMS.values()) { assert.ok((MODELS[i.model] || i.art) && RARITY[i.rarity] && i.text && i.name, i.id); if (i.source === 'claw') assert.ok(i.mass > 0 && i.friction > 0); else if (i.source === 'dumpling') assert.ok(i.squish, i.id); } });

test('ship parts follow the odds on the machine and are always parts you need', () => {
  for (const st of STATIONS.filter(s => s.build)) {
    const r = rng(3), all = st.build.slots.map(q => q.id), need = all.slice(1, 3), n = 40000; let got = 0; for (let i = 0; i < n; i++) { const p = drawPart(st, need, r); if (p) { got++; assert.ok(need.includes(p)); } }
    assert.ok(Math.abs(got / n * 100 - st.build.odds) < 1); assert.equal(drawPart(st, [], () => 0), null);
  }
  assert.equal(drawPart(STATIONS[0], ['hull'], () => 0), null);
});
test('five parts finish a ship, the ships come in order, and a full fleet needs nothing', () => {
  const m = mem(), st = STATIONS.find(s => s.id === 'greatlakes'), s = new Store(m), slots = st.build.slots.map(q => q.id);
  for (const ship of st.build.models) {
    assert.equal(s.building(st).id, ship.id); assert.equal(s.addPart(st, slots[0]), null); assert.equal(s.addPart(st, slots[0]), null); assert.deepEqual(new Store(m).needed(st), slots.slice(1));
    const out = slots.slice(1).map(q => s.addPart(st, q)); assert.deepEqual(out, [null, null, null, ship.id]); assert.equal(s.count(ship.id), 1); assert.equal(s.redeem(ship.id), false);
  }
  assert.equal(s.building(st), null); assert.deepEqual(s.needed(st), []); assert.equal(s.addPart(st, 'hull'), null); assert.equal(new Store(m).building(st), null);
});
test('a save from before the Shipyard loads, and bad part lists are cleaned', () => {
  const s = mem(); s.setItem('the-claw.save', JSON.stringify({ v: 1, tickets: 7, items: { 'n-moose': 1 }, gasha: { northwoods: { credit: true, capsule: null } } })); const a = new Store(s); assert.deepEqual(a.s.builds.greatlakes, []); assert.equal(a.s.gasha.northwoods.credit, true); assert.deepEqual(a.s.gasha.greatlakes, { credit: false, capsule: null }); assert.equal(a.count('n-moose'), 1);
  s.setItem('the-claw.save', JSON.stringify({ v: 1, builds: { greatlakes: ['hull', 'sail', 'hull'] } })); assert.deepEqual(new Store(s).s.builds.greatlakes, ['hull']);
});

test('pull-tab tickets win as often as the table on the wall says, for every design', () => {
  for (const list of [PULLTAB.prizes, PULLTAB.finishes]) assert.equal(list.reduce((a, p) => a + p.odds, 0), 100);
  for (const d of PULLTAB.designs.slice(0, 3)) { const n = 60000, r = rng(8), won = {}, fin = {}; let paid = 0; for (let i = 0; i < n; i++) { const t = printTicket(d.id, r), { prize } = readTicket(t); won[prize.id] = (won[prize.id] ?? 0) + 1; fin[t.finish] = (fin[t.finish] ?? 0) + 1; paid += prize.tickets ?? 0; } for (const [list, got] of [[PULLTAB.prizes, won], [PULLTAB.finishes, fin]]) for (const p of list) assert.ok(Math.abs(got[p.id] / n * 100 - p.odds) < 0.8, p.id); assert.ok(Math.abs(paid / n - averageReturn()) < 0.1); }
});
test('a ticket never has two winning rows, and three duds never line up', () => { const r = rng(6); for (let i = 0; i < 30000; i++) { const rows = printTicket('t-loon', r).rows.filter(q => q[0] === q[1] && q[1] === q[2]); assert.ok(rows.length < 2 && rows.every(q => q[0] !== 5)); } });
test('a ticket pays once, goes in the album, and survives closing the game', () => {
  const m = mem(), s = new Store(m); s.update(x => { x.pull.ticket = { design: 't-loon', finish: 'foil', rows: [[1, 1, 1], [0, 2, 3], [5, 5, 0]], open: [true, true, false] }; }); assert.equal(s.finishTicket(), null);
  const b = new Store(m); assert.equal(b.s.pull.ticket.open[1], true); b.s.pull.ticket.open[2] = true; const out = b.finishTicket(); assert.equal(out.prize.id, 'medium'); assert.equal(out.row, 0); assert.equal(b.s.tickets, 23); assert.equal(b.count('t-loon-foil'), 1); assert.equal(b.finishTicket(), null); assert.equal(b.s.tickets, 23);
  b.update(x => { x.pull.ticket = { design: 't-loon', finish: 'plain', rows: [[4, 4, 4], [0, 2, 3], [5, 5, 0]], open: [true, true, true] }; }); const { extra } = b.finishTicket(); assert.ok(PULLTAB.rare.some(q => q.id === extra)); assert.equal(b.count(extra), 1); m.setItem('the-claw.save', JSON.stringify({ v: 1, pull: { ticket: { design: 'nope' } }, frames: ['t-loon', 'loon'] })); const c = new Store(m); assert.equal(c.s.pull.ticket, null); assert.deepEqual(c.s.frames, []);
});
test('counter prizes are new ones first, and there are three frames', () => {
  const s = new Store(mem()); for (let i = 0; i < PULLTAB.trinkets.length; i++) assert.ok(s.collect(award(PULLTAB.trinkets, id => s.count(id), rng(i)).id)); assert.ok(award(PULLTAB.trinkets, id => s.count(id)).id);
  for (const id of ['t-loon', 't-fish', 't-goose', 't-space']) { s.collect(id); s.frame(id); } assert.deepEqual(s.s.frames, ['t-fish', 't-goose', 't-space']); assert.equal(s.frame('t-goose'), false); assert.deepEqual(s.s.frames, ['t-fish', 't-space']);
});

test('the room never shows more copies than you own, and shelves open as you find things', () => {
  const s = new Store(mem()), h = new Shelves(s); assert.equal(h.put('prizes', 0, 'loon'), false); s.collect('loon'); s.collect('loon');
  assert.ok(h.put('prizes', 0, 'loon')); assert.ok(h.put('harbor', 1, 'loon')); assert.equal(h.put('prizes', 1, 'loon'), false); assert.equal(h.move('prizes', 0, 'prizes', 5), false);
  s.collect('frog'); assert.ok(h.put('prizes', 1, 'frog')); h.favorite('prizes', 0); assert.ok(h.move('prizes', 0, 'prizes', 1)); assert.equal(h.at('prizes', 0).id, 'frog'); assert.deepEqual([h.at('prizes', 1).id, h.at('prizes', 1).fav], ['loon', true]);
  s.tradeDuplicate('loon'); assert.equal(s.count('loon'), 1); assert.equal(h.shown('loon'), 1); assert.equal(h.spare('loon'), 0); h.clear('prizes', 1); assert.equal(h.shown('loon') + h.spare('loon'), 1);
});
test('every cabinet can be filled, every collection has a cabinet, and the room survives closing the game', () => {
  assert.deepEqual(DISPLAYS.flatMap(d => d.home).sort(), COLLECTIONS.map(c => c.id).sort()); const m = mem(), s = new Store(m), h = new Shelves(s); for (const id of ITEMS.keys()) s.collect(id);
  for (const d of DISPLAYS) { assert.equal(h.fill(d), Math.min(SLOTS, h.found(d)[1])); assert.equal(h.fill(d), 0); } h.at('prizes', 3).r = 1.5; h.favorite('prizes', 3); const b = new Store(m); assert.deepEqual(b.s.room, s.s.room);
  m.setItem('the-claw.save', JSON.stringify({ v: 1, items: { loon: 1 }, room: { prizes: [{ id: 'loon', r: 'x' }, { id: 'loon' }, { id: 'nope' }, 7], junk: [{ id: 'loon' }] } })); const c = new Shelves(new Store(m)); assert.deepEqual(c.at('prizes', 0), { id: 'loon', r: 0, fav: false }); assert.equal(c.shown('loon'), 1); assert.equal(c.room.junk, undefined);
});

test('every round starts from the same layout, with every prize inside, and can be won', () => {
  for (const d of ROUNDS) { const m = MACHINES.find(q => q.id === d.machine), L = roundLayout(m, d), { from, count, each } = d.goal; assert.deepEqual(L.map(q => q[0]).sort(), [...d.stock].sort(), d.id); assert.ok(L.every(q => Math.abs(q[1]) < m.width / 2 && Math.abs(q[3]) < m.depth / 2 && q[2] > -0.2), d.id); const ok = d.stock.filter(i => !from || from.includes(i)); assert.ok((each ? new Set(ok).size : ok.length) >= count, d.id); assert.ok(ITEMS.has(d.icon)); for (const i of d.stock) assert.ok(m.pool.includes(i), i); }
  assert.deepEqual(roundLayout(MACHINES[0], { ...ROUNDS[0], id: 'again' }), roundLayout(MACHINES[0], ROUNDS[0]));
});
test('a round counts only what it asks for, and a late prize still counts', () => {
  const r = new Round({ limit: { plays: 3 }, goal: { from: ['brick', 'rock'], count: 2, each: true } }); r.play(); assert.equal(r.win('cone'), false); assert.ok(r.win('brick')); r.play(); assert.equal(r.win('brick'), false); assert.equal(r.state, 'on'); r.play(); assert.ok(r.win('rock')); assert.equal(r.state, 'won'); assert.equal(r.score, 3); assert.deepEqual(r.all, ['cone', 'brick', 'brick', 'rock']);
  const t = new Round({ limit: { seconds: 10 }, goal: { count: 1 } }); t.tick(5); assert.equal(t.left, 10); t.start(); t.tick(11); assert.equal(t.state, 'lost'); t.win('cone'); assert.equal(t.state, 'won');
});
test('goals watch the save, stay done, pay once, and give a trophy at the end', () => {
  const m = mem(), s = new Store(m), c = new Challenges(s), G = id => GOALS.find(g => g.id === id); for (const g of GOALS) { assert.ok(ITEMS.has(g.icon), g.id); for (const i of g.ids ?? []) assert.ok(ITEMS.has(i), i); }
  const open = id => { s.s.pull.ticket = { design: id, finish: 'plain', rows: [[1, 2, 3], [0, 2, 3], [5, 5, 0]], open: [true, true, true] }; s.finishTicket(); s.save(); };
  open('t-loon'); open('t-fish'); open('t-fish'); assert.equal(c.progress(G('route')), 0); assert.equal(c.progress(G('fiveways')), 1); open('t-loon'); open('t-fish'); open('t-lakes'); assert.ok(c.ready('route')); open('t-goose'); open('t-space'); assert.ok(c.ready('fiveways')); open('t-space'); assert.ok(c.ready('fiveways'));
  const h = new Shelves(s); for (const i of ['loon', 'goose', 'n-owl', 'cone']) s.collect(i); ['loon', 'goose', 'n-owl', 'cone'].forEach((id, i) => assert.ok(h.put('prizes', i, id))); assert.ok(c.ready('board')); assert.equal(c.progress(G('shelf')), 4); h.clear('prizes', 0); assert.ok(c.ready('board'));
  const t0 = s.s.tickets; assert.equal(c.collect('board').tickets, 15); assert.equal(c.collect('board'), null); assert.equal(s.s.tickets, t0 + 15); for (const i of ITEMS.keys()) s.collect(i); s.s.items['c-taste'] = 0; h.fill(DISPLAYS[2]); let last; for (const g of GOALS) { assert.ok(c.done(g.id), g.id); last = c.collect(g.id) ?? last; } assert.equal(last.trophy, 'c-taste'); assert.equal(s.count('c-taste'), 1); assert.equal(s.redeemPrice('c-taste'), null);
  const b = new Challenges(new Store(m)); assert.equal(b.waiting.length, 0); assert.ok(b.done('board'));
});
test('a finished round keeps the best score, and doing it again pays a little', () => {
  const s = new Store(mem()), c = new Challenges(s), d = ROUNDS[0], play = n => { const r = new Round(d); for (let i = 0; i < n; i++) r.play(); r.win('goose'); return c.finishRound(r); }; assert.deepEqual(play(4), { best: false, again: 0 }); assert.equal(s.s.tickets, 15); assert.equal(c.collect(d.id).tickets, d.reward); assert.deepEqual(play(5), { best: false, again: 3 }); assert.equal(c.get(d.id).best, 4); assert.equal(play(2).best, true); assert.equal(c.get(d.id).best, 2); assert.ok(c.get(d.id).paid); const lost = new Round(d); assert.equal(c.finishRound(lost), null);
});

test('no item goes through the platter, however it is turned', () => {
  const M = new THREE.Matrix4(), E = new THREE.Euler(), v = new THREE.Vector3(); let sank = 0;
  for (const i of ITEMS.values()) { if (i.art) continue; const m = buildModel(i); assert.ok(reach(m) > 0); for (const pitch of [-0.6, 0.45, 0.9]) for (const yaw of [0.3, 1.9]) { M.makeRotationFromEuler(E.set(pitch, yaw, 0)); const lift = lowest(m, M); let real = Infinity; for (const { geo } of m.meshes) { const p = geo.attributes.position; for (let k = 0; k < p.count; k++) real = Math.min(real, v.fromBufferAttribute(p, k).applyMatrix4(M).y); } assert.ok(lift - real < 0.012 * m.size.length(), `${i.id} sinks ${lift - real}`); if (real < m.minY - 0.05) sank++; } }
  assert.ok(sank > 100); // Without the lift, plenty of them would.
});
test('a push slides prizes the way you push, never into the chute, and always the same', () => {
  const run = (dir, hold = 0) => { const cw = new ClawWorld(D); fill(cw, rng(4)); const a = cw.prizes.map(p => p.body.translation()); assert.ok(cw.nudge.push(dir)); let won = 0; for (let i = 0; i < 360; i++) { cw.nudge.hold(i < hold ? dir : null); won += cw.step()?.length ?? 0; } assert.equal(won, 0); assert.equal(cw.nudge.active, false); assert.ok(Math.abs(cw.world.gravity.x) < 1e-9); return cw.prizes.map((p, i) => { const b = p.body.translation(); return (b.x - a[i].x) * dir.x + (b.z - a[i].z) * dir.z; }); };
  for (const dir of [{ x: 1, z: 0 }, { x: -1, z: 0 }, { x: 0, z: 1 }, { x: 0, z: -1 }]) { const m = run(dir); assert.ok(m.reduce((a, b) => a + b, 0) / m.length > 0.05, JSON.stringify(dir)); } assert.deepEqual(run({ x: 1, z: 0 }), run({ x: 1, z: 0 }));
});
test('a play does not end while a prize is falling, and a prize in the chute always counts', () => {
  for (const def of MACHINES) for (const y of [-0.6, 0.5, 2.4]) {
    const cw = new ClawWorld(def), ctl = new ClawController(cw), c = cw.chutePos; cw.setGrip(false); ctl.state = 'release'; ctl.t = 1.4; cw.addPrize(def.pool[0], { x: c.x, y, z: c.z }); let got = 0, n = 0; while (ctl.busy && n++ < 900) { ctl.step({ x: 0, y: 0 }); for (const p of cw.step() ?? []) { got++; cw.removePrize(p); } } if (y < 3) assert.equal(got, 1, `${def.id} from ${y}`);
  }
});
test('the tilt meter allows two quick pushes, then rests, and never gets stuck', () => {
  const n = new ClawWorld(D).nudge, ev = [], d = { x: 1, z: 0 }, go = s => { for (let i = 0; i < s * 120; i++) n.step(1 / 120); }; n.onEvent = e => ev.push(e); assert.ok(n.push(d)); assert.equal(n.push(d), false); go(1.2); assert.ok(n.push(d)); go(1.2); assert.equal(n.locked, false); n.push(d); go(1.2); assert.equal(n.locked, ev.includes('tilt')); while (!n.locked) { n.push(d); go(1); } assert.equal(n.push(d), false); go(9); assert.equal(n.locked, false); assert.ok(n.push(d));
  n.reset(); n.heat = 0; n.push(d); for (let i = 0; i < 1200; i++) { n.hold(d); n.step(1 / 120); } assert.ok(ev.filter(e => e === 'tilt').length === 2 && n.a === 0, 'a long lean ends by itself');
});

test('every squishy gives, settles back to its own shape, and foam rises slower than gel', () => {
  const rise = i => { const s = new Squish(i.squish); s.press = 1; for (let k = 0; k < 90; k++) s.update(1 / 60); const deep = s.c; assert.ok(deep > 0.12, i.id); s.release(); let half = 0; for (let k = 0; k < 900; k++) { s.update(1 / 60); assert.ok(s.scaleY > 0.2 && s.scaleY < 1.5 && Math.abs(s.x) < 1.2, i.id); if (!half && s.c < deep / 2) half = k; } assert.ok(Math.abs(s.c) < 0.02 && Math.abs(s.x) < 0.02, `${i.id} settles ${s.c} ${s.x}`); return half; };
  const st = STATIONS.find(q => q.id === 'squishy'), T = Object.fromEntries(st.items.map(i => [i.id, rise(i)])); for (const i of STATIONS[0].items) rise(i); assert.ok(T['sq-sleepcat'] > T['sq-berry'] * 3, JSON.stringify(T)); assert.equal(new Set(st.items.map(i => JSON.stringify(i.squish))).size, st.items.length); for (const i of st.items) assert.ok(i.feel, i.id);
});
test('every monster stands clear of its city, and the odds and prizes match', () => {
  const st = STATIONS.find(q => q.id === 'kaiju'); assert.equal(st.items.length, 19); assert.equal(Object.values(st.odds).reduce((a, b) => a + b, 0), 100);
  for (const i of st.items) {
    assert.ok(ITEMS.get(i.id).stomp, i.id); const n = only => buildModel({ ...i, id: `${i.id}:${only}`, opts: { ...i.opts, only } }).group?.children.length ?? 1; assert.ok(n('body') > 0, i.id);
    if (!i.opts?.city) continue; const all = MODELS[i.model](i.opts).length, body = MODELS[i.model]({ ...i.opts, only: 'body' }).length, city = MODELS[i.model]({ ...i.opts, only: 'city' }).length; assert.ok(body > 0 && city > 20 && body + city === all, i.id);
  }
});
test('five parts finish an aircraft, the Hangar and the Shipyard stay separate, and every part draws', () => {
  const m = mem(), st = STATIONS.find(s => s.id === 'flightline'), lakes = STATIONS.find(s => s.id === 'greatlakes'), s = new Store(m), slots = st.build.slots.map(q => q.id); assert.equal(st.items.length, 39); assert.equal(slots.length, 5);
  s.addPart(lakes, 'hull'); for (const a of st.build.models) {
    const all = MODELS.plane(a.opts); for (const q of slots) assert.ok(MODELS.plane({ ...a.opts, only: q }).length > 0, a.id + q); const none = MODELS.plane({ ...a.opts, have: [] }).filter(q => q.m === 'blueprint').length, full = MODELS.plane({ ...a.opts, have: slots }).filter(q => q.m === 'blueprint').length; assert.ok(none > 5 && none <= all.length && full === 0, a.id);
    assert.equal(s.building(st).id, a.id); slots.forEach((q, i) => assert.equal(s.addPart(st, q), i === 4 ? a.id : null));
  }
  assert.equal(s.building(st), null); assert.deepEqual(new Store(m).s.builds.greatlakes, ['hull']); for (const q of STATIONS.filter(q => q.build)) assert.ok(MODELS[q.build.scene.model]({ [q.build.scene.opt]: q.build.models.map(a => a.opts) }).length > MODELS[q.build.scene.model]({}).length, q.id);
});
test('five parts finish a robot, every robot draws in every state, and the bench fills up', () => {
  const m = mem(), st = STATIONS.find(s => s.id === 'robots'), s = new Store(m), slots = st.build.slots.map(q => q.id); assert.equal(st.items.length, 35); assert.equal(slots.length, 5); assert.equal(st.build.models.length, 6);
  for (const i of [...st.items, ...st.build.models].filter(i => i.model === 'robot')) for (const q of slots) assert.ok(MODELS.robot({ ...i.opts, only: q }).length > 1, i.id + q);
  for (const a of st.build.models) { const blue = have => MODELS.robot({ ...a.opts, have }).filter(q => q.m === 'blueprint').length; assert.ok(blue([]) > blue(['legs']) && blue(['legs']) > 5 && blue(slots) === 0, a.id); assert.equal(s.building(st).id, a.id); slots.forEach((q, i) => assert.equal(s.addPart(st, q), i === 4 ? a.id : null)); }
  assert.equal(s.building(st), null); const old = mem(); old.setItem('the-claw.save', JSON.stringify({ v: 1, tickets: 9, items: { 'a-biplane': 1 }, builds: { flightline: ['wings'] } })); const b = new Store(old); assert.deepEqual([b.s.builds.robots, b.s.builds.flightline, b.count('a-biplane')], [[], ['wings'], 1]);
});
test('a save from before the Hangar loads with an empty workbench', () => {
  const s = mem(); s.setItem('the-claw.save', JSON.stringify({ v: 1, tickets: 9, items: { 'k-lizard': 2 }, builds: { greatlakes: ['deck'] } })); const a = new Store(s); assert.deepEqual(a.s.builds.flightline, []); assert.deepEqual(a.s.builds.greatlakes, ['deck']); assert.equal(a.count('k-lizard'), 2); assert.deepEqual(a.s.gasha.flightline, { credit: false, capsule: null });
});
test('every machine stands in one group on the floor, with room around it', () => {
  const all = [...MACHINES, ...STATIONS, PULLTAB, PINBALL, ALLEY].map(m => m.id); assert.deepEqual([...ARCADE].sort(), [...all].sort()); for (const g of GROUPS) assert.ok(g.name && g.how, g.id);
  const x = ARCADE.map(id => SPOTS[id]); for (let i = 1; i < x.length; i++) assert.ok(x[i] - x[i - 1] > 6.99, ARCADE[i]);
});
test('the War Table: each kind has its spots, troops are limited, and a formation pays once', () => {
  const st = mem(), s = new Store(st), w = new WarTable(s), F = ARMY.forms; assert.deepEqual(F.map(f => FORMATIONS[f.form].length), [9, 13, 7, 7]);
  for (const f of F) for (const q of FORMATIONS[f.form]) assert.ok(ARMY.kinds[q.kind], f.id);
  assert.equal(w.fill('line'), 0); assert.equal(w.place('line', 0, 'line'), false); s.collect('c-line'); assert.equal(w.left('line', 'line'), 4); assert.equal(w.place('line', 8, 'line'), false, 'infantry cannot carry the colors');
  assert.equal(w.fill('line'), 4); assert.equal(w.left('line', 'line'), 0); assert.equal(w.left('square', 'line'), 4, 'each formation has its own arrangement'); assert.equal(w.missing('line').find(q => q.kind === 'infantry').minis, 1);
  assert.equal(w.remove('line', 1), 'line'); assert.equal(w.spotFor('line', 'line', 3), 4); assert.equal(w.finish(F[0]), 0); s.collect('c-prussian'); s.collect('c-drum'); w.fill('line'); assert.ok(w.full('line'));
  const t = s.s.tickets; assert.equal(w.finish(F[0]), ARMY.reward); assert.equal(s.s.tickets, t + ARMY.reward); assert.equal(w.finish(F[0]), 0); w.clear('line'); w.fill('line'); assert.equal(w.finish(F[0]), 0); assert.equal(s.count('f-line'), 1);
  assert.deepEqual(new Store(st).s.army.line, s.s.army.line);
});
test('a saved War Table is cleaned: wrong kinds, unknown troops, and more than you own', () => {
  assert.deepEqual(cleanArmy(null, {}), {}); assert.deepEqual(cleanArmy({ nope: ['line'], line: 'x' }, {}), {});
  assert.deepEqual(cleanArmy({ cavalry: ['hussar', 'line', 'ghost', 'hussar', 'hussar', 'hussar', 'drum'] }, { 'c-hussar': 1, 'c-line': 3 }).cavalry, ['hussar', null, null, 'hussar', 'hussar', null, null]);
  const s = new Store(mem()), w = new WarTable(s); s.collect('c-line'); s.collect('c-line'); w.fill('line'); assert.equal(w.men('line').filter(Boolean).length, 8); s.tradeDuplicate('c-line'); assert.equal(w.men('line').filter(Boolean).length, 4);
});
test('every claw prize is solid, falls to the floor, and stays out of the claw while it waits', () => {
  for (const def of MACHINES) for (const id of def.pool) { const cw = new ClawWorld(def), p = cw.addPrize(id, { x: 0.8, y: 3.1, z: -0.4 }); for (let i = 0; i < 360; i++) cw.step(); const t = p.body.translation(); assert.ok(p.body.mass() > 0, id); assert.ok(t.y > -0.1 && t.y < 1.2, `${def.id}: ${id} rests at ${t.y}`); }
  for (const [id, model] of [['saturn', 'planet'], ['robot', 'tinrobot'], ['sq-potato', 'spud'], ['g-spud', 'royalspud'], ['c-crew', 'crew'], ['r-crew', 'mechanics']]) assert.equal(ITEMS.get(id).model, model);
});
test('claw machines hold piles of common prizes, and only one of each rare one', () => {
  for (const d of MACHINES) {
    for (const [id, n] of Object.entries(d.piles)) { assert.ok(d.pool.includes(id), id); assert.ok(n > 1 && ITEMS.get(id).rarity === 'common', id); }
    const seen = new Set(); let twins = 0; for (let s = 0; s < 60; s++) { const r = rng(s), inside = []; while (inside.length < d.stock) inside.push(nextPrize(d, inside, r)); const n = {}; for (const id of inside) { n[id] = (n[id] ?? 0) + 1; seen.add(id); } for (const id in n) assert.ok(n[id] <= most(d, id), id); if (Object.values(n).filter(q => q > 1).length >= 3) twins++; }
    assert.equal(seen.size, d.pool.length); assert.ok(twins > 55, `${d.id}: ${twins} of 60 fills had piles`);
  }
});
test('pinball: the same launch always gives the same ride, and the physics has no luck in it', async () => {
  const { readFile } = await import('node:fs/promises'); for (const f of ['world', 'rules', 'table']) assert.doesNotMatch(await readFile(new URL(`../src/pinball/${f}.js`, import.meta.url), 'utf8'), /Math\.random/);
  const ride = p => { const w = new PinWorld(), out = []; w.serve(); w.launch(p); for (let i = 0; i < 5000; i++) { w.step(); if (w.balls[0]) out.push(w.balls[0].x.toFixed(6)); } return out.join(); }; assert.equal(ride(0.8), ride(0.8)); assert.notEqual(ride(0.8), ride(0.7));
});
test('pinball: every launch from half power up reaches the top, and no ball leaves the table or gets stuck', () => {
  for (let p = 0.5; p <= 1.001; p += 0.05) { const w = new PinWorld(); w.serve(); w.launch(p); let top = 0, t = 0; while (w.balls.length && t < 60000) { w.step(); t++; for (const b of w.balls) { top = Math.max(top, b.y); assert.ok(Math.abs(b.x) < 6.05 && b.y < 15.05, `ball at ${b.x}, ${b.y}`); } } assert.ok(top > 12.3, `power ${p.toFixed(2)} got to ${top.toFixed(1)}`); assert.ok(t < 60000, `power ${p.toFixed(2)} never came down`); }
});
test('pinball: a flipper answers in 60 thousandths of a second, and throws a resting ball to the top of the table', () => {
  const w = new PinWorld(); w.flip('L', true); let n = 0; while (w.flippers[0].a < w.flippers[0].up && n < 500) { w.step(); n++; } assert.ok(n <= 75, `${n} ms`); w.flip('L', false); let best = 0;
  for (let at = 0.5; at < 1.7; at += 0.1) { const q = new PinWorld(), b = q.serve(), f = q.flippers[0]; b.x = f.x + at; b.y = f.y - at * 0.4 + 0.5; for (let i = 0; i < 60; i++) q.step(); q.flip('L', true); let y = 0; for (let i = 0; i < 1200 && q.balls[0]; i++) { q.step(); y = Math.max(y, q.balls[0]?.y ?? 0); } best = Math.max(best, y); } assert.ok(best > 11, `best shot got to ${best.toFixed(1)}`);
});
test('pinball: scoring, the saved ball, the tilt, the sagas, and the final payout', () => {
  const w = new PinWorld(), r = new Rules(w), hit = (type, o = {}) => { w.events.push({ type, x: 0, y: 5, v: 9, ...o }); r.update(0.001); }, P = PINBALL; r.start(); hit('launch'); hit('bumper', { id: 0 }); assert.equal(r.score, P.points.bumper);
  hit('drain'); assert.equal(r.ball, 1, 'the ball was saved'); assert.equal(r.saves, 1); r.saveT = 0; for (const i of [0, 1, 2, 3]) hit('drop', { i }); assert.ok(r.feats.has('drops')); r.update(1.3); assert.ok(r.drops.every(q => !q) && w.drops.every(d => d.up)); for (const i of [0, 1, 2, 3]) hit('hammer', { i }); assert.equal(r.times, 2); r.hot = 0;
  for (const s of P.sagas) { hit('hall'); assert.equal(r.saga.def.id, s.id); const kind = s.on[0]; for (let i = 0; i < s.count; i++) if (kind === 'orbit') { hit('over', { id: 'spinner', dir: 1 }); hit('over', { id: 'orbitTop' }); } else hit(kind, { id: 0, i: i % 4, hard: true }); assert.equal(r.saga, null, s.id); r.hot = 0; } assert.ok(r.feats.has('valhalla'));
  while (!w.hungry) hit('serpent', { hard: true }); assert.equal(r.battle, false); hit('swallow'); assert.ok(r.battle); for (let i = 0; i < P.jackpots; i++) hit('ramp'); hit('serpent', { hard: true }); assert.ok(r.feats.has('jackpot'));
  const kept = JSON.parse(JSON.stringify(r.save())), r2 = new Rules(new PinWorld()); r2.resume(kept); assert.equal(r2.score, r.score); assert.equal(r2.w.balls.length, 1);
  for (let i = 0; i < 3; i++) r2.nudge(3); assert.ok(r2.tilted); const at = r2.score; r2.w.events.push({ type: 'bumper', id: 0, x: 0, y: 0, v: 5 }); r2.update(0.001); assert.equal(r2.score, at, 'a tilted table scores nothing');
  for (let b = r2.ball; b <= P.balls; b++) { r2.saveT = 0; r2.valkyrie = false; r2.w.balls.length = 0; r2.w.events.push({ type: 'drain', x: 0, y: 0 }); r2.update(0.001); r2.update(3); } assert.ok(r2.over); assert.equal(r2.tickets(), P.payout.findLast(p => r2.score >= p.score).tickets);
  assert.deepEqual(P.hoard.map(i => i.feat).sort(), ['combo', 'crew', 'drops', 'hall', 'hammers', 'jackpot', 'lanes', 'ragnarok', 'saga', 'valhalla']); assert.ok(P.payout.every((p, i, a) => !i || (p.score > a[i - 1].score && p.tickets > a[i - 1].tickets)));
});
test('every cute history figure has a line to say, and its ink outline cannot be touched', async () => {
  const st = STATIONS.find(s => s.id === 'cuties'); assert.equal(st.items.length, 24); assert.equal(new Set(st.items.map(i => i.gag)).size, 24);
  for (const i of st.items) { assert.ok(i.gag.length <= 20, i.id); const { CHIBI } = await import('../src/render/chibi.js'), parts = CHIBI[i.model](i.opts); assert.ok(parts.some(q => q.m === 'ink'), i.id); assert.ok(parts.every(q => q.m !== 'ink' || q.hit === false), i.id); }
});
test('the game draws fast in play and rests when nobody touches it', async () => {
  const { Pace } = await import('../src/core/pace.js'), count = (hz, from, play, cool = false) => { const p = new Pace(); p.cool = cool; p.wake(0); let n = 0; for (let i = 0; i < hz * 10; i++) if (p.due(from + i * 1000 / hz, play)) n++; return n / 10; };
  const near = (a, b) => assert.ok(Math.abs(a - b) <= 1.5, `${a} is not near ${b}`);
  for (const hz of [60, 120]) { near(count(hz, 0, 'reflex'), 60); near(count(hz, 0, 'busy'), 60); near(count(hz, 2000, null), 30); near(count(hz, 60000, null), 15); near(count(hz, 0, 'busy', true), 30); near(count(hz, 0, 'reflex', true), 60); }
  near(count(90, 0, 'reflex'), 90); near(count(90, 0, 'busy'), 45);
});
test('capsules at rest stop costing work, and wake up for the crank', () => {
  let r = 7; const d = new Dispenser(STATIONS[0], () => (r = r * 16807 % 2147483647) / 2147483647); for (let i = 0; i < 1200 && d.still <= 40; i++) d.update(1 / 60); assert.ok(d.still > 40, 'the capsules never came to rest');
  d.unlocked = true; let got = null; for (let i = 0; i < 700 && !got; i++) { if (d.unlocked) d.turn(0.12); got = d.update(1 / 60); } assert.equal(got, 'landed');
});
test('tickets from new finds, sales, collection marks, the daily visit, and the carpet', async () => {
  const { BONUS } = await import('../src/data/bonuses.js'), { COLLECTIONS } = await import('../src/data/catalog.js'), m = mem(), s = new Store(m), st = STATIONS[0], id = st.items.find(i => i.rarity === 'common').id;
  assert.equal(s.daily(), 0, 'a new game already has its tickets'); assert.equal(s.daily('2030-01-02'), BONUS.daily); assert.equal(s.daily('2030-01-02'), 0); let t = s.s.tickets; assert.equal(t, 15 + BONUS.daily);
  assert.deepEqual(s.discover(id), { isNew: true, tickets: RARITY.common.find }); assert.equal(s.sellDuplicate(id), 0, 'the last one is not for sale'); assert.deepEqual(s.discover(id), { isNew: false, tickets: 0 }); assert.equal(s.sellDuplicate(id), RARITY.common.sell); assert.equal(s.count(id), 1); assert.equal(s.s.tickets, t += RARITY.common.find + RARITY.common.sell);
  assert.deepEqual(s.payMarks(), []); for (const i of st.items.slice(0, Math.ceil(st.items.length / 2))) s.s.items[i.id] = 1; assert.equal(s.payMarks().length, 2); assert.equal(s.payMarks().length, 0); assert.equal(s.s.tickets, t += 25); for (const i of st.items) s.s.items[i.id] = 1; assert.deepEqual(s.payMarks().map(q => q.tickets), [20, 40]); t += 60;
  for (let i = 0; i < 30; i++) s.played('kaiju'); assert.equal(s.s.floor.length, BONUS.floor.max); assert.deepEqual(new Store(m).s.floor, s.s.floor); assert.equal(s.pickUp(0), 3); assert.equal(s.pickUp(), 12); assert.equal(s.pickUp(), 0); assert.equal(s.s.tickets, t + 15);
  // No machine may cost less than its extras sell for, or a player could print tickets.
  for (const q of STATIONS) { let v = 0; for (const [r, o] of Object.entries(q.odds)) v += o / 100 * RARITY[r].sell; assert.ok(v < q.cost, q.id); }
  const old = mem(); old.setItem('the-claw.save', JSON.stringify({ v: 1, tickets: 9, items: Object.fromEntries(COLLECTIONS[0].items.map(i => [i, 1])), floor: ['nowhere', 'kaiju'] })); const b = new Store(old); assert.equal(b.daily(), BONUS.daily); assert.equal(b.payMarks().length, 4); assert.deepEqual(b.s.floor, ['kaiju']);
});
test('everyone at the Tournament Arc has something of their own to yell', () => {
  const st = STATIONS.find(s => s.id === 'arc'); assert.equal(st.items.length, 44); assert.equal(new Set(st.items.map(i => i.gag)).size, 44);
  for (const i of st.items) { assert.ok(i.voice === 'charge' && i.gag.length <= 24, i.id); assert.ok(i.text.length <= 70, i.id); assert.ok(!/goku|vegeta|piccolo|\bbuu\b|\bkuu\b|\bduu\b|dabura|gomah|glorio|shenron|majin|saiyan|saiba|gotenks|gogeta|cabba|frost\b(?! star)|frieza|zamasu|\bkai\b|bjorn|sten\b/i.test(i.name + i.gag + i.text), i.id); }
});
test('Do Not Open: every incident can be finished, pays once, and copies no licensed names', async () => {
  const { CASES, fileReport, foundIn } = await import('../src/cases/files.js'), m = mem(), s = new Store(m), st = STATIONS.find(q => q.id === 'lab'); assert.equal(st.items.length, 36); assert.equal(new Set(st.items.map(i => i.gag)).size, 36);
  assert.equal(CASES.files.length, 4); const all = CASES.files.flatMap(f => f.clues); assert.equal(new Set(all).size, 20); for (const c of all) assert.ok(['common', 'uncommon'].includes(st.items.find(i => i.id === c).rarity), c);
  for (const i of st.items) { assert.ok(i.gag.length <= 24 && i.text.length <= 70, i.id); assert.ok(!/umbrella|raccoon|wesker|nemesis|tyrant|licker|leon|virus|herb/i.test(i.name + i.text), i.id); }
  const f = CASES.files[0], t = s.s.tickets; f.clues.slice(1).forEach(c => s.collect(c)); assert.equal(fileReport(s, f), 0, 'filed with a clue missing'); s.collect(f.clues[0]); assert.ok(foundIn(s, f).every(Boolean)); assert.equal(fileReport(s, f), 15); assert.equal(fileReport(s, f), 0); assert.equal(s.s.tickets, t + 15); assert.equal(new Store(m).count(f.id), 1);
});
test('Zen Mode: plays are free, nothing is kept, and the regular prices come back', async () => {
  const m = mem(), s = new Store(m), t = s.s.tickets; s.setZen(true); assert.equal(s.spend(999), true); assert.equal(s.s.tickets, t); assert.equal(s.topUp(99), 0); const id = STATIONS[0].items[0].id; s.discover(id, true); s.win(id, 5, true); for (let i = 0; i < 9; i++) s.played('dumpling'); s.s.pull.ticket = { ...printTicket(PULLTAB.designs[0].id), free: true, open: [true, true, true] }; assert.equal(s.finishTicket().free, true); assert.equal(s.s.tickets, t); assert.deepEqual(s.s.items, {}); assert.equal(s.s.floor.length, 0); { const { AlleyRules } = await import('../src/alley/rules.js'), a = new AlleyRules(); a.start(true); a.score = 900; assert.equal(a.tickets(), 0); assert.equal(AlleyRules.clean(a.save()).free, true); } s.discover(id); assert.ok(s.s.tickets > t, 'a paid play must still count in Zen'); assert.equal(new Store(m).s.zen, true, 'Zen was not saved');
  const n = s.s.tickets; s.s.pinball.game = { calm: true, score: 5 }; s.setZen(false); assert.equal(s.s.pinball.game, null, 'an endless game came along'); assert.equal(s.spend(1), true); assert.equal(s.s.tickets, n - 1); assert.equal(s.spend(9999), false);
  const old = mem(); old.setItem('the-claw.save', JSON.stringify({ v: 1, tickets: 7, items: {} })); assert.equal(new Store(old).s.zen, false); assert.equal(new Store(old).s.settings.music, true);
});
test('Zen Mode: pushes still move the prizes the same way, and the machine never locks', async () => {
  const { Nudge } = await import('../src/claw/nudge.js'), run = calm => { const n = new Nudge(), path = []; n.calm = calm; n.push({ x: 1, z: 0 }); for (let i = 0; i < 200; i++) { n.step(1 / 120); path.push(n.gravity(18)); } return { n, path }; }, a = run(false), b = run(true); assert.deepEqual(a.path, b.path); assert.ok(a.n.heat > 0); assert.equal(b.n.heat, 0);
  for (let k = 0; k < 12; k++) { assert.ok(b.n.push({ x: 1, z: 0 })); for (let i = 0; i < 400 && b.n.active; i++) b.n.step(1 / 120); } assert.equal(b.n.locked, false);
});
test('pinball: the crew fills the ship once each, earns one extra ball, and Valhalla pays every big shot', () => {
  const P = PINBALL, r = new Rules(new PinWorld()), hit = (type, o = {}) => { r.w.events.push({ type, x: 0, y: 5, v: 9, hard: true, ...o }); r.update(0.001); }, orbit = side => { hit('over', side === 'L' ? { id: 'spinner', dir: 1 } : { id: 'orbitR', dir: 1 }); hit('over', { id: 'orbitTop' }); };
  r.start(); hit('ramp'); hit('ramp'); assert.equal(r.crew.filter(Boolean).length, 1); orbit('L'); orbit('R'); hit('hall'); assert.equal(r.voyages, 0); hit('serpent'); assert.equal(r.voyages, 1); assert.ok(r.feats.has('crew')); assert.equal(r.extra, 1); assert.ok(r.crew.every(q => !q));
  r.saveT = 0; r.w.balls.length = 0; hit('drain'); r.update(3); assert.equal(r.ball, 1, 'the extra ball did not come'); assert.equal(r.extra, 0);
  r.feast = P.feastTime; const at = r.score; r.combo = 0; hit('ramp'); assert.ok(r.score - at >= P.points.ramp + P.points.feast); r.saveT = 0; r.w.balls.length = 0; hit('drain'); assert.equal(r.bonus, null, 'Valhalla lost a ball'); r.fresh = false; r.update(P.feastTime + 1); assert.equal(r.feast, 0);
});
test('pinball: a hungry serpent swallows one ball and spits out three', () => {
  const w = new PinWorld(), b = w.serve(); w.hungry = true; b.x = -0.55; b.y = 5.5; b.vy = 14; const seen = []; for (let i = 0; i < 4500; i++) { w.step(); seen.push(...w.events.map(e => e.type)); w.events = []; } assert.equal(seen.filter(t => t === 'swallow').length, 1); assert.equal(seen.filter(t => t === 'spit').length, 3); assert.equal(w.hungry, false); assert.equal(w.belly, null);
});
test('pinball: both ramps can be climbed, a slow ball rolls back, and the hall lets go', () => {
  for (const [id, x, y, vx, vy] of [['ramp', 1.52, 6.2, 0, 24], ['hall', -2.4, 8.2, -4, 24]]) for (const k of [1, 0.35]) { const w = new PinWorld(), b = w.serve(); Object.assign(b, { x, y, vx: vx * k, vy: vy * k }); const seen = []; for (let i = 0; i < 6000 && !seen.includes('rampOut') && !seen.includes('rampBack'); i++) { w.step(); seen.push(...w.events.map(e => e.type)); w.events = []; } assert.deepEqual([seen.includes(id), seen.includes('rampOut')], [k === 1, k === 1], `${id} at ${k}: ${seen}`); }
});
test('Zen pinball: every ball comes back, sagas have no clock, and the table never tilts', async () => {
  const { Rules } = await import('../src/pinball/rules.js'), { PinWorld } = await import('../src/pinball/world.js'), w = new PinWorld(), r = new Rules(w); r.start(true); r.saga = { def: { name: 'x', on: [], count: 2, time: 9 }, have: 0, t: 9 }; r.fresh = false;
  for (let i = 0; i < 9; i++) { w.balls.length = 0; w.events.push({ type: 'drain' }); r.update(1 / 60); assert.equal(w.balls.length, 1); assert.equal(r.over, false); } for (let i = 0; i < 1200; i++) r.update(1 / 60); assert.equal(r.saga.t, 9); for (let i = 0; i < 9; i++) r.nudge(1); assert.equal(r.tilted, false);
  // More than one ball: the extras drain away and the battle ends.
  r.battle = true; w.balls.length = 0; w.serve(); w.serve(); w.events.push({ type: 'drain' }); r.update(1 / 60); assert.equal(r.battle, true); w.balls.pop(); w.events.push({ type: 'drain' }); r.update(1 / 60); assert.equal(r.battle, false); assert.equal(w.balls.length, 1);
  const kept = r.save(), q = new Rules(new PinWorld()); q.resume(kept); assert.equal(q.calm, true); q.start(); assert.equal(q.calm, false); assert.equal(kept.calm, true);
});

test('alley: the same roll always ends in the same place, and the lane has no luck in it', async () => {
  const { readFile } = await import('node:fs/promises'); for (const f of ['world', 'rules', 'lane']) assert.doesNotMatch(await readFile(new URL(`../src/alley/${f}.js`, import.meta.url), 'utf8'), /Math\.random/);
  const shots = Array.from({ length: 12 }, (_, i) => ({ x: Math.sin(i * 2.1), turn: Math.cos(i * 1.7) * 0.5, power: i / 11 })), run = () => { const w = new AlleyWorld(); return shots.map(s => w.outcome(s)).join(); }; assert.equal(run(), run());
});
test('alley: a person can reach every cup, both sides are equal, and no ball gets stuck or lost', () => {
  const w = new AlleyWorld(), got = {}, ends = new Set([...CUPS.map(c => c.id), 'gutter', 'short']); let slow = 0, n = 0;
  for (const x of [-0.95, -0.9, -0.5, 0, 0.5, 0.9, 0.95]) for (const turn of [-0.4, 0, 0.4]) for (let i = 0; i <= 14; i++) { const e = w.outcome({ x, turn, power: i / 14 }); assert.ok(ends.has(e), e); got[e] = (got[e] ?? 0) + 1; n++; if (w.t > 7) slow++; }
  for (const c of CUPS) assert.ok(got[c.id] >= 3, `${c.id} came up ${got[c.id] ?? 0} times`); assert.ok(slow <= n * 0.01, `${slow} of ${n} balls took too long`); assert.ok(Math.max(got['100L'], got['100R']) <= Math.min(got['100L'], got['100R']) * 1.6 + 2, `${got['100L']} on the left and ${got['100R']} on the right`);
});
// Draws a swipe with a slant in degrees and a bow as a share of its length.
const drawn = (deg, bow, L) => Array.from({ length: 12 }, (_, i) => { const k = i / 11, a = deg * Math.PI / 180, o = 4 * bow * L * k * (1 - k); return [400 + Math.sin(a) * k * L + Math.cos(a) * o, 380 - Math.cos(a) * k * L + Math.sin(a) * o]; });
test('alley: a nearly straight swipe finds more than the 20, and power picks the ring', () => {
  const w = new AlleyWorld(), n = {}; let all = 0; for (const deg of [-5, -3, 0, 3, 5]) for (const x of [-0.06, 0.06]) for (let i = 0; i < 20; i++) { const p = i / 19, e = w.outcome({ ...launch({ x, ...readSwipe(drawn(deg, 0.02, 60 + p * 180)) }), power: p, ahead: p * 1.1 }); n[e] = (n[e] ?? 0) + 1; all++; }
  for (const id of ['30', '40', '50']) assert.ok(n[id] > all * 0.12, `${id}: ${n[id]} of ${all}`); assert.ok((n['20'] ?? 0) < all * 0.25, `20: ${n['20']} of ${all}`); assert.equal(w.outcome({ x: 0, turn: 0, power: 0.1 }), '30'); assert.equal(w.outcome({ x: 0, turn: 0, power: 0.5 }), '40'); assert.equal(w.outcome({ x: 0, turn: 0, power: 1 }), '50');
});
test('alley: a slanted swipe aims, a curved swipe spins, and the guide tells the truth', () => {
  assert.deepEqual(readSwipe(drawn(0, 0, 200)), { turn: 0, spin: 0 }); assert.ok(readSwipe(drawn(20, 0, 200)).turn > 0.2); assert.equal(readSwipe(drawn(0, 0.03, 200)).spin, 0, 'a shaky thumb spun the ball'); const l = readSwipe(drawn(0, -0.14, 200)), r = readSwipe(drawn(0, 0.14, 200)); assert.ok(l.spin > 0.5 && Math.abs(l.spin + r.spin) < 1e-6, JSON.stringify([l, r]));
  const w = new AlleyWorld(); for (const shot of [{ x: 0, turn: 0.4, spin: 0 }, { x: 0.2, turn: -0.4, spin: 0.8 }, { x: -0.3, turn: 0.3, spin: -1 }]) { const q = { ...shot, power: 0.5 }, to = path(q).at(-1); w.roll(q); let x = 0; while (w.ball && w.ball.translation().z > to.z) { x = w.ball.translation().x; w.step(); } assert.ok(Math.abs(x - to.x) < 0.09, `the guide said ${to.x} and the ball went to ${x}`); w.clear(); w.events = []; }
});
test('alley: the lit ring doubles, the last ball doubles again, and a full band pays once', () => {
  const r = new AlleyRules(), feats = () => r.notes.filter(n => n.type === 'feat').map(n => n.id); r.start(); assert.equal(ALLEY.lit.length, ALLEY.balls); for (const ring of ALLEY.band.map(b => b.ring)) assert.ok(ALLEY.lit.includes(ring), `${ring} is never lit, so its player could not be won`);
  r.land('20'); assert.equal(r.score, 40); r.land('20'); assert.equal(r.score, 60); r.land('40'); assert.equal(r.score, 140); r.land('50'); assert.equal(r.score, 240); r.land('30'); assert.equal(r.score, 300); r.land('100L'); assert.equal(r.score, 300 + 200 + ALLEY.full); r.land('100R'); assert.equal(r.score, 800); assert.ok(feats().includes('crossroads') && feats().includes('band') && feats().includes('lit100'));
  r.land('gutter'); assert.equal(r.score, 810); assert.equal(r.last, true); assert.equal(r.worth('100'), 400); r.land('100L'); assert.equal(r.score, 1210); assert.equal(r.over, true); assert.equal(r.tickets(), alleyTickets(1210)); assert.ok(feats().includes('legend')); const was = r.score; r.land('100L'); assert.equal(r.score, was, 'a tenth ball counted');
  r.start(); for (let i = 0; i < 3; i++) r.land('gutter'); assert.deepEqual(feats(), ['gutters']); assert.ok(ALLEY.payout.every((p, i, a) => !i || p.score > a[i - 1].score && p.tickets > a[i - 1].tickets) && alleyTickets(0) >= ALLEY.cost);
});
test('alley: a game waits in the save, and a damaged one is dropped', () => {
  const r = new AlleyRules(); r.start(); r.land('20'); r.land('100R'); const kept = r.save(), q = new AlleyRules(); q.resume(AlleyRules.clean(JSON.parse(JSON.stringify(kept)))); assert.deepEqual(q.save(), kept); assert.equal(q.over, false);
  for (const bad of [null, 5, {}, { ball: 99, score: 1 }, { ball: 2.5, score: 1 }, { ball: 2, score: 'x' }]) assert.equal(AlleyRules.clean(bad), null); assert.deepEqual(AlleyRules.clean({ ball: 2, score: 10, band: ['bass', 'bass', 'nobody'] }).band, ['bass']);
  const old = Store.migrate({ tickets: 9 }); assert.deepEqual(old.alley, { best: 0, games: 0, game: null });
});

test('the token exchange leaves things on display alone', () => {
  const s = new Store(mem()); s.collect('d-pork'); assert.equal(s.canTrade('d-pork'), false); s.collect('d-pork'); assert.equal(s.canTrade('d-pork'), true);
  s.update(q => { q.room = cleanRoom({ [DISPLAYS[0].id]: [{ id: 'd-pork' }, { id: 'd-pork' }] }, q.items); }); assert.equal(s.canTrade('d-pork'), false, 'both are on a shelf'); s.collect('d-pork'); assert.equal(s.canTrade('d-pork'), true);
});
test('alley: a swipe that carries the ball does not break the lane', () => {
  const w = new AlleyWorld(); w.warm(); assert.equal(w.ball, null); assert.equal(w.events.length, 0); const got = new Set(); for (const x of [-0.92, 0, 0.92]) for (let i = 1; i <= 20; i++) got.add(w.outcome({ x, turn: 0, power: i / 20, ahead: i / 20 * 1.1 })); for (const c of CUPS) assert.ok(got.has(c.id), `${c.id} is out of reach of a swipe`);
});
