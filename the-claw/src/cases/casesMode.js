// The Incident Reports screen. A scene fills in as you collect its five clues. File the report to find out what happened.
import { ITEMS } from '../data/catalog.js';
import { forget } from '../render/models.js';
import { CASES, fileReport, foundIn } from './files.js';
const $ = id => document.getElementById(id);

export function casesMode({ store, stage, view, input, audio, go, btn, hint, toast, turnAxis, clock }) {
  return { name: 'cases', id: 'cases', menu: true, stage: true, f: CASES.files[0],
    enter() { this.f = CASES.files.find(f => !store.count(f.id) && foundIn(store, f).every(Boolean)) ?? this.f; this.tabs(); this.paint(); this.hints(); if (input.device !== 'touch') $('csGrid').firstElementChild.focus(); },
    exit() { stage.clear(); if (this.shown) forget(this.shown); this.shown = null; },
    tabs() { $('csTabs').replaceChildren(...CASES.files.map(f => { const b = btn(store.count(f.id) ? `✓ ${f.name}` : f.name, () => { this.f = f; this.tabs(); this.paint(); if (input.device !== 'touch') $('csTabs').querySelector('.sel').focus(); }); b.classList.toggle('sel', f === this.f); return b; })); $('csTabs').querySelector('.sel').scrollIntoView({ inline: 'center', block: 'nearest' }); },
    paint() {
      const { f } = this, found = foundIn(store, f), n = found.filter(Boolean).length, filed = store.count(f.id) > 0, id = `case:${f.id}:${found.map(Number).join('')}`;
      $('csGrid').replaceChildren(...f.clues.map((c, i) => { const item = ITEMS.get(c), b = document.createElement('button'), im = new Image(), u = document.createElement('u'); b.className = 'cell' + (found[i] ? '' : ' no'); b.dataset.key = c; im.src = view.thumb(item); im.alt = ''; u.textContent = `${i + 1}`; b.append(im, u); b.setAttribute('aria-label', `Clue ${i + 1}: ${item.name}${found[i] ? '' : ', not found yet'}`); b.onclick = () => { if (found[i]) go('collection', { tab: CASES.station, id: c }); else { audio.miss(); toast(`Clue ${i + 1} is missing: ${item.name}.`); } }; return b; }));
      const file = btn('File the report', () => this.file(), 'go'); file.disabled = n < found.length; $('csBtns').replaceChildren(...(filed ? [] : [file]));
      $('csTag').textContent = filed ? 'Case closed' : `${n} of ${found.length} clues found`; $('csName').textContent = f.name; $('csText').textContent = filed ? f.text : n === found.length ? 'Every clue is here. Somebody should write this down.' : 'Open capsules to find the numbered clues.';
      if (id !== this.shown) { const old = this.shown; stage.show({ id, model: 'incident', opts: { scene: f.scene, clues: f.clues.map(c => [ITEMS.get(c).model.slice(3), ITEMS.get(c).opts]), found }, tilt: 0.3, rarity: filed ? 'legendary' : 'uncommon' }, { hop: false }); this.shown = id; if (old) forget(old); }
    },
    file() { const won = fileReport(store, this.f); if (!won) return; audio.stamp(); audio.win(true); input.rumble(120, 0.7); toast(`Report filed. ${won} tickets, and the scene can stand in the Room.`, 3600); this.tabs(); this.paint(); if (input.device !== 'touch') $('csTabs').querySelector('.sel').focus(); },
    hints() { if (input.device === 'touch') $('csHint').textContent = 'Tap a clue to look closer. Drag the scene to turn it.'; else hint($('csHint'), [['confirm', 'Look closer'], ['y', 'File the report'], ['back', 'Back']]); },
    action(a) { if (a === 'back') go('gasha'); else if (a === 'y') { if (foundIn(store, this.f).every(Boolean)) this.file(); else audio.miss(); } },
    update(dt) { stage.layout($('cases').querySelector('.slot').getBoundingClientRect(), innerWidth, innerHeight, 1.32); stage.update(dt, clock(), turnAxis()); },
    down(e) { stage.down(e.clientX, e.clientY); }, move(e) { stage.move(e.clientX, e.clientY); }, up() { stage.up(); },
  };
}
