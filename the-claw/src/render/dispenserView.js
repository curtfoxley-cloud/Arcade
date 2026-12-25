// Draws the gashapon machine and its capsules.
import * as THREE from 'three';
import { plain, canvasTex, fitText, meshFor } from './materials.js';
import { TANK } from '../gasha/dispenser.js';
import { capsuleMesh } from './capsule.js';
import { buildModel } from './models.js';
import { ITEMS } from '../data/catalog.js';
export const CRANK = { x: 0, y: 3.35, z: 1.42 };

export class DispenserView {
  constructor(disp) {
    this.disp = disp; const r = this.root = new THREE.Group(), S = disp.station, L = S.look, T = TANK; this.map = new Map();
    const red = plain(L.shell, { roughness: 0.4 }), cream = plain('#fff0cf', { roughness: 0.5 }), wood = plain(L.wood), dark = plain('#35161a'), gold = plain(L.trim, { roughness: 0.35 }), chrome = plain('#d5dbe4', { metalness: 0.85, roughness: 0.25 });
    const add = (w, h, d, m, x, y, z, p = r) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
    const W = 3.7, D = 2.5, f = D / 2;
    add(W + 0.2, 0.3, D + 0.2, dark, 0, 0.15, 0); add(W, 1.2, D, red, 0, 0.8, 0); // foot
    add((W - 1.44) / 2, 1.3, D, red, -W / 2 + (W - 1.44) / 4, 2.05, 0); add((W - 1.44) / 2, 1.3, D, red, W / 2 - (W - 1.44) / 4, 2.05, 0); // beside the outlet
    add(1.44, 1.3, 0.1, dark, 0, 2.05, -0.3); add(W, 1.5, D, red, 0, 3.45, 0); add(W + 0.1, 0.12, D + 0.1, gold, 0, T.y - 0.06, 0); add(W + 0.04, 0.1, 0.06, gold, 0, 2.72, f);
    add(1.7, 0.2, 1.2, gold, 0, 1.5, 1.75); add(1.7, 0.4, 0.14, gold, 0, 1.72, 2.32); for (const s of [-1, 1]) add(0.14, 0.4, 1.1, gold, s * 0.78, 1.72, 1.8);
    // Front plate with the crank.
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.1, 36).rotateX(Math.PI / 2), cream); plate.position.set(CRANK.x, CRANK.y, f + 0.04); r.add(plate);
    const c = this.crank = new THREE.Group(); c.position.set(CRANK.x, CRANK.y, CRANK.z); const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.2, 24).rotateX(Math.PI / 2), chrome); hub.castShadow = true; c.add(hub); add(1.02, 0.24, 0.2, chrome, 0, 0, 0.16, c); const knob = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10), red); knob.position.set(0.42, 0, 0.3); c.add(knob); r.add(c);
    const card = (w, h, x, y, z, pw, ph, paint) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: canvasTex(pw, ph, paint), roughness: 0.7 })); m.position.set(x, y, z); r.add(m); return m; };
    card(0.95, 0.95, -1.27, 3.4, f + 0.01, 160, 160, (g, w) => { g.fillStyle = '#fff0cf'; g.fillRect(0, 0, w, w); g.fillStyle = L.shell; g.textAlign = 'center'; g.font = '96px Shrikhand'; g.fillText(S.cost, w / 2, 98); g.font = '700 26px Rubik'; g.fillText('tickets', w / 2, 134); });
    card(0.95, 0.95, 1.27, 3.4, f + 0.01, 160, 160, (g, w) => { g.fillStyle = '#f4b13d'; g.fillRect(0, 0, w, w); g.fillStyle = '#5a1f1a'; g.textAlign = 'center'; g.font = '700 27px Rubik'; ['Turn it', 'all the', 'way round'].forEach((t, i) => g.fillText(t, w / 2, 52 + i * 34)); });
    // Tank: wooden back, glass front, posts.
    add(T.w + 0.3, T.h + 0.4, 0.1, plain(L.back), 0, T.y + (T.h + 0.4) / 2, -T.d / 2 - 0.1); const topY = T.y + T.h + 0.5;
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(0.2, T.h + 0.5, 0.2, wood, x * (T.w / 2 + 0.14), T.y + (T.h + 0.5) / 2, z * (T.d / 2 + 0.14));
    const glass = new THREE.MeshStandardMaterial({ color: '#e8fbff', transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false }); const g1 = new THREE.Mesh(new THREE.PlaneGeometry(T.w, T.h + 0.5), glass); g1.position.set(0, T.y + (T.h + 0.5) / 2, T.d / 2 + 0.02); g1.renderOrder = 5; r.add(g1);
    this.rotor = new THREE.Group(); this.rotor.position.y = T.y + 0.16; for (const a of [0, Math.PI / 2]) { const q = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 1.24, 4, 10).rotateX(Math.PI / 2).rotateY(a), chrome); this.rotor.add(q); } r.add(this.rotor);
    // Snack-shop awning, sign, lanterns, and a sample on the roof.
    add(W, 0.3, D, wood, 0, topY + 0.1, 0); const st = canvasTex(256, 64, (g, w, h) => { if (L.awning === 'plaid') for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { g.fillStyle = x % 2 && y % 2 ? '#1c1414' : x % 2 || y % 2 ? '#7a1f1f' : '#d1392f'; g.fillRect(x * 16, y * 16, 16, 16); } else for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff0cf' : L.shell; g.fillRect(i * 32, 0, 32, h); } }); const aw = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.5, 1.1), new THREE.MeshStandardMaterial({ map: st, side: THREE.DoubleSide, roughness: 0.9 })); aw.position.set(0, topY + 0.05, f + 0.3); aw.rotation.x = -0.95; aw.castShadow = true; r.add(aw);
    add(W, 1.25, 0.3, wood, 0, topY + 1.05, f - 0.35); const sg = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, 1.08), new THREE.MeshBasicMaterial({ map: canvasTex(700, 210, (g, w, h) => { g.fillStyle = L.signBg; g.fillRect(0, 0, w, h); g.fillStyle = L.signInk; g.textAlign = 'center'; fitText(g, L.sign[0], w / 2, 96, 640, 86); fitText(g, L.sign[1], w / 2, 176, 640, 86); }) })); sg.position.set(0, topY + 1.05, f - 0.19); r.add(sg);
    this.lanterns = [-1, 1].map(s => { const G = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12).scale(1, 0.85, 1), new THREE.MeshStandardMaterial({ color: L.lantern, emissive: L.lantern, emissiveIntensity: 0.6 })); b.position.y = -0.55; G.add(b); add(0.2, 0.08, 0.2, gold, 0, -0.3, 0, G); add(0.2, 0.08, 0.2, gold, 0, -0.8, 0, G); G.position.set(s * (W / 2 + 0.12), topY + 0.1, f + 0.35); r.add(G); return G; });
    // Cabin logs up both sides of the base.
    if (L.logs) for (let i = 0; i < 9; i++) for (const x of [-1, 1]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, D + 0.3, 14).rotateX(Math.PI / 2), i % 2 ? wood : plain('#9c6538')); q.position.set(x * (W / 2 + 0.06), 0.48 + i * 0.4, 0); q.castShadow = true; r.add(q); }
    // Life rings on the front of the base.
    if (L.rings) for (const x of [-1, 1]) { const G = new THREE.Group(), t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.11, 10, 32), plain('#f6f2e6')); G.add(t); for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.116, 10, 8, 0.5), plain('#ff6a2a')); q.rotation.z = i * Math.PI / 2 + 0.53; G.add(q); } G.position.set(x * 1.3, 2.0, f + 0.09); r.add(G); }
    this.mascot = meshFor(buildModel(ITEMS.get(L.mascot)), 1.25); this.mascot.position.set(0, topY + 1.68 - buildModel(ITEMS.get(L.mascot)).minY * 1.25, f - 0.45); r.add(this.mascot);
    const lamp = new THREE.PointLight('#ffd9a0', 22, 8, 1.8); lamp.position.set(0, T.y + T.h + 0.2, 1.6); r.add(lamp);
  }
  #at(b) { let m = this.map.get(b); if (!m) { m = capsuleMesh(b.color, this.disp.station.look.capsule); this.map.set(b, m); this.root.add(m); } m.position.copy(b.body.translation()); m.quaternion.copy(b.body.rotation()); return m; }
  sync(time) {
    const d = this.disp, live = new Set(d.balls); if (d.out) live.add(d.out); for (const b of live) this.#at(b); for (const [b, m] of this.map) if (!live.has(b)) { this.root.remove(m); this.map.delete(b); }
    this.crank.rotation.z = -d.angle; this.rotor.rotation.y = d.angle; this.lanterns.forEach((l, i) => { l.rotation.z = Math.sin(time * 1.1 + i) * 0.06; }); this.mascot.scale.set(1.25, 1.25 * (1 + Math.sin(time * 2.2) * 0.025), 1.25);
  }
}
