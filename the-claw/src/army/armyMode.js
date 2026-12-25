// The War Table screen. Pick a troop to stand it on the marked spot. Tap a spot to choose it, or to take a figure back.
import { ITEMS } from '../data/catalog.js';
import { FORMATIONS } from '../data/formations.js';
import { forget } from '../render/models.js';
import { ARMY, CAMP, WarTable, miniOf } from './table.js';
const $ = id => document.getElementById(id);

export function armyMode({ store, stage, view, input, audio, go, btn, hint, toast, turnAxis, clock }) {
  const table = new WarTable(store);
  return { name: 'army', id: 'army', menu: true, stage: true, f: ARMY.forms[0], cur: 0,
    enter() { this.yaw = null; this.cur = Math.max(0, table.empty(this.f.form)); this.tabs(); this.paint(); this.hints(); },
    exit() { stage.clear(); if (this.shown) forget(this.shown); this.shown = null; },
    tabs() { $('amTabs').replaceChildren(...ARMY.forms.map(f => { const b = btn(store.count(f.id) ? `✓ ${f.name}` : f.name, () => { this.f = f; this.cur = Math.max(0, table.empty(f.form)); this.tabs(); this.paint(); if (input.device !== 'touch') $('amTabs').querySelector('.sel').focus(); }); b.classList.toggle('sel', f === this.f); return b; })); $('amTabs').querySelector('.sel').scrollIntoView({ inline: 'center', block: 'nearest' }); },
    draw() {
      const { form } = this.f, men = table.men(form), id = `war:${form}:${men.join()}:${this.cur}`; if (id === this.shown) return; const old = this.shown, y = stage.item && old ? [stage.yaw, stage.pitch, stage.age] : null;
      stage.show({ id, model: 'wartable', opts: { form, men, cur: this.cur }, tilt: 0.5, rarity: store.count(this.f.id) ? 'legendary' : 'rare' }, { hop: false }); if (y) [stage.yaw, stage.pitch, stage.age] = y; this.shown = id; if (old) forget(old);
    },
    paint() {
      const { f } = this, { form } = f, at = document.activeElement?.dataset?.key, men = table.men(form), full = table.full(form);
      $('amGrid').replaceChildren(...table.troops(form).map(t => { const item = ITEMS.get(miniOf(t)), own = store.count(item.id), n = table.left(form, t), b = document.createElement('button'), im = new Image(), u = document.createElement('u'); b.className = 'cell' + (own ? '' : ' no') + (own && !n ? ' out' : ''); b.dataset.key = t; im.src = view.thumb(item); im.alt = ''; u.textContent = own ? `${n} left` : '0'; b.append(im, u); b.setAttribute('aria-label', own ? `${item.name}, ${n} left` : `${item.name}, not found yet`); b.onclick = () => this.put(t); return b; }));
      const fill = btn('Fill the ranks', () => this.fill(), 'go'), clear = btn('Clear the table', () => { table.clear(form); this.cur = 0; audio.tap(0.7); this.paint(); }); fill.dataset.key = 'fill'; clear.dataset.key = 'clear'; fill.disabled = full || !table.troops(form).some(t => table.left(form, t) > 0 && table.spotFor(form, t) >= 0); clear.disabled = !men.some(Boolean); $('amBtns').replaceChildren(fill, clear);
      $('amTag').textContent = full ? 'Formation complete' : `${men.filter(Boolean).length} of ${men.length} in place`; $('amName').textContent = f.name;
      const need = table.missing(form).filter(q => q.minis); $('amText').textContent = full ? f.text : need.length ? `Still to find: ${need.map(q => q.kind === 'color' ? q.name : `${q.minis} more ${q.name} miniature${q.minis > 1 ? 's' : ''}, ${q.each} figures each`).join('. ')}.` : 'Everyone is here. Put them in place.';
      this.draw(); if (at) ($('army').querySelector(`[data-key="${at}"]:not(:disabled)`) ?? $('amGrid').firstElementChild).focus();
    },
    hints() { if (input.device === 'touch') $('amHint').textContent = 'Tap a troop to place it. Tap a figure on the table to take it back.'; else hint($('amHint'), [['confirm', 'Place'], ['x', 'Take one back'], ['y', 'Fill the ranks'], ['back', 'Back']]); },
    put(t) {
      const { form } = this.f, item = ITEMS.get(miniOf(t)); if (!store.count(item.id)) { audio.miss(); toast(`Find ${item.name} at ${CAMP.name}.`); return; }
      if (table.left(form, t) < 1) { audio.miss(); toast('All of them are on the table. Another miniature brings more.'); return; } const i = table.spotFor(form, t, this.cur); if (i < 0) { audio.miss(); toast('Every spot for them is taken.'); return; }
      table.place(form, i, t); this.next(i); audio.clunk(0.4); input.rumble(18, 0.3); this.done();
    },
    next(i) { const n = table.empty(this.f.form, i); if (n >= 0) this.cur = n; else this.cur = -1; },
    fill() { if (table.fill(this.f.form)) { this.next(0); audio.clunk(0.8); input.rumble(50, 0.5); this.done(); } },
    done() { const won = table.finish(this.f); if (won) { audio.win(true); audio.drumroll(); input.rumble(200, 0.8); toast(`${this.f.name} complete. ${won} tickets, and it can stand in the Room.`, 3600); this.tabs(); } this.paint(); },
    action(a) { if (a === 'back') go('gasha'); else if (a === 'y') this.fill(); else if (a === 'x') { const m = table.men(this.f.form), i = m.findLastIndex(Boolean); if (i >= 0) this.back(i); } },
    back(i) { table.remove(this.f.form, i); this.cur = i; audio.tap(0.7); this.paint(); },
    update(dt) { stage.layout($('army').querySelector('.slot').getBoundingClientRect(), innerWidth, innerHeight, 1.32); stage.update(dt, clock(), turnAxis()); },
    down(e) { this.ptr = [e.clientX, e.clientY]; stage.down(e.clientX, e.clientY); }, move(e) { stage.move(e.clientX, e.clientY); },
    up(e) {
      stage.up(); const p = this.ptr; this.ptr = null; if (!p || Math.hypot(e.clientX - p[0], e.clientY - p[1]) > 9) return; const q = stage.pointAt(e.clientX, e.clientY); if (!q) return; const spots = FORMATIONS[this.f.form]; let best = -1, d = 0.2;
      spots.forEach((s, i) => { const r = Math.hypot(s.x - q.x, s.z - q.z); if (r < d) { d = r; best = i; } }); if (best < 0) return; if (table.men(this.f.form)[best]) this.back(best); else { this.cur = best; audio.ui(); this.paint(); }
    },
  };
}
