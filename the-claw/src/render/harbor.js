// Model recipes for ships and the harbor. Ships point along +x and float with the waterline at y = 0.
import * as THREE from 'three';
import { V, part, ball, box, cyl, ring, pill, slab, pine, shaped, wobble } from './parts.js';

const UP = [Math.PI / 2, 0, 0], WATER = '#3b7896', WOOD = '#7a4a26';
// The outline of a hull seen from above, pulled up into a slab.
const plan = (L, B, h, k = 1) => {
  const s = new THREE.Shape(), b = B / 2, r = b * 0.8; s.moveTo(-L / 2 + r, -b); s.lineTo(L / 2 - B, -b); s.quadraticCurveTo(L / 2 - B * 0.2, -b * 0.9, L / 2, 0); s.quadraticCurveTo(L / 2 - B * 0.2, b * 0.9, L / 2 - B, b);
  s.lineTo(-L / 2 + r, b); s.quadraticCurveTo(-L / 2, b, -L / 2, 0); s.quadraticCurveTo(-L / 2, -b, -L / 2 + r, -b);
  return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2).scale(k, 1, k);
};
const poly = (pts, d, color, o) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return part(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), color, o); };
const sea = (L, W = 0.42) => [cyl(1, 1, 0.07, WATER, { s: [L, 1, W], p: [0, -0.03, 0], m: 'satin' }, 44), cyl(1, 1, 0.09, WOOD, { s: [L * 1.03, 1, W * 1.05], p: [0, -0.1, 0] }, 44)];
const shore = (c, w = 1.2) => [cyl(0.62, 0.64, 0.1, c, { p: [0, -0.02, 0], s: [w, 1, 1] }, 36), cyl(0.66, 0.66, 0.08, WOOD, { p: [0, -0.1, 0], s: [w, 1, 1] }, 36)];
// Puts a finished set of parts somewhere else, smaller and turned.
const place = (parts, x, y, z, k = 1, turn = 0) => { for (const q of parts) { q.geo.scale(k, k, k); q.geo.rotateY(turn); q.geo.translate(x, y, z); q.hit = false; } return parts; };
const beam = (a, b, t, c, m = 'matte') => { const A = V(a), B = V(b), g = new THREE.BoxGeometry(t, A.distanceTo(B), t); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), B.clone().sub(A).normalize())); return part(g, c, { p: A.add(B).multiplyScalar(0.5).toArray(), m }); };

// The five slots of a ship. The Shipyard fills them one at a time.
function hullOf({ L, B, H, hull, boot = '#8c3326', rail = '#f1ead8', bow = 0.07 }) {
  return [part(plan(L, B, 0.2, 0.985), boot, { p: [0, -0.2, 0] }), part(plan(L, B, H), hull, { m: 'satin' }), part(plan(L, B, 0.025, 1.012), rail, { p: [0, H - 0.02, 0] }),
    part(plan(B * 1.25, B * 0.96, bow), hull, { p: [L / 2 - B * 0.65, H, 0], m: 'satin' }), ...[-1, 1].map(z => ball(0.022, '#2b2b30', { p: [L / 2 - B * 0.42, H * 0.62, z * B * 0.33] }))];
}
function deckOf({ L, B, H, deck = '#8b4a3a', hatch = '#c9886a', hatches = 8, boom, silos, from = -0.27, to = 0.27 }) {
  const o = [part(plan(L * 0.9, B * 0.88, 0.02), deck, { p: [-L * 0.01, H, 0] })], a = L * from, b = L * to;
  if (silos) for (let i = 0; i < 4; i++) o.push(cyl(0.085, 0.085, 0.1, '#dfe4e6', { p: [a + (b - a) * (i + 0.5) / 4, H + 0.06, 0] }), ball(0.085, '#eef1f2', { s: [1, 0.4, 1], p: [a + (b - a) * (i + 0.5) / 4, H + 0.11, 0] }));
  else for (let i = 0; i < hatches; i++) o.push(box((b - a) / hatches * 0.62, 0.04, B * 0.62, hatch, { p: [a + (b - a) * (i + 0.5) / hatches, H + 0.03, 0] }));
  if (boom) { const y = H + 0.17, x0 = a - 0.02, x1 = b + 0.03; for (const z of [-0.045, 0.045]) for (const h of [0, 0.075]) o.push(beam([x0, y + h, z], [x1, y + h, z], 0.02, boom)); for (let i = 0; i < 9; i++) { const x = x0 + (x1 - x0) * i / 9, n = x + (x1 - x0) / 9; for (const z of [-0.045, 0.045]) o.push(beam([x, y + (i % 2 ? 0.075 : 0), z], [n, y + (i % 2 ? 0 : 0.075), z], 0.014, boom)); } o.push(box(0.05, 0.3, 0.12, boom, { p: [x0, H + 0.13, 0] }), box(0.03, 0.12, 0.08, boom, { p: [x1 - 0.06, H + 0.09, 0] })); }
  return o;
}
function bridgeOf({ L, B, H, house = '#f4eedd', roof = '#8c3326', aft, bridgeX, bow = 0.07 }) {
  const x = bridgeX ?? (aft ? -L / 2 + 0.36 : L / 2 - B * 0.86), y = H + (aft || bridgeX != null ? 0.01 : bow), t = aft ? 0.24 : 0.09;
  return [box(0.2, t, B * 0.72, house, { p: [x, y + t / 2, 0] }), box(0.17, 0.09, B * 0.6, house, { p: [x, y + t + 0.045, 0] }), box(0.176, 0.035, B * 0.615, '#27323c', { p: [x, y + t + 0.055, 0] }), box(0.21, 0.02, B * 0.72, roof, { p: [x, y + t + 0.1, 0] }),
    ...(aft ? [box(0.09, 0.025, B * 1.12, house, { p: [x + 0.03, y + t, 0] }), box(0.205, 0.022, B * 0.74, '#27323c', { p: [x, y + 0.1, 0] }), box(0.205, 0.022, B * 0.74, '#27323c', { p: [x, y + 0.19, 0] })] : []), pill(0.009, 0.18, '#6b5a45', { p: [x - 0.03, y + t + 0.2, 0] }), box(0.02, 0.012, 0.13, '#6b5a45', { p: [x - 0.03, y + t + 0.24, 0] })];
}
function funnelOf({ L, B, H, house = '#f4eedd', stack = ['#c8372d', '#17171c'], tall = 1, aft }) {
  const x = -L / 2 + (aft ? 0.17 : 0.24), h = 0.2 * tall, y = H + (aft ? 0.14 : 0.1);
  return [box(aft ? 0.16 : 0.27, aft ? 0.13 : 0.09, B * 0.72, house, { p: [x, H + (aft ? 0.075 : 0.055), 0] }), ...(aft ? [] : [box(0.276, 0.022, B * 0.73, '#27323c', { p: [x, H + 0.06, 0] })]), cyl(0.058, 0.064, h, stack[0], { p: [x, y + h / 2, 0], s: [1.25, 1, 0.9] }), cyl(0.0595, 0.0595, h * 0.26, stack[1], { p: [x, y + h * 0.89, 0], s: [1.25, 1, 0.9] }), cyl(0.0615, 0.0625, h * 0.16, '#f4eedd', { p: [x, y + h * 0.52, 0], s: [1.25, 1, 0.9] })];
}
function propellerOf({ L }) {
  const x = -L / 2 - 0.05, y = -0.1, o = [cyl(0.018, 0.018, 0.12, '#b98a3a', { r: [0, 0, Math.PI / 2], p: [x + 0.03, y, 0], m: 'metal' }), ball(0.032, '#e0ae4c', { p: [x, y, 0], m: 'metal' }), box(0.07, 0.17, 0.02, '#5b2a22', { p: [x - 0.08, y, 0] })];
  for (let i = 0; i < 4; i++) { const g = ball(0.055, '#e0ae4c', { s: [0.22, 1.05, 0.7], r: [0, 0.5, 0], p: [0, 0.062, 0], m: 'metal' }); g.geo.rotateX(i * Math.PI / 2 + 0.4); g.geo.translate(x, y, 0); o.push(g); }
  return o;
}
const SLOTS = { hull: hullOf, deck: deckOf, bridge: bridgeOf, funnel: funnelOf, propeller: propellerOf };
const cradle = L => [box(L * 0.82, 0.07, 0.36, WOOD, { p: [0, -0.38, 0] }), box(0.34, 0.045, 0.012, '#f4c14d', { p: [0, -0.38, 0.182], m: 'metal' }), ...[-0.27, 0.27].flatMap(x => [box(0.07, 0.15, 0.28, '#94602f', { p: [x * L, -0.28, 0] })])];
const DEFAULT = { L: 1.7, B: 0.32, H: 0.17, hull: '#7a2f26' };

export const HARBOR = {
  // `only` gives one loose part. `have` lists the parts in place, and the rest show as a blueprint.
  ship({ only, have, stand = 'water', extra, gold, ...o } = {}) {
    const S = { ...DEFAULT, ...o }; if (only) return SLOTS[only](S);
    const out = []; for (const [slot, make] of Object.entries(SLOTS)) { if (slot === 'propeller' && stand !== 'cradle') continue; const list = make(S); if (have && !have.includes(slot)) for (const q of list) { q.m = 'blueprint'; q.color = '#8fd3f5'; } out.push(...list); }
    if (extra === 'ice') for (const [x, z, r] of [[0.62, 0.3, 0.13], [0.35, -0.3, 0.1], [-0.2, 0.31, 0.12], [-0.62, -0.26, 0.11], [0.86, -0.05, 0.1], [-0.55, 0.28, 0.08]]) out.push(cyl(r, r, 0.05, '#f1f9fd', { p: [x, 0.015, z], s: [1.2, 1, 0.9] }, 6));
    if (extra === 'cranes') for (const x of [-0.16, 0.12, 0.36]) out.push(beam([x, S.H, 0], [x, S.H + 0.3, 0], 0.026, '#e6b23c'), beam([x, S.H + 0.27, 0], [x + 0.17, S.H + 0.2, 0], 0.018, '#e6b23c'));
    if (extra === 'coal') for (let i = 0; i < 6; i++) out.push(part(new THREE.ConeGeometry(0.1, 0.09, 7), '#22222a', { p: [-0.36 + i * 0.145, S.H + 0.07, 0], m: 'flat' }));
    if (stand === 'water') out.push(...sea(S.L * 0.6, 0.4), ball(0.05, '#e8f4f8', { s: [1.6, 0.35, 0.5], p: [S.L / 2 - 0.05, 0.008, 0.06] }), ball(0.05, '#e8f4f8', { s: [1.6, 0.35, 0.5], p: [S.L / 2 - 0.05, 0.008, -0.06] }));
    if (stand === 'cradle') out.push(...cradle(S.L));
    return out;
  },
  tug({ hull = '#1f3f57', house = '#f4eedd', stack = '#c8372d', stand = 'water', gold } = {}) {
    const m = gold ? 'metal' : 'satin', C = c => gold ? '#ffc23d' : c, D = c => gold ? '#d8941c' : c;
    const o = [part(plan(1, 0.42, 0.16, 0.985), C('#8c3326'), { p: [0, -0.16, 0], m }), part(plan(1, 0.42, 0.2), C(hull), { m }), part(plan(0.46, 0.41, 0.09), C(hull), { p: [0.27, 0.19, 0], m }), part(plan(0.93, 0.38, 0.02), D('#a8683a'), { p: [-0.01, 0.195, 0], m }), box(0.4, 0.17, 0.27, C(house), { p: [-0.02, 0.29, 0], m }), box(0.22, 0.16, 0.23, C(house), { p: [0.07, 0.45, 0], m }), box(0.226, 0.07, 0.236, gold ? '#7a4a10' : '#27323c', { p: [0.07, 0.47, 0] }), box(0.27, 0.025, 0.28, C('#c8372d'), { p: [0.07, 0.54, 0], m }), cyl(0.075, 0.08, 0.25, C(stack), { p: [-0.15, 0.5, 0], m }), cyl(0.077, 0.077, 0.06, D('#17171c'), { p: [-0.15, 0.6, 0], m }), pill(0.01, 0.2, D('#6b5a45'), { p: [0.07, 0.65, 0], m }), box(0.07, 0.08, 0.16, D('#3a3d44'), { p: [-0.33, 0.25, 0], m }), ball(0.09, D('#1d1d20'), { s: [0.6, 0.9, 1.3], p: [0.49, 0.18, 0], m })];
    for (const z of [-1, 1]) for (const x of [-0.28, -0.08, 0.12]) o.push(ring(0.055, 0.022, D('#1d1d20'), { p: [x, 0.12, z * 0.215], m }));
    return stand === 'water' ? [...o, ...sea(0.68, 0.42)] : o;
  },
  schooner() {
    const o = [part(plan(1.25, 0.32, 0.17, 0.985), '#5b3a22', { p: [0, 0, 0] }), part(plan(1.25, 0.32, 0.03, 1.012), '#d9b27c', { p: [0, 0.15, 0] }), part(plan(1.15, 0.28, 0.01), '#b98149', { p: [0, 0.178, 0] }), box(0.16, 0.07, 0.17, '#f4eedd', { p: [-0.42, 0.22, 0] }), beam([0.55, 0.19, 0], [0.86, 0.29, 0], 0.024, '#6b4226'), ...sea(0.86, 0.42)], sail = '#f6ecd2';
    for (const [x, h] of [[0.26, 0.95], [-0.1, 1.02], [-0.42, 0.86]]) o.push(cyl(0.013, 0.02, h, '#6b4226', { p: [x, 0.17 + h / 2, 0] }), poly([[0, 0], [-0.29, 0.02], [-0.2, h * 0.68], [0, h * 0.58]], 0.014, sail, { p: [x - 0.015, 0.29, 0.03], r: [0, 0.16, 0], m: 'double' }), poly([[0, 0], [-0.17, 0.08], [0, 0.2]], 0.012, sail, { p: [x - 0.012, 0.29 + h * 0.62, 0.02], m: 'double' }));
    return [...o, poly([[0, 0], [0.5, -0.02], [0, 0.66]], 0.012, sail, { p: [0.3, 0.33, 0], m: 'double' }), poly([[0, 0], [0.16, 0.07], [0, 0.05]], 0.012, '#c8372d', { p: [-0.1, 1.17, 0], m: 'double' })];
  },
  whaleback() {
    const o = [part(new THREE.CapsuleGeometry(0.19, 1.1, 10, 26), '#2b2e36', { r: [0, 0, Math.PI / 2], s: [1, 1, 1], p: [0, 0.03, 0], m: 'satin' }), part(new THREE.SphereGeometry(0.191, 24, 16), '#8c3326', { s: [1.02, 1, 1], p: [0.58, 0.03, 0], m: 'satin' }), ...sea(0.98, 0.42), cyl(0.09, 0.1, 0.17, '#f4eedd', { p: [0.46, 0.25, 0] }), cyl(0.11, 0.11, 0.02, '#8c3326', { p: [0.46, 0.34, 0] })];
    for (let i = 0; i < 6; i++) o.push(box(0.085, 0.03, 0.15, '#8f959e', { p: [-0.14 + i * 0.105, 0.215, 0] }));
    for (const x of [-0.5, -0.32]) o.push(cyl(0.06, 0.07, 0.13, '#2b2e36', { p: [x, 0.25, 0] }));
    return [...o, box(0.36, 0.13, 0.26, '#f4eedd', { p: [-0.41, 0.36, 0] }), box(0.366, 0.03, 0.266, '#27323c', { p: [-0.41, 0.38, 0] }), box(0.4, 0.02, 0.3, '#8c3326', { p: [-0.41, 0.435, 0] }), box(0.12, 0.1, 0.2, '#f4eedd', { p: [-0.28, 0.49, 0] }), box(0.125, 0.035, 0.205, '#27323c', { p: [-0.28, 0.505, 0] }), cyl(0.045, 0.05, 0.34, '#17171c', { p: [-0.47, 0.6, 0] }), cyl(0.0475, 0.0475, 0.05, '#f4c14d', { p: [-0.47, 0.66, 0] })];
  },
  lakebuoy() {
    const r = '#d8322a', o = [...sea(0.6, 0.55), cyl(0.33, 0.27, 0.17, r, { p: [0, 0.07, 0], m: 'satin' }, 26), ring(0.33, 0.022, '#8c1d18', { r: UP, p: [0, 0.15, 0] }), cyl(0.12, 0.12, 0.1, '#3a3d44', { p: [0, 0.98, 0] }), ball(0.09, '#ff5a3c', { p: [0, 1.06, 0], m: 'glow' }), cyl(0.13, 0.13, 0.025, r, { p: [0, 0.92, 0] }), part(new THREE.CylinderGeometry(0.05, 0.12, 0.17, 16), '#e0ae4c', { p: [0, 0.6, 0], m: 'metal' }), box(0.22, 0.2, 0.02, '#f4eedd', { p: [0, 0.38, 0.2], r: [-0.2, 0, 0] }), box(0.03, 0.12, 0.024, '#d8322a', { p: [-0.03, 0.38, 0.206], r: [-0.2, 0, 0] }), ring(0.032, 0.012, '#d8322a', { p: [0.045, 0.36, 0.212], r: [-0.2, 0, 0] })];
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785, n = a + Math.PI / 2, P = (t, k) => [Math.cos(t) * k, 0, Math.sin(t) * k], at = (t, k, y) => { const q = P(t, k); q[1] = y; return q; }; o.push(beam(at(a, 0.26, 0.15), at(a, 0.09, 0.93), 0.032, r)); for (const [y, k] of [[0.36, 0.215], [0.7, 0.14]]) o.push(beam(at(a, k, y), at(n, k, y), 0.022, r)); }
    return o;
  },
  anchor() {
    const c = '#39424d', o = [...slab(), cyl(0.05, 0.065, 0.85, c, { p: [0, 0.62, 0], m: 'satin' }), ring(0.1, 0.03, c, { p: [0, 1.14, 0], m: 'satin' }), cyl(0.035, 0.035, 0.56, '#94602f', { r: [0, 0, Math.PI / 2], p: [0, 0.94, 0] }), ring(0.36, 0.055, c, { r: [0, 0, Math.PI], p: [0, 0.5, 0], m: 'satin' }, Math.PI)];
    for (const x of [-1, 1]) o.push(poly([[-0.12, 0], [0.12, 0], [0, 0.2]], 0.05, c, { p: [x * 0.36, 0.48, 0], r: [0, 0, x * -0.25], m: 'satin' }), ball(0.05, '#94602f', { p: [x * 0.29, 0.94, 0] }));
    for (let i = 0; i < 9; i++) { const t = i / 8, a = t * 4.2; o.push(ring(0.055, 0.017, '#8b949d', { s: [1.2, 1, 1], r: [i % 2 ? Math.PI / 2 : 0.2, a, 0], p: [Math.cos(a) * (0.1 + t * 0.2), 1.08 - t * 0.93 + (i > 6 ? 0.02 : 0), 0.08 + Math.sin(a) * (0.05 + t * 0.12)], m: 'metal' })); }
    return o;
  },
  deckhand() {
    const y = '#f2b63c', o = [...slab(), cyl(0.2, 0.27, 0.5, y, { p: [0, 0.5, 0] }), ball(0.2, y, { s: [1, 0.55, 0.9], p: [0, 0.75, 0] }), box(0.03, 0.42, 0.02, '#c98a1f', { p: [0, 0.5, 0.235], r: [-0.13, 0, 0] }), ball(0.2, '#e9b38a', { p: [0, 0.99, 0] }), part(new THREE.SphereGeometry(0.215, 20, 10, 0, 6.3, 0, 1.45), y, { p: [0, 1.03, 0] }), cyl(0.29, 0.31, 0.03, y, { p: [0, 1.05, -0.03], s: [1, 1, 1.1] }), ball(0.028, '#2b1d16', { p: [-0.07, 0.99, 0.185] }), ball(0.028, '#2b1d16', { p: [0.07, 0.99, 0.185] }), ball(0.035, '#dd9a72', { p: [0, 0.95, 0.2] }), ball(0.13, '#8a5a3a', { s: [1.1, 0.7, 0.6], p: [0, 0.87, 0.12] }), ring(0.16, 0.04, '#d9b27c', { p: [0.34, 0.42, 0.14], r: [0, 0.4, 0] }), ring(0.13, 0.04, '#c79a55', { p: [0.34, 0.42, 0.18], r: [0, 0.4, 0] })];
    for (const x of [-1, 1]) o.push(cyl(0.085, 0.09, 0.22, '#2c4a5e', { p: [x * 0.11, 0.17, 0] }), ball(0.11, '#33363c', { s: [0.95, 0.6, 1.4], p: [x * 0.11, 0.06, 0.05] }), pill(0.065, 0.28, y, { p: [x * 0.27, 0.57, 0.04], r: [-0.2, 0, x * 0.32] }), ball(0.07, '#e9b38a', { p: [x * 0.33, 0.38, 0.09] }));
    return o;
  },
  lifeboat() {
    const c = '#ff7a2a', o = [...sea(0.68, 0.44), part(plan(1.05, 0.44, 0.2), c, { m: 'satin' }), part(plan(1.05, 0.44, 0.03, 1.03), '#f4eedd', { p: [0, 0.17, 0] }), part(new THREE.CapsuleGeometry(0.17, 0.52, 8, 20), c, { r: [0, 0, Math.PI / 2], s: [1, 0.95, 1.06], p: [-0.04, 0.24, 0], m: 'satin' }), box(0.17, 0.15, 0.22, c, { p: [-0.24, 0.44, 0], m: 'satin' }), box(0.175, 0.06, 0.225, '#27323c', { p: [-0.24, 0.455, 0] }), box(0.2, 0.02, 0.25, '#f4eedd', { p: [-0.24, 0.525, 0] })];
    for (const z of [-1, 1]) for (let i = 0; i < 3; i++) o.push(cyl(0.035, 0.035, 0.02, '#27323c', { r: UP, p: [-0.02 + i * 0.14, 0.31, z * 0.172] }));
    return o;
  },
  manifest() {
    const o = [box(0.76, 1.02, 0.05, '#94602f', { p: [0, 0.56, 0] }), box(0.66, 0.86, 0.012, '#f8f1dc', { p: [0, 0.51, 0.03] }), box(0.26, 0.09, 0.05, '#c9ced6', { p: [0, 1.02, 0.045], m: 'metal' }), box(0.42, 0.05, 0.014, '#2c4a5e', { p: [-0.07, 0.87, 0.031] })];
    for (let i = 0; i < 6; i++) o.push(box(0.05, 0.05, 0.014, i < 5 ? '#3f9c8a' : '#e0d6b8', { p: [-0.25, 0.75 - i * 0.082, 0.031] }), box(0.36 - (i * 7 % 4) * 0.05, 0.018, 0.014, '#8a8272', { p: [0.0 - (i * 7 % 4) * 0.025, 0.75 - i * 0.082, 0.031] }));
    o.push(ring(0.085, 0.012, '#c8372d', { p: [0.18, 0.22, 0.036], s: [1, 1, 0.3] }), box(0.13, 0.025, 0.014, '#c8372d', { p: [0.18, 0.22, 0.034], r: [0, 0, 0.35] }), pill(0.022, 0.4, '#f2b63c', { p: [-0.12, 0.2, 0.07], r: [0, 0, 1.0] }));
    for (const q of o) q.geo.rotateX(-0.16); return o;
  },
  breakwater() {
    const o = sea(0.82, 0.55), at = [[-0.6, 0], [-0.42, 0.08], [-0.24, -0.02], [-0.05, 0.06], [0.14, -0.01], [0.32, 0.05]];
    at.forEach(([x, z], i) => { for (const [dx, dy, dz, r] of [[0, 0.05, 0.14, 0.13], [0.06, 0.05, -0.14, 0.12], [0.02, 0.15, 0, 0.12]]) o.push(part(shaped(v => v.multiplyScalar(r * wobble(v, 3 + i * 0.4, 0.12)), 9).toNonIndexed(), ['#8d929a', '#787e88', '#9da1a6'][(i + (dy > 0.1 ? 1 : 0)) % 3], { p: [x + dx, dy, z + dz], m: 'flat' })); });
    return [...o, cyl(0.17, 0.19, 0.2, '#c9c2b2', { p: [0.55, 0.08, 0.02] }), cyl(0.075, 0.095, 0.3, '#2f8f5b', { p: [0.55, 0.32, 0.02] }), cyl(0.1, 0.1, 0.02, '#f4eedd', { p: [0.55, 0.475, 0.02] }), ball(0.06, '#7dffb0', { p: [0.55, 0.53, 0.02], m: 'glow' }), ...place(HARBOR.gull(), -0.24, 0.26, 0, 0.7)];
  },
  gull() { return [ball(0.09, '#fbfaf4', { s: [1.5, 0.85, 0.85], p: [0, 0.1, 0] }), ball(0.06, '#fbfaf4', { p: [0.13, 0.19, 0] }), ball(0.085, '#9aa3ad', { s: [1.6, 0.5, 1], p: [-0.04, 0.13, 0] }), part(new THREE.ConeGeometry(0.02, 0.08, 6), '#f2b63c', { r: [0, 0, -Math.PI / 2], p: [0.21, 0.185, 0] }), ...[-1, 1].flatMap(z => [ball(0.012, '#17110e', { p: [0.16, 0.205, z * 0.045] }), cyl(0.008, 0.008, 0.06, '#f2b63c', { p: [0.01, 0.02, z * 0.03] })])]; },
  captainhat() {
    const n = '#1f2c44', o = [cyl(0.42, 0.42, 0.2, n, { p: [0, 0.14, 0], s: [1, 1, 1.05] }, 36), part(shaped(v => v.set(v.x * 0.58, (v.y > 0 ? 0.15 : 0.13) * v.y, v.z * 0.6), 36), '#f6f3ea', { p: [0, 0.33, -0.01], r: [0.12, 0, 0] }), ring(0.425, 0.02, '#f4c14d', { r: UP, s: [1, 1, 1.05], p: [0, 0.2, 0], m: 'metal' }), ring(0.425, 0.02, '#f4c14d', { r: UP, s: [1, 1, 1.05], p: [0, 0.08, 0], m: 'metal' }), part(new THREE.CylinderGeometry(0.47, 0.5, 0.03, 30, 1, false, -1.15, 2.3), '#15161b', { p: [0, 0.03, 0.09], r: [0.2, 0, 0], m: 'double' })];
    return [...o, ...place([cyl(0.02, 0.02, 0.17, '#f4c14d', { p: [0, 0, 0], m: 'metal' }), ring(0.03, 0.012, '#f4c14d', { p: [0, 0.105, 0], m: 'metal' }), ring(0.07, 0.016, '#f4c14d', { r: [0, 0, Math.PI], p: [0, -0.02, 0], m: 'metal' }, Math.PI), box(0.1, 0.018, 0.02, '#f4c14d', { p: [0, 0.055, 0], m: 'metal' })], 0, 0.2, 0.465)];
  },
  foghorn() {
    const g = new THREE.LatheGeometry([[0.05, 0], [0.06, 0.2], [0.09, 0.42], [0.16, 0.6], [0.29, 0.72], [0.31, 0.72]].map(([x, y]) => new THREE.Vector2(x, y)), 30).rotateZ(-Math.PI / 2);
    return [...slab(), cyl(0.14, 0.18, 0.12, '#33566b', { p: [-0.12, 0.06, 0] }), cyl(0.055, 0.055, 0.3, '#33566b', { p: [-0.12, 0.25, 0] }), cyl(0.15, 0.15, 0.3, '#33566b', { r: [0, 0, Math.PI / 2], p: [-0.24, 0.55, 0], m: 'satin' }), cyl(0.165, 0.165, 0.03, '#e0ae4c', { r: [0, 0, Math.PI / 2], p: [-0.1, 0.55, 0], m: 'metal' }), part(g, '#e0ae4c', { p: [-0.08, 0.55, 0], m: 'brass' }), pill(0.012, 0.2, '#d8322a', { p: [-0.3, 0.33, 0.1] }), ball(0.035, '#d8322a', { p: [-0.3, 0.21, 0.1] })].map(q => { q.geo.rotateY(-0.7); return q; });
  },
  canallight() {
    const o = [...sea(0.7, 0.6), box(0.62, 0.16, 0.46, '#b9b2a4', { p: [0, 0.06, 0] }), box(0.66, 0.03, 0.5, '#d0cabb', { p: [0, 0.145, 0] }), cyl(0.13, 0.19, 0.74, '#f6f2e6', { p: [0, 0.53, 0] }, 26), cyl(0.2, 0.2, 0.03, '#22252c', { p: [0, 0.91, 0] }, 26), cyl(0.1, 0.1, 0.16, '#ffdf8a', { p: [0, 1.0, 0], m: 'glow' }), part(new THREE.ConeGeometry(0.15, 0.13, 20), '#22252c', { p: [0, 1.145, 0] }), ball(0.03, '#22252c', { p: [0, 1.22, 0] }), ring(0.19, 0.01, '#22252c', { r: UP, p: [0, 1.0, 0] }), box(0.1, 0.17, 0.03, '#22252c', { p: [0, 0.25, 0.18] }), box(0.05, 0.08, 0.02, '#27323c', { p: [0, 0.58, 0.155] })];
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; o.push(cyl(0.007, 0.007, 0.1, '#22252c', { p: [Math.cos(a) * 0.19, 0.96, Math.sin(a) * 0.19] })); if (i % 2) o.push(cyl(0.009, 0.009, 0.16, '#22252c', { p: [Math.cos(a) * 0.1, 1.0, Math.sin(a) * 0.1] })); }
    return o;
  },
  splitrock() {
    const rock = (x, z, r, h, c) => part(shaped(v => { const k = r * wobble(v, 3.4, 0.09); v.set(v.x * k, v.y * h, v.z * k); }, 10).toNonIndexed(), c, { p: [x, h * 0.55, z], m: 'flat' });
    return [...sea(0.76, 0.62), rock(-0.05, -0.05, 0.42, 0.36, '#6f655e'), rock(0.24, 0.05, 0.27, 0.3, '#7d7168'), rock(-0.34, 0.1, 0.25, 0.27, '#5f5751'), cyl(0.34, 0.36, 0.05, '#5f8b40', { p: [0, 0.54, -0.04] }), cyl(0.13, 0.17, 0.34, '#d9b36a', { p: [0.1, 0.72, 0] }, 8), cyl(0.18, 0.18, 0.03, '#22252c', { p: [0.1, 0.9, 0] }, 8), cyl(0.115, 0.115, 0.14, '#ffe9a8', { p: [0.1, 0.98, 0], m: 'glow' }, 8), part(new THREE.ConeGeometry(0.16, 0.12, 8), '#22252c', { p: [0.1, 1.11, 0] }), ball(0.025, '#22252c', { p: [0.1, 1.18, 0] }), box(0.2, 0.15, 0.17, '#d9b36a', { p: [-0.17, 0.63, -0.02] }), poly([[-0.13, 0], [0.13, 0], [0, 0.1]], 0.2, '#8c3326', { p: [-0.17, 0.705, -0.02], r: [0, Math.PI / 2, 0] }), box(0.05, 0.06, 0.02, '#27323c', { p: [-0.17, 0.64, 0.07] }), ...place(pine(0, 0, 0.42), -0.33, 0.44, -0.14), ...place(pine(0, 0, 0.34), 0.31, 0.38, -0.14)];
  },
  oredock({ ship = true } = {}) {
    const o = [...sea(0.92, 0.6)], c = '#7d4a3a', d = '#5b3a30'; for (let i = 0; i < 7; i++) { const x = -0.6 + i * 0.2; o.push(...[-0.26, -0.08].map(z => beam([x, 0, z], [x, 0.52, z], 0.03, d)), beam([x, 0.04, -0.26], [x, 0.5, -0.08], 0.018, d)); if (i < 6) o.push(box(0.15, 0.2, 0.28, c, { p: [x + 0.1, 0.6, -0.17] }), box(0.07, 0.24, 0.03, '#b0694e', { p: [x + 0.1, 0.44, 0.03], r: [-0.65, 0, 0] })); }
    o.push(box(1.32, 0.04, 0.34, d, { p: [0, 0.72, -0.17] })); for (let i = 0; i < 5; i++) o.push(box(0.17, 0.09, 0.13, ['#8c3326', '#33566b'][i % 2], { p: [-0.42 + i * 0.2, 0.79, -0.17] }), ball(0.07, '#6b2f28', { s: [1.1, 0.4, 0.8], p: [-0.42 + i * 0.2, 0.84, -0.17] }));
    return ship ? [...o, ...place(HARBOR.ship({ stand: 'none', L: 1.5, hatches: 7 }), 0.02, 0.02, 0.27, 0.78)] : o;
  },
  // A ship's bell on a plain stand, with 29 small marks.
  memorialbell() {
    const g = new THREE.LatheGeometry([[0, 0.5], [0.1, 0.49], [0.17, 0.42], [0.2, 0.25], [0.24, 0.1], [0.33, 0], [0.31, -0.01]].map(([x, y]) => new THREE.Vector2(x, y)), 36), o = [box(1.0, 0.09, 0.5, '#3d2a20', { p: [0, 0.03, 0] }), box(0.86, 0.05, 0.4, '#4d372a', { p: [0, 0.1, 0] }), box(0.08, 0.95, 0.12, '#3d2a20', { p: [-0.4, 0.56, 0] }), box(0.08, 0.95, 0.12, '#3d2a20', { p: [0.4, 0.56, 0] }), box(0.96, 0.08, 0.14, '#3d2a20', { p: [0, 1.05, 0] }), part(g, '#d9a848', { p: [0, 0.4, 0], m: 'brass' }), ring(0.05, 0.018, '#d9a848', { p: [0, 0.95, 0], m: 'metal' }), ball(0.05, '#8a6a30', { p: [0, 0.38, 0], m: 'metal' }), box(0.66, 0.1, 0.02, '#d9a848', { p: [0, 0.04, 0.255], m: 'metal' })];
    for (let i = 0; i < 29; i++) o.push(ball(0.0085, '#3d2a20', { s: [1, 1, 0.5], p: [-0.28 + i * 0.02, 0.04, 0.266] })); return o;
  },
  fleet() {
    const k = 0.62; return [...sea(1.02, 0.78), ...place(HARBOR.ship({ stand: 'none' }), 0.05, 0, 0.42, k), ...place(HARBOR.ship({ stand: 'none', hull: '#23272f', aft: true, boom: '#e8dcc0', stack: ['#2f6f9f', '#f4c14d'], L: 1.9 }), -0.05, 0, 0.12, k), ...place(HARBOR.ship({ stand: 'none', hull: '#5a6b76', silos: true, deck: '#6b7780', stack: ['#e0ae4c', '#23272f'] }), 0.12, 0, -0.17, k), ...place(HARBOR.ship({ stand: 'none', hull: '#8c3326', hatch: '#e6d3b0', L: 1.4 }), -0.1, 0, -0.45, k), ...place(HARBOR.tug({ stand: 'none' }), 0.76, 0, 0.16, 0.32, 0.4)];
  },
  // The harbor. The Shipyard adds the ships you built to it.
  harbor({ ships, tidy } = {}) {
    const o = [cyl(1, 1, 0.08, WATER, { s: [1.18, 1, 0.92], p: [0, -0.03, 0], m: 'satin' }, 56), cyl(1, 1, 0.1, WOOD, { s: [1.21, 1, 0.95], p: [0, -0.11, 0] }, 56), part(shaped(v => v.set(v.x * 0.86, Math.max(0, v.y) * 0.17, v.z * 0.24), 30), '#5f8b40', { p: [0, 0, -0.66] })];
    o.push(...place(pine(0, 0, 0.42), -0.6, 0.05, -0.68), ...place(pine(0, 0, 0.34), -0.44, 0.09, -0.74), ...place(pine(0, 0, 0.38), 0.62, 0.05, -0.68), ...place(HARBOR.canallight().filter((_, i) => i > 1), 0.92, 0, 0.14, 0.52), ...place(HARBOR.oredock({ ship: false }).filter((_, i) => i > 1), -0.12, 0, -0.38, 0.62));
    for (const [x, z, c] of [[-0.2, -0.68, '#c8372d'], [0.05, -0.72, '#f2b63c'], [0.3, -0.68, '#2f8f8a']]) o.push(box(0.15, 0.12, 0.13, c, { p: [x, 0.2, z] }), poly([[-0.09, 0], [0.09, 0], [0, 0.08]], 0.17, '#4a3a34', { p: [x, 0.26, z], r: [0, Math.PI / 2, 0] }));
    if (tidy) o.push(...place(HARBOR.ship({ stand: 'none' }), 0.0, 0, 0.12, 0.62), ...place(HARBOR.schooner().filter((_, i) => i < 5 || i > 6), -0.35, 0, 0.55, 0.42, 0.2), ...place(HARBOR.tug({ stand: 'none' }), 0.4, 0, 0.55, 0.36, -0.3));
    const spots = [[-0.02, -0.08], [-0.12, 0.19], [0.08, 0.46], [-0.05, 0.71]]; (ships ?? []).forEach((s, i) => o.push(...place(HARBOR.ship({ ...s, stand: 'none' }), spots[i][0], 0, spots[i][1], 0.6))); return o;
  },
};
