// Model recipes for the cute history cabinet: rulers and statesmen as gag manga figures, all our own designs.
// Big heads, tiny coats, ink outlines, and at least one thing going wrong. Figures face +z and stand on y = 0.
import * as THREE from 'three';
import { V, part, ball, box, cyl, ring, pill } from './parts.js';

const TAU = Math.PI * 2, UP = [Math.PI / 2, 0, 0], ALONG = [0, 0, Math.PI / 2], INK = '#2a1c26', SKIN = '#ffd9bd', GOLD = '#ffcf3f', WHITE = '#fffdf6', BLUSH = '#ff9fa8', RED = '#ef4b55', SKY = '#8fd8ff';
export const both = f => [-1, 1].flatMap(f), times = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat();
export const cone = (r, h, c, o, seg = 16) => part(new THREE.ConeGeometry(r, h, seg), c, o);
export const rod = (a, b, t, c, o = {}, t2 = t) => { const A = V(a), B = V(b), g = new THREE.CylinderGeometry(t2, t, A.distanceTo(B), 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), B.clone().sub(A).normalize())); return part(g, c, { p: A.add(B).multiplyScalar(0.5).toArray(), ...o }); };
export const flat = (pts, d, c, o) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return part(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1 }).translate(0, 0, -d / 2), c, o); };
export const star = (r, c, p, n = 4, k = 0.34) => flat(times(n * 2, i => [[Math.sin(i * Math.PI / n) * (i % 2 ? r * k : r), Math.cos(i * Math.PI / n) * (i % 2 ? r * k : r)]]), 0.03, c, { p });
export const curve = (pts, t, c, n = 24) => part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(p))), n, t, 6), c, { m: 'plain' });
export const place = (parts, x, y, z, k = 1, turn = 0, tip = 0, roll = 0) => { for (const q of parts) { q.geo.scale(k, k, k); if (tip) q.geo.rotateX(tip); if (roll) q.geo.rotateZ(roll); q.geo.rotateY(turn); q.geo.translate(x, y, z); } return parts; };
// Marks drawn on the figure. They get no outline of their own.
export const mark = (r, c, p, s = [1, 1, 0.35]) => { const q = ball(r, c, { s, p }); q.m = 'plain'; return q; };

// The ink line: every solid gets a slightly larger black shell, seen only from behind.
export const inked = (parts, t = 0.013) => {
  const out = []; for (const q of parts) { if (q.m === 'matte') q.m = 'toon'; out.push(q); if (q.m !== 'toon') continue; const g = q.geo.clone(), p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), boxy = q.geo.type === 'BoxGeometry', v = V(), d = V();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (boxy) { d.copy(v).sub(c); const m = Math.max(1e-6, d.length()); d.multiplyScalar(1.6 / m); } else d.fromBufferAttribute(n, i); v.addScaledVector(d, t); p.setXYZ(i, v.x, v.y, v.z); } g.deleteAttribute('color'); out.push({ geo: g, color: INK, hit: false, m: 'ink' }); }
  return out;
};
export const stage = (c = '#ffc9d6', w = 1) => [cyl(0.46, 0.48, 0.07, c, { s: [w, 1, 1], p: [0, 0.035, 0] }, 36), cyl(0.41, 0.41, 0.012, WHITE, { s: [w, 1, 1], p: [0, 0.074, 0] }, 36)];

// Faces are drawn on a head of radius R centered on the origin. `at` finds the surface.
export const R = 0.4, at = (x, y, up = 0) => [x, y, Math.sqrt(Math.max(0.01, R * R - x * x - (y / 0.92) ** 2)) + up];
export const EYES = {
  dot: s => [mark(0.05, INK, at(s * 0.14, -0.02), [0.75, 1.25, 0.35]), mark(0.018, WHITE, at(s * 0.14 + 0.012, 0.018, 0.016))],
  big: s => [mark(0.085, INK, at(s * 0.15, -0.02), [0.8, 1.2, 0.3]), mark(0.055, '#6a4a86', at(s * 0.15, -0.055, 0.014), [0.8, 0.8, 0.3]), mark(0.03, WHITE, at(s * 0.15 - 0.018, 0.028, 0.024)), mark(0.014, WHITE, at(s * 0.15 + 0.024, -0.06, 0.03))],
  wide: s => [mark(0.108, INK, at(s * 0.13, 0.03), [1, 1.15, 0.3]), mark(0.095, WHITE, at(s * 0.13, 0.03, 0.008), [1, 1.15, 0.3]), mark(0.02, INK, at(s * 0.105, 0.02, 0.036))],
  bored: s => [mark(0.095, INK, at(s * 0.14, -0.01), [1, 0.95, 0.3]), mark(0.083, WHITE, at(s * 0.14, -0.01, 0.008), [1, 0.95, 0.3]), mark(0.03, INK, at(s * 0.14, -0.03, 0.032)), (q => (q.m = 'plain', q))(box(0.21, 0.085, 0.04, SKIN, { p: at(s * 0.14, 0.055, 0.02) })), pill(0.011, 0.17, INK, { r: ALONG, p: at(s * 0.14, 0.012, 0.042), m: 'plain' })],
  mad: s => [mark(0.085, INK, at(s * 0.14, -0.01), [1, 1, 0.3]), mark(0.073, WHITE, at(s * 0.14, -0.01, 0.008), [1, 1, 0.3]), mark(0.022, INK, at(s * 0.125, -0.01, 0.03))],
  happy: s => [part(new THREE.TorusGeometry(0.062, 0.014, 6, 14, Math.PI), INK, { p: at(s * 0.145, -0.03, 0.004), m: 'plain' })],
  shut: s => [part(new THREE.TorusGeometry(0.062, 0.012, 6, 14, Math.PI), INK, { r: [0, 0, Math.PI], p: at(s * 0.145, 0.0, 0.004), m: 'plain' })],
  spiral: s => [mark(0.105, WHITE, at(s * 0.14, 0, -0.004), [1, 1, 0.3]), (q => { q.geo.translate(...at(s * 0.14, 0, 0.032)); return q; })(curve(Array.from({ length: 22 }, (_, i) => { const a = i * 0.72 * s, r = 0.008 + i * 0.0042; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), 0.009, INK, 60))],
  star: s => [(q => (q.m = 'plain', q))(star(0.1, GOLD, at(s * 0.145, -0.01, 0.006), 5, 0.45)), mark(0.022, WHITE, at(s * 0.13, 0.015, 0.03))],
};
export const MOUTHS = {
  none: () => [], smile: () => [part(new THREE.TorusGeometry(0.045, 0.011, 6, 14, Math.PI), INK, { r: [0, 0, Math.PI], p: at(0, -0.12, 0.004), m: 'plain' })],
  frown: () => [part(new THREE.TorusGeometry(0.045, 0.011, 6, 14, Math.PI), INK, { p: at(0, -0.18, 0.006), m: 'plain' })],
  open: () => [mark(0.07, INK, at(0, -0.16, 0.0), [1.1, 0.9, 0.3]), mark(0.058, '#a8323f', at(0, -0.16, 0.007), [1.1, 0.9, 0.3]), mark(0.035, '#ff8d94', at(0, -0.185, 0.02), [1.2, 0.7, 0.3])],
  cat: () => both(s => [part(new THREE.TorusGeometry(0.028, 0.01, 6, 12, Math.PI), INK, { r: [0, 0, Math.PI], p: at(s * 0.028, -0.12, 0.004), m: 'plain' })]),
  smug: () => [curve([at(-0.06, -0.135, 0.004), at(0, -0.145, 0.004), at(0.06, -0.12, 0.004), at(0.085, -0.095, 0.004)], 0.011, INK)],
  wavy: () => [curve(times(7, i => [at(-0.075 + i * 0.025, -0.15 + (i % 2 ? 0.016 : -0.016), 0.006)]), 0.01, INK)],
  dash: () => [pill(0.011, 0.06, INK, { r: ALONG, p: at(0, -0.15, 0.004), m: 'plain' })],
  tongue: () => [...MOUTHS.smile(), mark(0.032, '#ff7f8c', at(0.03, -0.175, 0.008), [1, 1.2, 0.5])],
};
// Facial hair is a load-bearing part of nineteenth-century government.
export const STACHE = {
  // Two square slabs, cut like a hedge.
  hedge: c => both(s => [flat([[0, 0.05], [s * 0.15, 0.075], [s * 0.225, 0.04], [s * 0.215, -0.075], [s * 0.04, -0.06], [0, -0.02]], 0.06, c, { p: at(0, -0.115, 0.012) })]),
  walrus: c => both(s => [pill(0.055, 0.13, c, { r: [0, 0, s * 0.95], p: at(s * 0.075, -0.13, 0.0) })]),
  // The tips point at heaven.
  tips: c => both(s => [pill(0.036, 0.09, c, { r: [0, 0, s * 1.35], p: at(s * 0.06, -0.11, 0.004) }), cone(0.034, 0.19, c, { r: [0, 0, -s * 0.18], p: at(s * 0.155, -0.02, 0.018) })]),
  pencil: c => both(s => [pill(0.015, 0.09, c, { r: [0, 0, s * 1.2], p: at(s * 0.06, -0.1, 0.004) })]),
  whiskers: c => [...STACHE.walrus(c), ...both(s => [ball(0.13, c, { s: [0.7, 1.35, 0.9], p: [s * 0.32, -0.15, 0.12] })])],
};
const HAIR = {
  none: () => [],
  cap: c => [ball(0.425, c, { s: [1, 0.96, 0.9], p: [0, 0.04, -0.07] })],
  // Side rolls and a ribbon, floured.
  rolls: c => [...HAIR.cap(c), ...both(s => [cyl(0.075, 0.075, 0.17, c, { r: UP, p: [s * 0.4, -0.05, 0.06] }), cyl(0.075, 0.075, 0.17, c, { r: UP, p: [s * 0.4, -0.19, 0.04] })]), pill(0.07, 0.16, c, { r: [-0.35, 0, 0], p: [0, -0.2, -0.42] }), ...both(s => [flat([[0, 0], [s * 0.12, 0.07], [s * 0.12, -0.07]], 0.04, INK, { p: [0, -0.12, -0.43] })])],
  // More wig than king.
  lion: c => [...HAIR.cap(c), ...times(5, i => both(s => [ball(0.15 + i * 0.008, c, { p: [s * (0.3 + Math.sin(i * 0.8) * 0.12), 0.3 - i * 0.17, -0.06] })])), ball(0.17, c, { p: [0, 0.4, -0.02] })],
  bun: c => [...HAIR.cap(c), ball(0.16, c, { p: [0, 0.4, -0.16] })],
  tower: c => [...HAIR.cap(c), ball(0.27, c, { s: [1, 1.2, 0.9], p: [0, 0.42, -0.08] }), ...both(s => [ball(0.085, c, { p: [s * 0.37, -0.12, 0.05] }), ball(0.07, c, { p: [s * 0.36, -0.25, 0.05] })])],
  swoop: c => [...HAIR.cap(c), ball(0.16, c, { s: [1.5, 0.7, 0.8], r: [0, 0, 0.3], p: [0.12, 0.33, 0.16] }), ball(0.09, c, { s: [1.2, 0.7, 0.8], r: [0, 0, -0.4], p: [-0.18, 0.31, 0.14] })],
  sides: c => both(s => [ball(0.15, c, { s: [0.65, 1.2, 1], p: [s * 0.36, -0.02, -0.06] })]),
};
const crown = (c = GOLD, k = 1, gem = RED) => place([cyl(0.2, 0.18, 0.1, c, { p: [0, 0.05, 0] }, 20), ...times(5, i => { const a = i * TAU / 5; return [cone(0.055, 0.14, c, { p: [Math.sin(a) * 0.165, 0.15, Math.cos(a) * 0.165] }, 8), ball(0.032, gem, { p: [Math.sin(a) * 0.165, 0.23, Math.cos(a) * 0.165] })]; })], 0, 0, 0, k);
const daisy = (x, y, z, k = 1, c = WHITE) => place([...times(6, i => ball(0.04, c, { s: [1, 1, 0.5], p: [Math.cos(i * TAU / 6) * 0.055, Math.sin(i * TAU / 6) * 0.055, 0] })), ball(0.036, GOLD, { s: [1, 1, 0.7], p: [0, 0, 0.018] })], x, y, z, k);
const HATS = {
  none: () => [],
  tricorne: c => [ball(0.3, c, { s: [1, 0.62, 1], p: [0, 0.3, -0.02] }), ...times(3, i => { const q = [flat([[-0.45, 0], [0.45, 0], [0.24, 0.2], [0, 0.24], [-0.24, 0.2]], 0.05, c, { r: [0.12, 0, 0], p: [0, 0.22, 0.25] }), flat([[-0.27, 0.19], [0, 0.235], [0.27, 0.19], [0.24, 0.225], [0, 0.275], [-0.24, 0.225]], 0.07, GOLD, { r: [0.12, 0, 0], p: [0, 0.22, 0.255] })]; for (const g of q) g.geo.rotateY(i * TAU / 3 + Math.PI / 3); return q; }), ball(0.05, WHITE, { s: [1, 1, 0.5], p: [-0.2, 0.36, 0.23] })],
  // Sized for a horse.
  bicorne: c => [part(new THREE.SphereGeometry(0.62, 26, 12, 0, TAU, 0, Math.PI / 2), c, { s: [1, 0.72, 0.5], p: [0, 0.13, 0.04] }), cyl(0.09, 0.09, 0.03, RED, { r: UP, p: [0.2, 0.36, 0.31] }), cyl(0.06, 0.06, 0.035, WHITE, { r: UP, p: [0.2, 0.36, 0.313] }), cyl(0.03, 0.03, 0.04, '#3f7fd0', { r: UP, p: [0.2, 0.36, 0.316] })],
  // Pointy side up. The daisy was not in the regulations.
  spike: c => [part(new THREE.SphereGeometry(0.44, 28, 12, 0, TAU, 0, Math.PI / 2), c, { s: [1, 0.86, 1], p: [0, 0.1, -0.01] }), cyl(0.455, 0.455, 0.04, GOLD, { p: [0, 0.11, -0.01] }, 32), cyl(0.09, 0.11, 0.05, GOLD, { p: [0, 0.49, -0.01] }), cone(0.05, 0.24, GOLD, { p: [0, 0.62, -0.01] }), ...daisy(0.24, 0.29, 0.36, 1.35)],
  crown: () => place(crown(), 0, 0.33, -0.02, 1.15), tiny: () => place(crown(), 0.05, 0.37, 0.0, 0.62, 0, 0, -0.12),
  // Goes to bed at nine, in a sleeping cap.
  night: c => [part(new THREE.SphereGeometry(0.43, 24, 10, 0, TAU, 0, Math.PI / 2), c, { s: [1, 0.75, 1], p: [0, 0.12, -0.02] }), rod([0.05, 0.36, -0.02], [0.4, 0.34, 0.05], 0.17, c, {}, 0.07), rod([0.38, 0.35, 0.05], [0.5, 0.1, 0.12], 0.075, c, {}, 0.04), ball(0.08, WHITE, { p: [0.51, 0.04, 0.13] }), part(new THREE.TorusGeometry(0.42, 0.045, 8, 28), WHITE, { r: UP, p: [0, 0.13, -0.02] })],
  ears: c => [ball(0.435, c, { s: [1.02, 0.98, 0.9], p: [0, 0.035, -0.075] }), ...both(s => [ball(0.13, c, { s: [1, 1, 0.6], p: [s * 0.28, 0.36, -0.03] }), ball(0.075, '#ffd9e4', { s: [1, 1, 0.4], p: [s * 0.28, 0.36, 0.05] })])],
};
// Manga marks: what a face cannot say alone.
export const FX = {
  sweat: () => [ball(0.06, SKY, { p: [0.37, 0.2, 0.2] }), cone(0.052, 0.1, SKY, { p: [0.37, 0.265, 0.2] })],
  vein: () => times(4, i => { const q = part(new THREE.TorusGeometry(0.05, 0.016, 6, 10, Math.PI / 2), RED, { p: [0.075, 0.075, 0], r: [0, 0, 0], m: 'plain' }); q.geo.rotateZ(Math.PI); q.geo.rotateZ(i * Math.PI / 2); q.geo.translate(...at(0.27, 0.16, 0.02)); return q; }),
  bubble: () => [part(new THREE.SphereGeometry(0.12, 18, 12), '#d8f4ff', { p: at(0.1, -0.13, 0.11), m: 'clear' })],
  tears: () => both(s => [curve([at(s * 0.2, -0.03, 0.02), [s * 0.46, 0.16, 0.38], [s * 0.62, -0.02, 0.36], [s * 0.7, -0.38, 0.33]], 0.034, SKY), ball(0.05, SKY, { p: [s * 0.72, -0.5, 0.32] }), ball(0.035, SKY, { p: [s * 0.56, 0.18, 0.37] })]),
  bump: () => [ball(0.12, '#ff9a8f', { s: [1, 1.1, 1], p: [-0.14, 0.42, 0.06] }), ...both(s => [box(0.13, 0.035, 0.03, WHITE, { r: [0, 0, s * 0.75], p: [-0.14, 0.45, 0.17] })])],
  sparkle: () => [star(0.11, GOLD, [0.5, 0.32, 0.1]), star(0.07, WHITE, [-0.52, 0.12, 0.12]), star(0.06, GOLD, [-0.44, 0.4, 0.06])],
  steam: () => both(s => [ball(0.09, WHITE, { p: [s * 0.5, 0.1, 0] }), ball(0.065, WHITE, { p: [s * 0.62, 0.17, 0] }), ball(0.045, WHITE, { p: [s * 0.71, 0.25, 0] })]),
  zzz: () => times(3, i => { const k = 0.09 - i * 0.018, q = [box(k, 0.022, 0.03, '#6a86d8', { p: [0, k / 2, 0] }), box(k, 0.022, 0.03, '#6a86d8', { p: [0, -k / 2, 0] }), box(k * 1.35, 0.022, 0.03, '#6a86d8', { r: [0, 0, 0.8] })]; return place(q, -0.4 - i * 0.1, 0.34 + i * 0.13, 0.1); }),
  hearts: () => [[0.5, 0.3, 0.09], [-0.5, 0.36, 0.065]].flatMap(([x, y, k]) => place([ball(0.6, '#ff7fa0', { s: [1, 1, 0.5], p: [-0.45, 0.3, 0] }), ball(0.6, '#ff7fa0', { s: [1, 1, 0.5], p: [0.45, 0.3, 0] }), cone(1.0, 1.35, '#ff7fa0', { s: [1, -1, 0.5], p: [0, -0.5, 0] })], x, y, 0.12, k)),
  dizzy: () => times(4, i => { const a = i * TAU / 4 + 0.4; return star(0.07, GOLD, [Math.cos(a) * 0.46, 0.5 + Math.sin(a) * 0.05, Math.sin(a) * 0.3], 5, 0.45); }),
};
const PROPS = {
  none: () => [],
  flute: () => [rod([-0.12, 0.62, 0.42], [0.52, 0.56, 0.36], 0.028, GOLD), ...times(5, i => mark(0.014, INK, [0.1 + i * 0.07, 0.625 - i * 0.007, 0.415 - i * 0.007])), ...place([ball(0.05, INK, { s: [1.2, 0.8, 0.6] }), rod([0.05, 0, 0], [0.05, 0.2, 0], 0.012, INK), box(0.08, 0.03, 0.02, INK, { p: [0.09, 0.19, 0], r: [0, 0, -0.4] })], 0.62, 0.78, 0.3)],
  herring: () => [ball(0.14, '#9fc4d6', { s: [1.5, 0.62, 0.45], r: [0, 0, 0.5], p: [0.36, 0.46, 0.22] }), flat([[0, 0], [0.12, 0.09], [0.12, -0.09]], 0.04, '#9fc4d6', { r: [0, 0, 0.5], p: [0.52, 0.55, 0.22] }), mark(0.03, WHITE, [0.27, 0.43, 0.28]), mark(0.015, INK, [0.27, 0.43, 0.292])],
  cane: () => [rod([0.4, 0.08, 0.16], [0.36, 0.52, 0.18], 0.024, '#7a4a30'), ball(0.045, GOLD, { p: [0.355, 0.54, 0.18] })],
  scissors: () => [...both(s => [flat([[0, 0], [s * 0.05, 0.12], [s * 0.012, 0.36], [0, 0.3]], 0.03, '#d3dbe4', { r: [0, 0, -s * 0.22], p: [0.42, 0.5, 0.2] }), part(new THREE.TorusGeometry(0.06, 0.02, 8, 16), RED, { p: [0.42 + s * 0.06, 0.42, 0.2] })])],
  clock: () => [cyl(0.13, 0.13, 0.08, RED, { r: UP, p: [0.4, 0.34, 0.24] }), cyl(0.1, 0.1, 0.09, WHITE, { r: UP, p: [0.4, 0.34, 0.244] }), rod([0.4, 0.34, 0.3], [0.4, 0.41, 0.3], 0.01, INK), rod([0.4, 0.34, 0.3], [0.45, 0.32, 0.3], 0.01, INK), ...both(s => [ball(0.05, GOLD, { p: [0.4 + s * 0.08, 0.48, 0.24] })])],
  fan: () => [flat([[0, 0], ...times(7, i => { const a = 0.35 + i * 0.4; return [[Math.cos(a) * 0.26, Math.sin(a) * 0.26]]; })], 0.03, '#ff9fc0', { p: [0.36, 0.42, 0.24] }), ball(0.03, GOLD, { p: [0.36, 0.42, 0.26] })],
  babies: () => times(5, i => baby([0.44, -0.44, 0.34, -0.36, 0.0][i], [0.08, 0.08, 0.36, 0.38, 0.08][i], [0.22, 0.24, 0.2, 0.18, 0.44][i], i)),
  teddy: () => place([ball(0.12, '#c98a5c', { p: [0, 0, 0] }), ball(0.1, '#c98a5c', { p: [0, 0.18, 0.02] }), ...both(s => [ball(0.04, '#c98a5c', { p: [s * 0.075, 0.27, 0.01] }), ball(0.045, '#c98a5c', { p: [s * 0.11, 0.03, 0.05] }), ball(0.05, '#c98a5c', { p: [s * 0.07, -0.1, 0.06] }), mark(0.014, INK, [s * 0.035, 0.2, 0.113])]), pill(0.02, 0.035, INK, { r: ALONG, p: [0, 0.16, 0.118], m: 'plain' })], 0.3, 0.34, 0.26, 1.05),
  waltz: () => times(3, i => place([ball(0.05, '#6a4a86', { s: [1.2, 0.8, 0.6] }), rod([0.05, 0, 0], [0.05, 0.2, 0], 0.012, '#6a4a86')], [0.56, -0.58, 0.6][i], [0.7, 0.82, 1.02][i], 0.1, 1)),
  box: () => [],
};
const baby = (x, y, z, i) => place([ball(0.1, ['#ffd257', '#8fd8ff', '#ffb0c4', '#b7e39a', '#d8c4ff'][i % 5], { s: [1, 1.2, 1], p: [0, 0.08, 0] }), ball(0.095, SKIN, { p: [0, 0.24, 0] }), ...both(s => [mark(0.014, INK, [s * 0.035, 0.245, 0.09])]), ...(i % 2 ? [mark(0.026, '#a8323f', [0, 0.205, 0.088])] : [cyl(0.018, 0.018, 0.02, RED, { r: UP, p: [0, 0.21, 0.096] })]), ...place(crown(), 0, 0.31, 0, 0.28)], x, y, z, 1);

export function chibi({ skin = SKIN, hair = 'cap', hairC = '#6b4630', coat = '#3f6fc0', trim = GOLD, pants = WHITE, hat = 'none', hatC = '#2f3348', eyes = 'dot', mouth = 'smile', stache, stacheC = hairC, fx = [], prop = 'none', gown, sash, tall = 0, lift = 0, tilt = 0, brow, bare, ground, rays, medals = 0, onesie, gold } = {}) {
  const o = [], hy = 0.86 + tall, body = [];
  if (gown) body.push(cyl(0.16, 0.38, 0.42, coat, { p: [0, 0.29, 0] }, 26), part(new THREE.TorusGeometry(0.37, 0.035, 8, 28), trim, { r: UP, p: [0, 0.1, 0] }), ...times(3, i => ball(0.035, trim, { p: [0, 0.42 - i * 0.1, 0.2 + i * 0.055] })));
  else body.push(cyl(0.15, 0.22, 0.32 + tall, coat, { p: [0, 0.34 + tall / 2, 0] }, 22), ...both(s => [pill(0.075, 0.06, pants, { p: [s * 0.1, 0.15, 0.01] }), ball(0.09, onesie ? coat : INK, { s: [1, 0.65, 1.35], p: [s * 0.105, 0.075 + 0.04, 0.05] })]), ...times(tall ? 5 : 3, i => both(s => [mark(0.02, trim, [s * 0.05, 0.44 + tall - i * 0.075, 0.165 + i * 0.016])])), ...both(s => onesie ? [] : [box(0.13, 0.035, 0.13, trim, { r: [0, 0, -s * 0.3], p: [s * 0.17, 0.5 + tall, 0] })]));
  if (sash) body.push(rod([-0.15, 0.48 + tall, 0.13], [0.18, 0.24, 0.2], 0.03, sash)); for (let i = 0; i < medals; i++) body.push(star(0.042, i % 2 ? '#d3dbe4' : GOLD, [-0.11 + (i % 3) * 0.062, 0.4 + tall - Math.floor(i / 3) * 0.085, 0.2 + Math.floor(i / 3) * 0.015], 5, 0.5));
  const y = 0.46 + tall, hands = { flute: [[-0.02, 0.58, 0.4], [0.3, 0.55, 0.38]], herring: [[-0.3, 0.28, 0.06], [0.32, 0.4, 0.2]], babies: [[-0.34, 0.5, 0.12], [0.34, 0.5, 0.12]], waltz: [[-0.42, 0.52, 0.06], [0.4, 0.62, 0.06]], cane: [[-0.27, 0.3, 0.1], [0.34, 0.46, 0.18]] }[prop] ?? (prop === 'none' ? [[-0.3, 0.27, 0.07], [0.3, 0.27, 0.07]] : [[-0.3, 0.28, 0.06], [0.32, 0.36, 0.2]]);
  for (const [i, s] of [[0, -1], [1, 1]]) { const h = [...hands[i]]; h[1] += tall; body.push(rod([s * 0.14, y, 0.01], h, 0.055, coat, {}, 0.062), ball(0.062, onesie ? coat : skin, { p: h })); }
  body.push(...PROPS[prop]().map(q => { if (tall && prop !== 'babies') q.geo.translate(0, tall, 0); return q; }));
  const head = [ball(R, skin, { s: [1, 0.92, 1] }), ...HAIR[hair](hairC), ...both(s => [...EYES[eyes](s), mark(0.05, BLUSH, at(s * 0.255, -0.12, -0.002), [1.2, 0.7, 0.3])]), ...MOUTHS[mouth](), ...(stache ? STACHE[stache](stacheC) : []), ...HATS[hat](hatC), ...fx.flatMap(f => FX[f]())];
  if (brow) head.push(...both(s => [pill(0.017, 0.1, hairC, { r: [0, 0, Math.PI / 2 + s * brow], p: at(s * 0.15, 0.125, 0.012), m: 'plain' })]));
  if (rays) head.unshift(...times(12, i => { const q = cone(0.075, 0.28, i % 2 ? GOLD : '#ff9a3c', { p: [0, 0.68, -0.2] }, 8); q.geo.rotateZ(i * TAU / 12); return q; }));
  // The face stays in front of the hair: the hair cap sits back, and the forehead shows.
  o.push(...body, ...place(head, 0, hy, 0.02, 1, 0, 0, tilt)); if (prop === 'box') { for (const q of o) q.geo.translate(0, 0.2, 0); o.push(box(0.56, 0.2, 0.44, '#c98a5c', { p: [0, 0.17, 0] }), box(0.57, 0.04, 0.445, '#e6b98a', { p: [0, 0.17, 0] })); } if (lift) for (const q of o) q.geo.translate(0, lift, 0);
  if (gold) for (const q of o) if (q.m === 'matte') q.color = ['#ffcf3f', '#ffe58a', '#f2b02c'][(q.color.charCodeAt(1) + q.color.charCodeAt(3)) % 3];
  if (!bare) o.push(...stage(ground)); return bare === 'raw' ? o : inked(o);
}
// Loose faces, for things that should not have one.
const face = (eyes, mouth, k = 1, x = 0, y = 0, z = 0, skin) => { const o = [...both(s => [...EYES[eyes](s), mark(0.05, BLUSH, at(s * 0.255, -0.12, -0.002), [1.2, 0.7, 0.3])]), ...MOUTHS[mouth]()]; for (const q of o) { if (skin && q.color === SKIN) q.color = skin; q.geo.translate(0, 0, -R); } return place(o, x, y, z, k); };
const spud = (k = 1) => { const c = '#d9a566'; return place([ball(0.36, c, { s: [1.05, 1.2, 0.95], p: [0, 0.44, 0] }), ball(0.24, c, { p: [0.13, 0.66, 0] }), ...[[0.27, 0.36, 0.22], [-0.2, 0.66, 0.24], [-0.31, 0.3, 0.12], [0.1, 0.17, 0.27]].map(([x, y, z]) => mark(0.022, '#8a5a34', [x, y, z]))], 0, 0, 0, k); };

export const CHIBI = {
  chibi,
  royalspud: () => inked([...spud(), ...face('happy', 'cat', 0.8, 0, 0.46, 0.345), ...place(crown(), 0.06, 0.87, 0, 0.85, 0, 0, -0.1), ...both(s => [rod([s * 0.33, 0.45, 0.05], [s * 0.47, 0.56, 0.1], 0.026, INK), ball(0.05, WHITE, { p: [s * 0.48, 0.57, 0.1] }), ball(0.075, '#6b4630', { s: [1, 0.6, 1.4], p: [s * 0.13, 0.1, 0.08] })]), ...stage('#cfe8a8')]),
  // Long nose, thin legs, better seat than the ministers.
  whippet: () => { const c = '#c9b8a8', o = [ball(0.2, c, { s: [0.85, 0.95, 1.35], p: [0, 0.42, -0.08] }), ...both(s => [rod([s * 0.09, 0.4, 0.1], [s * 0.1, 0.09, 0.14], 0.042, c), rod([s * 0.1, 0.38, -0.26], [s * 0.12, 0.09, -0.24], 0.045, c), ball(0.05, c, { s: [1, 0.7, 1.4], p: [s * 0.1, 0.1, 0.17] }), ball(0.05, c, { s: [1, 0.7, 1.4], p: [s * 0.12, 0.1, -0.2] })]), rod([0, 0.46, 0.08], [0, 0.72, 0.16], 0.1, c), ...times(10, i => ball(0.07, WHITE, { p: [Math.cos(i * TAU / 10) * 0.16, 0.62, 0.12 + Math.sin(i * TAU / 10) * 0.14] })), ball(0.25, c, { p: [0, 0.88, 0.14] }), rod([0, 0.84, 0.3], [0, 0.79, 0.56], 0.115, c, {}, 0.06), ball(0.045, INK, { p: [0, 0.81, 0.6] }), ...both(s => [flat([[0, 0], [s * 0.2, 0.05], [s * 0.22, -0.14], [s * 0.05, -0.1]], 0.04, '#a08c7c', { p: [s * 0.18, 1.02, 0.08] }), mark(0.052, INK, [s * 0.12, 0.93, 0.355], [0.8, 1.15, 0.4]), mark(0.02, WHITE, [s * 0.12 + 0.012, 0.955, 0.376]), mark(0.036, BLUSH, [s * 0.17, 0.84, 0.32])]), curve([[0, 0.46, -0.32], [0, 0.52, -0.5], [0, 0.74, -0.52]], 0.026, c), ball(0.03, RED, { p: [0.03, 0.74, 0.56] })]; o.push(ball(0.045, '#ff7f8c', { s: [0.8, 1.2, 0.5], p: [0.03, 0.72, 0.53] })); return inked([...place(o, 0, 0, 0, 1, -0.5), ...stage('#c4dcff')]); },
  // He invented the boot. The boot kept the name.
  boot: () => inked([...both(s => { const x = s * 0.17; return [cyl(0.15, 0.13, 0.5, '#3f7a4c', { p: [x, 0.42, -0.02] }), cyl(0.16, 0.16, 0.06, '#ffd257', { p: [x, 0.66, -0.02] }), ball(0.15, '#3f7a4c', { s: [0.95, 0.75, 1.5], p: [x, 0.18, 0.09] }), box(0.24, 0.05, 0.42, INK, { p: [x, 0.09, 0.07] })]; }), ...place([ball(R, SKIN, { s: [1, 0.92, 1] }), ...HAIR.swoop('#8a5a3c'), ...both(s => [...EYES.bored(s), mark(0.05, BLUSH, at(s * 0.255, -0.12, -0.002), [1.2, 0.7, 0.3])]), ...MOUTHS.dash(), ball(0.06, '#f7bf9c', { s: [0.8, 1, 1.5], p: at(0, -0.06, 0.03) })], 0, 0.98, 0, 0.92), ...stage('#cfe8a8')]),
  // Two heads, one lunch.
  eaglet: () => { const c = '#4a4458', o = [ball(0.3, c, { s: [1, 1.05, 0.9], p: [0, 0.38, 0] }), ball(0.21, '#f2e6cc', { s: [1, 1.05, 0.5], p: [0, 0.35, 0.18] }), ...both(s => [ball(0.13, c, { s: [0.5, 1.2, 0.9], r: [0, 0, s * 0.6], p: [s * 0.32, 0.42, 0] }), ...times(3, i => ball(0.035, '#ff9a3c', { s: [0.8, 0.6, 1.4], p: [s * 0.13 + (i - 1) * 0.05, 0.095, 0.17] })), ball(0.21, c, { p: [s * 0.23, 0.82, 0.02] }), cone(0.07, 0.17, '#ff9a3c', { r: [Math.PI / 2 + 0.2, 0, 0], p: [s * 0.21, 0.79, 0.27] }), ...both(q => [mark(0.05, WHITE, [s * 0.23 + q * 0.085, 0.87, 0.195]), mark(0.02, INK, [s * 0.23 + q * 0.085 - s * 0.012, 0.87, 0.215]), pill(0.012, 0.07, INK, { r: [0, 0, Math.PI / 2 + q * 0.5], p: [s * 0.23 + q * 0.085, 0.935, 0.195], m: 'plain' })]), ...place(crown(), s * 0.23, 1.0, 0, 0.5, 0, 0, -s * 0.15)]), ...FX.vein().map(q => { q.geo.translate(-0.27, 0.95, -0.25); return q; }), ...stage('#ffe08a')]; return inked(o); },
  // Loud, and sorry about it.
  sneezy: () => { const c = '#6f7f98', o = [cyl(0.24, 0.3, 0.62, c, { r: [Math.PI / 2 - 0.35, 0, 0], p: [0, 0.52, 0] }, 24), part(new THREE.TorusGeometry(0.24, 0.06, 10, 26), GOLD, { r: [-0.35, 0, 0], p: [0, 0.63, 0.29] }), mark(0.2, INK, [0, 0.635, 0.3], [1, 1, 0.2]), ball(0.3, c, { p: [0, 0.41, -0.29] }), ball(0.08, GOLD, { p: [0, 0.3, -0.6] }), ...both(s => [part(new THREE.TorusGeometry(0.22, 0.05, 8, 24), '#c0713c', { r: [0, Math.PI / 2, 0], p: [s * 0.34, 0.32, 0] }), ball(0.07, GOLD, { p: [s * 0.36, 0.32, 0] }), ...times(3, i => { const a = i * Math.PI / 3; return rod([s * 0.34, 0.32 + Math.cos(a) * 0.21, Math.sin(a) * 0.21], [s * 0.34, 0.32 - Math.cos(a) * 0.21, -Math.sin(a) * 0.21], 0.02, '#c0713c'); })]), ...[[0.0, 0.74, 0.5, 0.11], [0.15, 0.86, 0.54, 0.09], [-0.13, 0.87, 0.52, 0.08], [0.04, 0.96, 0.6, 0.07]].map(([x, y, z, r]) => ball(r, WHITE, { p: [x, y, z] }))]; const f = both(s => [mark(0.075, WHITE, [s * 0.13, 0.85, 0.08], [1, 1.1, 0.6]), mark(0.022, INK, [s * 0.12, 0.85, 0.125]), pill(0.014, 0.09, INK, { r: [0, 0, Math.PI / 2 - s * 0.4], p: [s * 0.14, 0.95, 0.1], m: 'plain' })]); return inked([...place([...o, ...f], 0, 0, 0, 0.95, -0.5), ...stage('#ffc9a8')]); },
  // Run over by a wheel, a carriage, and a parade.
  splat: () => { const o = [ball(0.52, '#3f6fc0', { s: [1, 0.09, 0.8], p: [0, 0.12, -0.04] }), ...both(s => [ball(0.16, '#3f6fc0', { s: [1.7, 0.26, 0.7], r: [0, s * 0.5, 0], p: [s * 0.52, 0.12, 0.05] }), ball(0.085, SKIN, { s: [1, 0.45, 1], p: [s * 0.76, 0.12, 0.18] }), ball(0.12, INK, { s: [0.8, 0.4, 1.3], p: [s * 0.2, 0.12, 0.42] })])], h = [ball(R, SKIN, { s: [1.15, 0.92, 0.3] }), ...face('spiral', 'wavy', 1.05, 0, 0, 0.13), ...times(5, i => box(0.05, 0.9, 0.02, '#e2ab86', { r: [0, 0, 0.35], p: [-0.28 + i * 0.14, 0, -0.09] }))]; const hat = [ball(0.22, INK, { s: [1.3, 0.5, 0.5], p: [0.1, 0.42, 0] }), box(0.42, 0.07, 0.14, GOLD, { r: [0, 0, 0.1], p: [0.1, 0.34, 0.04] })]; return inked([...o, ...place([...h, ...hat], 0, 0.46, -0.05, 1, 0, -0.5), ...FX.dizzy().map(q => { q.geo.translate(0, 0.42, -0.1); return q; }), ...stage('#ffc9d6', 1.3)]); },
  // A treaty that read itself.
  weepy: () => inked([box(0.68, 0.74, 0.05, '#fff3d0', { p: [0, 0.66, 0] }), ...both(s => [cyl(0.075, 0.075, 0.8, '#ffe2a4', { r: ALONG, p: [0, 0.66 + s * 0.38, 0.03] }), ...both(q => [ball(0.06, '#c0713c', { p: [q * 0.43, 0.66 + s * 0.38, 0.03] })])]), ...face('big', 'wavy', 0.85, 0, 0.72, 0.035), ...FX.tears().map(q => { q.geo.scale(0.8, 0.8, 0.8); q.geo.translate(0, 0.74, -0.24); return q; }), ...times(2, i => box(0.4 - i * 0.1, 0.022, 0.01, '#d9b98a', { p: [-i * 0.05, 0.47 - i * 0.05, 0.03] })), cyl(0.075, 0.08, 0.03, RED, { r: UP, p: [0.2, 0.42, 0.05] }), ...both(s => [rod([s * 0.13, 0.26, 0.02], [s * 0.14, 0.12, 0.03], 0.028, INK), ball(0.07, INK, { s: [1, 0.6, 1.4], p: [s * 0.14, 0.11, 0.07] })]), ...stage('#d8c4ff')]),
  // The king rides the potato. The potato has not been consulted.
  spudking: ({ king } = {}) => { const p = spud(1.15); for (const q of p) { q.geo.rotateZ(Math.PI / 2); q.geo.translate(0.52, 0.47, 0); } return inked([...p, ...face('wide', 'wavy', 0.7, 0.0, 0.42, 0.41, '#d9a566'), ...both(s => [ball(0.1, '#6b4630', { s: [1, 0.7, 1.3], p: [s * 0.24, 0.11, 0.1] })]), ...place(chibi({ ...king, bare: 'raw' }), 0, 0.68, -0.05, 0.78), ...stage('#cfe8a8', 1.3)], 0.012); },
  // Everyone at the Congress of Vienna, one second before the photograph.
  congress: ({ guests = [] } = {}) => { const o = []; guests.forEach((g, i) => o.push(...place(chibi({ ...g, bare: 'raw' }), [-0.72, 0.0, 0.72, -0.37, 0.37][i], i < 3 ? 0.34 : 0.02, i < 3 ? -0.3 : 0.24, 0.6, [0.2, 0, -0.2, 0.1, -0.1][i]))); return inked([...o, box(2.0, 0.32, 0.5, '#ff9fc0', { p: [0, 0.16, -0.3] }), box(2.1, 0.06, 1.15, '#8a4a68', { p: [0, 0, 0] }), box(2.06, 0.03, 1.1, '#ffe3ec', { p: [0, 0.025, 0] })], 0.01); },
};
