import * as THREE from 'three';
import { BONUS } from './data/bonuses.js';
import { FloorTickets } from './render/floorTickets.js';
import { Pace } from './core/pace.js';
import { Input } from './core/input.js';
import { Audio } from './core/audio.js';
import { Store } from './core/store.js';
import { nextPrize, STOCKED } from './claw/stock.js';
import { PinWorld } from './pinball/world.js';
import { Rules } from './pinball/rules.js';
import { pinballMode } from './pinball/pinballMode.js';
import { PinballView } from './render/pinballView.js';
import { AlleyWorld } from './alley/world.js';
import { AlleyRules } from './alley/rules.js';
import { exchangeMode } from './tokens/exchangeMode.js';
import { alleyMode } from './alley/alleyMode.js';
import { AlleyView } from './render/alleyView.js';
import { casesMode } from './cases/casesMode.js';
import { armyMode } from './army/armyMode.js';
import { ITEMS, COLLECTIONS, MACHINES, STATIONS, PULLTAB, PINBALL, ALLEY, GROUPS, ARCADE, SPOTS, buildTab } from './data/catalog.js';
import { RARITY, RARITY_ORDER } from './data/rarity.js';
import { ready, ClawWorld, STEP } from './claw/world.js';
import { ClawController } from './claw/controller.js';
import { Dispenser } from './gasha/dispenser.js';
import { draw, drawPart } from './gasha/draw.js';
import { View } from './render/view.js';
import { ClawView, FLOOR } from './render/clawView.js';
import { DispenserView, CRANK } from './render/dispenserView.js';
import { CounterView } from './render/counterView.js';
import { LiveTicket } from './render/ticket.js';
import { printTicket } from './pulltab/print.js';
import { averageReturn, ticketId } from './data/pulltabs.js';
import { ROUNDS, GOALS, AGAIN } from './data/challenges.js';
import { Challenges, CHALLENGES } from './challenge/goals.js';
import { Round, roundLayout } from './challenge/round.js';
import { Shelves } from './room/shelves.js';
import { roomModes } from './room/roomMode.js';
import { Museum } from './render/museum.js';
import { moveFocus } from './ui/nav.js';

const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), pick = a => a[Math.floor(Math.random() * a.length)];
const spotX = id => SPOTS[id], MID = spotX(ARCADE.at(-1)) / 2, REACH = Math.max(0, MID - 14); // Where the claw machines and gashapon stations stand.
const MISS = ['The claw returns empty. The goose saw everything.', 'So close. The claw has filed a report.', 'Nothing this time. The prizes are talking.', 'The claw needs a moment.', 'Management calls that a practice run.'];
const WIN = ['A fine addition to the collection.', 'Cleared for display.', 'The empire expands.', 'Superior craftsmanship.'];

async function start() {
  await Promise.all([ready(), ...['40px Shrikhand', '700 20px Rubik'].map(f => document.fonts.load(f).catch(() => {}))]);
  let storage = null; try { storage = window.localStorage; } catch { /* private mode */ }
  const store = new Store(storage), input = new Input(), audio = new Audio(), view = new View($('gl')), stage = view.stage;
  const bays = MACHINES.map(def => { const cw = new ClawWorld(def), view = new ClawView(cw); const x = view.root.position.x = spotX(def.id); return { def, cw, ctl: new ClawController(cw), view, x }; });
  // The machine being played. use() switches it.
  let def, cw, ctl, bay; const use = b => { bay = b; ({ def, cw, ctl } = b); };
  const stalls = STATIONS.map(station => { const disp = new Dispenser(station), view = new DispenserView(disp); const x = view.root.position.x = spotX(station.id); return { station, disp, view, x }; });
  let station, disp, stall; const useStall = q => { stall = q; ({ station, disp } = q); }; useStall(stalls[0]);
  // The claw round being played, if any. While it is on, the machine holds the round's prizes, not its own.
  let round = null; const challenges = new Challenges(store);
  const held = () => store.s.gasha[station.id];
  const counter = { view: new CounterView(), x: spotX(PULLTAB.id) }; counter.view.root.position.x = counter.x; view.scene.add(counter.view.root); const hang = () => counter.view.hang(view, store.s.frames); if (store.s.frames.length) hang();
  const pinWorld = new PinWorld(), pinRules = new Rules(pinWorld), pin = { view: new PinballView(pinWorld, pinRules), x: spotX(PINBALL.id) }; pin.view.root.position.x = pin.x; view.scene.add(pin.view.root);
  const laneWorld = new AlleyWorld(), laneRules = new AlleyRules(), lane = { view: new AlleyView(laneWorld, laneRules), x: spotX(ALLEY.id) }; lane.view.root.position.x = lane.x; view.scene.add(lane.view.root);
  view.scene.add(...bays.map(b => b.view.root), ...stalls.map(q => q.view.root));

  // ---- Stock the claw machine ----
  const spawn = () => { cw.addPrize(nextPrize(def, cw.prizes.map(p => p.id)), ...cw.dropSpot(Math.random)); };
  const saveLayout = () => round || store.update(s => { s.claw.layouts[def.id] = cw.layout(); });
  function restack() { while (cw.prizes.length) cw.removePrize(cw.prizes[0]); while (cw.prizes.length < def.stock) { spawn(); runOn(50); } runOn(240); sweepLost(); }
  // Runs the machine ahead and returns whatever went down the chute.
  const runOn = n => { const out = []; while (n-- > 0) for (const p of cw.step() ?? []) { out.push(p.id); cw.removePrize(p); } return out; };
  // A prize lost through a wall is replaced. One in the chute is not lost. It is on its way to the player.
  function sweepLost() { const lost = []; for (const p of [...cw.prizes]) { const t = p.body.translation(); if ((t.y < -0.5 && !cw.overHole(t)) || t.y < -4 || Math.abs(t.x) > def.width / 2 + 0.3 || Math.abs(t.z) > def.depth / 2 + 0.3 || !(t.y < 9)) { lost.push(p.id); cw.removePrize(p); } } return lost; }
  // Swaps the machine's prizes for a round's, and back again from the save.
  const park = () => { while (cw.prizes.length) cw.removePrize(cw.prizes[0]); cw.target = { ...cw.home }; ctl.vel.x = ctl.vel.z = 0; cw.nudge.reset(); cw.world.gravity = cw.nudge.gravity(18); };
  function startRound(d) { const b = bays.find(q => q.def.id === d.machine); use(b); saveLayout(); round = new Round(d); park(); cw.loadLayout(roundLayout(def, d)); for (let i = 0; i < 60; i++) cw.step(); }
  function endRound() { if (!round) return; round = null; park(); cw.loadLayout(store.s.claw.layouts[def.id]); landed(runOn(60)); sweepLost(); while (cw.prizes.length < def.stock) spawn(); runOn(200); saveLayout(); }
  // Prizes that were still falling when the game closed. They are paid out here, and home mentions them.
  const late = [], landed = ids => { if (store.s.zen) return; for (const id of ids) { store.win(id, RARITY[ITEMS.get(id).rarity].tickets); store.update(s => { s.stats.wins++; }); late.push(ITEMS.get(id).name); } };
  for (const b of [...bays].reverse()) {
    use(b); const saved = store.s.claw.stocked === STOCKED ? store.s.claw.layouts[def.id] : null;
    if (saved?.length) { cw.loadLayout(saved); landed(runOn(120)); sweepLost(); while (cw.prizes.length < def.stock) { spawn(); runOn(60); } } else restack();
    saveLayout();
  }
  store.update(s => { s.claw.stocked = STOCKED; });
  for (const q of stalls) { const g = store.s.gasha[q.station.id]; if (g.capsule) q.disp.restore(g.capsule.color); if (g.credit) q.disp.unlocked = true; }

  // ---- Small UI helpers ----
  const floor = new FloorTickets(view.scene), pace = new Pace(); let mode = null, time = 0, toastT; const pressed = b => { b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 120); };
  const toast = (msg, ms = 2600) => { $('toast').textContent = msg; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), ms); };
  let lastTix; const purse = s => { $('tix').textContent = s.tickets; $('tok').textContent = s.tokens; if (lastTix != null && s.tickets > lastTix) { const p = $('purse'); p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); } lastTix = s.tickets; $('homeCount').textContent = `${Object.keys(s.items).length} of ${ITEMS.size}`; const n = challenges.waiting.length; $('homeReady').hidden = !n; $('homeReady').textContent = `${n} done`; };
  store.listeners.add(purse); purse(store.s);
  const keyName = { confirm: ['A', 'Space'], back: ['B', 'Esc'], x: ['X', 'C'], y: ['Y', 'V'], move: ['Stick', 'Arrows'], push: ['LB RB LT RT', 'Q E R F'], turn: ['R stick', 'Q / E'], flip: ['LB RB', '← →'], launch: ['A', 'Space'], aim: ['Stick', 'Arrows'], angle: ['LB RB', 'Q E'], spin: ['LT RT', 'R F'] };
  const hint = (el, list) => { el.replaceChildren(...list.flatMap(([k, t]) => { const b = document.createElement('kbd'); b.textContent = keyName[k][input.device === 'pad' ? 0 : 1]; return [b, ' ' + t]; })); };
  const btn = (label, fn, cls = '') => { const b = document.createElement('button'); b.textContent = label; b.className = cls; b.onclick = () => { audio.press(); fn(); }; return b; };
  const setTag = (el, item) => { el.textContent = RARITY[item.rarity].name; el.style.color = RARITY[item.rarity].color; };
  const root = $('ui');
  // One card on the home screen for each machine, in floor order.
  // One panel for each type of game, with its machines inside.
  const spotButton = id => { const m = [...MACHINES, ...STATIONS, PULLTAB, PINBALL, ALLEY].find(q => q.id === id), b = document.createElement('button'), t = document.createElement('b'), u = document.createElement('span'); b.className = 'big'; b.dataset.go = id; b.style.setProperty('--a', m.card[0]); b.style.setProperty('--b2', m.card[1]); t.textContent = m.short; u.dataset.cost = m.cost; b.append(t, u); return b; };
  $('spots').replaceChildren(...GROUPS.map(g => { const box = document.createElement('div'), h = document.createElement('h2'), how = document.createElement('span'), row = document.createElement('div'); box.className = g.ids.length > 1 ? 'group' : 'group solo'; box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', h.id = `grp-${g.id}`); box.style.setProperty('--n', g.ids.length); how.textContent = g.how; h.append(g.name, ' ', how); row.append(...g.ids.map(spotButton)); box.append(h, row); return box; }));

  // Zen Mode: free plays, no clocks, no tilt, evening light, and soft music. What you win is only for looking at.
  const ZEN = 'Zen play. Just for fun.';
  const fee = n => store.s.zen ? 'Free' : `${n} ticket${n > 1 ? 's' : ''}`;
  const setMood = () => { const z = store.s.zen; root.classList.toggle('zen', z); view.evening = z ? 1 : 0; for (const b of bays) { b.cw.nudge.calm = z; if (z) { b.cw.nudge.heat = 0; b.cw.nudge.locked = false; } } $('homeZen').setAttribute('aria-pressed', z); $('homeZen').textContent = z ? 'Zen: on' : 'Zen'; document.querySelector('[data-go=challenges]').hidden = z; for (const u of document.querySelectorAll('#spots [data-cost]')) u.textContent = fee(+u.dataset.cost); };
  const toggleZen = () => { store.setZen(!store.s.zen); if (!store.s.zen && pinRules.calm) { pinRules.over = true; pinWorld.balls.length = 0; } setMood(); toast(store.s.zen ? 'Zen Mode. Plays are free. Nothing is kept.' : 'Back to the regular arcade.', 3200); };
  $('homeZen').onclick = () => { audio.chime(1); toggleZen(); };

  // A model under construction, one loose part of it, and the place where every finished one goes.
  const partial = (st, m) => { const have = store.s.builds[st.id]; return { ...ITEMS.get(m.id), id: [m.id, ...have].join('+'), opts: { ...m.opts, have } }; };
  const loosePart = (m, slot) => ({ id: `${m.id}:${slot.id}`, name: slot.name, text: slot.text, model: m.model, opts: { ...m.opts, only: slot.id }, rarity: 'uncommon' });
  const sceneOf = st => { const got = st.build.models.filter(m => store.count(m.id)), { model, opt } = st.build.scene; return { id: `${model}:${got.map(m => m.id)}`, model, opts: { [opt]: got.map(m => m.opts) }, rarity: 'legendary', tilt: 0.3, n: got.length }; };

  function go(name, arg) {
    const from = mode; pace.wake(performance.now()); mode?.exit?.(); $('toast').classList.remove('on'); $('shout').className = ''; if (mode) $(mode.id).classList.remove('on'); mode = MODES[name]; $(mode.id).classList.add('on'); root.classList.toggle('nav', input.device !== 'touch'); document.activeElement?.blur?.(); mode.enter?.(arg, from?.name); if (mode.menu && input.device !== 'touch' && !$(mode.id).contains(document.activeElement)) (name === 'collection' ? $('grid').querySelector('.sel')?.focus() : moveFocus($(mode.id), 'down'));
  }
  input.onDevice = d => { root.className = `dev-${d}`; root.classList.toggle('nav', d !== 'touch'); mode?.hints?.(); if (d !== 'touch' && mode?.menu && !$(mode.id).contains(document.activeElement)) moveFocus($(mode.id), 'down'); };
  root.className = `dev-${input.device}`;
  input.onAction = (a, repeat) => {
    audio.wake(); if (mode.menu) {
      if (['up', 'down', 'left', 'right'].includes(a)) { const f = document.activeElement; if (f?.type === 'range' && (a === 'left' || a === 'right')) { if (input.device === 'pad') { f.value = +f.value + (a === 'left' ? -10 : 10); f.dispatchEvent(new Event('input')); } return; } if (moveFocus($(mode.id), a)) audio.ui(); return; }
      if (a === 'confirm' && !repeat) { const f = document.activeElement; if ($(mode.id).contains(f) && f.tagName === 'BUTTON') { f.click(); return; } }
    }
    if (!repeat || mode.repeats) mode.action?.(a);
  };

  // ---- Modes ----
  const home = { name: 'home', id: 'home', menu: true, world: true, focus: 'claw',
    enter() {
      this.tap = null; this.frame(); this.litter(); const news = [], day = store.daily(), marks = store.payMarks(), n = store.s.zen ? this.told ?? 0 : challenges.waiting.length; if (late.length) news.push(`Landed late: ${late.splice(0).join(', ')}`);
      if (marks.length === 1) news.push(`${marks[0].label} of ${marks[0].name}: +${marks[0].tickets}`); else if (marks.length) news.push(`${marks.length} collection goals: +${marks.reduce((a, m) => a + m.tickets, 0)}`);
      if (day) news.push(`Daily tickets: +${day}`);
      // A finished challenge shows on the Challenges button, so it needs no words here.
      this.told = n; if (news.length) { toast(news.slice(0, 2).join('\n'), 1800 + news.length * 600); if (day || marks.length) audio.coin(); }
    },
    // Dropped tickets: tap a strip, or press the button for all of them.
    litter() { const n = store.s.floor.length; floor.show(store.s.floor); $('homeFloor').hidden = !n; $('homeFloor').textContent = `Pick up ${n * BONUS.floor.tickets}`; },
    pick(i) { const n = store.pickUp(i); if (!n) return; audio.coin(); input.rumble(30, 0.4); this.litter(); toast(`+${n} tickets. Finders keepers.`, 1800); },
    // Tap a strip to pick it up, or tap a machine to play it.
    down(e) { this.tap = null; let best = -1, d = 30; if (floor.root.visible) store.s.floor.forEach((_, i) => { const [x, y] = view.project(floor.strips[i].position), q = Math.hypot(x - e.clientX, y - e.clientY); if (q < d) { d = q; best = i; } }); if (best >= 0) this.pick(best); else this.tap = [e.clientX, e.clientY]; },
    move(e) { if (this.tap && Math.hypot(e.clientX - this.tap[0], e.clientY - this.tap[1]) > 12) this.tap = null; },
    up(e) { const t = this.tap; this.tap = null; if (!t || e.type === 'pointercancel') return; const id = this.at(...t); if (id) document.querySelector(`#spots [data-go="${id}"]`)?.click(); },
    // The machine at a point on the screen.
    at(x, y) { return ARCADE.find(id => { const big = bays.some(b => b.def.id === id), w = big ? 3.4 : 1.9, [x0, y0] = view.project(V(SPOTS[id] - w, big ? 10.4 : 7.6, 1.5)), [x1, y1] = view.project(V(SPOTS[id] + w, 0, 1.5)); return x > x0 && x < x1 && y > y0 && y < y1; }); },
    frame() { const at = SPOTS[document.activeElement?.dataset?.go]; const n = $('spots'), room = n.scrollWidth - n.clientWidth, lean = at != null ? at / MID - 1 : room > 4 ? n.scrollLeft / room * 2 - 1 : 0; const drop = innerHeight < 480 ? 0.6 : 0; view.aim(V(MID + lean * (REACH + 0.6), 7.2 - drop, 31), V(MID + lean * REACH, 5.7 - drop, 0), { width: innerWidth < innerHeight ? 41 : 37 }); view.lightOn(MID, 0, true); },
    // The ticket art needs small pictures of prizes. Make one now and then while nothing else is going on.
    warm: [...new Set(PULLTAB.designs.flatMap(d => d.symbols))], idle: 0,
    update() { this.frame(); if (this.warm.length && ++this.idle > 90 && this.idle % 12 === 0) view.icon(ITEMS.get(this.warm.pop())); for (const q of stalls) q.disp.update(1 / 60); }, action(a) { if (a === 'menu') go('settings'); else if (a === 'y' && store.s.floor.length) this.pick(); } };

  const PUSHES = { lb: [-1, 0], rb: [1, 0], lt: [0, -1], rt: [0, 1] };
  const claw = { name: 'claw', id: 'claw', world: true, acc: 0, yaw: 0, goal: 0, result: [], pitch: 0,
    enter() { $('claw').classList.toggle('round', !!round); $('roundBar').hidden = !round; $('clawX').textContent = round ? 'Start over' : 'Prizes'; if (round) { this.hints(); this.bar(); return; } $('clawName').textContent = def.name; const n = def.pool.filter(i => store.count(i)).length; $('clawInfo').textContent = `${store.s.zen ? 'Free plays' : `${def.cost} ticket a play`}\nGrip ${'●'.repeat(def.gripRating)}${'○'.repeat(5 - def.gripRating)}, always\n${n} of ${def.pool.length} prizes found`; this.hints(); this.gift(); if (!store.s.seenHelp) { store.update(s => { s.seenHelp = true; }); toast('Line up the ring over a prize, then lower. The red chute is yours.', 5200); } },
    exit() { audio.motor(0); cw.nudge.hold(null); $('tilt').hidden = true; this.showAll(true); input.touch.x = input.touch.y = 0; this.goal = 0; saveLayout(); },
    // From the side, the neighbors would block the view.
    showAll(on) { this.alone = !on; },
    // The goal, how much of it is done, and what is left.
    bar() { const r = round, n = r.def.goal.count, left = r.left; $('rbTask').textContent = r.def.task; if ($('rbPips').children.length !== n) $('rbPips').replaceChildren(...Array.from({ length: n }, () => document.createElement('i'))); [...$('rbPips').children].forEach((q, i) => q.classList.toggle('on', i < r.have)); const s = Math.ceil(left), t = r.timed ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : left === 0 ? 'Last play' : `${left} play${left > 1 ? 's' : ''} left`; if ($('rbLeft').textContent !== t) $('rbLeft').textContent = t; $('rbLeft').classList.toggle('low', r.timed ? s <= 15 : left <= 1); },
    // The claw is at rest and the round is decided.
    roundOver() { const r = round, back = { id: r.def.id, won: r.state === 'won', have: r.have, ...challenges.finishRound(r) }, queue = this.prizes ?? []; this.prizes = []; this.settle = 0; endRound(); if (back.won) audio.win(true); else audio.miss(); if (queue.length) go('reveal', { queue, back: 'challenges', arg: back }); else go('challenges', back); },
    gift() { const g = store.topUp(def.cost); if (g) toast(`Someone left ${g} tickets in the return slot. They are yours now.`, 3600); },
    hints() { const s = ctl.state; $('dropBtn').textContent = s === 'lower' ? 'Grab' : 'Lower'; $('dropBtn').disabled = ctl.busy && s !== 'lower'; hint($('clawHint'), s === 'lower' ? [['confirm', 'Grab now']] : [['move', 'Move'], ['confirm', 'Lower'], ['push', 'Push'], ['y', 'Side view'], ['x', round ? 'Start over' : 'Prizes'], ['back', 'Leave']]); $('clawHint').style.visibility = ctl.busy && s !== 'lower' ? 'hidden' : ''; },
    // Pushes go the way they look on screen, to the nearest side of the machine.
    side(a) { const [x, y] = PUSHES[a], c = Math.cos(this.yaw), s = Math.sin(this.yaw), X = x * c + y * s, Z = -x * s + y * c; return Math.abs(X) > Math.abs(Z) ? { x: Math.sign(X), z: 0 } : { x: 0, z: Math.sign(Z) }; },
    meter() { const n = cw.nudge, h = Math.round(n.heat); if (h === this.heat && n.locked === this.wasLocked) return; this.heat = h; this.wasLocked = n.locked; const t = $('tilt'); t.hidden = !h; t.classList.toggle('off', n.locked); $('push').classList.toggle('off', n.locked); t.firstElementChild.textContent = n.locked ? 'TILT' : 'Tilt'; t.querySelector('i').style.transform = `scaleX(${h / 100})`; },
    action(a) {
      if (PUSHES[a]) { if (!ctl.busy) bay.free = store.s.zen; cw.nudge.push(this.side(a)); return; }
      if (cw.falling && !ctl.busy && a !== 'y') { toast('Something is still falling. One second.', 1200); return; }
      if (a === 'confirm') {
        if (ctl.state === 'lower') { ctl.grab(); audio.press(); return; } if (ctl.busy) return;
        if (ctl.overChute) { toast('That is the chute. Move over a prize first.'); return; }
        this.gift(); if (!store.spend(def.cost)) return; bay.free = store.s.zen; store.update(s => { s.claw.inPlay = s.zen ? 0 : def.cost; s.stats.plays++; }); store.played(def.id); round?.play(); if (round) this.bar(); this.result = []; pressed($('dropBtn')); audio.press(); ctl.lower();
      } else if (a === 'y') this.goal = this.goal ? 0 : 1.25; else if (ctl.busy) { if (a === 'back' || a === 'x' || a === 'menu') toast('The claw is working. One second.', 1200); }
      else if (round && a === 'back') { const id = round.def.id, queue = this.prizes ?? []; this.prizes = []; this.settle = 0; endRound(); if (queue.length) go('reveal', { queue, back: 'challenges', arg: { id } }); else go('challenges', { id }); }
      else if (round && a === 'x') { const d = round.def; this.settle = 0; startRound(d); this.bar(); toast('Fresh start. The prizes are back in place.', 1800); }
      else if (a === 'back') go('home'); else if (a === 'x') go('collection', { tab: def.id }); else if (a === 'menu') go('settings');
    },
    finish() {
      store.update(s => { s.claw.inPlay = 0; }); const lost = sweepLost(), won = this.result; this.result = [];
      if (round) { this.roundPlay(won, lost); return; } while (cw.prizes.length < def.stock) spawn();
      if (!won.length) { toast(pick(MISS)); audio.miss(); this.settle = 2; return; }
      this.settle = 0; won.push(...runOn(200)); const queue = won.map(id => this.keep(id)); saveLayout(); go('reveal', { queue, back: 'claw' });
    },
    // Every prize is yours, in a round or not. Only a Zen play keeps nothing.
    keep(id) { const { isNew, tickets, free } = store.win(id, RARITY[ITEMS.get(id).rarity].tickets, bay.free); if (!free) store.update(s => { s.stats.wins++; }); return { item: ITEMS.get(id), isNew, free, gain: free ? ZEN : `+${tickets} tickets` }; },
    // In a round the prizes wait until the end, so nothing stops the clock or the player.
    roundPlay(won, lost) {
      for (const id of lost) cw.addPrize(id, ...cw.dropSpot(Math.random)); let hit = 0; for (const id of won) { (this.prizes ??= []).push(this.keep(id)); if (round.win(id)) hit++; } this.bar(); if (round.state !== 'on') { this.roundOver(); return; }
      if (hit) { audio.coin(); toast(`${ITEMS.get(won[0]).name}. ${round.have} of ${round.def.goal.count}.`, 1600); } else if (won.length) { audio.coin(); toast(`${ITEMS.get(won[0]).name}. Yours to keep, but not on the list.`, 2000); } else { audio.miss(); toast(pick(MISS), 1500); }
    },
    update(dt) {
      if (round) { const m = input.axes; if (Math.hypot(m.x, m.y) > 0.1) round.start(); round.tick(dt); this.bar(); if (!ctl.busy && !cw.falling && !this.result.length && round.state === 'lost') { this.roundOver(); return; } }
      this.acc = Math.min(this.acc + dt, 0.05); const ax = input.axes, c = Math.cos(this.yaw), s = Math.sin(this.yaw), axes = { x: ax.x * c + ax.y * s, y: -ax.x * s + ax.y * c };
      if (!ctl.busy) this.goal = Math.max(-1.4, Math.min(1.4, this.goal + input.look.x * dt * 2.2));
      this.yaw += (this.goal - this.yaw) * (1 - Math.exp(-dt * 8));
      { const a = Object.keys(PUSHES).find(k => input.held(k)); cw.nudge.hold(a ? this.side(a) : null); if (cw.nudge.active && !ctl.busy) this.settle = 2.5; this.meter(); }
      while (this.acc >= STEP) { this.acc -= STEP; const was = ctl.state; ctl.step(axes); const won = cw.step(); if (won) for (const p of won) { cw.removePrize(p); this.result.push(p.id); audio.clunk(1); input.rumble(120, 0.8); } if ((was === 'release' && ctl.state === 'aim') || (was === 'aim' && this.result.length)) { this.finish(); if (mode !== claw) return; } }
      if (this.settle > 0 && (this.settle -= dt) <= 0) { sweepLost(); saveLayout(); }
      const v = cw.hub.linvel(); audio.motor(Math.hypot(v.x, v.y, v.z)); this.camera(); this.showAll(Math.abs(this.yaw) < 0.25); view.lightOn(bay.x);
    },
    camera() { const y = this.yaw, d = 12.4; view.aim(V(bay.x + Math.sin(y) * d, FLOOR + 5.6, Math.cos(y) * d), V(bay.x, FLOOR + 1.95, 0), { width: 8.6 }); },
  };
  for (const b of bays) b.cw.nudge.onEvent = e => {
    if (e === 'push') { audio.shove(); if (!store.s.seenPush) { store.update(s => { s.seenPush = true; }); toast('Tap to shove it. Hold to lean it. Watch the tilt meter.', 4200); } } else if (e === 'thump') { audio.thump(); input.rumble(90, 0.9); } else if (e === 'tilt') { audio.alarm(); input.rumble(300, 1); toast('TILT. Give the machine a moment.', 2600); } else if (e === 'locked') { audio.miss(); toast('It is still cooling off. Watch the tilt meter.', 1600); }
  };
  for (const b of bays) b.ctl.onState = s => { claw.hints(); if (s === 'close') { audio.clunk(0.7); input.rumble(60, 0.5); } if (s === 'release') audio.clunk(0.5); };

  const gasha = { name: 'gasha', id: 'gasha', world: true, auto: false, clicks: 0,
    enter() { this.auto = false; const rows = RARITY_ORDER.map(r => `<tr><td><span class="dot" style="background:${RARITY[r].color}"></span>${RARITY[r].name}</td><td>${station.odds[r]}%</td></tr>`).join(''); const n = station.items.filter(i => store.count(i.id)).length; $('odds').innerHTML = `<b>What's inside</b><table>${rows}</table>${n} of ${station.items.length} found${station.build && store.building(station) ? `<br>${station.build.odds}% also hold ${station.build.a} ${station.build.thing} part you need` : ''}${station.squeezes ? `<br>${store.s.stats.squeezes} squeeze${store.s.stats.squeezes === 1 ? '' : 's'} so far` : ''}${station.stomps ? `<br>${store.s.stats.stomps} stomp${store.s.stats.stomps === 1 ? '' : 's'}. The city is fine.` : ''}`; const y = $('yardBtn'), side = this.side; y.hidden = !side; y.textContent = side?.name ?? ''; this.hints(); },
    exit() { this.auto = false; this.drag = null; },
    // Some stations have a second screen, where things are put together.
    get side() { return station.build ? { name: station.build.name, open: () => go('collection', { tab: buildTab(station) }) } : station.army ? { name: station.army.name, open: () => go('army') } : station.cases ? { name: station.cases.name, open: () => go('cases') } : null; },
    get phase() { return held().capsule ? (disp.landed ? 'open' : 'falling') : disp.unlocked ? 'crank' : 'pay'; },
    hints() { const p = this.phase, b = $('gashaBtn'); b.textContent = { pay: store.s.zen ? 'Play, free' : `Insert ${station.cost} tickets`, crank: 'Hold to turn', falling: 'Here it comes', open: 'Open capsule' }[p]; b.disabled = p === 'falling'; const h = $('gashaHint'); h.classList.toggle('keep', p === 'crank'); if (p === 'crank' && input.device === 'touch') h.textContent = 'Drag the crank around, or hold the button'; else hint(h, [['confirm', { pay: store.s.zen ? 'Play' : 'Insert tickets', crank: 'Hold to turn the crank', falling: 'Wait for it', open: 'Open capsule' }[p]], ['x', 'Catalogue'], ...(this.side ? [['y', this.side.name]] : []), ['back', 'Leave']]); },
    action(a) {
      if (a === 'y') { this.side?.open(); return; }
      if (a === 'confirm') { const p = this.phase; if (p === 'pay') this.pay(); else if (p === 'open') this.open(); } else if (a === 'back') go('home'); else if (a === 'x') go('collection', { tab: station.id }); else if (a === 'menu') go('settings');
    },
    pay() { if (!store.spend(station.cost)) { toast(`You need ${station.cost} tickets. The claw machines pay for every win, and extras sell.`, 3400); audio.miss(); return; } store.update(s => { s.gasha[station.id].credit = true; s.gasha[station.id].free = s.zen; }); store.played(station.id); disp.unlocked = true; this.hold = true; audio.coin(); this.hints(); },
    turn(rad) { const n = Math.floor(disp.angle / 0.35); const done = disp.turn(rad); if (Math.floor(disp.angle / 0.35) !== n) { audio.ratchet(); input.rumble(12, 0.25); }
      if (done) { const item = draw(station), part = held().free ? null : drawPart(station, store.needed(station)); store.update(s => { s.gasha[station.id].credit = false; s.gasha[station.id].capsule = { id: item.id, color: disp.out.color, part }; s.stats.capsules++; }); audio.clunk(1); input.rumble(80, 0.7); this.hints(); } },
    open() { const c = held().capsule; disp.take(); go('reveal', { capsule: { item: ITEMS.get(c.id), color: c.color, part: c.part, free: !!held().free }, back: 'gasha' }); },
    update(dt) {
      if (this.phase === 'crank') { const down = input.held('confirm'); if (!down && !this.auto) this.hold = false; if ((down && !this.hold) || this.auto) this.turn(dt * 4.6);
        const s = input.stick; if (Math.hypot(s.x, s.y) > 0.6) { const a = Math.atan2(s.y, s.x); if (this.sa != null) { const d = Math.atan2(Math.sin(a - this.sa), Math.cos(a - this.sa)); if (d > 0) this.turn(d); } this.sa = a; } else this.sa = null; }
      if (disp.update(dt) === 'landed') { audio.tap(1.4); this.hints(); }
      view.aim(V(stall.x + 0.6, 5.7, 12.6), V(stall.x, 4.55, 0), { width: 6.4 }); view.lightOn(stall.x);
    },
    angleAt(e) { const [x, y] = view.project(V(stall.x + CRANK.x, CRANK.y, CRANK.z)); return { a: Math.atan2(e.clientY - y, e.clientX - x), r: Math.hypot(e.clientX - x, e.clientY - y) }; },
    down(e) { const q = this.angleAt(e); if (this.phase === 'crank' && q.r < innerHeight * 0.24) this.drag = q.a; else if (this.phase === 'open') { const [x, y] = view.project(V(stall.x, 2, 1.8)); if (Math.hypot(e.clientX - x, e.clientY - y) < innerHeight * 0.13) this.open(); } },
    move(e) { if (this.drag == null) return; const { a } = this.angleAt(e), d = Math.atan2(Math.sin(a - this.drag), Math.cos(a - this.drag)); if (d > 0) this.turn(d); this.drag = a; }, up() { this.drag = null; },
  };

  const reveal = { name: 'reveal', id: 'reveal', world: true, stage: true,
    enter({ queue, capsule, back, arg }) { this.back = back; this.arg = arg; this.queue = queue ?? []; this.cap = capsule; this.path = 0; this.menu = !capsule; if (capsule) { stage.showCapsule(capsule.item, capsule.color, station.look.capsule); $('rvTag').textContent = station.name; $('rvTag').style.color = ''; $('rvName').textContent = 'Twist it open'; $('rvText').textContent = ''; $('rvGain').textContent = ''; $('rvBtns').replaceChildren(); this.waitUp = input.held('confirm'); this.hints(); } else this.next(); this.slot(); },
    exit() { stage.clear(); },
    slot() { stage.layout($('reveal').querySelector('.slot').getBoundingClientRect(), innerWidth, innerHeight); },
    hints() { const t = input.device === 'touch', k = keyName.confirm[input.device === 'pad' ? 0 : 1]; $('rvHint').textContent = !this.cap && this.cur?.stomp ? (t ? `Tap it ${this.cur.gag ? 'for a reaction' : 'to stomp'}. Drag to turn it.` : `Click it, or press ${keyName.y[input.device === 'pad' ? 0 : 1]}, ${this.cur.gag ? 'for a reaction' : 'to stomp'}.`) : this.cap ? (t ? 'Drag across the capsule to twist it.' : `Hold ${k}, or drag, to twist it.`) : !this.cur?.squish ? (t ? 'Drag to turn it.' : 'Drag, or use the right stick or Q and E, to turn it.') : (t ? 'Press it. Go on.' : `Click it, or hold ${keyName.y[input.device === 'pad' ? 0 : 1]}, to squish.`); },
    next() { const q = this.queue.shift(); stage.show(q.item); this.present(q); },
    present({ item, isNew, gain, tag, sound, free }) {
      this.cur = item; setTag($('rvTag'), item); if (isNew) $('rvTag').textContent += ', new'; if (tag) $('rvTag').textContent = tag; $('rvName').textContent = item.name; $('rvText').textContent = item.text; $('rvGain').textContent = gain ?? ''; if (sound) audio[sound](); else if (item.quiet) audio.bell(); else audio.win(RARITY_ORDER.indexOf(item.rarity) > 1); input.rumble(150, 0.6);
      const b = []; if (this.back === 'gasha' && this.queue.length) b.push(btn('There is more in here', () => this.next(), 'go')); else if (this.back === 'gasha') b.push(btn('Another capsule', () => { go('gasha'); if (gasha.phase === 'pay') gasha.pay(); }), btn('Done', () => go('gasha'), 'go')); else b.push(btn(this.queue.length ? 'Next prize' : free ? 'Put it back' : pick(['Keep it', 'Obviously mine', 'Onward']), () => this.queue.length ? this.next() : go(this.back, this.arg), 'go'));
      const price = this.back === 'gasha' && !isNew && !tag && !free ? store.sellPrice(item.id) : 0; if (price) b.unshift(btn(`Sell for ${price}`, () => { store.sellDuplicate(item.id); audio.coin(); $('rvGain').textContent = `Sold. +${price} tickets`; $('rvBtns').firstElementChild.remove(); if (input.device !== 'touch') $('rvBtns').lastElementChild.focus(); }));
      $('rvBtns').replaceChildren(...b); this.menu = true; this.hints(); if (input.device !== 'touch') b.at(-1).focus();
    },
    pop() { const { item, part, free } = this.cap; this.cap = null; const { isNew, tickets } = store.discover(item.id, free); store.update(s => { s.gasha[station.id].capsule = null; }); this.addPart(part); stage.pop(); audio.pop(); audio.boing(); this.present({ item, isNew, free, gain: free ? ZEN : isNew ? `+${tickets} tickets for a new find` : `You have ${store.count(item.id)}. Sell it here, or trade it for tokens in your collection.` }); },
    // Everything is saved the moment the capsule opens. The queue only shows it.
    addPart(id) {
      const m = store.building(station), slot = station.build?.slots.find(q => q.id === id); if (!m || !slot || !store.needed(station).includes(id)) return; const n = station.build.slots.length, done = store.addPart(station, id), left = store.needed(station).length;
      this.queue.push({ item: loosePart(m, slot), tag: `${station.build.thing[0].toUpperCase()}${station.build.thing.slice(1)} part`, sound: 'coin', gain: done ? `That is all ${n} parts.` : `${n - left} of ${n} parts for the ${m.name}` });
      if (done) this.queue.push({ item: ITEMS.get(done), tag: `Finished ${station.build.thing}`, sound: station.build.sound, gain: `Now in the ${station.build.name}` });
    },
    action(a) { if (a === 'back' && !this.cap) { if (this.queue.length) this.next(); else go(this.back, this.arg); } },
    twist(n) { const p = Math.floor(this.path * 9); this.path += n; if (Math.floor(this.path * 9) !== p) { audio.ratchet(); input.rumble(10, 0.2); } stage.setTwist(Math.min(1, this.path)); if (this.path >= 1) this.pop(); },
    update(dt) { this.slot(); if (this.cap) { const h = input.held('confirm'); if (!h) this.waitUp = false; else if (!this.waitUp) this.twist(dt * 1.1); } else squishKeys(); stage.update(dt, time, turnAxis()); },
    down(e) { if (this.cap) { this.px = [e.clientX, e.clientY]; return; } grabItem(e); }, move(e) { if (this.cap) { if (this.px) { const d = Math.hypot(e.clientX - this.px[0], e.clientY - this.px[1]); this.px = [e.clientX, e.clientY]; this.twist(d / 420); } } else stage.move(e.clientX, e.clientY); }, up() { this.px = null; dropItem(); },
  };
  // ---- Pull-Tab Palace ----
  const pull = { name: 'pull', id: 'pull', menu: true, stage: true, sel: PULLTAB.designs[0].id,
    enter() {
      if (store.s.pull.ticket) { queueMicrotask(() => mode === pull && go('tear')); return; }
      if (!this.made) { this.made = true; $('racks').replaceChildren(...PULLTAB.designs.map(d => { const b = document.createElement('button'), im = new Image(); b.className = 'cell'; b.dataset.id = d.id; im.src = view.thumb(ITEMS.get(d.id)); im.alt = ''; b.append(im); b.setAttribute('aria-label', d.name); b.onclick = () => { audio.ui(); if (this.sel === d.id && input.device !== 'touch') this.buy(); else this.select(d.id); }; b.onfocus = () => { if (input.device !== 'touch') this.select(d.id); }; return b; }));
        $('ptTable').replaceChildren(...PULLTAB.prizes.map(p => { const r = document.createElement('div'); for (const t of [p.name, p.odds + '%']) { const s = document.createElement('span'); s.textContent = t; r.append(s); } return r; })); $('ptNote').textContent = `Every design has the same odds. A ${PULLTAB.cost}-ticket pull pays back ${averageReturn().toFixed(1)} on average. ${PULLTAB.finishes.slice(1).map(f => `${f.odds}% are ${f.name.toLowerCase()}`).join(', ')}.`; $('ptBuy').textContent = store.s.zen ? 'Take one, free' : `Buy for ${PULLTAB.cost} tickets`; $('ptBuy').onclick = () => this.buy(); }
      this.select(this.sel, true); if (input.device !== 'touch') $('racks').querySelector('.sel').focus();
    },
    exit() { stage.clear(); },
    select(id, force) { if (id === this.sel && !force) return; this.sel = id; for (const c of $('racks').children) c.classList.toggle('sel', c.dataset.id === id); stage.show(ITEMS.get(id), { hop: true }); $('ptName').textContent = ITEMS.get(id).name; },
    buy() { if (!store.spend(PULLTAB.cost)) { toast(`You need ${PULLTAB.cost} tickets. The claw machines pay for every win, and extras sell.`, 3400); audio.miss(); return; } store.update(s => { s.pull.ticket = { ...printTicket(this.sel), free: s.zen }; }); store.played(PULLTAB.id); audio.coin(); go('tear'); },
    action(a) { if (a === 'back') go('home'); else if (a === 'x') go('collection', { tab: PULLTAB.id }); else if (a === 'menu') go('settings'); },
    update(dt) { stage.layout($('pull').querySelector('.slot').getBoundingClientRect(), innerWidth, innerHeight); stage.update(dt, time, turnAxis()); },
    down: e => grabItem(e), move: e => stage.move(e.clientX, e.clientY), up: () => dropItem(),
  };
  const tear = { name: 'tear', id: 'tear', world: true, stage: true,
    enter() {
      const t = this.t = store.s.pull.ticket; this.menu = false; this.done = null; this.drag = null; this.auto = false; this.waitUp = input.held('confirm'); this.live = new LiveTicket(view, t); stage.showTicket(this.live); this.p = 0; this.pick(t.open.indexOf(false)); $('trTag').style.color = ''; $('trName').textContent = ITEMS.get(t.design).name; $('trText').textContent = 'Three alike in a row wins.'; $('trGain').textContent = ''; this.count();
      const b = btn('Hold to pull', () => {}); b.onclick = null; b.onpointerdown = () => { this.auto = true; }; for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, () => { this.auto = false; }); b.classList.add('nopad'); $('trBtns').replaceChildren(b); this.hints(); this.slot(); if (this.i < 0) this.finish();
    },
    exit() { stage.clear(); this.live = null; },
    slot() { stage.layout($('tear').querySelector('.slot').getBoundingClientRect(), innerWidth, innerHeight); },
    count() { const n = this.t.open.filter(q => !q).length; $('trTag').textContent = n ? `${n} tab${n > 1 ? 's' : ''} to go` : ''; },
    hints() { $('trHint').textContent = this.done ? '' : { touch: 'Drag a tab to the right to tear it open.', pad: 'Push the stick right, or hold A, to pull. Up and down pick a tab.', keys: 'Drag a tab to the right, or hold Space. Up and down pick a tab.' }[input.device] ?? ''; },
    // The chosen tab lifts a little at the corner.
    pick(i) { if (i < 0) { this.i = -1; return; } if (this.i != null && this.i !== i) this.live.bend(this.i, 0); this.i = i; this.p = 0.13; this.live.bend(i, this.p); },
    pull(to) {
      if (this.i < 0) return; const n = Math.floor(this.p * 14); this.p = Math.max(0.05, Math.min(1, to)); if (Math.floor(this.p * 14) > n) { audio.rip(); input.rumble(10, 0.2); } this.live.bend(this.i, this.p); if (this.p < 1) return;
      const i = this.i; this.live.tear(i); audio.tear(); input.rumble(40, 0.5); this.drag = null; store.update(() => { this.t.open[i] = true; }); this.i = null; this.pick([1, 2].map(k => (i + k) % 3).find(k => !this.t.open[k]) ?? -1); this.count(); if (this.i < 0) this.finish();
    },
    // The win is saved right away. The screen catches up after a beat.
    finish() { this.done = store.finishTicket(); this.wait = 0.55; this.hints(); $('trBtns').replaceChildren(); },
    show() {
      const { row, prize, id, isNew, extra, extraNew, free } = this.done, item = ITEMS.get(id), won = prize.id !== 'none', b = []; if (won) { this.live.win(row); audio.win(!prize.tickets || prize.tickets > 8); input.rumble(150, 0.6); } else audio.tap();
      setTag($('trTag'), item); if (isNew) $('trTag').textContent += ', new'; $('trName').textContent = won && free ? 'A winner' : won ? (prize.tickets ? `You won ${prize.name}` : `You won a ${prize.name.toLowerCase()}`) : 'Not a winner'; $('trText').textContent = won ? pick(WIN) : pick(['Your pull-tab ticket has been reviewed by management.', 'A handsome ticket all the same.', 'The house thanks you for your interest in paper.']); $('trGain').textContent = free ? ZEN : `${item.name} is in your album.`;
      if (extra) b.push(btn('See your prize', () => go('reveal', { queue: [{ item: ITEMS.get(extra), isNew: extraNew }], back: 'pull' }), 'go')); else b.push(btn('Another one', () => { pull.sel = this.t.design; go('pull'); pull.buy(); }), btn('Done', () => go('pull'), 'go')); $('trBtns').replaceChildren(...b); this.menu = true; if (input.device !== 'touch') b.at(-1).focus();
    },
    action(a) { if (a === 'back' || a === 'menu') { if (this.done) go('pull'); else { go('home'); toast('Your ticket will wait for you.', 2200); } } else if (!this.done && (a === 'up' || a === 'down')) { const k = a === 'up' ? 2 : 1, n = [k, k * 2 % 3].map(q => (this.i + q) % 3).find(q => !this.t.open[q]); if (n != null) { this.pick(n); audio.ui(); } } },
    update(dt) {
      this.slot(); if (this.done) { if (this.wait > 0 && (this.wait -= dt) <= 0) this.show(); } else if (!this.drag) { const h = input.held('confirm'), x = input.device === 'pad' ? input.stick.x : 0; if (!h) this.waitUp = false; const v = (h && !this.waitUp) || this.auto ? 1.5 : x > 0.35 ? x * 2.4 : 0; if (v) this.pull(this.p + v * dt); }
      stage.update(dt, time, 0); view.aim(V(counter.x + 1, 6.4, 14), V(counter.x, 5.6, 0), { width: 8 }); view.lightOn(counter.x);
    },
    down(e) { if (this.done) return; for (let i = 0; i < 3; i++) { if (this.t.open[i]) continue; const q = stage.tabBox(i); if (e.clientX > q.x0 - 24 && e.clientX < q.x1 && e.clientY > q.y0 - 4 && e.clientY < q.y1 + 4) { if (i !== this.i) this.pick(i); this.drag = { x: e.clientX, p: this.p, w: (q.x1 - q.x0) * 0.85 }; return; } } },
    move(e) { if (this.drag) this.pull(this.drag.p + (e.clientX - this.drag.x) / this.drag.w); }, up() { this.drag = null; },
  };
  const turnAxis = () => input.look.x + (input.held('rb') ? 1 : 0) - (input.held('lb') ? 1 : 0);
  // A gag figure's line, in a burst over its head.
  let shoutT; const shout = t => { const e = $('shout'), r = stage.rect; e.firstElementChild.textContent = t; e.style.left = `${Math.min(innerWidth - 90, Math.max(90, r.left + r.width / 2))}px`; e.style.top = `${r.top + r.height * 0.13}px`; e.className = ''; void e.offsetWidth; e.className = 'on'; clearTimeout(shoutT); shoutT = setTimeout(hush, 1500); }, hush = () => { $('shout').className = ''; };
  const grabItem = e => { if (stage.down(e.clientX, e.clientY) === 'squish') { store.s.stats.squeezes++; audio.squish(); input.rumble(18, 0.3); } }, stomp = () => { const q = stage.item; if (!stage.stomp()) return; if (q.gag) { audio[q.voice ?? 'boing'](); if (q.voice === 'spook') stage.flicker(); shout(q.gag); } else audio.shove(); }, dropItem = () => { const did = stage.up(); if (did === 'tap') stomp(); else if (did === 'squish') { audio.boing(); store.save(); } };
  stage.onLand = () => { if (stage.item?.gag) { audio.squish(); input.rumble(40, 0.4); return; } store.update(s => { s.stats.stomps++; }); audio.thump(); input.rumble(110, 1); };
  let ySquish = false, yStomp = false; const squishKeys = () => { const y = input.held('y'); if (y && !yStomp) stomp(); yStomp = y; const h = y && stage.softItem; if (h && !ySquish) { stage.pokeTop(); store.s.stats.squeezes++; audio.squish(); input.rumble(30, 0.4); } else if (!h && ySquish) { stage.release(); audio.boing(); store.save(); } ySquish = h; if (h) stage.squish.lean = input.stick.x; };

  const collection = { name: 'collection', id: 'collection', menu: true, stage: true, tab: MACHINES[0].id,
    enter(arg, from) { if (from !== 'collection') this.back = from; if (arg?.tab) this.tab = arg.tab; this.sel = null; this.tabs(); this.fill(); this.select(arg?.id ?? this.list().find(id => store.count(id)) ?? this.list()[0], true); },
    exit() { stage.clear(); }, get col() { return COLLECTIONS.find(c => c.id === this.tab); }, list() { return this.col.items; },
    tabs() { $('tabs').replaceChildren(...COLLECTIONS.map(c => { const b = btn(`${c.name} ${c.items.filter(i => store.count(i)).length}/${c.items.length}`, () => { this.tab = c.id; this.tabs(); this.fill(); this.select(this.list().find(id => store.count(id)) ?? this.list()[0], true); if (input.device !== 'touch') $('tabs').querySelector('.sel').focus(); }); b.classList.toggle('sel', c.id === this.tab); return b; })); $('tabs').querySelector('.sel').scrollIntoView({ inline: 'center', block: 'nearest' }); },
    fill() { $('grid').replaceChildren(...this.list().map(id => { const st = this.col.station, now = st && store.building(st)?.id === id, item = now ? partial(st, ITEMS.get(id)) : ITEMS.get(id), n = store.count(id), b = document.createElement('button'), im = new Image(); b.className = 'cell' + (n || now ? '' : ' no'); b.dataset.id = id; b.style.setProperty('--c', RARITY[item.rarity].color); im.src = view.thumb(item); im.alt = ''; b.append(im); b.setAttribute('aria-label', n ? `${item.name}, you have ${n}` : `Not found yet, ${RARITY[item.rarity].name}`); if (n > 1) { const u = document.createElement('u'); u.textContent = '×' + n; b.append(u); } b.onclick = () => { audio.ui(); this.select(id); }; b.onfocus = () => { if (input.device !== 'touch') this.select(id); }; return b; })); if (this.col.station) this.scene(this.col.station); },
    select(id, force) {
      if (id === this.sel && !force) return; this.sel = id; const item = ITEMS.get(id), n = store.count(id), claimed = n > 0, st = this.col.station; for (const c of $('grid').children) c.classList.toggle('sel', c.dataset.id === id); setTag($('cdTag'), item); const row = []; if (st) { this.build(st, item, n); return; }
      if (claimed) { stage.show(item, { hop: true }); $('cdName').textContent = item.name; $('cdText').textContent = item.feel ? `${item.text}\nFeel: ${item.feel}` : item.stomp ? `${item.text}\n${input.device === 'touch' ? 'Tap it' : `Press ${keyName.y[input.device === 'pad' ? 0 : 1]}`} ${item.gag ? 'for a reaction' : 'to stomp'}.` : item.text; if (item.art) { const up = store.s.frames.includes(id); row.push(btn(up ? 'Take out of the frame' : 'Frame it', () => { const on = store.frame(id); hang(); toast(on ? 'Framed. It hangs on the front of the counter.' : 'Back in the album.', 2000); this.refresh(id); $('cdBtns').querySelector('button')?.focus(); })); } if (n > 1) { const t = RARITY[item.rarity].trade; row.push(btn(`Trade an extra for ${t} token${t > 1 ? 's' : ''}`, () => { store.tradeDuplicate(id); audio.coin(); this.refresh(id); })); const p = store.sellPrice(id); if (p) row.push(btn(`Sell an extra for ${p} tickets`, () => { store.sellDuplicate(id); audio.coin(); this.refresh(id); })); } }
      else { stage.clear(); $('cdName').textContent = 'Not found yet'; const p = store.redeemPrice(id); if (p == null) $('cdText').textContent = item.how ?? `It is somewhere in ${COLLECTIONS.find(c => c.id === this.tab).machine}.`; else { $('cdText').textContent = `Find it ${item.source === PULLTAB.id ? 'at Pull-Tab Palace' : 'in a capsule'}, or claim it for ${p} tokens.`; const b = btn(`Claim for ${p} tokens`, () => { if (store.redeem(id)) { audio.win(true); this.refresh(id); } }, 'go'); b.disabled = store.s.tokens < p; row.push(b); } }
      $('cdBtns').replaceChildren(...row);
    },
    // The build tab: finished models, the one in progress, and the ones still on paper.
    build(st, item, n) {
      const { thing, slots, models, odds } = st.build, now = store.building(st), have = store.s.builds[st.id]; $('cdTag').textContent = n ? `Finished ${thing}` : now.id === item.id ? 'Under construction' : 'On paper'; $('cdName').textContent = item.name; stage.show(n ? item : now.id === item.id ? partial(st, item) : { ...item, id: item.id + '+', opts: { ...item.opts, have: [] } }, { hop: true });
      if (n) $('cdText').textContent = item.text; else if (now.id !== item.id) $('cdText').textContent = `Work starts after the ${models[models.findIndex(m => m.id === item.id) - 1].name}.`;
      else { const p = document.createElement('div'); p.className = 'parts'; p.append(...slots.map(q => { const s = document.createElement('span'), got = have.includes(q.id); s.textContent = got ? `✓ ${q.name}` : q.name; s.classList.toggle('has', got); return s; })); $('cdText').replaceChildren(`${odds}% of capsules also hold a part you still need.`, p); }
      $('cdBtns').replaceChildren();
    },
    scene(st) { const { models, scene: q } = st.build, h = sceneOf(st), b = btn(q.button, () => { this.sel = null; for (const c of $('grid').children) c.classList.remove('sel'); $('cdTag').style.color = RARITY.legendary.color; stage.show(h, { hop: true }); $('cdTag').textContent = `${h.n} of ${models.length} ${q.count}`; $('cdName').textContent = q.title; $('cdText').textContent = h.n < models.length ? q.some : q.all; }, 'wide go'); b.disabled = !h.n; $('grid').append(b); },
    refresh(id) { this.tabs(); this.fill(); this.select(id, true); if (input.device !== 'touch') $('grid').querySelector(`[data-id="${id}"]`)?.focus(); },
    action(a) { if (a === 'back') go(this.back ?? 'home', undefined); }, update(dt) { stage.layout($('collection').querySelector('.slot').getBoundingClientRect(), innerWidth, innerHeight); if (stage.item) squishKeys(); stage.update(dt, time, turnAxis()); },
    down: grabItem, move: e => stage.move(e.clientX, e.clientY), up: dropItem,
  };

  // ---- Challenges ----
  const clock = n => n >= 60 ? `${Math.floor(n / 60)}:${String(Math.round(n % 60)).padStart(2, '0')}` : `${Math.round(n)} seconds`;
  const chal = { name: 'challenges', id: 'challenges', menu: true, stage: true, sel: ROUNDS[0].id,
    enter(arg) { this.end = arg?.won != null ? arg : null; this.fill(); this.select(arg?.id ?? this.sel, true); if (input.device !== 'touch') ($('chBtns').querySelector('button') && this.end ? $('chBtns').querySelector('button') : $('chList').querySelector('.sel')).focus(); $('chList').querySelector('.sel').scrollIntoView({ block: 'nearest' }); },
    exit() { stage.clear(); this.end = null; },
    status(c) { return challenges.ready(c.id) ? `Collect ${c.reward} tickets` : challenges.done(c.id) ? 'Done' : c.kind ? `${challenges.progress(c)} of ${c.count}` : c.limit.seconds ? `${clock(c.limit.seconds)} on the clock` : `${c.limit.plays} plays`; },
    fill() {
      const card = c => { const b = document.createElement('button'), im = new Image(), t = document.createElement('b'), u = document.createElement('span'); b.className = 'chal'; b.dataset.id = c.id; b.classList.toggle('done', challenges.done(c.id)); b.classList.toggle('ready', challenges.ready(c.id)); im.src = view.thumb(ITEMS.get(c.icon)); im.alt = ''; t.textContent = c.name; u.textContent = this.status(c); b.append(im, t, u); b.onclick = () => { if (this.sel === c.id && input.device !== 'touch') { const f = $('chBtns').querySelector('button:not(:disabled)'); if (f) f.click(); return; } audio.ui(); this.select(c.id); }; b.onfocus = () => { if (input.device !== 'touch') this.select(c.id); }; return b; };
      const head = t => { const h = document.createElement('h3'); h.textContent = t; return h; }; $('chList').replaceChildren(head('Claw rounds'), ...ROUNDS.map(card), head('Long goals'), ...GOALS.map(card));
    },
    select(id, force) {
      if (id === this.sel && !force) return; if (id !== this.sel) this.end = null; this.sel = id; const c = CHALLENGES.find(q => q.id === id), q = challenges.get(id), e = this.end, machine = MACHINES.find(m => m.id === c.machine), b = [], facts = []; for (const k of $('chList').querySelectorAll('.chal')) k.classList.toggle('sel', k.dataset.id === id); stage.show(ITEMS.get(c.icon), { hop: true });
      $('chTag').textContent = e ? e.won ? e.best ? 'Finished, with a new best' : 'Finished' : `Not this time. ${e.have} of ${c.goal.count}.` : challenges.done(id) ? 'Done' : c.kind ? `${challenges.progress(c)} of ${c.count}` : machine.name; $('chName').textContent = c.name; $('chTask').textContent = c.task; $('chText').textContent = c.text;
      if (!c.kind) { facts.push(c.limit.seconds ? `${clock(c.limit.seconds)} on the clock. It starts when you move.` : `${c.limit.plays} plays. The prizes always start in the same spots.`, `${machine.cost} ticket a play, and you keep what you win.`); if (q.best != null) facts.push(c.limit.seconds ? `Best: ${clock(q.best)}` : `Best: ${q.best} play${q.best > 1 ? 's' : ''}`); if (e?.again) facts.push(`+${e.again} tickets for doing it again.`); }
      if (!challenges.done(id)) facts.push(`Reward: ${c.reward} tickets`); else if (q.paid && !c.kind && !e) facts.push(`Doing it again pays ${AGAIN} tickets.`); $('chFacts').textContent = facts.join('\n');
      if (challenges.ready(id)) b.push(btn(`Collect ${c.reward} tickets`, () => this.collect(id), 'go')); if (!c.kind) b.push(btn(e && !e.won ? 'Try again' : challenges.done(id) ? 'Play again' : 'Start', () => { startRound(c); go('claw'); }, challenges.ready(id) ? '' : 'go')); $('chBtns').replaceChildren(...b); $('chBtns').parentElement.scrollTop = 0;
    },
    collect(id) { const r = challenges.collect(id); if (!r) return; audio.coin(); home.told = challenges.waiting.length; if (r.trophy) { go('reveal', { queue: [{ item: ITEMS.get(r.trophy), isNew: true, gain: 'It is in your collection.' }], back: 'challenges', arg: { id } }); return; } this.fill(); this.select(id, true); toast(`+${r.tickets} tickets. Management shook your hand.`, 2200); if (input.device !== 'touch') $('chList').querySelector('.sel').focus(); },
    action(a) { if (a === 'back') go('home'); else if (a === 'menu') go('settings'); },
    update(dt) { stage.layout($('challenges').querySelector('.slot').getBoundingClientRect(), innerWidth, innerHeight); stage.update(dt, time, turnAxis()); }, down: grabItem, move: e => stage.move(e.clientX, e.clientY), up: dropItem,
  };

  let armed = 0; const settings = { name: 'settings', id: 'settings', menu: true, world: true, enter(_, from) { this.back = from; armed = 0; this.paint(); },
    paint() { const s = store.s.settings; $('sZen').disabled = !!round; $('sZen').textContent = `Zen Mode: ${store.s.zen ? 'on' : 'off'}`; $('sMusic').textContent = `Zen and pinball music: ${s.music ? 'on' : 'off'}`; $('vol').value = Math.round(s.volume * 100); $('volOut').textContent = s.volume ? Math.round(s.volume * 100) + '%' : 'Off'; $('sRumble').textContent = `Vibration: ${s.rumble ? 'on' : 'off'}`; $('sQuality').textContent = `Graphics: ${{ auto: 'auto', high: 'full', low: 'light' }[s.quality] ?? 'auto'}`; $('sErase').textContent = armed ? 'Press again to erase' : 'Erase save'; $('sFull').disabled = !document.fullscreenEnabled; $('saveNote').textContent = store.persistent ? 'Your game saves on this device as you play.' : 'This browser is blocking saves. Progress will be lost when you close the game.'; },
    action(a) { if (a === 'back' || a === 'menu') go(this.back ?? 'home'); }, update() {} };
  $('vol').oninput = e => { store.update(s => { s.settings.volume = e.target.value / 100; }); audio.setVolume(store.s.settings.volume); audio.tap(); settings.paint(); };
  $('sZen').onclick = () => { audio.chime(1); toggleZen(); settings.paint(); };
  $('sMusic').onclick = () => { store.update(s => { s.settings.music = !s.settings.music; }); audio.tap(); settings.paint(); };
  $('sRumble').onclick = () => { store.update(s => { s.settings.rumble = !s.settings.rumble; }); input.rumbleOn = store.s.settings.rumble; input.rumble(80, 0.6); settings.paint(); };
  $('sQuality').onclick = () => { store.update(s => { s.settings.quality = { auto: 'high', high: 'low' }[s.settings.quality] ?? 'auto'; }); view.setQuality(store.s.settings.quality); pace.cool = store.s.settings.quality === 'low'; settings.paint(); };
  // Full screen on a phone also holds the game sideways, where the browser allows it.
  const sideways = async () => { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (view.handheld) await screen.orientation?.lock?.('landscape').catch(() => {}); };
  const noFull = () => toast('Full screen is not available here.');
  $('sFull').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : sideways()).catch(noFull); };
  $('turnBtn').hidden = !document.fullscreenEnabled || !screen.orientation?.lock; $('turnBtn').onclick = () => { audio.press(); sideways().catch(noFull); };
  $('sErase').onclick = () => { if (!armed) { armed = 1; settings.paint(); return; } armed = 0; if (round) { round = null; claw.prizes = []; settings.back = 'home'; } home.told = 0; store.reset(); pinRules.over = true; pinWorld.balls.length = 0; pinball.phase = 'ready'; laneRules.over = true; laneRules.score = 0; laneWorld.clear(); alley.phase = 'ready'; setMood(); for (const { disp: d } of stalls) { d.take(); d.unlocked = false; d.turned = 0; } hang(); for (const b of [...bays].reverse()) { use(b); restack(); saveLayout(); } settings.paint(); toast('Save erased. The shelves are bare again.'); };

  // ---- The collection room ----
  const shelves = new Shelves(store), museum = new Museum(view, shelves); view.scene.add(museum.root);
  const { room, picker } = roomModes({ store, view, input, audio, shelves, museum, go: (...a) => go(...a), btn: (label, fn, cls = '') => { const b = document.createElement('button'); b.textContent = label; b.className = cls; onTap(b, 'pointerup', () => { audio.press(); fn(); }); return b; }, hint, toast, setTag, turnAxis });

  const army = armyMode({ store, stage, view, input, audio, go: (...a) => go(...a), btn, hint, toast: (...a) => toast(...a), turnAxis, clock: () => time });
  const pinball = pinballMode({ store, input, audio, view, pin, world: pinWorld, rules: pinRules, go: (...a) => go(...a), btn, hint, toast: (...a) => toast(...a) });
  const alley = alleyMode({ store, input, audio, view, spot: lane, world: laneWorld, rules: laneRules, go: (...a) => go(...a), btn, hint, toast: (...a) => toast(...a) });
  const exchange = exchangeMode({ store, input, audio, view, go: (...a) => go(...a), toast: (...a) => toast(...a) });
  // The token count is a button on the screens where leaving loses nothing. Anywhere else it explains itself.
  $('tokBtn').onclick = () => { audio.press(); if (mode === exchange) return; if ([home, collection, chal, room, settings].includes(mode)) go('exchange'); else toast('Trade extras for tokens. Spend tokens on things you are missing. You can do both on the first screen.', 4200); };
  // The top buttons wrap on a narrow phone. The machine list below needs to know where they end.
  new ResizeObserver(() => { const q = document.querySelector('#home .top'); if (q.offsetHeight) $('home').style.setProperty('--topend', `${q.offsetTop + q.offsetHeight}px`); }).observe(document.querySelector('#home .top'));
  const cases = casesMode({ store, stage, view, input, audio, go: (...a) => go(...a), btn, hint, toast: (...a) => toast(...a), turnAxis, clock: () => time });
  const MODES = { exchange, pinball, alley, army, cases, home, claw, gasha, pull, tear, reveal, collection, settings, room, picker, challenges: chal };

  // ---- Pointer wiring ----
  for (const b of document.querySelectorAll('[data-go]')) b.onclick = () => { audio.press(); const t = b.dataset.go; const m = bays.find(q => q.def.id === t), g = stalls.find(q => q.station.id === t); if (m) { use(m); go('claw'); } else if (g) { useStall(g); go('gasha'); } else if (t === PULLTAB.id) go('pull'); else if (t === PINBALL.id) go('pinball'); else go(t, t === 'collection' ? {} : undefined); };
  // Browsers skip `click` for a second finger, and a thumb is often still on the joystick.
  // So these buttons listen to pointer events, and to click only when no pointer made it (detail 0).
  // The browser's own click then lands on whatever the next screen has there, so it is swallowed.
  let ghost = -1e9; addEventListener('click', e => { if (e.isTrusted && e.detail && e.timeStamp - ghost < 600) { e.stopImmediatePropagation(); e.preventDefault(); } ghost = -1e9; }, true);
  const onTap = (b, when, fn) => { b.addEventListener(when, e => { if (e.button) return; const r = b.getBoundingClientRect(); if (b.disabled || e.clientX < r.left - 12 || e.clientX > r.right + 12 || e.clientY < r.top - 12 || e.clientY > r.bottom + 12) return; ghost = e.timeStamp; fn(); }); b.addEventListener('click', e => { if (!e.detail) fn(); }); };
  for (const b of document.querySelectorAll('[data-act]')) onTap(b, b.id === 'dropBtn' ? 'pointerdown' : 'pointerup', () => { if (b.id !== 'dropBtn') audio.ui(); mode.action(b.dataset.act); });
  $('homeFloor').onclick = () => { home.pick(); if (input.device !== 'touch') moveFocus($('home'), 'left') || document.querySelector('#home .top button').focus(); };
  onTap($('rmPrev'), 'pointerup', () => room.shift(-1)); onTap($('rmNext'), 'pointerup', () => room.shift(1));
  for (const b of $('push').querySelectorAll('button')) { const a = b.dataset.push; b.addEventListener('pointerdown', e => { if (e.button) return; try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } b.classList.add('down'); input.virtual.add(a); mode.action?.(a); }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(q, () => { b.classList.remove('down'); input.virtual.delete(a); }); b.addEventListener('click', e => { if (!e.detail) mode.action?.(a); }); }
  const gb = $('gashaBtn'); gb.onclick = () => { if (gasha.phase !== 'crank') gasha.action('confirm'); };
  gb.onpointerdown = () => { if (gasha.phase === 'crank') gasha.auto = true; }; for (const e of ['pointerup', 'pointercancel', 'pointerleave']) gb.addEventListener(e, () => { gasha.auto = false; });
  addEventListener('pointerdown', () => audio.wake(), true); addEventListener('contextmenu', e => e.preventDefault());
  const joy = $('joy'); let joyId = null; const joyMove = e => { const r = joy.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * 0.7), y = (e.clientY - r.top - R) / (R * 0.7); const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } joy.firstElementChild.style.transform = `translate(${x * R * 0.55}px,${y * R * 0.55}px)`; const k = m < 0.14 ? 0 : 1; input.touch.x = x * k; input.touch.y = y * k; };
  joy.onpointerdown = e => { joyId = e.pointerId; try { joy.setPointerCapture(joyId); } catch { /* fine */ } joyMove(e); }; joy.onpointermove = e => { if (e.pointerId === joyId) joyMove(e); };
  joy.onpointerup = joy.onpointercancel = joy.onlostpointercapture = () => { joyId = null; input.touch.x = input.touch.y = 0; joy.firstElementChild.style.transform = ''; };
  const gl = $('gl'); let ptr = null, orbit = null;
  gl.onpointerdown = e => { if (ptr != null) return; ptr = e.pointerId; try { gl.setPointerCapture(ptr); } catch { /* fine */ } if (mode === claw) orbit = e.clientX; mode.down?.(e); };
  gl.onpointermove = e => { if (e.pointerId !== ptr) return; if (mode === claw && orbit != null) { claw.goal = Math.max(-1.4, Math.min(1.4, claw.goal - (e.clientX - orbit) * 0.006)); orbit = e.clientX; } mode.move?.(e); };
  gl.onpointerup = gl.onpointercancel = e => { if (e.pointerId !== ptr) return; ptr = orbit = null; const was = mode; mode.up?.(e); if (mode !== was) ghost = e.timeStamp; };

  // Settings from the save, then go.
  const S = () => store.s.settings; audio.volume = S().volume; input.rumbleOn = S().rumble; view.setQuality(S().quality); pace.cool = S().quality === 'low'; setMood(); view.mood = view.evening; view.light();
  addEventListener('visibilitychange', () => { if (document.hidden) { if (mode === pinball) { pinball.keep(); pinball.wait = 0.8; } if (mode === alley) { alley.keep(); alley.stop(); } audio.motor(0); if (!ctl.busy) saveLayout(); audio.ctx?.suspend?.(); } else if (audio.ctx) audio.ctx.resume(); });
  // Machines far from the camera's target are not drawn. The short wait lets the camera arrive first.
  let near = 0; const spotNow = () => { const m = mode === reveal ? reveal.back : mode.name; return m === 'claw' || (m === 'challenges' && mode === reveal) ? bay : m === 'gasha' ? stall : m === 'tear' || m === 'pull' ? counter : m === 'pinball' ? pin : m === 'alley' ? lane : null; };
  const inRoom = () => mode === room || mode === picker;
  const cull = dt => { if (inRoom()) { museum.root.visible = true; for (const q of [...bays, ...stalls, counter, pin, lane]) q.view.root.visible = false; return; } museum.root.visible = false; if (mode.world && Math.abs(view.cam.position.x - view.pos.x) > 100) { view.cam.position.copy(view.pos); view.at.copy(view.look); } const spot = spotNow(); near = spot ? near + dt : 0; for (const q of [...bays, ...stalls, counter, pin, lane]) q.view.root.visible = !spot || q === spot || (!(mode === claw && claw.alone) && mode !== pinball && mode !== alley && (near < 0.7 || Math.abs(q.x - spot.x) < 8)); };
  const frame = dt => {
    time += dt; view.fade(dt); audio.music(store.s.zen && S().music && mode !== alley); input.poll(time * 1000); mode.update(dt, time);
    if (mode.world) { for (const b of bays) { const on = mode === claw && b === bay; b.view.sync(time, { aiming: on && ['aim', 'lower'].includes(ctl.state), axes: on ? input.axes : { x: 0, y: 0 } }); b.view.chase(time, b.ctl.busy); } for (const q of stalls) q.view.sync(time); /* The strips stay off a short screen, where they would stand in front of the machines. The button still works. */ floor.root.visible = mode === home && innerHeight > 480; floor.sync(time); if (mode !== pinball && pin.view.root.visible) pin.view.sync(time, dt); if (mode !== alley && lane.view.root.visible) lane.view.sync(time, dt); }
    cull(dt); { const s = spotNow(); view.lampsAt(inRoom() ? [museum] : s ? [s.view] : bays.map(b => b.view)); } view.shadows(mode !== claw && mode !== gasha && mode !== pinball && mode !== alley, dt); view.render(dt, { world: !!mode.world, stage: !!mode.stage });
  };
  go('home'); view.cam.position.copy(view.pos); view.at.copy(view.look);
  let last = performance.now(), run = true; 
  // What you are doing decides how often to draw. A gamepad sends no events, so look at it on every refresh.
  const play = () => mode === pinball ? (pinWorld.balls.length && !pinRules.over ? 'reflex' : null) : mode === alley ? (alley.rolling || alley.charge != null || alley.swipe ? 'reflex' : null) : mode === claw ? (ctl.busy || round?.timed || cw.falling || cw.nudge.active || input.axes.x || input.axes.y ? 'busy' : null) : mode === gasha ? (disp.out && !disp.landed ? 'busy' : null) : null;
  for (const e of ['pointerdown', 'pointermove', 'pointerup', 'keydown', 'keyup', 'wheel', 'scroll']) addEventListener(e, () => pace.wake(performance.now()), { capture: true, passive: true });
  const padUsed = () => { try { return [...navigator.getGamepads()].some(p => p?.connected && (p.buttons.some(b => b.pressed) || p.axes.some(a => Math.abs(a) > 0.18))); } catch { return false; } };
  // The window changed shape. Draw at once, and let go of anything a thumb was holding if the phone turned.
  let wide = innerWidth > innerHeight; const refit = n => { if (!view.fit()) return; pace.wake(n); pace.last = -1e9; view.snap = true; if (wide !== (wide = innerWidth > innerHeight)) { input.drop(); $('joy').onpointercancel(); } };
  for (const [q, e] of [[window, 'resize'], [window, 'orientationchange'], [document, 'fullscreenchange'], [screen.orientation, 'change']]) q?.addEventListener?.(e, () => refit(performance.now()));
  const loop = n => { refit(n); if (run && padUsed()) pace.wake(n); if (run && pace.due(n, play())) { if (n - pace.touched > (store.s.zen && S().music ? 300000 : 20000) && !play()) audio.rest(); const dt = Math.min(0.1, (n - last) / 1000); last = n; frame(dt); } requestAnimationFrame(loop); };
  frame(1 / 60); $('boot').classList.add('gone'); requestAnimationFrame(loop);
  // Handle for automated tests and for poking around in the console.
  globalThis.theClaw = { store, audio, setMood, get cw() { return cw; }, get ctl() { return ctl; }, bays, use, stalls, useStall, pace, play, get disp() { return disp; }, view, stage, input, go, frame, room, shelves, challenges, startRound, rounds: ROUNDS, pinWorld, pinRules, pinball, pin, laneWorld, laneRules, alley, lane, get round() { return round; }, pause: v => { run = !v; }, get mode() { return mode.name; } };
}
start().catch(e => { console.error(e); document.querySelector('#boot p').textContent = 'The arcade could not start. ' + (e?.message ?? e); });
