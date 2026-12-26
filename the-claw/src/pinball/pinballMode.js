// The pinball screen: the flippers, the plunger, the score, and what a finished game pays.
import { PINBALL as P } from '../data/pinball.js';
import { ITEMS } from '../data/catalog.js';
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const $ = id => document.getElementById(id), num = n => Math.round(n).toLocaleString('en-US');
const LEFT = ['lb', 'lt', 'left'], RIGHT = ['rb', 'rt', 'right'];
import { Display, SCENES } from './dmd.js';
// The same callouts in words, for a screen reader.
const LINES = { ball: n => `Ball ${n.n}`, again: () => 'Extra ball', skill: () => 'Skill shot', saga: n => `${n.name}. ${n.task} ${n.count} times.`, sagaWon: n => `${n.name}: done`, crew: n => `${n.who.name} is aboard`, voyage: () => 'The ship sails', hungry: () => 'The serpent is hungry', ragnarok: () => 'Ragnarok. Three balls.', jackpot: () => 'Jackpot', super: () => 'Super jackpot', valhalla: () => 'Valhalla', saved: () => 'Ball saved', tilt: () => 'Tilt', lost: n => `Bonus ${num(n.points)}` };
const BIG = ['ragnarok', 'super', 'valhalla'];

export function pinballMode({ store, input, audio, view, pin, world, rules, go, btn, hint, toast }) {
  const pops = Array.from({ length: 12 }, () => { const e = document.createElement('i'); $('pnPops').append(e); return { e, t: 0 }; }); let turn = 0; const dots = new Display($('pnDots'));
  const m = { name: 'pinball', id: 'pinball', world: true, phase: 'ready', slow: 0, pan: 0, dots, won: [], wait: 0, shown: 0, beat: 0, get menu() { return this.phase !== 'play'; },
    enter() { this.aim(); this.wait = 0.7; if (rules.over) { const g = store.s.pinball.game; if (g) { rules.resume(g); this.phase = 'play'; } else if (this.phase !== 'over') this.phase = 'ready'; } else this.phase = 'play'; this.card(); this.hints(); this.paint(true); },
    exit() { $('purse').hidden = false; audio.synths(false); dots.stop(); world.pull = 0; this.pulling = false; for (const f of ['L', 'R']) world.flip(f, false); input.virtual.delete('lb'); input.virtual.delete('rb'); this.keep(); if (this.phase === 'over') this.phase = 'ready'; },
    // A game that is not over waits here, even after the browser closes.
    keep() { store.update(s => { s.pinball.game = rules.over ? null : rules.save(); }); },
    // On a wide screen the camera comes close and follows the lowest ball. The flippers are in view whenever a ball can reach them soon.
    aim(dt = 0) {
      const r = innerWidth / innerHeight, wide = r > 1, near = wide && this.phase === 'play' && !calm.matches, k = pin.view.shake, t = this.t ?? 0; let goal = 0;
      if (near) { const low = Math.min(...world.balls.map(b => b.x > 5.2 && b.y < 9 ? (this.pulling || world.waiting ? 0 : 12) : b.y + Math.min(0, b.vy) * 0.12)); goal = Number.isFinite(low) ? Math.max(0, Math.min(1, (low - 7.6) / 4.6)) : 0; }
      this.pan += (goal - this.pan) * (1 - Math.exp(-dt * (goal < this.pan ? 7 : 3.2))); const box = near ? { x0: -0.8, x1: 0.74, y0: -0.985, y1: 0.985 } : wide ? { x0: -0.9, x1: 0.9, y0: -0.97, y1: 0.96 } : { x0: -0.98, x1: 0.98, y0: -0.93, y1: 0.6 };
      const a = pin.view.camera(r, box, near ? 'low' : 'all'), b = near ? pin.view.camera(r, box, 'high') : a, pos = a.pos.clone().lerp(b.pos, this.pan), look = a.look.clone().lerp(b.look, this.pan); view.aim(pos.setX(pos.x + pin.x + Math.sin(t * 61) * k * 0.09), look.setX(look.x + pin.x + Math.sin(t * 61) * k * 0.09).setY(look.y + Math.sin(t * 47) * k * 0.06), { width: 0.1 }); view.lightOn(pin.x, 0);
    },
    card() {
      const on = this.phase !== 'play'; $('pinball').classList.toggle('playing', !on); $('purse').hidden = !on; $('pnCard').hidden = !on; if (!on) return; const over = this.phase === 'over', best = store.s.pinball.best; $('pnTitle').textContent = over ? num(rules.score) : P.name; $('pnTag').textContent = over ? (this.record ? 'A new best score' : 'Final score') : P.tagline;
      const at = over ? P.payout.findLastIndex(p => rules.score >= p.score) : -1; $('pnPay').replaceChildren(...P.payout.map((p, i) => { const d = document.createElement('div'); d.className = i === at ? 'on' : ''; for (const t of [p.score ? num(p.score) : 'Any score', `${p.tickets} ticket${p.tickets > 1 ? 's' : ''}`]) { const s = document.createElement('span'); s.textContent = t; d.append(s); } return d; }));
      const n = P.hoard.filter(i => store.count(i.id)).length; $('pnNote').textContent = over ? `You earned ${rules.tickets()} tickets.${best > rules.score ? ` Your best is ${num(best)}.` : ''}` : `${best ? `Best score: ${num(best)}. ` : ''}Hoard: ${n} of ${P.hoard.length} found.${store.s.zen ? ' A Zen game never ends. It pays nothing and keeps nothing.' : ''}`;
      $('pnBtns').replaceChildren(btn(`${over ? 'Play again' : 'Play'}, ${store.s.zen ? 'free' : `${P.cost} tickets`}`, () => this.play(), 'go'), btn('Hoard', () => go('collection', { tab: P.id }))); if (input.device !== 'touch') $('pnBtns').firstElementChild.focus();
    },
    play() { const g = store.topUp(P.cost); if (g) toast(`Someone left ${g} tickets on the glass. They are yours now.`, 3400); if (!store.spend(P.cost)) return; store.played(P.id); audio.coin(); audio.horn2(); rules.start(store.s.zen); this.phase = 'play'; dots.stop(); this.won = []; this.record = false; this.shown = 0; this.wait = 0.3; document.activeElement?.blur?.(); this.card(); this.keep(); this.hints(); },
    hints() { const e = $('pnHint'); e.textContent = ''; if (this.phase !== 'play') return; const ready = world.waiting && !world.waiting.auto; if (input.device === 'touch') e.textContent = ready ? 'Hold anywhere to pull the plunger. Let go to launch.' : ''; else hint(e, ready ? [['launch', 'Hold, then let go'], ['back', 'Leave']] : [['flip', 'Flippers'], ['x', 'Nudge'], ['back', 'Leave']]); for (const k of [...e.querySelectorAll('kbd')].slice(1)) k.before(document.createElement('br')); this.ready = ready; },
    action(a) {
      if (a === 'back') { go('home'); return; } if (a === 'menu') { go('settings'); return; } if (this.phase !== 'play') return;
      if (a === 'x' || a === 'y') { turn ^= 1; this.nudge(turn ? 3 : -3); }
      // A quick tap can start and end between two frames, so every press holds the flipper up for a moment.
      else if (LEFT.includes(a)) this.press('L'); else if (RIGHT.includes(a)) this.press('R'); else if (a === 'confirm') this.tapped = 0.05;
    },
    press(id) { this[`min${id}`] = 0.07; if (!world.waiting) rules.shift(id === 'L' ? -1 : 1); if (!rules.tilted && !this.wait) { world.flip(id, true); } },
    nudge(d) { if (this.phase === 'play' && !this.wait) rules.nudge(d); },
    // Every callout plays on the dot-matrix display, beside the table.
    say(type, n) { if (!SCENES[type]) return; if (type === 'crew') n = { ...n, who: P.crew[n.i] }; dots.show(type, n); $('pnSay').textContent = LINES[type]?.(n) ?? ''; },
    score(d, t) {
      const tags = [rules.calm ? 'Endless' : `Ball ${rules.ball}`]; if (rules.hot > 0) tags.push(`2X ${Math.ceil(rules.hot)}`); if (rules.combo > 1) tags.push(`Combo ${rules.combo}X`); if (rules.saveT > 0 && !rules.battle) tags.push('Ball save'); if (rules.valkyrie) tags.push('Valkyrie'); if (rules.extra) tags.push('Extra ball');
      const s = rules.saga, top = rules.tilted ? 'Tilt' : rules.feast > 0 ? `Valhalla ${Math.ceil(rules.feast)}` : rules.battle ? 'Ragnarok' : s && !rules.calm ? `${s.def.count - s.have} to go  ${Math.ceil(s.t)}` : s ? `${s.def.count - s.have} to go` : world.hungry ? 'Feed the serpent' : t % 5 < 2.5 ? `Serpent ${rules.bites}/${rules.need}` : `Crew ${rules.crew.filter(Boolean).length}/${P.crew.length}`; d.mid(top, 2, 2); d.fit(num(this.shown), 14, 3); d.mid(tags[Math.floor(t / 1.1) % tags.length], 33, 2);
      const heat = rules.battle || rules.feast > 0; for (let x = 0; x < 96; x += 2) d.line(x, 47, x, 47 - Math.round((heat ? 3.5 : 1.4) * (1 + Math.sin(x * 0.3 + t * (heat ? 11 : 3)))), 1);
    },
    pop(n) { const p = pops.reduce((a, b) => a.t < b.t ? a : b), [x, y] = view.project(pin.view.world(n.x, n.y, 1.1)); p.t = 0.75; p.e.textContent = num(n.points); p.e.className = ''; void p.e.offsetWidth; p.e.style.left = `${x}px`; p.e.style.top = `${y}px`; p.e.className = n.points >= 10000 ? 'on big' : n.points >= 2000 ? 'on mid' : 'on'; },
    react(n) {
      if (n.type === 'raw') { this.raw(n.e); return; } pin.view.react(n); this.say(n.type, n); if (n.points && n.x != null && n.type !== 'crew' && n.type !== 'toast' && !BIG.includes(n.type) && n.type !== 'sling' && n.type !== 'inlane') this.pop(n); const R = (ms, s) => input.rumble(ms, s);
      const step = this.step = this.stepT > 0 ? Math.min(14, (this.step ?? 0) + 1) : 0; if (['bumper', 'spinner', 'serpent', 'sling'].includes(n.type)) this.stepT = 1.2;
      if (n.type === 'bumper') { audio.shield(step); R(16, 0.55); } else if (n.type === 'sling') { audio.sling(); R(10, 0.35); } else if (n.type === 'serpent') { audio.hissy(step); R(24, 0.6); } else if (n.type === 'drop') { audio.knock(rules.drops.filter(Boolean).length); R(20, 0.5); } else if (n.type === 'hammer') { audio.anvil(rules.hammers.filter(Boolean).length); R(20, 0.5); } else if (n.type === 'lane') audio.chime(n.i); else if (n.type === 'inlane') audio.tap(0.6); else if (n.type === 'spinner') audio.whirl(); else if (n.type === 'ramp') { audio.rainbow(n.combo); R(50, 0.5); } else if (n.type === 'orbit') { audio.swoosh(n.combo); R(40, 0.45); }
      else if (n.type === 'hall') { audio.horn2(); R(60, 0.5); } else if (['drops', 'hammers', 'lanes', 'skill', 'sagaWon', 'saga'].includes(n.type)) { audio.win(true); R(120, 0.8); } else if (n.type === 'jackpot') { audio.jackpot(); R(160, 0.9); } else if (BIG.includes(n.type)) { audio.jackpot(); audio.horn2(); R(400, 1); this.slow = 0.55; } else if (n.type === 'crew') { audio.aboard(n.i); R(50, 0.6); } else if (n.type === 'voyage') { audio.horn2(); audio.jackpot(); R(300, 0.9); } else if (n.type === 'hungry') { audio.roar(); R(260, 0.8); } else if (n.type === 'toast') audio.jackpot(); else if (n.type === 'again') audio.win(true); else if (n.type === 'saved' || n.type === 'valkyrie') audio.rainbow(1); else if (n.type === 'nudge') { audio.thump(); R(40, 0.8); if (n.warn) toast('Careful. One more and it tilts.', 1200); } else if (n.type === 'tilt') { audio.alarm(); R(300, 1); } else if (n.type === 'lost') { audio.sink(); R(120, 0.4); } else if (n.type === 'ball') { this.hints(); this.keep(); }
      if (n.type === 'feat') this.feat(n.id); if (n.type === 'over') this.finish();
    },
    raw(e) { if (e.type === 'swallow') dots.show('swallow'); if (e.type === 'flip') audio.flip(); else if (e.type === 'bat') { audio.bat(e.v); input.rumble(12, Math.min(0.7, e.v / 40)); } else if (e.type === 'wall') audio.tick(e.v); else if (e.type === 'clack') audio.tap(1.4); else if (e.type === 'launch') { audio.swoosh(1); input.rumble(60, 0.5); } else if (e.type === 'rampIn' || e.type === 'stairsIn') audio.climb(); else if (e.type === 'swallow') { audio.gulp(); input.rumble(500, 0.9); } else if (e.type === 'spit') { audio.roar(); audio.pop(); input.rumble(90, 1); } else if (e.type === 'hallOut') audio.pop(); },
    // Things in the hoard are yours the moment you earn them. They get their own screen after the game.
    feat(id) { const i = P.hoard.find(q => q.feat === id); if (!i || rules.calm || store.count(i.id)) return; store.collect(i.id); this.won.push(i.id); toast(`New in your hoard: ${i.name}`, 2600); },
    finish() {
      const t = rules.tickets(), won = this.won; this.record = rules.score > store.s.pinball.best; this.won = []; this.phase = 'over'; store.update(s => { s.tickets += t; s.pinball.games++; s.pinball.best = Math.max(s.pinball.best, rules.score); s.pinball.game = null; }); for (const f of ['L', 'R']) world.flip(f, false); audio.win(this.record);
      if (won.length) { this.held = true; go('reveal', { queue: won.map(id => ({ item: ITEMS.get(id), isNew: true, gain: 'It is in your hoard.' })), back: 'pinball' }); this.phase = 'over'; } else this.card();
    },
    paint(now) {
      const goal = rules.score; this.shown = now || goal - this.shown < 20 ? goal : this.shown + (goal - this.shown) * 0.22; const set = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }; set('pnScore', num(this.shown)); set('pnBall', this.phase === 'play' ? rules.calm ? 'Endless ball' : `Ball ${rules.ball} of ${P.balls}` : ''); const s = rules.saga;
      const line = rules.tilted ? ['Tilt', 'Wait for the next ball.'] : rules.feast > 0 ? ['Valhalla', 'Every big shot pays. No ball is lost.'] : rules.battle ? ['Ragnarok', rules.jackpots >= P.jackpots ? 'Hit the serpent!' : 'Shoot ramps and orbits'] : world.hungry ? ['It is hungry', 'Feed the ball to the serpent.'] : s ? [s.def.name, `${s.def.task}: ${s.have} of ${s.def.count}`] : ['Mead hall', 'Shoot it to start a saga']; set('pnCrew', `Crew ${rules.crew.filter(Boolean).length} of ${P.crew.length}`); set('pnGoal', line[0]); set('pnTask', line[1]); set('pnTime', s && !rules.battle && !rules.tilted && !rules.calm ? `${Math.ceil(s.t)}s` : ''); const x = []; if (rules.hot > 0) x.push(`2X ${Math.ceil(rules.hot)}s`); if (rules.combo > 1) x.push(`Combo ${rules.combo}X`); if (rules.saveT > 0 && !rules.battle) x.push('Ball save'); if (rules.valkyrie) x.push('Valkyrie'); set('pnTags', x.join('  ')); set('pnBite', rules.battle ? '' : `Serpent ${Math.min(rules.bites, rules.need)} of ${rules.need}`);
    },
    update(dt, t) {
      this.t = t; this.aim(dt); audio.synths(this.phase === 'play' && !store.s.zen && store.s.settings.music, rules.battle || rules.feast > 0 ? 2 : rules.saga || world.hungry || rules.hot > 0 ? 1 : 0); dots.tick(dt, (d, q) => this.score(d, q)); for (const p of pops) if (p.t > 0 && (p.t -= dt) <= 0) p.e.className = ''; this.stepT = Math.max(0, (this.stepT ?? 0) - dt); if (this.phase !== 'play') { pin.view.sync(t, dt); return; }
      this.wait = Math.max(0, this.wait - dt); const slow = this.slow > 0 ? 0.3 : 1; this.slow = Math.max(0, this.slow - dt);
      const b = world.waiting, manual = b && !b.auto; if (!!manual !== !!this.ready) this.hints(); this.minL = Math.max(0, (this.minL ?? 0) - dt); this.minR = Math.max(0, (this.minR ?? 0) - dt); this.tapped = Math.max(0, (this.tapped ?? 0) - dt);
      const held = l => l.some(a => input.held(a)) , L = held(LEFT) || this.minL > 0, Rr = held(RIGHT) || this.minR > 0; world.flip('L', L && !rules.tilted && !this.wait); world.flip('R', Rr && !rules.tilted && !this.wait);
      const pull = input.held('confirm') || this.tapped > 0 || input.held('down') || ((L || Rr) && input.device === 'touch'); if (manual && !this.wait) { if (pull) { this.pulling = true; world.pull = Math.min(1, world.pull + dt / 0.85); } else if (this.pulling) { this.pulling = false; world.launch(world.pull); world.pull = 0; } } else { this.pulling = false; world.pull = Math.max(0, world.pull - dt * 8); }
      if (!this.wait) { world.update(dt * slow); rules.update(dt * slow); } const notes = rules.notes; rules.notes = []; for (const n of notes) { this.react(n); if (this.held) break; } if (this.held) { this.held = false; return; }
      if (rules.battle) { this.beat -= dt; if (this.beat <= 0) { this.beat = 0.25; this.bar = ((this.bar ?? -1) + 1) % 8; audio.drums(this.bar); } } $('pnPull').style.transform = `scaleY(${world.pull})`; $('pnPull').parentElement.hidden = !manual; this.paint(); pin.view.sync(t, dt);
    },
  };
  // Each half of the screen is a flipper. Two thumbs, no aiming.
  for (const [id, a] of [['pnL', 'lb'], ['pnR', 'rb']]) { const z = $(id), ids = new Set(); z.addEventListener('pointerdown', e => { if (m.phase !== 'play') return; ids.add(e.pointerId); try { z.setPointerCapture(e.pointerId); } catch { /* fine */ } input.virtual.add(a); m.action(a); e.preventDefault(); }); for (const q of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(q, e => { ids.delete(e.pointerId); if (!ids.size) input.virtual.delete(a); }); }
  $('pnNudge').addEventListener('pointerdown', e => { e.preventDefault(); turn ^= 1; m.nudge(turn ? 3 : -3); }); $('pnNudge').addEventListener('click', e => { if (!e.detail) { turn ^= 1; m.nudge(turn ? 3 : -3); } });
  return m;
}
