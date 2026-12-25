// Draws a ClawWorld: the cabinet around it, the claw, and every prize body.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { buildModel } from './models.js';
import { meshFor, plain, canvasTex, fitText } from './materials.js';
import { fuse, live } from './fuse.js';
import { ITEMS } from '../data/catalog.js';
import { FINGER, HUB } from '../claw/world.js';
export const FLOOR = 3.7;

const pines = (c, base, color, step, min, span) => { c.fillStyle = color; for (let i = 0; i * step < 530; i++) { const x = i * step, t = min + (i * 37 % span); c.beginPath(); c.moveTo(x - step * 0.7, base); c.lineTo(x, base - t); c.lineTo(x + step * 0.7, base); c.fill(); } };
const BACKDROPS = {
  sunset: (c, W2, H) => {
      const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#234a6b'); q.addColorStop(0.62, '#e98a5b'); q.addColorStop(0.63, '#2e6f86'); q.addColorStop(1, '#1d4f66'); c.fillStyle = q; c.fillRect(0, 0, W2, H);
      c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(360, 225, 44, 0, 7); c.fill(); c.fillStyle = 'rgba(255,217,138,.5)'; for (let i = 0; i < 5; i++) c.fillRect(322 + i * 5, 275 + i * 18, 76 - i * 10, 5);
      c.fillStyle = '#17364a'; for (let i = 0; i < 30; i++) { const x = i * 18, t = 40 + (i * 37 % 40); c.beginPath(); c.moveTo(x - 12, 268); c.lineTo(x, 268 - t); c.lineTo(x + 12, 268); c.fill(); }
      c.fillStyle = '#fff0cf'; for (let i = 0; i < 22; i++) c.fillRect((i * 97) % 512, (i * 53) % 130, 3, 3);
    },
  // Night on the lake: northern lights, pines, and the neighbors' shacks.
  ice: (c, W, H) => {
    const q = c.createLinearGradient(0, 0, 0, 280); q.addColorStop(0, '#0d1b3a'); q.addColorStop(1, '#2b5a7c'); c.fillStyle = q; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff6df'; for (let i = 0; i < 46; i++) c.fillRect((i * 97) % 512, (i * 53) % 170, i % 5 ? 2 : 3, i % 5 ? 2 : 3);
    for (const [y, col, a] of [[95, '#58f0b0', 0.5], [70, '#7fe3e0', 0.32], [125, '#a58bf0', 0.3]]) for (let x = 0; x < W; x += 4) { const yy = y + Math.sin(x * 0.014 + y) * 26 + Math.sin(x * 0.045) * 8, g = c.createLinearGradient(0, yy - 62, 0, yy + 14); g.addColorStop(0, 'transparent'); g.addColorStop(0.85, col); g.addColorStop(1, 'transparent'); c.globalAlpha = a * (0.65 + 0.35 * Math.sin(x * 0.11 + y)); c.fillStyle = g; c.fillRect(x, yy - 62, 4, 76); }
    c.globalAlpha = 1; pines(c, 266, '#173449', 13, 26, 24); pines(c, 270, '#0e2536', 21, 34, 36);
    const s = c.createLinearGradient(0, 264, 0, H); s.addColorStop(0, '#9cc6da'); s.addColorStop(1, '#e8f5fa'); c.fillStyle = s; c.fillRect(0, 264, W, H);
    for (const [x, y, k, col] of [[92, 292, 1, '#b8432f'], [236, 280, 0.7, '#3f7d5a'], [392, 300, 1.25, '#d99a35']]) { const w = 46 * k, h = 34 * k; c.fillStyle = 'rgba(40,80,110,.25)'; c.fillRect(x - w * 0.6, y, w * 1.5, 5); c.fillStyle = col; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - w * 0.62, y - h); c.lineTo(x, y - h * 1.5); c.lineTo(x + w * 0.62, y - h); c.fill(); c.fillStyle = '#ffd86b'; c.fillRect(x + w * 0.08, y - h * 0.72, w * 0.26, h * 0.32); c.fillStyle = '#4a2f22'; c.fillRect(x - w * 0.32, y - h * 0.68, w * 0.24, h * 0.68); }
  },
};

export class ClawView {
  constructor(cw) {
    this.cw = cw; this.root = new THREE.Group(); this.inner = new THREE.Group(); this.inner.position.y = FLOOR; this.root.add(this.inner); this.meshes = new Map();
    live(this.inner); this.#cabinet(); live(this.stick); live(this.button); fuse(this.root); fuse(this.inner); fuse(this.stick); this.#crane();
  }
  #cabinet() {
    const { width: w, depth: d, height: h, name, chute, theme: T } = this.cw.def, r = this.root, shell = plain(T.shell, { roughness: 0.45 }), cream = plain('#fff0cf'), tomato = plain('#e4473a', { roughness: 0.4 }), trim = plain(T.trim, { roughness: 0.4 }), post = plain(T.post, { roughness: 0.5 }), dark = plain('#2a1420');
    const add = (W, H, D, m, x, y, z, parent = r) => { const q = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; parent.add(q); return q; };
    const W = w + 0.5, D = d + 0.5;
    // Base is open at the chute, so build it around the shaft.
    const s = chute.size, zF = D / 2, base = FLOOR - 0.35;
    add(W - s - 0.25, base, D, shell, (s + 0.25) / 2, base / 2, 0); add(s + 0.25, base, D - s - 0.25, shell, -W / 2 + (s + 0.25) / 2, base / 2, -(s + 0.25) / 2);
    add(s + 0.25, base, 0.2, shell, -W / 2 + (s + 0.25) / 2, base / 2, zF - 0.1); add(0.2, base, s + 0.25, shell, -W / 2 + 0.1, base / 2, zF - (s + 0.25) / 2);
    add(W + 0.1, 0.3, D + 0.1, dark, 0, 0.15, 0); add(W + 0.06, 0.16, 0.12, trim, 0, FLOOR - 0.12, zF); add(0.12, 0.16, D, trim, W / 2, FLOOR - 0.12, 0); add(0.12, 0.16, D, trim, -W / 2, FLOOR - 0.12, 0);
    // Prize door, control shelf, joystick, buttons.
    add(1.7, 1.25, 0.08, dark, -w / 2 + s / 2, 1.5, zF + 0.02); const door = add(1.5, 1.05, 0.05, plain('#f4b13d', { transparent: true, opacity: 0.55 }), -w / 2 + s / 2, 1.5, zF + 0.07); door.castShadow = false;
    const shelf = add(3.4, 0.22, 1, cream, 0.75, 2.75, zF + 0.4); shelf.rotation.x = 0.16;
    this.stick = new THREE.Group(); this.stick.position.set(0, 2.85, zF + 0.45); this.stick.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5), plain('#c9ced6', { metalness: 0.8, roughness: 0.3 })), new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 12), tomato)); this.stick.children[0].position.y = 0.25; this.stick.children[1].position.y = 0.55; r.add(this.stick);
    this.button = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 20), tomato); this.button.position.set(1.6, 2.86, zF + 0.45); r.add(this.button);
    // Interior.
    const looks = { floor: plain(T.floor, { roughness: T.snow ? 0.18 : 0.95 }), skirt: plain(T.skirt, { roughness: 0.95 }), chute: plain('#ff8f73', { transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false }) };
    for (const q of this.cw.solids) { if (q.look === 'skirt') continue; const m = add(...q.size, looks[q.look], ...q.pos, this.inner); if (q.rot) m.quaternion.copy(q.rot); m.castShadow = false; if (q.look === 'chute') m.renderOrder = 2; }
    // Same slopes as the physics skirt, drawn as solid wedges.
    const wedge = (len, x, z, ry) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 0.36); sh.lineTo(0.587, 0); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2), looks.skirt); m.position.set(x, 0, z); m.rotation.y = ry; m.receiveShadow = true; this.inner.add(m); };
    wedge(w, 0, -d / 2, -Math.PI / 2); wedge(d, w / 2, 0, Math.PI); wedge(w - s - 0.1, s / 2 + 0.05, d / 2, Math.PI / 2); wedge(d - s - 0.1, -w / 2, -s / 2 - 0.05, 0);
    const cx = -w / 2 + s / 2, cz = d / 2 - s / 2; add(s, 0.05, s, plain('#4a1a24'), cx, -2.4, cz, this.inner); // chute bottom
    for (const [a, b, x, z] of [[s, 0.04, cx, d / 2 - 0.02], [0.04, s, -w / 2 + 0.02, cz], [s, 0.04, cx, d / 2 - s + 0.02], [0.04, s, -w / 2 + s - 0.02, cz]]) add(a, 2.4, b, plain('#8c2f33'), x, -1.2, z, this.inner);
    const bg = canvasTex(512, 420, BACKDROPS[T.backdrop]);
    if (T.snow) this.#snow(W, D, h, zF);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: bg, roughness: 0.9 })); back.position.set(0, h / 2, -d / 2 - 0.02); this.inner.add(back);
    const glass = new THREE.MeshStandardMaterial({ color: '#dff6ff', transparent: true, opacity: 0.07, roughness: 0.05, depthWrite: false });
    for (const [gw, x, z, ry] of [[w, 0, d / 2, 0], [d, w / 2, 0, Math.PI / 2], [d, -w / 2, 0, -Math.PI / 2]]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(gw, h), glass); q.position.set(x, h / 2, z); q.rotation.y = ry; q.renderOrder = 5; this.inner.add(q); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(0.24, h + 0.2, 0.24, post, x * (w / 2 + 0.12), h / 2, z * (d / 2 + 0.12), this.inner);
    // Roof and marquee.
    add(W, 0.4, D, shell, 0, FLOOR + h + 0.1, 0); add(W - 0.1, 1.5, 1.2, trim, 0, FLOOR + h + 1.0, zF - 0.7);
    const sign = canvasTex(1024, 210, (c, W2, H) => { c.fillStyle = '#fff0cf'; c.fillRect(0, 0, W2, H); c.strokeStyle = T.post; c.lineWidth = 12; c.strokeRect(12, 12, W2 - 24, H - 24); c.fillStyle = T.sign; c.textAlign = 'center'; fitText(c, name, W2 / 2, 146, 900, 124); });
    const sm = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.4, 1.3), new THREE.MeshBasicMaterial({ map: sign })); sm.position.set(0, FLOOR + h + 1.0, zF - 0.09); r.add(sm);
    this.bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial(), 26); const o = new THREE.Object3D();
    for (let i = 0; i < 26; i++) { o.position.set(-W / 2 + 0.2 + (i % 13) * (W - 0.4) / 12, FLOOR + h + (i < 13 ? 0.27 : 1.73), zF - 0.02); o.updateMatrix(); this.bulbs.setMatrixAt(i, o.matrix); this.bulbs.setColorAt(i, new THREE.Color('#ffd98a')); } r.add(this.bulbs);
    this.lamp = { color: T.lamp, power: 55, reach: 14, x: 0, y: FLOOR + h - 0.4, z: d / 2 - 0.4 };
  }
  // A snowy shack roof, a stovepipe, icicles, and holes drilled in the ice.
  #snow(W, D, h, zF) {
    const snow = plain('#f6fbfe', { roughness: 0.95 }), top = FLOOR + h, put = (geo, mat, x, y, z, parent = this.root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
    for (let i = 0; i < 9; i++) put(new THREE.SphereGeometry(0.62 + (i % 3) * 0.1, 14, 10).scale(1, 0.42, 0.9), snow, -W / 2 + 0.45 + i * (W - 0.9) / 8, top + 1.78, zF - 0.7);
    put(new THREE.CylinderGeometry(0.2, 0.2, 1.5, 16), plain('#3a3d44'), W / 2 - 1, top + 2.3, -0.4); put(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 16), plain('#3a3d44'), W / 2 - 1, top + 3.1, -0.4);
    const ice = new THREE.MeshStandardMaterial({ color: '#d9f1fb', roughness: 0.1, transparent: true, opacity: 0.8 }); for (let i = 0; i < 17; i++) { const l = 0.18 + (i * 37 % 10) * 0.03; put(new THREE.ConeGeometry(0.05, l, 7).rotateX(Math.PI), ice, -W / 2 + 0.35 + i * (W - 0.7) / 16, top - 0.1 - l / 2, zF + 0.02).castShadow = false; }
    for (const [x, z, r] of [[0.5, -0.9, 0.42], [2.1, 0.7, 0.34], [-1.9, -1.1, 0.3]]) { const w = put(new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), plain('#1d5470', { roughness: 0.1 }), x, 0.012, z, this.inner); w.castShadow = false; w.receiveShadow = true; const e = put(new THREE.TorusGeometry(r, 0.045, 6, 28).rotateX(Math.PI / 2).scale(1, 0.3, 1), snow, x, 0.01, z, this.inner); e.castShadow = false; }
    for (let i = 0; i < 4; i++) put(new THREE.BoxGeometry(W + 0.02, 0.05, 0.03), plain('#6e3620'), 0, 0.75 + i * 0.7, zF + 0.005);
  }
  #crane() {
    const { width: w, depth: d, height: h, claw } = this.cw.def, chrome = plain('#d5dbe4', { metalness: 0.85, roughness: 0.25 }), I = this.inner, y = h - 0.32;
    const mk = (geo, mat = chrome) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; I.add(m); return m; };
    for (const x of [-1, 1]) mk(new THREE.BoxGeometry(0.1, 0.1, d)).position.set(x * (w / 2 - 0.1), y, 0);
    this.beam = mk(new THREE.BoxGeometry(w - 0.2, 0.12, 0.16)); this.beam.position.y = y;
    this.trolley = mk(new THREE.BoxGeometry(0.6, 0.24, 0.5), plain('#f4b13d')); this.trolley.position.y = y - 0.1;
    this.cable = mk(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), plain('#3a3238'));
    const hubGeo = mergeGeometries([new THREE.CylinderGeometry(HUB.r, HUB.r, HUB.h, 22), new THREE.CylinderGeometry(0.13, 0.26, 0.24, 18).translate(0, 0.26, 0)]);
    this.hub = mk(hubGeo, plain('#e4473a', { roughness: 0.35 }));
    this.fingers = this.cw.fingers.map(f => {
      const parts = [];
      for (let i = 0; i < 3; i++) {
        const [a, b] = [FINGER[i], FINGER[i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), wide = [0.14, 0.2, claw.tipWidth][i];
        parts.push(new THREE.BoxGeometry(len + 0.05, 0.1, wide).rotateZ(Math.atan2(b[1] - a[1], b[0] - a[0])).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0));
        parts.push(new THREE.CylinderGeometry(0.075, 0.075, wide + 0.05, 12).rotateX(Math.PI / 2).translate(a[0], a[1], 0));
      }
      return mk(mergeGeometries(parts.map(p => p.toNonIndexed())).rotateY(-f.angle));
    });
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.4, 32), new THREE.MeshBasicMaterial({ color: '#ff4f3a', transparent: true, opacity: 0.9, depthTest: false, side: THREE.DoubleSide })); this.ring.rotation.x = -Math.PI / 2; this.ring.renderOrder = 8; I.add(this.ring);
    this.beamLine = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), new THREE.MeshBasicMaterial({ color: '#ff4f3a', transparent: true, opacity: 0.45, depthWrite: false })); I.add(this.beamLine);
  }
  // Leans the whole cabinet, tipping on its bottom edge.
  rock() { const { a, dir } = this.cw.nudge, { width: w, depth: d } = this.cw.def, r = this.root; if (!a && !this.rocked) return; this.rocked = a > 0; this.x0 ??= r.position.x; const s = Math.sin(a), k = 1 - Math.cos(a), hx = dir.x * (w + 0.5) / 2, hz = dir.z * (d + 0.5) / 2; r.rotation.set(dir.z * a, 0, -dir.x * a); r.position.set(this.x0 + hx * k, (Math.abs(hx) + Math.abs(hz)) * s, hz * k); }
  sync(time, { aiming, axes }) {
    this.rock();
    const cw = this.cw, p = cw.hub.translation(), top = cw.def.height - 0.42; this.hub.position.copy(p); this.beam.position.z = cw.target.z; this.trolley.position.x = cw.target.x; this.trolley.position.z = cw.target.z;
    const L = top - p.y - 0.3; this.cable.scale.y = L; this.cable.position.set(p.x, p.y + 0.3 + L / 2, p.z);
    cw.fingers.forEach((f, i) => { this.fingers[i].position.copy(f.body.translation()); this.fingers[i].quaternion.copy(f.body.rotation()); });
    const seen = new Set();
    for (const q of cw.prizes) {
      let m = this.meshes.get(q.uid); if (!m) { m = meshFor(buildModel(ITEMS.get(q.id)), cw.def.prizeScale); this.meshes.set(q.uid, m); this.inner.add(m); }
      seen.add(q.uid); m.position.copy(q.body.translation()); m.quaternion.copy(q.body.rotation());
    }
    for (const [uid, m] of this.meshes) if (!seen.has(uid)) { this.inner.remove(m); this.meshes.delete(uid); }
    this.ring.visible = this.beamLine.visible = aiming;
    if (aiming) { const y = cw.surfaceBelow(p.x, p.z) + 0.03; this.ring.position.set(p.x, y, p.z); this.ring.scale.setScalar(1 + Math.sin(time * 5) * 0.06); const l = p.y - 0.2 - y; this.beamLine.scale.y = l; this.beamLine.position.set(p.x, y + l / 2, p.z); }
    this.stick.rotation.set(axes.y * 0.35, 0, -axes.x * 0.35); this.button.position.y = aiming ? 2.86 : 2.81;
  }
  chase(time, on) { const a = new THREE.Color('#ffd98a'), b = new THREE.Color(on ? '#ff6a45' : '#c98a45'), k = Math.floor(time * (on ? 8 : 2)); for (let i = 0; i < 26; i++) this.bulbs.setColorAt(i, (i + k) % 3 ? a : b); this.bulbs.instanceColor.needsUpdate = true; }
}
