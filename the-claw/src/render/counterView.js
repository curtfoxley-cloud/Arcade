// The pull-tab counter: a ticket window, a bar top, and three frames for your favorites.
import * as THREE from 'three';
import { plain, canvasTex, fitText, meshFor } from './materials.js';
import { fuse, live } from './fuse.js';
import { buildModel } from './models.js';
import { ticketTexture } from './ticket.js';
import { ITEMS } from '../data/catalog.js';
import { PULLTAB } from '../data/pulltabs.js';

export class CounterView {
  constructor() {
    const r = this.root = new THREE.Group(), W = 5, D = 2.2, f = D / 2, wood = plain('#7a4326', { roughness: 0.5 }), dark = plain('#3a1f16'), plum = plain('#8a4fa0', { roughness: 0.5 }), gold = plain('#f4b13d', { roughness: 0.35 }), cream = plain('#fff0cf');
    const add = (w, h, d, m, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; r.add(q); return q; };
    const card = (w, h, x, y, z, pw, ph, paint) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(pw, ph, paint), roughness: 0.7 })); m.position.set(x, y, z); r.add(m); return m; };
    add(W + 0.1, 0.3, D + 0.1, dark, 0, 0.15, 0); add(W, 2.9, D, wood, 0, 1.75, 0); add(W + 0.5, 0.22, D + 0.7, dark, 0, 3.3, 0.1); add(W + 0.54, 0.07, D + 0.74, gold, 0, 3.17, 0.1); add(W + 0.02, 0.12, D + 0.02, gold, 0, 0.62, 0); const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, W, 12).rotateZ(Math.PI / 2), gold); rail.position.set(0, 0.5, f + 0.3); r.add(rail);
    // The ticket window.
    add(W, 5.1, 0.5, plum, 0, 5.9, -f + 0.25); add(W - 0.5, 3.5, 0.1, dark, 0, 5.5, -f + 0.52);
    card(W - 0.75, 3.24, 0, 5.5, -f + 0.58, 640, 488, (c, w, h) => {
      c.fillStyle = '#ffe6b0'; c.fillRect(0, 0, w, h); PULLTAB.designs.forEach((d, i) => { const x = 16 + (i % 5) * 124, y = 14 + Math.floor(i / 5) * 234; c.fillStyle = 'rgba(80,40,20,.25)'; c.fillRect(x + 5, y + 6, 112, 218); c.fillStyle = d.bg; c.fillRect(x, y, 112, 218); c.fillStyle = d.ray; c.beginPath(); c.arc(x + 56, y + 78, 40, 0, 7); c.fill(); c.fillStyle = d.ink; c.textAlign = 'center'; const [a, ...b] = d.name.split(' ').length > 2 ? [d.name.split(' ')[0], d.name.split(' ').slice(1).join(' ')] : d.name.split(' '); fitText(c, a, x + 56, y + 76, 100, 30); fitText(c, b.join(' '), x + 56, y + 104, 100, 30); c.fillStyle = d.tab; for (let k = 0; k < 3; k++) c.fillRect(x + 10, y + 130 + k * 28, 92, 22); });
    });
    for (const x of [-1, 1]) add(0.22, 5.2, 0.7, gold, x * (W / 2 - 0.02), 5.95, -f + 0.3);
    // Awning, sign, and bulbs.
    const aw = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.5, 1.0), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff0cf' : '#8a4fa0'; c.fillRect(i * 32, 0, 32, h); } }), side: THREE.DoubleSide, roughness: 0.9 })); aw.position.set(0, 7.65, -0.25); aw.rotation.x = -0.95; aw.castShadow = true; r.add(aw);
    add(W + 0.2, 1.7, 0.4, gold, 0, 9.0, -0.5); const sg = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.15, 1.35), new THREE.MeshBasicMaterial({ map: canvasTex(840, 236, (c, w, h) => { c.fillStyle = '#3a1a4a'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = '#ffd98a'; fitText(c, 'Pull-Tab', w / 2, 106, 760, 96); c.fillStyle = '#ff9ad0'; fitText(c, 'Palace', w / 2, 202, 760, 96); }) })); sg.position.set(0, 9.0, -0.29); r.add(sg);
    // On the bar: eggs, a tray of tickets, and a slot for the losers.
    const eggs = meshFor(buildModel(ITEMS.get('p-eggs')), 0.95); eggs.position.set(-1.75, 3.41, 0.55); r.add(eggs); add(1.5, 0.16, 0.9, cream, 0.2, 3.49, 0.65); PULLTAB.designs.slice(0, 6).forEach((d, i) => { add(0.2, 0.36, 0.5, plain(d.bg), -0.36 + i * 0.225, 3.74, 0.65).rotation.x = -0.2; }); const dice = meshFor(buildModel(ITEMS.get('p-dice')), 0.8); dice.position.set(1.8, 3.41, 0.55); r.add(dice);
    fuse(r);
    // Three frames on the front.
    this.frames = [-1, 0, 1].map(i => { const G = live(new THREE.Group()), b = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.66, 0.08), gold), p = new THREE.Mesh(new THREE.PlaneGeometry(1.16, 1.45), new THREE.MeshStandardMaterial({ roughness: 0.7 })); b.receiveShadow = true; p.position.z = 0.045; G.add(b, p); G.position.set(i * 1.6, 1.9, f + 0.05); r.add(G); return p; });
    this.blank = canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#e8d6ae'; c.fillRect(0, 0, w, h); c.fillStyle = '#a07a4a'; c.textAlign = 'center'; c.font = '22px Shrikhand'; ['Your', 'favorite', 'here'].forEach((t, i) => c.fillText(t, w / 2, 62 + i * 27)); });
    this.lamp = { color: '#ffd0e8', power: 26, reach: 9, x: 0, y: 7.2, z: 1.6 }; this.hang(null, []);
  }
  // Puts tickets in the frames.
  hang(view, ids) { this.frames.forEach((p, i) => { const it = ids[i] && ITEMS.get(ids[i]); p.material.map = it ? ticketTexture(view, it.art.design) : this.blank; p.material.metalness = it && it.art.finish !== 'plain' ? 0.45 : 0; p.material.roughness = it && it.art.finish !== 'plain' ? 0.3 : 0.7; p.material.color.set(it?.art.finish === 'holo' ? '#e8d8ff' : '#ffffff'); p.material.needsUpdate = true; }); }
  sync() {}
}
