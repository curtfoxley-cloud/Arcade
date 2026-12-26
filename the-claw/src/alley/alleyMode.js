// The alley roller screen: aiming, rolling, the score, and what a finished game pays.
import { ALLEY as A } from '../data/alley.js';
import { ITEMS } from '../data/catalog.js';
import { REACH, START } from './lane.js';
import { readSwipe, launch } from './swipe.js';
const $ = id => document.getElementById(id), num = n => Math.round(n).toLocaleString('en-US'), clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
// Seconds for the meter to fill, pixels before a drag counts as a roll, how fast the lane runs, and how far the ball follows your finger.
const FILL = 1, SWIPE = 8, PACE = 1.45, LEAD = 1.1;

export function alleyMode({ store, input, audio, view, spot, world, rules, go, btn, hint, toast }) {
  const pops = Array.from({ length: 5 }, () => { const e = document.createElement('i'); $('alPops').append(e); return { e, t: 0 }; }), players = A.band.map(b => { const e = document.createElement('span'); e.textContent = `${b.ring} ${b.plays}`; $('alBand').append(e); return e; });
  const m = { name: 'alley', id: 'alley', world: true, phase: 'ready', aim: { x: 0, turn: 0, spin: 0 }, power: 0, charge: null, swipe: null, queued: null, wait: 0, close: 0, shown: 0, sayT: 0, won: [],
    get menu() { return this.phase !== 'play'; }, get rolling() { return !!world.ball; }, get waiting() { return this.phase === 'play' && !rules.over && !world.ball && this.wait <= 0; },
    enter() { this.stop(); this.wait = 0.35; if (rules.over) { const g = store.s.alley.game; if (g) { rules.resume(g); this.phase = 'play'; } else if (this.phase !== 'over') this.phase = 'ready'; } else this.phase = 'play'; this.card(); this.hints(); this.paint(true); },
    exit() { this.stop(); world.clear(); world.events = []; audio.blues(false); this.keep(); if (this.phase === 'over') this.phase = 'ready'; },
    stop() { this.charge = null; this.swipe = null; this.queued = null; this.eager = false; this.power = 0; },
    // A game that is not over waits here, even after the browser closes. A ball that was rolling comes back to you.
    keep() { store.update(s => { s.alley.game = rules.over ? null : rules.save(); }); },
    look(dt) { const wide = innerWidth > innerHeight, r = innerWidth / innerHeight, b = wide ? { x: Math.min(0.96, 1 - 0.5 / r), y0: -0.97, y1: 0.93 } : { x: 0.96, y0: -0.62, y1: 0.6 }, goal = this.phase === 'play' && this.flown && (world.ball || this.wait > 0) ? 0.55 : 0; this.close += (goal - this.close) * Math.min(1, dt * 7); const a = spot.view.camera(r, b, false), c = spot.view.camera(r, b, true); view.aim(a.pos.clone().lerp(c.pos, this.close), a.look.clone().lerp(c.look, this.close), { width: 0.1 }); view.lightOn(spot.x, 0); },
    card() {
      const on = this.phase !== 'play'; $('alley').classList.toggle('playing', !on); $('alCard').hidden = !on; if (!on) return; const over = this.phase === 'over', best = store.s.alley.best; $('alTitle').textContent = over ? num(rules.score) : A.name; $('alTag').textContent = over ? (this.record ? 'A new best score' : 'Final score') : A.tagline;
      const at = over ? A.payout.findLastIndex(p => rules.score >= p.score) : -1; $('alPay').replaceChildren(...A.payout.map((p, i) => { const d = document.createElement('div'); d.className = i === at ? 'on' : ''; for (const t of [p.score ? num(p.score) : 'Any score', `${p.tickets} tickets`]) { const s = document.createElement('span'); s.textContent = t; d.append(s); } return d; }));
      const n = A.gigs.filter(i => store.count(i.id)).length; $('alNote').textContent = over ? `${rules.free ? 'Zen game. Just for fun.' : `You earned ${rules.tickets()} tickets.`}${best > rules.score ? ` Your best is ${num(best)}.` : ''}` : `The lit ring pays double. The last ball doubles again. Each new ring brings in a player, and a full band pays ${A.full}. ${best ? `Best: ${num(best)}. ` : ''}Prizes: ${n} of ${A.gigs.length}.`;
      $('alBtns').replaceChildren(btn(`${over ? 'Play again' : 'Play'}, ${store.s.zen ? 'free' : `${A.cost} tickets`}`, () => this.play(), 'go'), btn('Prizes', () => go('collection', { tab: A.id }))); if (input.device !== 'touch') $('alBtns').firstElementChild.focus();
    },
    play() { const g = store.topUp(A.cost); if (g) toast(`Someone left ${g} tickets in the ball return. They are yours now.`, 3400); if (!store.spend(A.cost)) return; store.played(A.id); audio.coin(); world.warm(); rules.start(store.s.zen); this.phase = 'play'; this.won = []; this.record = false; this.shown = 0; this.wait = 0.25; this.aim = { x: 0, turn: 0, spin: 0 }; this.stop(); this.mark = null; document.activeElement?.blur?.(); this.card(); this.keep(); this.hints(); this.paint(true); },
    hints() { const e = $('alHint'); e.textContent = ''; if (this.phase !== 'play') return; if (input.device === 'touch') e.textContent = 'Swipe up to roll. Swipe at an angle to aim. Curve your swipe to spin the ball.'; else hint(e, [['aim', 'Move'], ['angle', 'Angle'], ['spin', 'Spin'], ['confirm', 'Hold, then let go to roll'], ['back', 'Leave']]); for (const k of [...e.querySelectorAll('kbd')].slice(1)) k.before(document.createElement('br')); },
    action(a) { if (a === 'back') { if (this.charge != null) { this.stop(); return; } go('home'); return; } if (a === 'menu') { go('settings'); return; } if (a !== 'confirm' || this.swipe || this.phase !== 'play') return; if (this.waiting) { this.charge = 0; this.tapped = 0.05; } else this.eager = true; },
    roll() { const power = this.power; this.mark = power; this.stop(); this.flown = false; world.roll({ ...launch(this.aim), power, ahead: this.ahead ?? 0 }); if (this.aim.spin) this.aim.spin = 0; this.ahead = 0; audio.rolling(power); input.rumble(30, 0.3 + power * 0.4); },
    // Where a finger is on the lane, from -1 to 1.
    across(px) { const [a] = view.project(spot.view.world(-REACH, 0, START)), [b] = view.project(spot.view.world(REACH, 0, START)); return clamp((px - a) / (b - a) * 2 - 1); },
    // You can start the next swipe while the last ball is still falling. It rolls as soon as the lane is clear.
    down(e) { if (this.phase !== 'play' || rules.over || this.charge != null || (world.ball && !this.flown)) return; this.queued = null; this.swipe = { x: e.clientX, y: e.clientY, path: [[e.clientX, e.clientY]], span: Math.max(100, Math.min(innerHeight * 0.56, e.clientY * 0.85)) }; this.aim = { x: this.across(e.clientX), turn: 0, spin: 0 }; },
    move(e) { const s = this.swipe; if (!s) return; const up = s.y - e.clientY - SWIPE; if (up <= 0) { this.power = 0; this.aim = { x: this.across(e.clientX), turn: 0, spin: 0 }; s.x = e.clientX; s.path = [[e.clientX, e.clientY]]; return; } this.power = clamp(up / s.span, 0, 1); s.path.push([e.clientX, e.clientY]); Object.assign(this.aim, readSwipe(s.path)); },
    up(e) { if (!this.swipe) return; if (e.type !== 'pointercancel') this.move(e); if (e.type !== 'pointercancel' && this.power > 0.02) { this.ahead = this.power * LEAD; if (this.waiting) this.roll(); else { this.queued = { aim: this.aim, power: this.power, ahead: this.ahead }; this.swipe = null; } } else this.stop(); },
    say(a, b = '', t = 1.6) { const e = $('alSay'); e.firstElementChild.textContent = a; e.lastElementChild.textContent = b; e.className = ''; void e.offsetWidth; e.className = 'on'; this.sayT = t; },
    pop(n, big) { const p = pops.reduce((a, b) => a.t < b.t ? a : b), [x, y] = view.project(spot.view.world(n.x, n.y + 0.45, n.z)); p.t = 0.9; p.e.textContent = num(n.points); p.e.className = ''; void p.e.offsetWidth; p.e.style.left = `${x}px`; p.e.style.top = `${y}px`; p.e.className = big ? 'on big' : 'on'; },
    hear(e) {
      if (e.type === 'knock') { audio.wood(e.v); input.rumble(10, Math.min(0.6, e.v / 9)); } else if (e.type === 'jump') { this.flown = true; audio.swoosh(0); } else if (e.type === 'drop') audio.clunk(0.7);
      else if (e.type === 'short') { this.say('Too soft', 'The ball rolled back. Try again.'); audio.miss(); this.wait = 0.15; } else if (e.type === 'cup' || e.type === 'gutter') { rules.land(e.type === 'cup' ? e.id : 'gutter', { x: e.x, y: e.y, z: e.z }); this.wait = rules.over ? 1.3 : 0.08; if (rules.over) this.stop(); }
    },
    react(n) {
      spot.view.react(n); if (n.type === 'ring') { this.pop(n, n.points >= 100); audio.lick(n.ring, n.lit); input.rumble(n.lit ? 130 : 50, n.lit ? 0.9 : 0.5); if (n.lit) this.say(`Lit ${n.ring}`, `${n.points} points`); }
      else if (n.type === 'gutter') { this.pop(n); audio.wah(); input.rumble(90, 0.3); } else if (n.type === 'join') { this.say(`${n.who.who} on ${n.who.plays}`, `${rules.band.length} of ${A.band.length} on stage`, 1.9); } else if (n.type === 'full') { this.say('The whole band is in', `${n.points} points`, 2.6); audio.win(true); input.rumble(300, 1); } else if (n.type === 'ball') { this.keep(); if (n.last) this.last = 1; } else if (n.type === 'feat') this.feat(n.id);
    },
    // Prizes are yours the moment you earn them. They get their own screen after the game.
    feat(id) { const i = A.gigs.find(q => q.feat === id); if (!i || rules.free || store.count(i.id)) return; store.collect(i.id); this.won.push(i.id); toast(`New prize: ${i.name}`, 2600); },
    finish() {
      const t = rules.tickets(), won = this.won; this.record = !rules.free && rules.score > store.s.alley.best; this.won = []; this.phase = 'over'; store.update(s => { s.tickets += t; if (!rules.free) { s.alley.games++; s.alley.best = Math.max(s.alley.best, rules.score); } s.alley.game = null; }); audio.win(this.record);
      if (won.length) { go('reveal', { queue: won.map(id => ({ item: ITEMS.get(id), isNew: true, gain: 'You earned it on the lane.' })), back: 'alley' }); this.phase = 'over'; } else this.card();
    },
    paint(now) {
      const goal = rules.score, set = (id, t) => { const e = $(id); if (e.textContent !== t) e.textContent = t; }; this.shown = now || goal - this.shown < 3 ? goal : this.shown + (goal - this.shown) * 0.2; set('alScore', num(this.shown)); set('alBall', rules.over ? '' : `Ball ${rules.ball} of ${A.balls}`); set('alLast', rules.last && !rules.over ? 'Last ball. Everything 2X.' : '');
      set('alLit', rules.over ? '' : `The ${rules.lit} is lit`); set('alWorth', rules.over ? '' : `It pays ${rules.worth(rules.lit)}`); players.forEach((e, i) => { const c = rules.band.includes(A.band[i].id) ? 'on' : ''; if (e.className !== c) e.className = c; });
      const on = this.phase === 'play'; $('alMeter').hidden = !on; $('alFill').style.transform = `scaleY(${this.power})`; const k = $('alMark'); k.hidden = this.mark == null; if (this.mark != null) k.style.bottom = `${this.mark * 100}%`;
    },
    update(dt, t) {
      this.look(dt); for (const p of pops) if (p.t > 0 && (p.t -= dt) <= 0) p.e.className = ''; if (this.sayT > 0 && (this.sayT -= dt) <= 0) $('alSay').className = '';
      const live = this.phase === 'play'; audio.blues(live, rules.band); if (live) {
        this.wait = Math.max(0, this.wait - dt); this.tapped = Math.max(0, (this.tapped ?? 0) - dt);
        if (this.waiting && this.queued) { const q = this.queued; this.aim = q.aim; this.power = q.power; this.ahead = q.ahead; this.roll(); } if (this.eager && !input.held('confirm')) this.eager = false; if (this.waiting && this.eager) { this.eager = false; this.charge = 0; }
        if (this.waiting && !this.swipe) {
          const by = (r, l) => (input.held(r) ? 1 : 0) - (input.held(l) ? 1 : 0), turn = by('rb', 'lb'), spin = by('rt', 'lt') + input.look.x, slow = this.charge == null ? 1 : 0.4; this.aim.x = clamp(this.aim.x + input.axes.x * dt * 1.5 * slow); this.aim.turn = clamp(this.aim.turn + turn * dt * 1.3 * slow); this.aim.spin = clamp(this.aim.spin + spin * dt * 1.6 * slow);
          // The meter fills and empties for as long as you hold.
          if (this.charge != null) { this.charge += dt; const k = this.charge / FILL % 2; this.power = k > 1 ? 2 - k : k; if (!input.held('confirm') && this.tapped <= 0) this.roll(); }
        }
        world.update(dt * PACE); const ev = world.events; world.events = []; for (const e of ev) this.hear(e); const notes = rules.notes; rules.notes = []; for (const n of notes) this.react(n);
        if (rules.over && this.wait <= 0) { this.finish(); return; } this.paint();
      }
      spot.view.sync(t, dt, { aim: this.waiting ? { ...launch(this.aim), power: this.power || 0.5, ahead: this.swipe ? this.power * LEAD : 0 } : null, beat: audio.jamBeat ?? undefined });
    },
  };
  return m;
}
