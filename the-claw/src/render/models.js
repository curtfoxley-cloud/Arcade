// Model recipes. A recipe returns a list of parts. Each part is one simple solid.
// Parts marked `hit` also become physics colliders (convex hulls of the same geometry).
// This file has no renderer in it, so the physics tests can load it in Node.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V = (a = [0, 0, 0]) => new THREE.Vector3(...a);
function part(geo, color, { p, r, s, hit = false, m = 'matte' } = {}) {
  if (s) geo.scale(...s);
  if (r) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)));
  if (p) geo.translate(...p);
  return { geo, color, hit, m };
}
const ball = (r, c, o) => part(new THREE.SphereGeometry(r, 18, 13), c, o);
const box = (w, h, d, c, o) => part(new THREE.BoxGeometry(w, h, d), c, o);
const cyl = (rt, rb, h, c, o, seg = 18) => part(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
const ring = (r, t, c, o, arc = Math.PI * 2) => part(new THREE.TorusGeometry(r, t, 8, 26, arc), c, o);
const pill = (r, l, c, o) => part(new THREE.CapsuleGeometry(r, l, 5, 12), c, o);
const HIT = { hit: true };

// Pushes sphere vertices around with a function of the unit direction.
function shaped(fn, segs = 40) {
  const g = new THREE.SphereGeometry(1, segs, Math.round(segs * 0.65));
  const p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  // Weld the seam before computing normals so it does not show.
  g.computeVertexNormals();
  const n = g.attributes.normal, w = Math.round(segs) + 1;
  for (let i = 0; i < p.count; i += w) {
    const a = V().fromBufferAttribute(n, i).add(V().fromBufferAttribute(n, i + w - 1)).normalize();
    n.setXYZ(i, a.x, a.y, a.z); n.setXYZ(i + w - 1, a.x, a.y, a.z);
  }
  return g;
}
const wobble = (v, f, a) => 1 + a * (Math.sin(v.x * f + 1.3) * Math.cos(v.y * f * 1.3) + Math.sin(v.z * f * 1.1 + 2));

function face(kind, z, y = 0, w = 0.17, tilt = 0) {
  const ink = '#33201c', out = [];
  const eye = (x, sy = 1) => out.push(ball(0.05, ink, { s: [1, sy, 0.6], p: [x, y, z] }));
  const line = (x, yy, len, rot) => out.push(pill(0.016, len, ink, { r: [0, 0, Math.PI / 2 + rot], p: [x, yy, z] }));
  const smile = (up) => out.push(ring(0.055, 0.015, ink, { r: [0, 0, up ? 0 : Math.PI], p: [0, y - (up ? 0.13 : 0.07), z + 0.005] }, Math.PI));
  if (kind === 'sleepy') { line(-w, y, 0.09, 0); line(w, y, 0.09, 0); out.push(ball(0.028, ink, { p: [0, y - 0.09, z], s: [1, 1.2, 0.5] })); }
  else {
    eye(-w, kind === 'nervous' ? 1.5 : 1.15); eye(w, kind === 'nervous' ? 1.5 : 1.15);
    for (const x of [-w, w]) out.push(ball(0.016, '#ffffff', { p: [x + 0.016, y + 0.022, z + 0.028] }));
    smile(kind === 'angry' || kind === 'nervous' || kind === 'sad');
    if (kind === 'angry') { line(-w, y + 0.1, 0.1, -0.5); line(w, y + 0.1, 0.1, 0.5); }
    if (kind === 'nervous') out.push(ball(0.04, '#8fd4f5', { p: [w + 0.15, y + 0.13, z - 0.06], s: [0.8, 1.4, 0.7] }));
  }
  for (const x of [-w - 0.1, w + 0.1]) out.push(ball(0.05, '#f59a8c', { p: [x, y - 0.075, z - 0.035], s: [1, 0.65, 0.4] }));
  if (tilt) for (const q of out) q.geo.rotateX(tilt);
  return out;
}

export const MODELS = {
  loon({ gold } = {}) {
    const g = gold ? 'metal' : 'matte', C = c => gold ? '#ffc23d' : c;
    const o = [
      ball(0.5, C('#23262f'), { s: [1.25, 0.72, 0.82], p: [0, 0, 0], hit: true, m: g }),
      ball(0.45, C('#f4efe2'), { s: [1.12, 0.6, 0.86], p: [0.04, -0.1, 0], m: g }),
      cyl(0.13, 0.2, 0.42, C('#1c1f27'), { p: [0.46, 0.34, 0], r: [0, 0, -0.18], hit: true, m: g }),
      ball(0.2, C('#1c1f27'), { s: [1.15, 0.95, 0.9], p: [0.55, 0.58, 0], hit: true, m: g }),
      part(new THREE.ConeGeometry(0.065, 0.34, 10), gold ? '#e09a1b' : '#4a4d58', { r: [0, 0, -Math.PI / 2], p: [0.88, 0.56, 0], hit: true, m: g }),
      ring(0.165, 0.035, gold ? '#fff0b8' : '#f4efe2', { r: [Math.PI / 2, 0.18, 0], p: [0.47, 0.32, 0], m: g }),
      part(new THREE.ConeGeometry(0.16, 0.36, 10), C('#23262f'), { r: [0, 0, 1.25], p: [-0.68, 0.08, 0], s: [1, 1, 1.4], m: g }),
    ];
    for (const z of [-1, 1]) {
      o.push(ball(0.036, gold ? '#8c1d18' : '#d8322a', { p: [0.63, 0.63, z * 0.16] }));
      for (let i = 0; i < 9; i++) {
        const a = -0.42 + (i % 5) * 0.17 + (i > 4 ? 0.08 : 0), up = i > 4 ? 0.29 : 0.2;
        const zz = 0.41 * Math.sqrt(Math.max(0, 1 - (a / 0.625) ** 2 - (up / 0.36) ** 2));
        o.push(ball(0.032, gold ? '#fff0b8' : '#f4efe2', { p: [a, up, z * zz] }));
      }
    }
    return o;
  },
  goose({ tie = '#c8372d', hat, body = '#f7f3e8' } = {}) {
    const o = [
      ball(0.45, body, { s: [1.2, 0.9, 0.85], p: [-0.05, -0.12, 0], hit: true }),
      cyl(0.11, 0.17, 0.62, '#f7f3e8', { p: [0.32, 0.36, 0], r: [0, 0, -0.12], hit: true }),
      ball(0.19, '#f7f3e8', { s: [1.1, 1, 0.95], p: [0.37, 0.7, 0], hit: true }),
      part(new THREE.ConeGeometry(0.1, 0.3, 10), '#f08a24', { r: [0, 0, -Math.PI / 2], s: [1, 0.7, 1], p: [0.64, 0.68, 0], hit: true }),
      part(new THREE.ConeGeometry(0.2, 0.36, 12), body, { r: [0, 0, 1.0], p: [-0.58, 0.05, 0] }),
      box(0.05, 0.3, 0.13, tie, { p: [0.47, 0.08, 0], r: [0, 0, 0.25] }),
      box(0.07, 0.09, 0.15, tie, { p: [0.455, 0.26, 0] }),
      ring(0.16, 0.035, '#ffffff', { r: [Math.PI / 2, 0.1, 0], p: [0.31, 0.3, 0] }),
      cyl(0.18, 0.22, 0.12, '#f08a24', { p: [-0.02, -0.5, 0.15], s: [1.1, 1, 0.8] }), cyl(0.18, 0.22, 0.12, '#f08a24', { p: [-0.02, -0.5, -0.15], s: [1.1, 1, 0.8] }),
    ];
    for (const z of [-1, 1]) {
      o.push(ball(0.036, '#1d1a1a', { p: [0.47, 0.76, z * 0.155] }));
      o.push(ball(0.3, body === '#f7f3e8' ? '#e5ddca' : '#2c2f3e', { s: [1.25, 0.72, 0.3], p: [-0.14, -0.06, z * 0.36] }));
    }
    if (hat) o.push(cyl(0.15, 0.15, 0.24, '#17171c', { p: [0.35, 0.97, 0], hit: true }), cyl(0.25, 0.25, 0.035, '#17171c', { p: [0.35, 0.86, 0], hit: true }), cyl(0.156, 0.156, 0.06, '#ffc845', { p: [0.35, 0.91, 0] }));
    return o;
  },
  rock() {
    return [
      part(shaped(v => { const k = 0.52 * wobble(v, 3.1, 0.09); v.set(v.x * k * 1.15, v.y * k * 0.85, v.z * k); }, 14).toNonIndexed(), '#7a7f8a', { hit: true, m: 'flat' }),
      ...face('plain', 0.47, 0.06, 0.13),
    ];
  },
  pinecone() {
    const o = [ball(0.42, '#6b3f22', { s: [0.86, 1.2, 0.86], hit: true })];
    for (let i = 0; i < 46; i++) {
      const t = i / 45, y = 0.48 - t * 0.94, a = i * 2.39996, R = 0.36 * Math.sqrt(Math.max(0.02, 1 - (y / 0.52) ** 2));
      o.push(ball(0.1, i % 3 ? '#a06a3a' : '#b98149', { s: [1, 0.42, 1.1], r: [0.35, 0, 0], p: [0, 0, 0] }));
      const g = o.at(-1).geo; g.rotateY(a); g.translate(Math.sin(a) * R, y, Math.cos(a) * R);
    }
    o.push(cyl(0.04, 0.05, 0.16, '#4b2d18', { p: [0, 0.56, 0] }));
    return o;
  },
  thermos() {
    return [
      cyl(0.27, 0.27, 0.82, '#2f7d5b', { p: [0, -0.12, 0], hit: true }), cyl(0.275, 0.275, 0.05, '#d9dde2', { p: [0, 0.3, 0], m: 'metal' }),
      cyl(0.275, 0.275, 0.06, '#d9dde2', { p: [0, -0.52, 0], m: 'metal' }), cyl(0.2, 0.25, 0.26, '#e9e2cf', { p: [0, 0.46, 0], hit: true }),
      cyl(0.274, 0.274, 0.08, '#f2c14b', { p: [0, 0.05, 0] }), cyl(0.274, 0.274, 0.05, '#c8372d', { p: [0, -0.06, 0] }),
      ring(0.17, 0.045, '#c9ced6', { p: [0.3, -0.1, 0], s: [0.8, 1.2, 1], hit: true, m: 'metal' }),
    ];
  },
  canoe() {
    const hull = (k, yTop) => {
      const g = new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i), up = Math.abs(x) ** 3 * 0.17;
        p.setXYZ(i, x * 0.82 * k, y * 0.32 * k + up + yTop, z * 0.3 * k);
      }
      g.computeVertexNormals(); return g;
    };
    return [
      part(hull(1, 0.1), '#b5392c', { hit: true, m: 'double' }), part(hull(0.93, 0.105), '#d9a566', { m: 'double' }),
      box(0.05, 0.035, 0.5, '#8a5a2c', { p: [0.3, 0.06, 0] }), box(0.05, 0.035, 0.5, '#8a5a2c', { p: [-0.3, 0.06, 0] }),
      pill(0.02, 0.75, '#e8c893', { r: [0, 0.2, Math.PI / 2], p: [0, 0.12, 0.04] }), ball(0.09, '#e8c893', { s: [1.4, 0.25, 0.8], p: [0.44, 0.12, 0.13], r: [0, 0.2, 0] }),
    ];
  },
  frog() {
    const g = '#6f9e4c', o = [
      ball(0.46, g, { s: [1.05, 0.86, 0.95], p: [0, -0.06, 0], hit: true }), ball(0.4, '#cfe0a0', { s: [0.95, 0.75, 0.75], p: [0, -0.13, 0.17] }),
      pill(0.018, 0.3, '#33421f', { r: [0, 0, Math.PI / 2], p: [0, 0.07, 0.462] }),
      pill(0.018, 0.06, '#33421f', { r: [0, 0, 0.6], p: [-0.18, 0.045, 0.43] }), pill(0.018, 0.06, '#33421f', { r: [0, 0, -0.6], p: [0.18, 0.045, 0.43] }),
      ball(0.035, '#8fd4f5', { s: [0.8, 1.4, 0.6], p: [0.3, 0.12, 0.38] }),
    ];
    for (const x of [-1, 1]) o.push(
      ball(0.165, g, { p: [x * 0.23, 0.33, 0.12], hit: true }), ball(0.115, '#fff8e2', { p: [x * 0.24, 0.34, 0.2] }),
      ball(0.06, '#26201c', { p: [x * 0.24, 0.31, 0.285] }), part(new THREE.SphereGeometry(0.13, 14, 8, 0, 6.3, 0, 1.35), '#557d38', { r: [0.45, 0, x * -0.25], p: [x * 0.24, 0.345, 0.2] }),
      ball(0.17, '#5f8b40', { s: [0.9, 0.7, 1.4], p: [x * 0.38, -0.33, 0.12], hit: true }));
    return o;
  },
  disco() {
    const g = new THREE.SphereGeometry(0.47, 18, 13).toNonIndexed(); g.computeVertexNormals();
    return [part(g, '#dfe6f2', { hit: true, m: 'mirror' }), cyl(0.1, 0.13, 0.12, '#c9a04a', { p: [0, 0.5, 0], hit: true, m: 'metal' }), ring(0.08, 0.02, '#c9a04a', { p: [0, 0.6, 0], m: 'metal' })];
  },
  saturn() {
    const o = [ball(0.4, '#e9b872', { hit: true })];
    for (const [y, c] of [[0.18, '#d59a55'], [0.0, '#f6d49a'], [-0.18, '#c98a4b']]) o.push(cyl(Math.sqrt(0.163 - (y + 0.035) ** 2), Math.sqrt(0.163 - (y - 0.035) ** 2), 0.07, c, { p: [0, y, 0] }, 26));
    const t = [0.25, 0, 0.18];
    o.push(ring(0.6, 0.075, '#c9b6e4', { s: [1, 1, 0.3], r: [Math.PI / 2, 0, 0], hit: true }), ring(0.49, 0.03, '#8d74b5', { s: [1, 1, 0.5], r: [Math.PI / 2, 0, 0] }));
    for (const q of o) q.geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...t)));
    return o;
  },
  ufo() {
    const o = [
      ball(0.56, '#b9c3d1', { s: [1, 0.26, 1], hit: true, m: 'metal' }), ball(0.27, '#8ef0c2', { s: [1, 0.95, 1], p: [0, 0.12, 0], hit: true, m: 'glow' }),
      ring(0.55, 0.035, '#8894a8', { r: [Math.PI / 2, 0, 0], m: 'metal' }), cyl(0.2, 0.28, 0.12, '#6f7b90', { p: [0, -0.16, 0], hit: true, m: 'metal' }),
      ball(0.045, '#1d3b30', { s: [1, 1.5, 0.5], p: [-0.08, 0.2, 0.245] }), ball(0.045, '#1d3b30', { s: [1, 1.5, 0.5], p: [0.08, 0.2, 0.245] }),
    ];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; o.push(ball(0.05, i % 2 ? '#ffd257' : '#ff6b57', { p: [Math.cos(a) * 0.45, 0.085, Math.sin(a) * 0.45], m: 'glow' })); }
    return o;
  },
  egg() {
    const o = [part(shaped(v => v.set(v.x * 0.4 * (1 - v.y * 0.16), v.y * 0.54, v.z * 0.4 * (1 - v.y * 0.16)), 26), '#e8dcb8', { hit: true })];
    for (let i = 0; i < 15; i++) {
      const y = 0.88 - i * 0.125, a = i * 2.4, R = Math.sqrt(1 - y * y), k = 0.4 * (1 - y * 0.16);
      o.push(ball(0.075 + (i % 3) * 0.022, i % 2 ? '#5fa08c' : '#c9764a', { s: [1, 1, 0.22] }));
      const g = o.at(-1).geo, n = V([Math.cos(a) * R / 0.4, y / 0.54, Math.sin(a) * R / 0.4]).normalize();
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 0, 1]), n)); g.translate(Math.cos(a) * R * k, y * 0.54, Math.sin(a) * R * k);
    }
    return o;
  },
  vhs() {
    return [
      box(1.05, 0.2, 0.62, '#26232b', { hit: true }), box(0.8, 0.012, 0.3, '#f1e7cf', { p: [0, 0.102, 0.12] }), box(0.8, 0.014, 0.05, '#e4573d', { p: [0, 0.103, 0.22] }),
      box(0.8, 0.014, 0.03, '#f2a33a', { p: [0, 0.103, 0.17] }), box(0.5, 0.013, 0.02, '#544b4b', { p: [-0.08, 0.104, 0.08] }), box(0.34, 0.013, 0.02, '#544b4b', { p: [-0.16, 0.104, 0.03] }),
      box(0.54, 0.012, 0.16, '#48424f', { p: [0, 0.102, -0.16] }), cyl(0.06, 0.06, 0.018, '#f1e7cf', { p: [-0.17, 0.102, -0.16] }), cyl(0.06, 0.06, 0.018, '#f1e7cf', { p: [0.17, 0.102, -0.16] }),
    ];
  },
  robot() {
    const o = [
      box(0.56, 0.5, 0.4, '#7fa8b8', { p: [0, -0.12, 0], hit: true, m: 'satin' }), box(0.46, 0.34, 0.36, '#9cc3cf', { p: [0, 0.35, 0], hit: true, m: 'satin' }),
      box(0.36, 0.2, 0.02, '#20333c', { p: [0, 0.36, 0.185] }), ball(0.038, '#ffd257', { p: [-0.08, 0.38, 0.195], s: [1, 1, 0.4], m: 'glow' }), ball(0.038, '#ffd257', { p: [0.08, 0.38, 0.195], s: [1, 1, 0.4], m: 'glow' }),
      ring(0.045, 0.01, '#ffd257', { p: [0, 0.285, 0.197], m: 'glow' }, Math.PI),
      box(0.3, 0.2, 0.02, '#f1e7cf', { p: [0, -0.1, 0.205] }), box(0.05, 0.02, 0.03, '#e4573d', { p: [0.06, -0.06, 0.21], r: [0, 0, -0.7] }), ring(0.075, 0.012, '#7a6d5d', { p: [0, -0.15, 0.215] }, Math.PI),
      cyl(0.015, 0.015, 0.16, '#6b7d86', { p: [0, 0.59, 0] }), ball(0.05, '#e4573d', { p: [0, 0.69, 0] }),
    ];
    for (const x of [-1, 1]) o.push(cyl(0.07, 0.07, 0.36, '#5f8494', { p: [x * 0.36, -0.13, 0], hit: true }), ball(0.09, '#e4573d', { p: [x * 0.36, -0.34, 0] }), box(0.17, 0.2, 0.26, '#5f8494', { p: [x * 0.15, -0.46, 0.02], hit: true }));
    return o;
  },
  potato() {
    const o = [part(shaped(v => { const k = 0.46 * wobble(v, 2.6, 0.06); v.set(v.x * k * 1.28, v.y * k * 0.9, v.z * k * 0.92); }, 26), '#c0935a', { hit: true })];
    for (const [x, y, z] of [[-0.42, 0.1, 0.24], [0.45, 0.13, 0.2], [-0.2, 0.34, 0.12], [0.2, -0.3, 0.2], [0, 0.2, -0.38]]) o.push(ball(0.035, '#8a6335', { p: [x, y, z], s: [1.3, 0.8, 1] }));
    return [...o, ...face('sad', 0.395, 0.04, 0.13)];
  },
  cone() {
    const at = y => 0.3 - (y + 0.36) * 0.27;
    return [
      box(0.82, 0.09, 0.82, '#e8621f', { p: [0, -0.42, 0], hit: true }), cyl(0.07, 0.31, 0.9, '#f2702b', { p: [0, 0.06, 0], hit: true }),
      cyl(at(0.02), at(-0.14), 0.16, '#fbf4e4', { p: [0, -0.06, 0], s: [1.03, 1, 1.03] }), cyl(at(0.3), at(0.2), 0.1, '#fbf4e4', { p: [0, 0.25, 0], s: [1.04, 1, 1.04] }),
    ];
  },
  brick() {
    const o = [box(0.98, 0.42, 0.52, '#b04a35', { hit: true })];
    for (const x of [-0.28, 0, 0.28]) o.push(cyl(0.085, 0.085, 0.01, '#6e2a1e', { p: [x, 0.211, 0] }));
    return [...o, ...face('happy', 0.265, 0.04, 0.13)];
  },

  // ---- Dumplings ----
  bun({ pleats = 12, h = 0.8, knot = 0.08, skin = '#f7dcae', scale = 1, gold, face: f = null } = {}) {
    const g = shaped(v => {
      const a = Math.atan2(v.z, v.x), y = v.y, top = THREE.MathUtils.smoothstep(y, 0.1, 0.92);
      const swirl = a + y * 0.9, fold = pleats ? 1 - top * 0.13 * (0.5 + 0.5 * Math.cos(swirl * pleats)) : 1;
      let R = 0.62 * fold * (1 - 0.1 * top), Y = y < 0 ? y * 0.6 : y;
      Y = Y * 0.62 * h; if (y > 0.93) Y += knot * THREE.MathUtils.smoothstep(y, 0.93, 0.985);
      if (y > 0.985 && knot) R *= 1.25;
      v.set(v.x * R, Y, v.z * R);
    }, 72);
    const o = [part(g, gold ? '#ffc23d' : skin, { hit: true, m: gold ? 'metal' : 'soft' })];
    if (f) o.push(...face(f, 0.585, 0.05 * h, 0.17));
    if (scale !== 1) for (const q of o) q.geo.scale(scale, scale, scale);
    return o;
  },
  gyoza({ skin = '#f8dfb4', seared, clear, face: f = 'plain' } = {}) {
    const g = shaped(v => {
      const top = THREE.MathUtils.smoothstep(v.y, 0.15, 1), x = v.x, bend = x * x * 0.24;
      const crimp = v.y > 0.55 ? 0.035 * Math.cos(x * 26) : 0;
      v.set(x * 0.8, (v.y < 0 ? v.y * 0.3 : v.y * 0.5 * (1 - 0.35 * x * x)) + crimp * top, v.z * 0.42 * (1 - top * 0.82) + crimp * top - bend + 0.08);
    }, 72);
    const o = [part(g, skin, { hit: true, m: clear ? 'clear' : 'soft' })];
    if (clear) o.push(ball(0.25, '#f0805f', { s: [1.7, 0.6, 0.85], p: [0, 0.02, 0.05] }));
    if (seared) o.push(ball(0.5, '#a8622a', { s: [1.4, 0.24, 0.74], p: [0, -0.1, 0.02] }));
    return [...o, ...face(f, 0.5, 0.04, 0.15, 0)];
  },
  siumai() {
    const g = shaped(v => {
      const a = Math.atan2(v.z, v.x), t = Math.max(-1, Math.min(1, v.y * 1.6)), rim = THREE.MathUtils.smoothstep(v.y, 0.2, 0.62);
      const R = Math.hypot(v.x, v.z) || 1e-4, want = v.y > 0.68 ? 0.45 * (R / 0.73) : 0.45 + rim * 0.05 * Math.cos(a * 11) + rim * 0.05 - (1 - Math.abs(v.y)) * 0.03;
      const k = (v.y < -0.62 ? 0.42 * (R / 0.78) : want) / R; v.set(v.x * k, t * 0.4 - (v.y > 0.68 ? 0.05 : 0), v.z * k);
    }, 66);
    const o = [part(g, '#f3cf62', { hit: true, m: 'soft' }), ball(0.38, '#d98a63', { s: [1, 0.3, 1], p: [0, 0.35, 0], m: 'soft' }), ball(0.1, '#7fb84e', { p: [0, 0.48, 0] })];
    for (let i = 0; i < 9; i++) o.push(ball(0.035, i % 2 ? '#f08a3c' : '#f7e3c0', { p: [Math.cos(i * 2.4) * (0.17 + (i % 3) * 0.05), 0.44, Math.sin(i * 2.4) * (0.17 + (i % 3) * 0.05)] }));
    return [...o, ...face('happy', 0.435, 0.02, 0.14)];
  },
  wonton() {
    const o = [part(shaped(v => { const t = THREE.MathUtils.smoothstep(v.y, 0, 1); v.set(v.x * 0.46 * (1 - t * 0.3), v.y * 0.4, v.z * 0.38 * (1 - t * 0.35)); }, 40), '#fbe3b0', { hit: true, m: 'soft' })];
    for (const x of [-1, 1]) o.push(part(shaped(v => { const k = 1 - 0.55 * (v.y * 0.5 + 0.5); v.set(v.x * 0.2 * k, v.y * 0.32, v.z * 0.09); }, 26), '#f7d797', { r: [0.1, 0, x * -0.75], p: [x * 0.38, 0.27, -0.02], hit: true, m: 'soft' }));
    o.push(part(shaped(v => v.set(v.x * 0.36, v.y * 0.24, v.z * 0.07 + Math.sin(v.x * 7) * 0.025), 30), '#f7d797', { p: [0, 0.38, -0.05], m: 'soft' }));
    return [...o, ...face('happy', 0.375, 0.0, 0.14)];
  },
  steamer() {
    const o = [
      cyl(0.56, 0.56, 0.3, '#d9ae6b', { p: [0, -0.14, 0], hit: true, m: 'soft' }, 30), cyl(0.575, 0.575, 0.06, '#a8743a', { p: [0, -0.24, 0], m: 'soft' }, 30),
      cyl(0.575, 0.575, 0.06, '#a8743a', { p: [0, -0.03, 0], m: 'soft' }, 30), cyl(0.5, 0.58, 0.1, '#e6c283', { p: [0, 0.09, 0], hit: true, m: 'soft' }, 30),
      part(new THREE.SphereGeometry(0.52, 28, 8, 0, 6.2832, 0, 1.2), '#efd196', { s: [1, 0.26, 1], p: [0, 0.1, 0], m: 'soft' }), ring(0.09, 0.025, '#a8743a', { p: [0, 0.27, 0], m: 'soft' }),
    ];
    for (let i = -4; i <= 4; i++) o.push(box(0.018, 0.012, 0.9 * Math.sqrt(1 - (i / 5) ** 2), '#c79a55', { p: [i * 0.1, 0.235 - Math.abs(i) * 0.012, 0], m: 'soft' }));
    return [...o, ...face('happy', 0.56, -0.13, 0.13)];
  },
  nested() {
    // The outer one is translucent, so you can see its tenant.
    const outer = MODELS.bun({ pleats: 14, h: 0.95, scale: 1.2 }); outer[0].m = 'clear';
    const inner = MODELS.bun({ pleats: 9, h: 0.85, skin: '#ffcf9c', scale: 0.62, face: 'happy' });
    for (const q of inner) { q.geo.translate(0, -0.05, 0.12); q.hit = false; }
    return [...inner, ...outer];
  },
};

// Merge parts into one vertex-colored geometry per material kind. Few draw calls, happy phones.
const cache = new Map();
export function buildModel(item) {
  if (cache.has(item.id)) return cache.get(item.id);
  const parts = MODELS[item.model](item.opts), byMat = new Map(), hulls = [], c = new THREE.Color();
  for (const q of parts) {
    const g = q.geo.index ? q.geo.toNonIndexed() : q.geo;
    if (q.hit) hulls.push(hullPoints(g));
    c.set(q.color);
    const n = g.attributes.position.count, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) col.set([c.r, c.g, c.b], i * 3);
    const clean = new THREE.BufferGeometry();
    clean.setAttribute('position', g.attributes.position); clean.setAttribute('normal', g.attributes.normal);
    clean.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (!byMat.has(q.m)) byMat.set(q.m, []); byMat.get(q.m).push(clean);
  }
  const meshes = [...byMat].map(([m, list]) => ({ m, geo: mergeGeometries(list) }));
  const box3 = new THREE.Box3(); for (const q of meshes) { q.geo.computeBoundingBox(); box3.union(q.geo.boundingBox); }
  const out = { meshes, hulls, size: box3.getSize(V()), center: box3.getCenter(V()), minY: box3.min.y };
  cache.set(item.id, out); return out;
}
// Thin the points: keep the farthest vertex in each of ~60 directions. Cheap hull, same silhouette.
function hullPoints(g) {
  const p = g.attributes.position, dirs = 64, best = Array(dirs).fill(-1e9), idx = Array(dirs).fill(0);
  const D = Array.from({ length: dirs }, (_, i) => { const y = 1 - 2 * (i + 0.5) / dirs, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
  for (let i = 0; i < p.count; i++) for (let d = 0; d < dirs; d++) {
    const v = p.getX(i) * D[d][0] + p.getY(i) * D[d][1] + p.getZ(i) * D[d][2]; if (v > best[d]) { best[d] = v; idx[d] = i; }
  }
  const out = []; for (const i of new Set(idx)) out.push(p.getX(i), p.getY(i), p.getZ(i));
  return new Float32Array(out);
}
