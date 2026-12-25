// Model recipes for the pocket-size claw prizes. About half as big as the rest.
import { part, ball, box, cyl, ring, pill, shaped, wobble, face } from './parts.js';
import * as THREE from 'three';
export const POCKET = {
  key() {
    const c = '#d9a848', m = 'metal'; return [ring(0.13, 0.045, c, { p: [-0.2, 0, 0], m }), Object.assign(cyl(0.17, 0.17, 0.11, c, { p: [-0.2, 0, 0], r: [Math.PI / 2, 0, 0], hit: true }), { ghost: true }), box(0.42, 0.08, 0.09, c, { p: [0.12, 0, 0], hit: true, m }), box(0.06, 0.13, 0.08, c, { p: [0.28, -0.08, 0], hit: true, m }), box(0.05, 0.09, 0.08, c, { p: [0.18, -0.07, 0], m }), box(0.05, 0.2, 0.1, '#8a6335', { p: [-0.06, 0, 0] })];
  },
  battery() { return [cyl(0.15, 0.15, 0.42, '#2b2f3a', { hit: true, m: 'satin' }, 26), cyl(0.152, 0.152, 0.14, '#e08a3a', { p: [0, 0.141, 0], m: 'metal' }, 26), cyl(0.055, 0.055, 0.06, '#d5dbe4', { p: [0, 0.235, 0], hit: true, m: 'metal' }), box(0.09, 0.022, 0.02, '#fff0cf', { p: [0, 0.0, 0.147] }), box(0.022, 0.09, 0.02, '#fff0cf', { p: [0, 0.0, 0.147] }), ...face('sad', 0.145, -0.12, 0.05)]; },
  sandwich() {
    const tri = (h, k) => { const s = new THREE.Shape(); s.moveTo(-0.3 * k, -0.18 * k); s.lineTo(0.3 * k, -0.18 * k); s.lineTo(0, 0.3 * k); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }).rotateX(-Math.PI / 2); };
    return [part(tri(0.07, 1), '#e9c48a', { p: [0, -0.15, 0], hit: true }), part(tri(0.03, 1.08), '#7fb04a', { p: [0, -0.045, 0] }), part(tri(0.03, 1.02), '#d9534a', { p: [0, 0, 0] }), part(tri(0.02, 1.06), '#f4c542', { p: [0, 0.045, 0] }), part(tri(0.07, 1), '#e9c48a', { p: [0, 0.085, 0], hit: true }), cyl(0.01, 0.01, 0.34, '#d9b27c', { p: [0, 0.22, -0.03] }), ball(0.045, '#8a9a3c', { p: [0, 0.38, -0.03] })];
  },
  croc() {
    const c = '#4fae5a', o = [box(0.6, 0.09, 0.27, c, { p: [0, -0.12, 0], hit: true }), ball(0.16, c, { s: [1.25, 0.9, 0.88], p: [0.13, -0.02, 0], hit: true }), ball(0.13, c, { s: [0.8, 0.6, 1.02], p: [-0.25, -0.09, 0] }), ball(0.1, '#2d6b37', { s: [0.9, 0.4, 0.95], p: [-0.12, -0.065, 0] }), ring(0.13, 0.022, '#e8f0d8', { p: [-0.12, -0.02, 0], r: [Math.PI / 2 - 0, 0, 0] }, Math.PI * 2)];
    for (const [x, z] of [[0.12, 0], [0.2, 0.05], [0.2, -0.05], [0.12, 0.08], [0.12, -0.08]]) o.push(ball(0.022, '#2d6b37', { p: [x, 0.12 - Math.abs(z) * 0.4 - (x - 0.12) * 0.25, z] })); return o;
  },
  yogurt() { return [cyl(0.19, 0.14, 0.32, '#fbf6ea', { hit: true, m: 'satin' }, 26), cyl(0.186, 0.158, 0.15, '#e88aa8', { p: [0, 0.02, 0], m: 'satin' }, 26), cyl(0.205, 0.205, 0.02, '#c9d0d8', { p: [0, 0.17, 0], m: 'metal' }, 26), box(0.09, 0.012, 0.08, '#c9d0d8', { p: [0.2, 0.18, 0], r: [0, 0, 0.5], m: 'metal' }), ...face('happy', 0.172, 0.02, 0.055)]; },
  sock() { return [pill(0.115, 0.22, '#e8ecee', { p: [-0.08, 0.1, 0], hit: true }), pill(0.11, 0.18, '#e8ecee', { p: [0.06, -0.12, 0], r: [0, 0, Math.PI / 2], hit: true }), cyl(0.119, 0.119, 0.035, '#3f7fb0', { p: [-0.08, 0.2, 0] }), cyl(0.119, 0.119, 0.035, '#e4473a', { p: [-0.08, 0.13, 0] }), ball(0.112, '#aebcc4', { p: [0.15, -0.12, 0], s: [0.9, 1, 1] }), ball(0.035, '#7fc4e8', { p: [0.24, -0.2, 0.05], s: [1, 1.4, 1], m: 'satin' }), ball(0.028, '#7fc4e8', { p: [0.04, -0.23, 0.06], s: [1, 1.4, 1], m: 'satin' })]; },
  bobber() { return [part(shaped(v => v.multiplyScalar(0.19), 26), '#fbf6ea', { hit: true, m: 'satin', paint: v => v.y > 0 ? '#e4473a' : '#fbf6ea' }), cyl(0.193, 0.193, 0.022, '#2b2f3a', {}, 26), cyl(0.025, 0.03, 0.12, '#e4473a', { p: [0, 0.22, 0], hit: true }), cyl(0.02, 0.02, 0.08, '#d5dbe4', { p: [0, -0.21, 0], m: 'metal' })]; },
  glove() {
    const c = '#b8432f', o = [ball(0.18, c, { s: [0.95, 1.1, 0.6], p: [0, 0, 0], hit: true }), pill(0.062, 0.12, c, { p: [0.2, 0.0, 0], r: [0, 0, -0.75], hit: true }), cyl(0.14, 0.15, 0.13, '#f3ead2', { p: [0, -0.21, 0], s: [1, 1, 0.75], hit: true })]; for (let i = 0; i < 4; i++) o.push(pill(0.05, 0.13, c, { p: [-0.12 + i * 0.08, 0.2 + (i === 1 || i === 2 ? 0.03 : 0), 0], r: [0, 0, 0.18 - i * 0.12], hit: i === 1 || i === 2 })); return [...o, box(0.2, 0.02, 0.01, '#f3ead2', { p: [0, 0.02, 0.11] })];
  },
  puck() { return [cyl(0.23, 0.23, 0.15, '#22242b', { hit: true }, 30), ring(0.225, 0.012, '#3a3d48', { r: [Math.PI / 2, 0, 0], p: [0, 0.065, 0] }), cyl(0.13, 0.13, 0.01, '#2f6f9f', { p: [0, 0.076, 0] }, 26), cyl(0.07, 0.07, 0.012, '#fbf6ea', { p: [0, 0.077, 0] }, 20)]; },
  mug() { return [cyl(0.17, 0.15, 0.32, '#2f5d43', { hit: true, m: 'satin' }, 26), cyl(0.15, 0.15, 0.02, '#5b3426', { p: [0, 0.155, 0] }, 26), ring(0.09, 0.025, '#2f5d43', { p: [0.2, 0, 0], hit: true, m: 'satin' }), ...[[0.05, 0.03], [-0.05, 0.05], [0, -0.06]].map(([x, z]) => box(0.07, 0.05, 0.07, '#fffaf0', { p: [x, 0.18, z], r: [0, x * 20, 0] })), cyl(0.166, 0.162, 0.03, '#f3ead2', { p: [0, 0.03, 0] }, 26)]; },
};
