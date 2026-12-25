// Model recipes for the prizes at the pull-tab counter.
import * as THREE from 'three';
import { V, part, ball, box, cyl, ring, pill, slab } from './parts.js';
const flat = (pts, c, o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts.flat(), 3)); g.computeVertexNormals(); return part(g, c, { m: 'double', ...o }); };
export const BARWARE = {
  eggjar() {
    const o = [cyl(0.4, 0.4, 0.78, '#dcefd0', { p: [0, 0.42, 0], m: 'clear' }, 28), cyl(0.37, 0.37, 0.6, '#d9d48a', { p: [0, 0.34, 0], m: 'clear' }, 28), cyl(0.36, 0.36, 0.05, '#c8372d', { p: [0, 0.84, 0], m: 'satin' }, 28), cyl(0.38, 0.38, 0.12, '#c8372d', { p: [0, 0.92, 0], m: 'satin' }, 28), box(0.44, 0.26, 0.02, '#fff0cf', { p: [0, 0.42, 0.4] }), box(0.3, 0.045, 0.024, '#c8372d', { p: [0, 0.47, 0.401] }), box(0.22, 0.03, 0.024, '#544b4b', { p: [0, 0.39, 0.401] })];
    for (let i = 0; i < 13; i++) { const a = i * 2.4, k = i % 4 === 0 ? 0.05 : 0.22; o.push(ball(0.13, '#fbf3dc', { s: [0.85, 1.08, 0.85], r: [i, a, 0.5], p: [Math.cos(a) * k, 0.14 + Math.floor(i / 4.4) * 0.18, Math.sin(a) * k] })); }
    return o;
  },
  ham() {
    const o = [cyl(0.72, 0.6, 0.06, '#d9dfe5', { p: [0, 0.03, 0], s: [1.1, 1, 0.75], m: 'satin' }, 36), ball(0.42, '#c8604a', { s: [1.15, 0.86, 0.9], p: [-0.08, 0.42, 0] }), ball(0.4, '#e08a6a', { s: [0.5, 0.86, 0.88], p: [-0.38, 0.42, 0] }), cyl(0.05, 0.06, 0.34, '#f3e6cc', { r: [0, 0, Math.PI / 2], p: [0.52, 0.42, 0] }), ball(0.075, '#f3e6cc', { p: [0.7, 0.46, 0] }), ball(0.075, '#f3e6cc', { p: [0.7, 0.38, 0] }), cyl(0.07, 0.07, 0.02, '#f3e6cc', { r: [0, 0, Math.PI / 2], p: [-0.585, 0.44, 0] })];
    for (let i = -2; i <= 2; i++) o.push(ring(0.4 * Math.sqrt(1 - (i * 0.13 / 0.5) ** 2), 0.012, '#8a3324', { s: [1, 0.86, 1], r: [0, Math.PI / 2 + 0.25, 0], p: [-0.04 + i * 0.13, 0.42, 0] }));
    return [...o, box(0.24, 0.3, 0.02, '#f4b13d', { p: [0.2, 0.44, 0.4], r: [0, 0.12, -0.12] }), box(0.15, 0.04, 0.026, '#7a1f2c', { p: [0.21, 0.5, 0.402], r: [0, 0.12, -0.12] }), box(0.12, 0.025, 0.026, '#7a1f2c', { p: [0.2, 0.42, 0.404], r: [0, 0.12, -0.12] })];
  },
  dicecup() {
    const o = [cyl(0.33, 0.26, 0.66, '#5b3426', { p: [-0.2, 0.36, -0.05], r: [0, 0, 0.12] }, 26), cyl(0.3, 0.3, 0.02, '#1d1210', { p: [-0.24, 0.69, -0.05], r: [0, 0, 0.12] }, 26), ring(0.33, 0.03, '#8a5a3a', { r: [Math.PI / 2, 0.12, 0], p: [-0.24, 0.68, -0.05] }), ring(0.29, 0.02, '#d9b27c', { r: [Math.PI / 2, 0.12, 0], p: [-0.19, 0.24, -0.05] })];
    const die = (x, z, turn, top) => { const q = [box(0.22, 0.22, 0.22, '#fbf6ea', { p: [0, 0.11, 0] })], S = { 1: [[0, 0]], 5: [[0, 0], [1, 1], [-1, 1], [1, -1], [-1, -1]], 3: [[0, 0], [1, 1], [-1, -1]], 6: [[1, 1], [1, 0], [1, -1], [-1, 1], [-1, 0], [-1, -1]] }; for (const [a, b] of S[top]) q.push(cyl(0.02, 0.02, 0.006, '#c8372d', { p: [a * 0.06, 0.222, b * 0.06] })); for (const [a, b] of S[top === 1 ? 5 : 3]) q.push(cyl(0.02, 0.02, 0.006, '#c8372d', { r: [Math.PI / 2, 0, 0], p: [a * 0.06, 0.11 + b * 0.06, 0.112] })); for (const k of q) { k.geo.rotateY(turn); k.geo.translate(x, 0, z); } return q; };
    return [...o, ...die(0.3, 0.1, 0.3, 6), ...die(0.12, 0.4, -0.5, 5), ...die(0.55, 0.34, 0.9, 1), ...die(-0.2, 0.46, 0.15, 3)];
  },
  paperplane() {
    const n = [0.75, 0.5, 0], a = [-0.6, 0.62, 0.42], b = [-0.6, 0.62, -0.42], c = [-0.6, 0.6, 0.05], d = [-0.6, 0.6, -0.05], k = [-0.5, 0.36, 0], o = [flat([n, a, c], '#3f7fb0'), flat([n, d, b], '#3f7fb0'), flat([n, c, k], '#e8dcc0'), flat([n, k, d], '#e8dcc0')];
    const L = (t, u) => { const p = V(n).lerp(V(a).lerp(V(c), u), t); return p.toArray(); }; o.push(flat([L(0.55, 0.15), L(0.95, 0.15), L(0.95, 0.4)], '#ffd257', { p: [0, 0.006, 0] }), flat([L(0.55, 0.5), L(0.95, 0.5), L(0.95, 0.75)], '#fff0cf', { p: [0, 0.006, 0] }));
    return [...o, ...slab(), cyl(0.015, 0.015, 0.42, '#c9ced6', { p: [0, 0.22, 0], m: 'metal' })];
  },
  crown() {
    const g = '#ffc23d', o = [cyl(0.45, 0.42, 0.2, g, { p: [0, 0.13, 0], m: 'metal' }, 36), ring(0.45, 0.04, '#fbf6ea', { r: [Math.PI / 2, 0, 0], p: [0, 0.05, 0] }), ball(0.4, '#9c2f3a', { s: [1, 0.85, 1], p: [0, 0.24, 0] })];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a), z = Math.sin(a), bent = i === 1; o.push(part(new THREE.ConeGeometry(0.13, 0.34, 4), g, { p: [x * (bent ? 0.52 : 0.44), 0.36, z * (bent ? 0.52 : 0.44)], r: bent ? [0.5, 0, -0.5] : [0, 0, 0], m: 'metal' }), ball(0.05, g, { p: [x * (bent ? 0.63 : 0.44), bent ? 0.5 : 0.55, z * (bent ? 0.63 : 0.44)], m: 'metal' }), ball(0.045, i % 2 ? '#3f9c8a' : '#e4473a', { s: [1, 1.2, 1], p: [x * 0.45, 0.14, z * 0.45], m: 'glow' })); }
    return o;
  },
  // A cup for finishing challenges. `top` is what stands in it.
  trophy({ top, plate }) {
    const g = '#ffc23d', m = 'metal', o = [box(0.72, 0.3, 0.72, '#4a2b1a', { p: [0, 0.15, 0] }), box(0.8, 0.06, 0.8, '#6b4128', { p: [0, 0.03, 0] }), box(0.5, 0.16, 0.02, plate, { p: [0, 0.16, 0.365], m: 'satin' }), box(0.34, 0.025, 0.024, '#fff0cf', { p: [0, 0.19, 0.367] }), box(0.22, 0.02, 0.024, '#fff0cf', { p: [0, 0.135, 0.367] }), cyl(0.09, 0.24, 0.12, g, { p: [0, 0.36, 0], m }, 26), cyl(0.05, 0.07, 0.2, g, { p: [0, 0.5, 0], m }), cyl(0.38, 0.12, 0.42, g, { p: [0, 0.8, 0], m }, 30), ring(0.38, 0.03, g, { p: [0, 1.01, 0], r: [Math.PI / 2, 0, 0], m }), cyl(0.35, 0.35, 0.02, '#a8741c', { p: [0, 1, 0] }, 26)];
    for (const x of [-1, 1]) o.push(ring(0.15, 0.03, g, { p: [x * 0.37, 0.82, 0], m }));
    if (top === 'fish') o.push(ball(0.2, '#c79f3a', { s: [1.5, 0.75, 0.55], p: [0, 1.24, 0] }), part(new THREE.ConeGeometry(0.15, 0.2, 4), '#b98a35', { s: [1, 1, 0.3], r: [0, 0, -Math.PI / 2], p: [-0.34, 1.24, 0] }), part(new THREE.ConeGeometry(0.1, 0.16, 4), '#b98a35', { s: [1.4, 1, 0.3], p: [0, 1.41, 0] }), ball(0.035, '#1d1210', { p: [0.19, 1.28, 0.085] }), cyl(0.03, 0.03, 0.14, g, { p: [0, 1.06, 0], m }));
    else if (top === 'star') { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.12 : 0.28; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } o.push(part(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), '#ff8fc4', { p: [0, 1.3, -0.04], m: 'satin' }), ball(0.03, '#33161f', { p: [-0.07, 1.33, 0.045] }), ball(0.03, '#33161f', { p: [0.07, 1.33, 0.045] })); }
    else { o.push(cyl(0.03, 0.03, 0.3, '#c9ced6', { p: [0, 1.5, 0], m }), cyl(0.13, 0.13, 0.1, '#e4473a', { p: [0, 1.36, 0], m: 'satin' })); for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3, c = Math.cos(a), s = Math.sin(a); o.push(cyl(0.028, 0.028, 0.2, '#c9ced6', { r: [s * -0.9, 0, c * 0.9], p: [c * 0.15, 1.27, s * 0.15], m }), cyl(0.028, 0.02, 0.18, '#c9ced6', { r: [s * 0.5, 0, c * -0.5], p: [c * 0.18, 1.13, s * 0.18], m })); } }
    return o;
  },
  neonloon() {
    const o = [box(1.3, 0.86, 0.06, '#1b1420', { p: [0, 0.62, 0] }), box(0.7, 0.1, 0.34, '#2c2030', { p: [0, 0.1, 0] }), box(0.08, 0.2, 0.06, '#2c2030', { p: [0, 0.18, 0] })], tube = (pts, c, closed) => o.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([x, y]) => V([x, y, 0.07])), closed), 50, 0.02, 6, closed), c, { m: 'neon' }));
    tube([[-0.45, 0.62], [-0.2, 0.7], [0.08, 0.66], [0.16, 0.84], [0.28, 0.92], [0.38, 0.84], [0.3, 0.74], [0.28, 0.56], [0.1, 0.44], [-0.2, 0.44]], '#7fe3e0', true); tube([[0.38, 0.85], [0.47, 0.83], [0.56, 0.8]], '#ffb84a'); tube([[-0.54, 0.35], [-0.36, 0.31], [-0.18, 0.35], [0, 0.31], [0.18, 0.35], [0.36, 0.31], [0.54, 0.35]], '#ff6ab0'); o.push(ball(0.025, '#ff4a3a', { p: [0.29, 0.85, 0.08], m: 'neon' })); return o;
  },
};
