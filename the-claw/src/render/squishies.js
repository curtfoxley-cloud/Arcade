// Model recipes for The Stress Department. Everything is round, soft, and has something on its mind.
import * as THREE from 'three';
import { part, ball, box, cyl, ring, pill, shaped, wobble, face } from './parts.js';
const S = { m: 'soft' }, loaf = (w, h, d, c, o) => part(shaped(v => { const f = n => Math.sign(n) * Math.abs(n) ** 0.55; v.set(f(v.x) * w / 2, f(v.y) * h / 2, f(v.z) * d / 2); }, 34), c, { ...S, ...o });
const grow = (list, k) => { for (const q of list) q.geo.scale(k, k, k); return list; };
export const SQUISHIES = {
  // A round frog. `fat` makes him rounder.
  puddle({ skin = '#7fb35a', belly = '#d8e8ac', mood = 'sad', scale = 1, fat = 1 } = {}) {
    const o = [ball(0.52, skin, { s: [1.12 * fat, 0.82, 1.02 * fat], ...S, hit: true }), ball(0.42, belly, { s: [1.05 * fat, 0.68, 0.8 * fat], p: [0, -0.08, 0.15 * fat], ...S })];
    for (const x of [-1, 1]) o.push(ball(0.17, skin, { p: [x * 0.27, 0.36, 0.14], ...S }), ball(0.125, '#fff8e2', { p: [x * 0.275, 0.38, 0.22], ...S }), ball(0.062, '#26201c', { p: [x * 0.27, 0.35, 0.325] }), ball(0.018, '#ffffff', { p: [x * 0.27 + 0.02, 0.375, 0.375] }), ball(0.16, skin, { s: [1, 0.55, 1.25], p: [x * 0.44 * fat, -0.36, 0.22], ...S }), ball(0.055, '#f59a8c', { s: [1, 0.6, 0.4], p: [x * 0.34 * fat, 0.02, 0.46 * fat] }));
    o.push(pill(0.017, 0.24, '#33421f', { r: [0, 0, Math.PI / 2], p: [0, 0.07, 0.5 * fat] })); for (const x of [-1, 1]) o.push(pill(0.017, 0.05, '#33421f', { r: [0, 0, (mood === 'sad' ? -0.7 : 0.7) * x], p: [x * 0.145, mood === 'sad' ? 0.048 : 0.092, 0.485 * fat] }));
    if (mood === 'sad') o.push(ball(0.04, '#8fd4f5', { s: [0.8, 1.4, 0.6], p: [0.36, 0.2, 0.36] })); return grow(o, scale);
  },
  catloaf({ fur = '#f0a35a', stripe = '#d47f35', mood = 'plain' } = {}) {
    const o = [loaf(1.2, 0.72, 0.86, fur, { hit: true }), ball(0.36, fur, { s: [1.1, 0.9, 0.85], p: [-0.28, 0.3, 0.2], ...S }), ball(0.13, '#fff4e0', { s: [1.2, 0.8, 0.8], p: [-0.28, 0.2, 0.45], ...S })]; for (const q of face(mood, 0.505, 0.33, 0.15)) { q.geo.translate(-0.28, 0, 0); o.push(q); }
    for (const x of [-1, 1]) { o.push(part(new THREE.ConeGeometry(0.13, 0.22, 12), fur, { p: [-0.28 + x * 0.22, 0.62, 0.2], r: [0, 0, -x * 0.25], ...S }), part(new THREE.ConeGeometry(0.075, 0.14, 10), '#f7b8b0', { p: [-0.28 + x * 0.215, 0.61, 0.265], r: [0, 0, -x * 0.25] }), ball(0.12, '#fff4e0', { s: [0.9, 0.6, 1], p: [-0.28 + x * 0.17, -0.28, 0.4], ...S })); for (const y of [0, 0.05]) o.push(pill(0.007, 0.16, '#fff4e0', { p: [-0.28 + x * 0.34, 0.2 + y, 0.42], r: [0, 0, Math.PI / 2 + x * (y * 4)] })); }
    for (let i = 0; i < 3; i++) o.push(ball(0.2, stripe, { s: [0.25, 0.5, 1.5], p: [0.1 + i * 0.17, 0.29 - i * 0.02, 0], ...S })); o.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.5, -0.24, -0.1], [0.66, -0.25, 0.16], [0.5, -0.26, 0.42], [0.2, -0.27, 0.47]].map(q => new THREE.Vector3(...q))), 22, 0.075, 10), stripe, S), ball(0.075, stripe, { p: [0.2, -0.27, 0.47], ...S })); return o;
  },
  toastie() {
    const s = new THREE.Shape(); s.moveTo(-0.42, -0.46); s.lineTo(0.42, -0.46); s.quadraticCurveTo(0.5, -0.46, 0.5, -0.36); s.lineTo(0.47, 0.1); s.bezierCurveTo(0.68, 0.2, 0.62, 0.52, 0.3, 0.52); s.lineTo(-0.3, 0.52); s.bezierCurveTo(-0.62, 0.52, -0.68, 0.2, -0.47, 0.1); s.lineTo(-0.5, -0.36); s.quadraticCurveTo(-0.5, -0.46, -0.42, -0.46);
    const slab = (d, k, c, z, o) => part(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -d / 2), c, { s: [k, k, 1], p: [0, 0, z], ...S, ...o });
    return [slab(0.18, 1, '#b8722f', 0, { hit: true }), slab(0.12, 0.86, '#f3cf8f', 0.08), ...face('happy', 0.215, 0.08, 0.17), box(0.24, 0.05, 0.2, '#ffe37a', { p: [0.17, 0.36, 0.2], r: [Math.PI / 2 - 0.1, 0.25, 0], ...S })];
  },
  berry() {
    const o = [part(shaped(v => { const t = (v.y + 1) / 2, r = 0.5 * (0.42 + 0.72 * Math.sqrt(t)) ; v.set(v.x * r * 1.05, v.y * 0.54, v.z * r); }, 36), '#e8394a', { ...S, hit: true })];
    for (let i = 0; i < 38; i++) { const y = 0.36 - (i / 38) * 0.78, a = i * 2.39996, t = (y / 0.54 + 1) / 2, r = 0.5 * (0.42 + 0.72 * Math.sqrt(t)) * Math.sqrt(Math.max(0, 1 - (y / 0.54) ** 2)); if (Math.sin(a) > 0.55 && Math.abs(y) < 0.24) continue; o.push(ball(0.022, '#ffd98a', { s: [0.8, 1.4, 0.8], p: [Math.cos(a) * r * 1.05, y, Math.sin(a) * r] })); }
    for (let i = 0; i < 7; i++) { const a = i * Math.PI * 2 / 7; o.push(ball(0.17, '#5da04a', { s: [1.25, 0.28, 0.6], r: [0, 0, -0.28], p: [0.2, 0.47, 0], ...S })); o.at(-1).geo.rotateY(a); } o.push(cyl(0.035, 0.045, 0.16, '#4a8038', { p: [0, 0.57, 0] })); return [...o, ...face('happy', 0.482, 0.06, 0.15)];
  },
  loafy() { const o = [loaf(1.25, 0.66, 0.74, '#c98a45', { p: [0, -0.04, 0], hit: true })]; for (let i = -1; i <= 1; i++) o.push(ball(0.3, '#d99b54', { s: [0.86, 0.72, 1.18], p: [i * 0.37, 0.2, 0], ...S }), ball(0.16, '#f3d9a4', { s: [0.42, 0.3, 1.5], r: [0, 0.55, 0], p: [i * 0.37, 0.395, 0], ...S })); return [...o, ...face('sleepy', 0.372, -0.02, 0.17)]; },
  burger() {
    const o = [part(shaped(v => v.set(v.x * 0.58, v.y > 0 ? v.y * 0.42 : v.y * 0.08, v.z * 0.58), 38), '#d9954a', { p: [0, 0.14, 0], ...S, hit: true }), cyl(0.6, 0.6, 0.13, '#6b3a24', { p: [0, -0.06, 0], ...S, hit: true }, 30), cyl(0.55, 0.52, 0.2, '#d9954a', { p: [0, -0.26, 0], ...S, hit: true }, 30), box(0.84, 0.035, 0.84, '#ffc23d', { p: [0, 0.025, 0], r: [0, 0.7, 0], ...S }), cyl(0.56, 0.56, 0.05, '#e4473a', { p: [0, 0.065, 0], ...S }, 28)];
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; o.push(ball(0.13, i % 2 ? '#7fc05a' : '#6aae48', { s: [1, 0.3, 0.7], p: [Math.cos(a) * 0.55, -0.135 + (i % 2) * 0.02, Math.sin(a) * 0.55], ...S })); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.1 + i * 0.022; o.push(ball(0.022, '#fff0cf', { s: [1.5, 0.7, 0.9], r: [0, a, 0], p: [Math.cos(a) * r, 0.14 + 0.42 * Math.sqrt(1 - (r / 0.58) ** 2), Math.sin(a) * r] })); } return [...o, ...face('plain', 0.53, 0.27, 0.16, 0)];
  },
  spud({ skin = '#c79a60', gold, mood = 'sad' } = {}) { const o = [part(shaped(v => { const k = 0.52 * wobble(v, 2.4, 0.05); v.set(v.x * k * 0.95, v.y * k * 1.12, v.z * k * 0.88); }, 34), gold ? '#ffc23d' : skin, { hit: true, m: gold ? 'metal' : 'soft' })]; for (const [x, y, z] of [[-0.3, 0.32, 0.24], [0.36, -0.22, 0.24], [-0.33, -0.3, 0.2], [0.18, 0.44, 0.16]]) o.push(ball(0.034, gold ? '#d99a1f' : '#94693a', { p: [x, y, z], s: [1.3, 0.8, 0.8] })); return [...o, ...face(mood, 0.46, 0.06, 0.15)]; },
  mushroom() {
    const o = [cyl(0.27, 0.34, 0.5, '#fbeed6', { p: [0, -0.26, 0], ...S, hit: true }, 26), ball(0.34, '#fbeed6', { s: [1, 0.35, 1], p: [0, -0.5, 0], ...S }), part(shaped(v => v.set(v.x * 0.64, v.y > 0 ? v.y * 0.5 : v.y * 0.12, v.z * 0.64), 38), '#e4573d', { p: [0, 0.04, 0], ...S, hit: true })];
    for (const [a, e, r] of [[1.2, 0.75, 0.1], [2.5, 0.5, 0.085], [0.2, 0.45, 0.09], [3.9, 0.7, 0.11], [5.2, 0.5, 0.09], [0, 1.5, 0.11], [1.95, 0.25, 0.06]]) o.push(ball(r, '#fff6e2', { s: [1, 0.5, 1], p: [Math.cos(a) * Math.cos(e) * 0.61, 0.04 + Math.sin(e) * 0.485, Math.sin(a) * Math.cos(e) * 0.61], ...S })); return [...o, ...face('happy', 0.305, -0.22, 0.12)];
  },
  croissant({ crust = '#d08a3c', light = '#eab567', mood = 'plain', neat = 0 } = {}) {
    const o = [], n = 7; for (let i = 0; i < n; i++) { const t = (i - 3) / 3, a = t * 1.15, r = 0.3 * (1 - Math.abs(t) ** 1.6 * 0.58), j = neat ? 0 : ((i * 37 % 5) - 2) * 0.02; o.push(ball(r, i % 2 ? crust : light, { s: [0.72, 1 + j, 1 + j], r: [0, -a, 0], p: [Math.sin(a) * 0.6, r * 0.8 - 0.24 + j, Math.cos(a) * 0.6 - 0.45], ...S, hit: true })); }
    if (neat) for (const [x, y] of [[-0.5, 0.42], [0.52, 0.36], [0.36, 0.56]]) for (const r of [0, Math.PI / 2]) o.push(pill(0.012, 0.09, '#fff3b0', { p: [x, y, 0.1], r: [0, 0, r], m: 'glow' })); return [...o, ...face(mood, 0.435, 0.04, 0.12)];
  },
  ghost() {
    const o = [part(shaped(v => { const a = Math.atan2(v.z, v.x), low = Math.max(0, -v.y), r = 0.45 * (v.y < 0 ? 1 + low * 0.14 : 1), hem = v.y < 0 ? Math.sqrt(1 - Math.min(1, v.y * v.y * 0.55)) / Math.max(0.05, Math.sqrt(1 - v.y * v.y)) : 1, k = v.y < -0.93 ? 1 : hem; v.set(v.x * r * Math.min(k, 2.4), v.y * 0.56 + (low > 0.6 ? Math.cos(a * 6) * 0.05 : 0), v.z * r * Math.min(k, 2.4)); }, 46), '#f4f1fb', { ...S, hit: true })];
    for (const x of [-1, 1]) o.push(ball(0.12, '#f4f1fb', { s: [1.2, 0.75, 0.8], r: [0, 0, x * 0.5], p: [x * 0.47, 0, 0.1], ...S })); return [...o, ...face('nervous', 0.43, 0.16, 0.14)];
  },
  mooselet() {
    const o = [ball(0.46, '#7a5236', { s: [1.05, 0.92, 0.92], ...S, hit: true }), ball(0.27, '#b48a62', { s: [1.15, 0.8, 0.9], p: [0, -0.12, 0.36], ...S, hit: true })]; for (const x of [-1, 1]) { o.push(ball(0.035, '#4a2f1f', { p: [x * 0.1, -0.05, 0.6] }), ball(0.05, '#26201c', { p: [x * 0.17, 0.14, 0.4] }), ball(0.016, '#ffffff', { p: [x * 0.17 + 0.015, 0.16, 0.445] }), ball(0.12, '#7a5236', { s: [1.4, 0.6, 0.5], r: [0, 0, -x * 0.4], p: [x * 0.5, 0.2, 0.02], ...S }), ball(0.2, '#e3c08a', { s: [1.2, 0.75, 0.34], r: [0, 0, x * 0.5], p: [x * 0.5, 0.56, -0.05], ...S }), pill(0.05, 0.12, '#e3c08a', { r: [0, 0, -x * 0.8], p: [x * 0.28, 0.44, -0.03], ...S })); for (let i = 0; i < 3; i++) o.push(ball(0.065, '#e3c08a', { s: [0.8, 1.35, 0.6], p: [x * (0.42 + i * 0.13), 0.73 - i * 0.02, -0.05], ...S })); }
    return [...o, ring(0.06, 0.014, '#4a2f1f', { r: [0, 0, Math.PI], p: [0, -0.2, 0.605] }, Math.PI)];
  },
  penguin() {
    const o = [part(shaped(v => v.set(v.x * 0.46 * (1 - v.y * 0.16), v.y * 0.56, v.z * 0.44 * (1 - v.y * 0.12)), 34), '#34435a', { ...S, hit: true }), ball(0.4, '#fbf6ea', { s: [0.86, 1.08, 0.6], p: [0, -0.08, 0.215], ...S }), part(new THREE.ConeGeometry(0.06, 0.13, 10), '#f2a33a', { r: [Math.PI / 2, 0, 0], p: [0, 0.07, 0.49] })];
    for (const x of [-1, 1]) o.push(ball(0.17, '#34435a', { s: [0.42, 1.35, 0.8], r: [0, 0, x * 0.4], p: [x * 0.47, -0.06, 0.04], ...S }), ball(0.12, '#f2a33a', { s: [1.1, 0.45, 1.4], p: [x * 0.19, -0.52, 0.2], ...S }), pill(0.017, 0.09, '#26201c', { r: [0, 0, Math.PI / 2 + x * 0.12], p: [x * 0.14, 0.15, 0.452] }), pill(0.012, 0.07, '#9aa6bb', { r: [0, 0, Math.PI / 2 - x * 0.2], p: [x * 0.14, 0.1, 0.46] }), ball(0.045, '#f59a8c', { s: [1, 0.6, 0.4], p: [x * 0.22, 0.05, 0.43] })); return o;
  },
};
