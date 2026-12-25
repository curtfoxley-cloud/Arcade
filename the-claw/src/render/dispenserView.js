// Draws the gashapon machine and its capsules.
import * as THREE from 'three';
import { plain, canvasTex, fitText, meshFor } from './materials.js';
import { TANK } from '../gasha/dispenser.js';
import { CapsuleSwarm } from './capsule.js';
import { fuse, live } from './fuse.js';
import { buildModel } from './models.js';
import { ITEMS } from '../data/catalog.js';
export const CRANK = { x: 0, y: 3.35, z: 1.42 };

export class DispenserView {
  constructor(disp) {
    this.disp = disp; const r = this.root = new THREE.Group(), S = disp.station, L = S.look, T = TANK;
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
    add(W, 0.3, D, wood, 0, topY + 0.1, 0); const st = canvasTex(256, 64, (g, w, h) => { if (L.awning === 'hazard') for (let i = -1; i < 9; i++) { g.fillStyle = i % 2 ? '#1a1f2c' : L.trim; g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 32, h); g.lineTo(i * 32 + 64, 0); g.lineTo(i * 32 + 32, 0); g.fill(); } else if (L.awning === 'plaid') for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { g.fillStyle = x % 2 && y % 2 ? '#1c1414' : x % 2 || y % 2 ? '#7a1f1f' : '#d1392f'; g.fillRect(x * 16, y * 16, 16, 16); } else for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff0cf' : L.shell; g.fillRect(i * 32, 0, 32, h); } }); const aw = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.5, 1.1), new THREE.MeshStandardMaterial({ map: st, side: THREE.DoubleSide, roughness: 0.9 })); aw.position.set(0, topY + 0.05, f + 0.3); aw.rotation.x = -0.95; aw.castShadow = true; r.add(aw);
    add(W, 1.25, 0.3, wood, 0, topY + 1.05, f - 0.35); const sg = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, 1.08), new THREE.MeshBasicMaterial({ map: canvasTex(700, 210, (g, w, h) => { g.fillStyle = L.signBg; g.fillRect(0, 0, w, h); g.fillStyle = L.signInk; g.textAlign = 'center'; fitText(g, L.sign[0], w / 2, 96, 640, 86); fitText(g, L.sign[1], w / 2, 176, 640, 86); }) })); sg.position.set(0, topY + 1.05, f - 0.19); r.add(sg);
    this.lanterns = [-1, 1].map(s => { const G = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12).scale(1, 0.85, 1), new THREE.MeshStandardMaterial({ color: L.lantern, emissive: L.lantern, emissiveIntensity: 0.6 })); b.position.y = -0.55; G.add(b); add(0.2, 0.08, 0.2, gold, 0, -0.3, 0, G); add(0.2, 0.08, 0.2, gold, 0, -0.8, 0, G); G.position.set(s * (W / 2 + 0.12), topY + 0.1, f + 0.35); r.add(G); return G; });
    // Cabin logs up both sides of the base.
    if (L.logs) for (let i = 0; i < 9; i++) for (const x of [-1, 1]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, D + 0.3, 14).rotateX(Math.PI / 2), i % 2 ? wood : plain('#9c6538')); q.position.set(x * (W / 2 + 0.06), 0.48 + i * 0.4, 0); q.castShadow = true; r.add(q); }
    // A city skyline along the front of the base, with the lights on.
    if (L.skyline) [0.5, 0.82, 0.42, 0.66, 0.36, 0.36, 0.7, 0.46, 0.88, 0.56].forEach((h, i) => { const x = -W / 2 + 0.2 + i * (W - 0.4) / 9; add(0.3, h, 0.1, plain(i % 2 ? '#141a26' : '#1f2838'), x, 0.3 + h / 2, f + 0.05); for (let y = 0; y < h - 0.16; y += 0.15) for (const q of [-0.07, 0.07]) if ((i * 7 + y * 40 + q * 50 | 0) % 3) add(0.05, 0.06, 0.02, plain('#ffd98a', { emissive: '#ffb04a', emissiveIntensity: 0.9 }), x + q, 0.42 + y, f + 0.105); });
    // A runway across the front of the base, with its lights on.
    if (L.runway) { add(W - 0.1, 0.62, 0.05, plain('#3a4048'), 0, 0.66, f + 0.03); for (let i = 0; i < 6; i++) add(0.3, 0.07, 0.02, plain('#f4f1ea'), -W / 2 + 0.35 + i * (W - 0.7) / 5, 0.66, f + 0.065); for (let i = 0; i < 9; i++) for (const y of [0.42, 0.9]) add(0.06, 0.06, 0.04, plain('#ffe49a', { emissive: '#ffb04a', emissiveIntensity: 1 }), -W / 2 + 0.2 + i * (W - 0.4) / 8, y, f + 0.07); }
    // Two rows of small drawers with brass knobs. They do not open.
    if (L.drawers) for (let i = 0; i < 12; i++) { const x = -W / 2 + 0.38 + (i % 6) * (W - 0.76) / 5, y = 0.52 + (i > 5 ? 0.42 : 0); add(0.5, 0.35, 0.05, plain('#7a4630'), x, y, f + 0.03); add(0.24, 0.11, 0.02, plain('#f0dfb4'), x, y + 0.05, f + 0.065); add(0.07, 0.07, 0.06, gold, x, y - 0.09, f + 0.08); }
    // Parts still on their frame, across the front of the base.
    if (L.toolwall) { const o = plain('#e4622f'), z = f + 0.05; add(W - 0.1, 0.9, 0.04, plain('#464c57'), 0, 0.8, f + 0.01); for (const y of [0.42, 1.18]) add(W - 0.3, 0.06, 0.07, o, 0, y, z); for (let i = 0; i < 5; i++) add(0.06, 0.8, 0.07, o, -W / 2 + 0.18 + i * (W - 0.36) / 4, 0.8, z); for (let i = 0; i < 4; i++) { const x = -W / 2 + 0.18 + (i + 0.5) * (W - 0.36) / 4; add(0.05, 0.76, 0.05, o, x, 0.8, z); if (i === 0) { add(0.4, 0.3, 0.1, o, x, 0.8, z); add(0.26, 0.1, 0.12, plain('#ffd257'), x, 0.84, z); } else if (i === 1) { add(0.44, 0.24, 0.1, o, x, 0.92, z); add(0.3, 0.16, 0.1, o, x, 0.68, z); } else if (i === 2) for (const s of [-1, 1]) { add(0.17, 0.3, 0.1, o, x + s * 0.13, 0.84, z); add(0.21, 0.1, 0.14, o, x + s * 0.13, 0.64, z); } else for (const s of [-1, 1]) { add(0.12, 0.36, 0.1, o, x + s * 0.14, 0.82, z); add(0.16, 0.12, 0.12, o, x + s * 0.14, 0.62, z); } } }
    // Four comic panels across the front of the base: a glance, a line of speed, a shock, and a heart.
    if (L.panels) for (let i = 0; i < 4; i++) card(0.78, 0.86, -W / 2 + 0.5 + i * (W - 1) / 3, 0.8, f + 0.02, 160, 176, (g, w, h) => {
      g.fillStyle = '#2a1c26'; g.fillRect(0, 0, w, h); g.fillStyle = ['#ffe08a', '#c4dcff', '#fffdf6', '#ffc9d6'][i]; g.fillRect(8, 8, w - 16, h - 16); g.save(); g.beginPath(); g.rect(8, 8, w - 16, h - 16); g.clip(); g.strokeStyle = '#2a1c26'; g.lineWidth = 5; g.lineCap = 'round';
      if (i === 2) for (let k = 0; k < 26; k++) { const a = k * Math.PI / 13; g.lineWidth = 2 + k % 3 * 2; g.beginPath(); g.moveTo(80 + Math.cos(a) * 62, 88 + Math.sin(a) * 66); g.lineTo(80 + Math.cos(a) * 130, 88 + Math.sin(a) * 130); g.stroke(); } if (i === 1) for (let k = 0; k < 7; k++) { g.lineWidth = 2 + k % 3 * 2; g.beginPath(); g.moveTo(0, 22 + k * 22); g.lineTo(40 + k % 3 * 18, 22 + k * 22); g.stroke(); }
      g.lineWidth = 5; if (i === 3) { g.fillStyle = '#ef4b7a'; g.beginPath(); g.moveTo(80, 138); g.bezierCurveTo(4, 84, 34, 34, 80, 68); g.bezierCurveTo(126, 34, 156, 84, 80, 138); g.fill(); g.stroke(); } else { const x = i === 1 ? 96 : 80; g.fillStyle = '#ffd9bd'; g.beginPath(); g.arc(x, 94, 46, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a1c26'; for (const s of [-1, 1]) { g.beginPath(); if (i === 2) { g.arc(x + s * 17, 88, 14, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.fillStyle = '#2a1c26'; g.beginPath(); g.arc(x + s * 15, 88, 3, 0, 7); g.fill(); } else if (i === 1) { g.arc(x + s * 18, 92, 9, Math.PI, 0); g.stroke(); } else { g.ellipse(x + s * 17, 90, 6, 10, 0, 0, 7); g.fill(); } } g.beginPath(); if (i === 2) { g.ellipse(x, 120, 10, 13, 0, 0, 7); g.fill(); } else { g.arc(x, 108, 10, 0.2, Math.PI - 0.2); g.stroke(); } } g.restore();
    });
    // Warning labels. Several of them disagree.
    if (L.warnings) card(W - 0.2, 1.0, 0, 0.8, f + 0.02, 512, 176, (g, w, h) => {
      g.fillStyle = '#1c211f'; g.fillRect(0, 0, w, h); for (const y of [0, h - 20]) for (let k = -1; k < 18; k++) { g.fillStyle = k % 2 ? '#1c211f' : '#f2c230'; g.beginPath(); g.moveTo(k * 32, y + 20); g.lineTo(k * 32 + 32, y + 20); g.lineTo(k * 32 + 52, y); g.lineTo(k * 32 + 20, y); g.fill(); }
      const note = (x, y, a, bg, ink, lines) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = bg; g.fillRect(-72, -44, 144, 88); g.strokeStyle = ink; g.lineWidth = 5; g.strokeRect(-66, -38, 132, 76); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 21px Rubik'; lines.forEach((t, i) => g.fillText(t, 0, (i - (lines.length - 1) / 2) * 25)); g.restore(); };
      note(94, 88, -0.05, '#f2c230', '#1c211f', ['IF OPEN,', 'CLOSE']); note(256, 90, 0.03, '#f4f1e4', '#b3262e', ['DO NOT', 'MAKE EYE', 'CONTACT']); note(418, 87, -0.03, '#b8ff6a', '#1c211f', ['MOSTLY', 'HARMLESS']);
    });
    // Speed lines and a fist on the front of the base.
    if (L.burst) card(W - 0.2, 1.0, 0, 0.8, f + 0.02, 512, 176, (g, w, h) => {
      g.fillStyle = '#ffcf3f'; g.fillRect(0, 0, w, h); g.save(); g.translate(w / 2, h / 2); g.fillStyle = '#ef5a2a'; for (let k = 0; k < 24; k++) { g.rotate(Math.PI / 12); g.beginPath(); g.moveTo(40, 0); g.lineTo(420, -22); g.lineTo(420, 22); g.fill(); }
      g.fillStyle = '#fffdf6'; g.strokeStyle = '#2a1c26'; g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 28; k++) { const r = k % 2 ? 62 : 86, a = k * Math.PI / 14; g.lineTo(Math.cos(a) * r * 1.4, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c23a48'; g.font = '58px Shrikhand'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.rotate(-0.08); g.fillText('POW', 0, 4); g.restore(); g.strokeStyle = '#2a1c26'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    });
    // Life rings on the front of the base.
    if (L.rings) for (const x of [-1, 1]) { const G = new THREE.Group(), t = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.11, 10, 32), plain('#f6f2e6')); G.add(t); for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.116, 10, 8, 0.5), plain('#ff6a2a')); q.rotation.z = i * Math.PI / 2 + 0.53; G.add(q); } G.position.set(x * 1.3, 2.0, f + 0.09); r.add(G); }
    this.mascot = meshFor(buildModel(ITEMS.get(L.mascot)), 1.25); this.mascot.position.set(0, topY + 1.68 - buildModel(ITEMS.get(L.mascot)).minY * 1.25, f - 0.45); r.add(this.mascot);
    this.lamp = { color: '#ffd9a0', power: 22, reach: 8, x: 0, y: T.y + T.h + 0.2, z: 1.6 };
    for (const q of [this.crank, this.rotor, this.mascot, ...this.lanterns]) { live(q); if (q !== this.mascot) fuse(q); } fuse(r);
    this.swarm = new CapsuleSwarm(L.capsule, 26, new THREE.Vector3(0, 4.3, 0.6), 3.4); r.add(...this.swarm.meshes);
  }
  sync(time) {
    const d = this.disp; this.swarm.sync(d.out ? [...d.balls, d.out] : d.balls);
    this.crank.rotation.z = -d.angle; this.rotor.rotation.y = d.angle; this.lanterns.forEach((l, i) => { l.rotation.z = Math.sin(time * 1.1 + i) * 0.06; }); this.mascot.scale.set(1.25, 1.25 * (1 + Math.sin(time * 2.2) * 0.025), 1.25);
  }
}
