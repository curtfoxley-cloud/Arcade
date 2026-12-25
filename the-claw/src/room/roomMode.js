// The collection room screens: the shelves, and the drawer you pick from.
import * as THREE from 'three';
import { COLLECTIONS, ITEMS } from '../data/catalog.js';
import { DISPLAYS, COLS } from '../data/displays.js';
import { MUSEUM, GAP, spotOf } from '../render/museum.js';
import { SLOTS } from './shelves.js';
const $ = id => document.getElementById(id), tabOf = id => COLLECTIONS.find(c => c.items.includes(id)).id;

export function roomModes({ store, view, input, audio, shelves, museum, go, btn, hint, toast, setTag, turnAxis }) {
  const room = { name: 'room', id: 'room', world: true, cur: { d: 0, i: 0 }, held: null,
    enter(arg, from) { museum.sync(); this.held = null; this.dirty = false; this.snap = from !== 'picker'; if (arg?.placed) audio.clunk(0.5); this.paint(); if (from !== 'picker' && !Object.keys(store.s.items).length) toast('Nothing to show yet. Win something and bring it here.', 3600); },
    exit() { this.held = this.ptr = null; if (this.dirty) store.save(); this.dirty = false; },
    get here() { return shelves.at(DISPLAYS[this.cur.d].id, this.cur.i); }, get open() { return shelves.open(DISPLAYS[this.cur.d], this.cur.i); },
    hints() { this.paint(); },
    paint() {
      const q = this.here, d = DISPLAYS[this.cur.d], item = this.held ? ITEMS.get(shelves.at(DISPLAYS[this.held.d].id, this.held.i).id) : q && ITEMS.get(q.id), b = []; $('rmPrev').disabled = !this.cur.d; $('rmNext').disabled = this.cur.d === DISPLAYS.length - 1;
      if (item) setTag($('rmTag'), item); else { $('rmTag').textContent = d.name; $('rmTag').style.color = ''; } $('rmName').textContent = item ? item.name : this.open ? 'An empty spot' : 'This shelf is shut';
      const can = Object.keys(store.s.items).some(id => shelves.spare(id) > 0);
      if (this.held) { b.push(btn('Set down', () => this.drop(), 'go'), btn('Put away', () => this.away())); hint($('rmHint'), [['move', 'Carry'], ['confirm', 'Set down'], ['x', 'Put away'], ['back', 'Cancel']]); }
      else if (q) { b.push(btn('Move', () => this.lift()), btn('Turn', () => { q.r += Math.PI / 4; store.save(); museum.sync(); }), btn(q.fav ? 'Unstar' : 'Star', () => this.star()), btn('Look closer', () => this.look()), btn('Put away', () => this.away())); hint($('rmHint'), [['confirm', 'Move'], ['turn', 'Turn'], ['y', q.fav ? 'Unstar' : 'Star'], ['x', 'Look closer'], ['back', 'Leave']]); }
      else { const p = btn('Place something', () => this.place(), 'go'), f = btn('Fill for me', () => this.fill()); p.disabled = !this.open || !can; f.disabled = !can; b.push(p, f); hint($('rmHint'), [['move', 'Look around'], ['confirm', 'Place'], ['x', 'Fill for me'], ['back', 'Leave']]); }
      $('rmBtns').replaceChildren(...b);
    },
    to(d, i) { if (d === this.cur.d && i === this.cur.i) return; this.cur = { d, i }; this.paint(); },
    shift(n) { const d = Math.max(0, Math.min(DISPLAYS.length - 1, this.cur.d + n)); if (d !== this.cur.d) { audio.ui(); this.to(d, this.cur.i); } },
    place() { if (!this.open) { audio.miss(); toast('This shelf opens when you find more for this cabinet.'); return; } if (!Object.keys(store.s.items).some(id => shelves.spare(id) > 0)) { toast(Object.keys(store.s.items).length ? 'Everything you own is already on show.' : 'Nothing to show yet. Win something and bring it here.'); return; } go('picker', { ...this.cur }); },
    fill() { const n = shelves.fill(DISPLAYS[this.cur.d]); museum.sync(); this.paint(); if (n) { audio.clunk(0.6); audio.coin(); toast(`Placed ${n} thing${n > 1 ? 's' : ''}. It looks intentional.`); } else { audio.miss(); toast('Nothing new to add to this cabinet.'); } },
    lift() { this.held = { ...this.cur }; audio.tap(); this.paint(); },
    drop() { const h = this.held, c = this.cur; if (!shelves.move(DISPLAYS[h.d].id, h.i, DISPLAYS[c.d].id, c.i)) { audio.miss(); toast('That shelf is still shut.'); return; } this.held = null; audio.clunk(0.5); input.rumble(30, 0.3); museum.sync(); this.paint(); },
    away() { const c = this.held ?? this.cur; shelves.clear(DISPLAYS[c.d].id, c.i); this.held = null; audio.tap(0.7); museum.sync(); this.paint(); },
    star() { const on = shelves.favorite(DISPLAYS[this.cur.d].id, this.cur.i); if (on) audio.coin(); else audio.tap(); museum.sync(); this.paint(); },
    look() { const id = this.here.id; go('collection', { tab: tabOf(id), id }); },
    action(a) {
      const { d, i } = this.cur, col = i % COLS;
      if (a === 'left') { if (col) this.to(d, i - 1); else if (d) this.to(d - 1, i + COLS - 1); audio.ui(); } else if (a === 'right') { if (col < COLS - 1) this.to(d, i + 1); else if (d < DISPLAYS.length - 1) this.to(d + 1, i - COLS + 1); audio.ui(); }
      else if (a === 'up') { if (i >= COLS) { this.to(d, i - COLS); audio.ui(); } } else if (a === 'down') { if (i < SLOTS - COLS) { this.to(d, i + COLS); audio.ui(); } }
      else if (this.held) { if (a === 'confirm') this.drop(); else if (a === 'x') this.away(); else if (a === 'back') { this.held = null; audio.tap(0.7); this.paint(); } }
      else if (a === 'back') go('home'); else if (a === 'menu') go('settings'); else if (this.here) { if (a === 'confirm') this.lift(); else if (a === 'y') this.star(); else if (a === 'x') this.look(); } else if (a === 'confirm') this.place(); else if (a === 'x') this.fill();
    },
    // Moving past a spot with the D-pad held should keep going, so repeats count here.
    repeats: true,
    update(dt, time) {
      const q = this.here, t = turnAxis(); if (q && t && !this.held) { q.r += t * dt * 2.6; this.dirty = true; museum.sync(); } else if (this.dirty) { this.dirty = false; store.save(); }
      museum.frame(time, this.cur, this.held); const x = MUSEUM + this.cur.d * GAP; view.aim(new THREE.Vector3(x, 5.2, 14.8), new THREE.Vector3(x, 4.15, 0), { width: 9.9, snap: this.snap }); view.lightOn(x); this.snap = false;
    },
    // Which spot is under the finger, in this cabinet or the ones beside it.
    spotAt(e) { for (const d of [this.cur.d, this.cur.d - 1, this.cur.d + 1]) if (DISPLAYS[d]) for (let i = 0; i < SLOTS; i++) { const p = spotOf(d, i); p.x += MUSEUM; const [x0, y0] = view.project(new THREE.Vector3(p.x - 0.88, p.y + 2.1, 0.5)), [x1, y1] = view.project(new THREE.Vector3(p.x + 0.88, p.y - 0.05, 0.5)); if (e.clientX > x0 && e.clientX < x1 && e.clientY > y0 && e.clientY < y1) return { d, i }; } return null; },
    down(e) { this.ptr = { x: e.clientX, y: e.clientY, spot: this.spotAt(e), was: { ...this.cur } }; },
    move(e) { const p = this.ptr; if (!p) return; if (!p.go && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 9) { p.go = true; const s = p.spot; if (s && !this.held && shelves.at(DISPLAYS[s.d].id, s.i)) { this.to(s.d, s.i); this.lift(); p.carry = true; } } if (p.carry) { const s = this.spotAt(e); if (s && s.d === this.held.d) this.to(s.d, s.i); } },
    up(e) {
      const p = this.ptr; this.ptr = null; if (!p) return; if (p.carry) { if (this.held) this.drop(); return; } if (p.go) { const dx = e.clientX - p.x; if (Math.abs(dx) > 50) this.shift(dx < 0 ? 1 : -1); return; }
      const s = p.spot; if (!s) return; const same = s.d === this.cur.d && s.i === this.cur.i; this.to(s.d, s.i); audio.ui(); if (this.held) this.drop(); else if (!this.here && (same || input.device === 'touch') && this.open) this.place();
    },
  };
  // The drawer: everything you own that is not on show, this cabinet's things first.
  const picker = { name: 'picker', id: 'picker', menu: true, world: true,
    enter(spot) {
      this.spot = spot; const d = DISPLAYS[spot.d], rank = c => d.home.includes(c.id) ? 0 : 1, list = [...COLLECTIONS].sort((a, b) => rank(a) - rank(b)).flatMap(c => c.items).filter(id => shelves.spare(id) > 0);
      $('pkGrid').replaceChildren(...list.map(id => { const item = ITEMS.get(id), n = shelves.spare(id), b = document.createElement('button'), im = new Image(); b.className = 'cell'; b.dataset.id = id; im.src = view.thumb(item); im.alt = ''; b.append(im); b.setAttribute('aria-label', item.name); if (n > 1) { const u = document.createElement('u'); u.textContent = '×' + n; b.append(u); } b.onclick = () => { shelves.put(d.id, spot.i, id); go('room', { placed: true }); }; b.onfocus = () => { $('pkName').textContent = item.name; }; return b; }));
      $('pkName').textContent = 'What goes here?'; $('pkGrid').scrollTop = 0; if (input.device !== 'touch') $('pkGrid').firstElementChild?.focus();
    },
    action(a) { if (a === 'back') go('room'); }, update(dt, time) { room.update.call({ ...room, cur: room.cur, held: null, here: null, dirty: false, snap: false }, dt, time); },
  };
  return { room, picker };
}
