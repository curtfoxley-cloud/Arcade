// The collection room. It stands far away from the arcade in the same scene, so both share the lights.
import * as THREE from 'three';
import { plain, canvasTex, fitText, meshFor } from './materials.js';
import { fuse, live } from './fuse.js';
import { buildModel } from './models.js';
import { ticketModel } from './ticket.js';
import { reach } from './support.js';
import { ITEMS } from '../data/catalog.js';
import { DISPLAYS, SHELVES, COLS } from '../data/displays.js';
import { SLOTS } from '../room/shelves.js';
export const MUSEUM = 300, GAP = 11.6; // Where the room starts, and the space from cabinet to cabinet.
const W = 9.4, TOP = 7.55, SHELF = [5.45, 3.25, 1.05];
export const spotOf = (d, i) => new THREE.Vector3(d * GAP + (i % COLS - (COLS - 1) / 2) * 1.76, SHELF[Math.floor(i / COLS)], 0.1);

export class Museum {
  constructor(view, shelves) {
    this.view = view; this.shelves = shelves; const r = this.root = new THREE.Group(); r.position.x = MUSEUM; r.visible = false; this.lamp = null; this.mid = (DISPLAYS.length - 1) * GAP / 2;
    const add = (w, h, d, m, x, y, z, p = r) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; }, long = this.mid * 2 + 44;
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(long, 18), new THREE.MeshStandardMaterial({ roughness: 0.95, map: canvasTex(128, 128, (c, w) => { c.fillStyle = '#2f4a44'; c.fillRect(0, 0, w, w); c.fillStyle = '#38564f'; for (const [x, y] of [[32, 32], [96, 96]]) { c.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + 0.6) * 22, y + Math.sin(a + 0.6) * 22, x + Math.cos(a) * 28, y + Math.sin(a) * 28); c.quadraticCurveTo(x + Math.cos(a - 0.6) * 22, y + Math.sin(a - 0.6) * 22, x, y); } c.fill(); } }, [long / 3, 6]) })); wall.position.set(this.mid, 9, -1.6); wall.receiveShadow = true; r.add(wall);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(long, 26).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(256, 256, (c, w) => { for (let i = 0; i < 8; i++) { c.fillStyle = ['#6b4128', '#744a2e', '#633b24', '#7a4f33'][i % 4]; c.fillRect(0, i * 32, w, 31); c.fillStyle = '#4a2b1a'; c.fillRect((i * 97) % 256, i * 32, 2, 32); } }, [long / 8, 4]) })); floor.position.set(this.mid, 0, 8); floor.receiveShadow = true; r.add(floor);
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(long - 24, 4.4).rotateX(-Math.PI / 2), plain('#7d2a3a', { roughness: 0.95 })); rug.position.set(this.mid, 0.02, 4.6); rug.receiveShadow = true; r.add(rug); for (const z of [2.6, 6.6]) add(long - 24, 0.03, 0.14, plain('#d9a24e'), this.mid, 0.03, z).castShadow = false;
    add(long, 0.7, 0.2, plain('#4a2b1a'), this.mid, 0.35, -1.5); add(long, 0.22, 0.24, plain('#d9a24e'), this.mid, 11.2, -1.5);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(24, 1.9), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(1536, 122, (c, w) => { c.textAlign = 'center'; c.fillStyle = '#f3d9a0'; fitText(c, 'The Museum of Questionable Taste', w / 2, 88, 1480, 92); }) })); sign.position.set(this.mid, 12.6, -1.5); r.add(sign);
    this.cabs = DISPLAYS.map((d, k) => this.#cabinet(d, k, add)); fuse(r);
    const gold = new THREE.MeshBasicMaterial({ color: '#ffc845' }); this.cursor = live(new THREE.Group()); for (const [w, h, x, y] of [[1.72, 0.06, 0, 0.02], [1.72, 0.06, 0, 2.0], [0.06, 2.04, -0.86, 1.01], [0.06, 2.04, 0.86, 1.01]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), gold); q.position.set(x, y, 0.85); this.cursor.add(q); } r.add(this.cursor);
    this.discGeo = new THREE.CylinderGeometry(0.74, 0.78, 0.09, 40); const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.055 : 0.13; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } this.starGeo = new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false }); this.gold = plain('#ffc23d', { metalness: 0.7, roughness: 0.25, emissive: '#7a4a00', emissiveIntensity: 0.5 });
  }
  #cabinet(d, k, add) {
    const L = d.look, G = live(new THREE.Group()); G.position.x = k * GAP; this.root.add(G); const wood = plain(L.wood, { roughness: 0.5 }), trim = plain(L.trim, { roughness: 0.35 }), back = plain(L.back, { roughness: 0.9 });
    add(W, 0.85, 1.9, wood, 0, 0.42, -0.1, G); add(W + 0.16, 0.12, 2, trim, 0, 0.9, -0.1, G); add(W - 0.3, TOP - 0.9, 0.1, back, 0, (TOP + 0.9) / 2, -1.0, G); for (const x of [-1, 1]) add(0.26, TOP - 0.8, 1.8, wood, x * (W / 2 - 0.13), (TOP + 0.95) / 2, -0.12, G); for (const y of SHELF) { add(W - 0.5, 0.12, 1.75, wood, 0, y - 0.06, -0.1, G); add(W - 0.5, 0.13, 0.05, trim, 0, y - 0.06, 0.8, G); }
    add(W + 0.2, 0.2, 2, trim, 0, TOP + 0.1, -0.1, G); add(W, 1.25, 1.7, wood, 0, TOP + 0.82, -0.15, G); add(W + 0.3, 0.16, 2, trim, 0, TOP + 1.5, -0.1, G); fuse(G);
    const plate = canvasTex(1024, 128, () => {}), sg = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.6, (W - 0.6) / 8), new THREE.MeshBasicMaterial({ map: plate })); sg.position.set(0, TOP + 0.82, 0.72); G.add(sg);
    const shut = SHELVES.map((n, row) => { if (!n) return null; const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.0), new THREE.MeshStandardMaterial({ roughness: 0.8, map: canvasTex(440, 100, (c, w, h) => { c.fillStyle = L.sign; c.fillRect(0, 0, w, h); c.strokeStyle = L.ink; c.lineWidth = 4; c.strokeRect(7, 7, w - 14, h - 14); c.fillStyle = L.ink; c.textAlign = 'center'; fitText(c, `Opens at ${n} found`, w / 2, 62, w - 50, 42); }) })); m.position.set(0, SHELF[row] + 1.0, 0.1); G.add(m); return m; });
    const items = live(new THREE.Group()); G.add(items); return { d, G, plate, shut, items, slots: Array(SLOTS).fill(null) };
  }
  // Brings the shelves in line with the save. Only what changed is rebuilt.
  sync() {
    this.cabs.forEach((c, k) => {
      const [n, all] = this.shelves.found(c.d); if (c.n !== n) { c.n = n; const cv = c.plate.image, g = cv.getContext('2d'), L = c.d.look; g.fillStyle = L.sign; g.fillRect(0, 0, 1024, 128); g.fillStyle = L.ink; g.textAlign = 'left'; fitText(g, c.d.name, 34, 88, 700, 72); g.textAlign = 'right'; g.fillStyle = n === all ? '#ffc845' : L.ink; g.font = '700 40px Rubik'; g.fillText(n === all ? '★ Complete' : `${n} of ${all}`, 990, 80); c.plate.needsUpdate = true; }
      c.shut.forEach((m, row) => { if (m) m.visible = !this.shelves.open(c.d, row * COLS); });
      for (let i = 0; i < SLOTS; i++) {
        const q = this.shelves.at(c.d.id, i), key = q && `${q.id}${q.fav ? '*' : ''}`; let s = c.slots[i]; if (s && s.key !== key) { c.items.remove(s.o); s = c.slots[i] = null; }
        if (q && !s) { s = c.slots[i] = { key, o: this.#stand(q) }; c.items.add(s.o); } if (s) { const p = spotOf(k, i); s.o.position.set(p.x - k * GAP, p.y, p.z); s.o.turn.rotation.y = q.r; }
      }
    });
    this.view.shT = 0;
  }
  #stand(q) {
    const item = ITEMS.get(q.id), m = item.art ? ticketModel(this.view, item) : buildModel(item), o = new THREE.Group(), t = o.turn = new THREE.Group(), g = m.group ?? meshFor(m), up = q.fav ? 0.09 : 0, k = Math.min(0.86 / reach(m), 1.62 / m.size.y, 1.3), base = new THREE.Group();
    g.scale.setScalar(k); g.position.set(-m.center.x * k, -m.minY * k + up, -m.center.z * k); base.add(g); base.rotation.set(item.art ? -0.08 : 0, item.source === 'claw' ? -0.35 : 0, 0); t.add(base); o.add(t);
    if (q.fav) { const d = new THREE.Mesh(this.discGeo, this.gold), s = new THREE.Mesh(this.starGeo, this.gold); d.position.y = 0.045; d.receiveShadow = true; s.position.set(0, -0.06, 0.74); o.add(d, s); } return o;
  }
  // The held item floats over the spot under the cursor.
  frame(time, cur, held) {
    const near = c => Math.abs(c - cur.d) <= 1; this.cabs.forEach((c, k) => { c.G.visible = near(k); }); this.cursor.position.copy(spotOf(cur.d, cur.i)); this.lamp = { color: '#fff0d0', power: 60, reach: 15, x: cur.d * GAP, y: 7.4, z: 5 };
    if (this.up) { const { s, k, i } = this.up; if (s.o.parent) { const p = spotOf(k, i); s.o.position.set(p.x - k * GAP, p.y, p.z); } this.up = null; }
    if (held) { const s = this.cabs[held.d].slots[held.i], p = spotOf(cur.d, cur.i); if (s) { s.o.position.set(p.x - held.d * GAP, p.y + 0.22 + Math.sin(time * 4) * 0.04, 1.0); this.up = { s, k: held.d, i: held.i }; } this.cabs[held.d].G.visible = true; }
  }
}
