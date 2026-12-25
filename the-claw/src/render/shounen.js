// Model recipes for the Tournament Arc station: loud heroes, candy genies, demon kings, and fighters from the other bracket.
// Every character is our own design. Figures face +z and stand on y = 0.08.
import * as THREE from 'three';
import { V, part, ball, box, cyl, ring, pill } from './parts.js';
import { R, at, mark, EYES, MOUTHS, STACHE, FX, both, times, cone, rod, flat, star, curve, place, inked, stage } from './chibi.js';

const TAU = Math.PI * 2, UP = [Math.PI / 2, 0, 0], ALONG = [0, 0, Math.PI / 2], INK = '#2a1c26', WHITE = '#fffdf6', GOLD = '#ffcf3f', RED = '#ef4b55';
const plain = q => (q.m = 'plain', q), glow = q => (q.m = 'glow', q);
// ---- Faces: the eyes of people who have trained for this ----
const LOOK = {
  ...EYES,
  fierce: (s, c = '#2f7fc0') => [plain(flat([[s * 0.045, -0.075], [s * 0.2, -0.05], [s * 0.225, 0.075], [s * 0.05, 0.0]], 0.02, WHITE, { p: at(0, 0, -0.012) })), mark(0.034, c, at(s * 0.115, -0.026, 0.012), [0.85, 1.15, 0.4]), mark(0.016, INK, at(s * 0.112, -0.026, 0.026)), pill(0.018, 0.17, INK, { r: [0, 0, Math.PI / 2 + s * 0.42], p: at(s * 0.135, 0.052, 0.014), m: 'plain' })],
  evil: (s, c = '#ffdf3a') => [plain(flat([[s * 0.04, -0.05], [s * 0.19, -0.05], [s * 0.235, 0.075], [s * 0.05, 0.005]], 0.022, INK, { p: at(0, 0, -0.012) })), mark(0.024, c, at(s * 0.12, -0.016, 0.018)), pill(0.014, 0.15, INK, { r: [0, 0, Math.PI / 2 + s * 0.55], p: at(s * 0.14, 0.07, 0.014), m: 'plain' })],
  squint: s => [pill(0.014, 0.1, INK, { r: [0, 0, Math.PI / 2 + s * 0.12], p: at(s * 0.14, 0.0, 0.006), m: 'plain' })],
};
const TALK = {
  ...MOUTHS,
  yell: () => [plain(flat([[-0.1, 0.05], [0.1, 0.05], [0.075, -0.075], [-0.075, -0.075]], 0.02, INK, { p: at(0, -0.17, -0.002) })), plain(flat([[-0.082, 0.04], [0.082, 0.04], [0.078, 0.014], [-0.078, 0.014]], 0.022, WHITE, { p: at(0, -0.17, 0.006) })), mark(0.04, '#ff7f8c', at(0, -0.215, 0.012), [1.1, 0.55, 0.3])],
  grin: () => [plain(flat([[-0.11, 0.045], [0.12, 0.06], [0.07, -0.045], [-0.05, -0.05]], 0.02, INK, { p: at(0, -0.15, 0) })), plain(flat([[-0.092, 0.034], [0.1, 0.045], [0.062, -0.026], [-0.044, -0.03]], 0.022, WHITE, { p: at(0, -0.15, 0.006) }))],
  fangs: () => [...TALK.grin(), ...both(s => [plain(cone(0.018, 0.05, WHITE, { r: [Math.PI, 0, 0], p: at(s * 0.055, -0.175, 0.03) }, 6))])],
};
// Spikes: each one is [side, up, forward, length, width], pushed out from the skull in that direction.
const spikes = (c, list) => list.map(([x, y, z, L, w]) => { const d = V([x, y, z]).normalize(), q = cone(w, L, c, { s: [1, 1, 0.75] }, 7); q.geo.translate(0, L / 2, 0); q.geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V([0, 1, 0]), d)); q.geo.translate(d.x * 0.29, d.y * 0.29 + 0.03, d.z * 0.29 - 0.03); return q; });
const skull = c => ball(0.42, c, { s: [1, 0.97, 0.9], p: [0, 0.045, -0.075] });
const HAIR = {
  none: () => [],
  // Blown sideways, by weather nobody else feels.
  gale: c => [skull(c), ...spikes(c, [[0.5, 1, 0.25, 0.42, 0.16], [0.95, 0.75, 0.1, 0.5, 0.17], [1, 0.25, -0.2, 0.42, 0.15], [-0.15, 1, 0.35, 0.3, 0.14], [0.8, 0.9, -0.5, 0.45, 0.17], [-0.6, 0.8, 0.1, 0.24, 0.13], [0.35, 0.65, 0.85, 0.24, 0.1], [0.9, -0.2, -0.4, 0.3, 0.12]])],
  // Straight up. Gravity lost this one.
  blaze: c => [skull(c), ...spikes(c, [[0, 1, 0, 0.72, 0.2], [0.42, 1, 0, 0.58, 0.18], [-0.42, 1, 0, 0.58, 0.18], [0.85, 0.7, -0.1, 0.42, 0.15], [-0.85, 0.7, -0.1, 0.42, 0.15], [0.25, 1, -0.5, 0.52, 0.18], [-0.25, 1, -0.5, 0.52, 0.18], [0.16, 0.8, 0.75, 0.26, 0.09], [-0.2, 0.8, 0.7, 0.2, 0.08]])],
  // All of the above, and down to the floor.
  river: c => [...HAIR.blaze(c), ...times(5, i => { const q = cone(0.17, 1.15, c, { s: [1, 1, 0.6], r: [Math.PI, 0, 0] }, 7); q.geo.rotateZ((i - 2) * 0.17); q.geo.translate((i - 2) * 0.15, -0.36 - Math.abs(i - 2) * -0.05, -0.34); return q; })],
  sharp: c => [skull(c), ...spikes(c, [[0, 0.7, -1, 0.42, 0.18], [0.5, 0.6, -0.8, 0.38, 0.16], [-0.5, 0.6, -0.8, 0.38, 0.16], [0, 1, -0.3, 0.32, 0.17], [0, 0.1, -1, 0.36, 0.16]]), plain(flat([[-0.13, 0.05], [0, -0.09], [0.13, 0.05], [0, 0.12]], 0.03, c, { p: at(0, 0.2, 0.008) }))],
  topknot: c => [skull(c), cyl(0.05, 0.06, 0.09, RED, { p: [0, 0.45, -0.08] }), ...spikes(c, [[0, 1, -0.3, 0.42, 0.11], [0.35, 1, -0.4, 0.34, 0.1], [-0.35, 1, -0.4, 0.34, 0.1]]).map(q => (q.geo.translate(0, 0.2, 0.02), q))],
  // Soft serve, on a head.
  swirl: (c, c2) => [...times(5, i => part(new THREE.TorusGeometry(0.29 - i * 0.055, 0.105 - i * 0.013, 10, 24), i % 2 ? c2 : c, { r: UP, p: [i * 0.012, 0.25 + i * 0.105, -0.03] })), cone(0.07, 0.2, c, { r: [0, 0, -0.5], p: [0.1, 0.78, -0.03] })],
  long: c => [skull(c), ...both(s => [pill(0.12, 0.5, c, { p: [s * 0.36, -0.2, -0.05], r: [0, 0, s * 0.12] })]), pill(0.24, 0.45, c, { s: [1.3, 1, 0.6], p: [0, -0.25, -0.3] })],
};
const HORNS = {
  none: () => [],
  ram: c => both(s => times(9, i => { const a = i * 0.42 - 0.6, r = 0.21 - i * 0.012; return ball(0.095 - i * 0.0075, i % 2 ? c : '#8a7a68', { p: [s * (0.35 + i * 0.012), 0.12 + Math.cos(a) * r, -0.12 - Math.sin(a) * r * 0.9 + 0.05] }); })),
  bull: c => both(s => [rod([s * 0.3, 0.2, 0], [s * 0.54, 0.28, 0.04], 0.085, c, {}, 0.065), rod([s * 0.53, 0.27, 0.04], [s * 0.6, 0.56, 0.1], 0.066, c, {}, 0.008)]),
  nubs: c => both(s => [cone(0.055, 0.15, c, { r: [0, 0, -s * 0.35], p: [s * 0.2, 0.41, 0.05] })]),
  // Three of them, in a row, for authority.
  trident: c => [-1, 0, 1].map(i => cone(0.06, i ? 0.32 : 0.46, c, { r: [0.12, 0, -i * 0.4], p: [i * 0.2, i ? 0.46 : 0.55, 0.05] })),
};
const EXTRA = {
  points: skin => both(s => [flat([[0, 0.06], [s * 0.26, 0.15], [0, -0.07]], 0.05, skin, { p: [s * 0.36, -0.02, 0] })]),
  // The ends of a candy wrapper, where ears would go.
  wrapper: (skin, c) => both(s => [cone(0.17, 0.26, c, { r: [0, 0, s * Math.PI / 2], s: [1, 1, 0.55], p: [s * 0.5, 0, -0.02] }, 9), ring(0.055, 0.026, skin, { r: [0, Math.PI / 2, 0], p: [s * 0.385, 0, -0.02] })]),
  bear: skin => both(s => [ball(0.11, skin, { s: [1, 1, 0.6], p: [s * 0.29, 0.33, -0.02] })]),
  gills: (skin, c) => both(s => times(3, i => { const q = pill(0.026, 0.2, c, { p: [0, 0.13, 0] }), a = -s * (0.9 + i * 0.42); q.geo.rotateZ(a); q.geo.translate(s * 0.36, 0.08 - i * 0.06, -0.06); return [q, ...times(2, k => { const f = ball(0.036, c, { p: [0, 0.12 + k * 0.1, 0.03] }); f.geo.rotateZ(a); f.geo.translate(s * 0.36, 0.08 - i * 0.06, -0.06); return f; })]; })),
  scar: () => [plain(rod(at(0.13, -0.06, 0.012), at(0.25, -0.17, 0.012), 0.011, '#c9504a')), plain(rod(at(0.16, -0.14, 0.012), at(0.22, -0.09, 0.012), 0.009, '#c9504a'))],
  band: (skin, c) => [cyl(0.402, 0.402, 0.075, c, { s: [1.02, 1, 1.02], p: [0, 0.155, 0] }, 30), ...both(s => [flat([[0, 0], [s * 0.1, -0.3], [s * 0.2, -0.26], [0.03 * s, 0.03]], 0.025, c, { p: [s * 0.03, 0.14, -0.41] })])],
  specs: () => both(s => [part(new THREE.TorusGeometry(0.1, 0.016, 8, 22), INK, { p: at(s * 0.13, -0.01, 0.04), m: 'plain' })]),
  // Ear flaps down. It is only October.
  flaps: (skin, c) => [part(new THREE.SphereGeometry(0.44, 24, 10, 0, TAU, 0, Math.PI / 2), c, { s: [1, 0.85, 1], p: [0, 0.1, -0.02] }), box(0.5, 0.17, 0.06, WHITE, { p: [0, 0.23, 0.37], r: [-0.12, 0, 0] }), ...both(s => [box(0.07, 0.34, 0.22, WHITE, { p: [s * 0.42, -0.04, 0], r: [0, 0, -s * 0.12] })])],
};
// ---- Poses: the elbow and the hand, for the left arm on screen and then the right one ----
const POSE = {
  power: [[[-0.42, 0.62, 0.08], [-0.33, 0.45, 0.24]], [[0.42, 0.62, 0.08], [0.33, 0.45, 0.24]]],
  punch: [[[-0.4, 0.66, 0.0], [-0.3, 0.62, 0.22]], [[0.36, 0.8, 0.24], [0.24, 0.84, 0.56]]],
  charge: [[[-0.14, 0.62, 0.26], [0.16, 0.5, 0.4]], [[0.44, 0.62, 0.02], [0.36, 0.45, 0.3]]],
  sky: [[[-0.42, 0.62, 0.05], [-0.34, 0.44, 0.18]], [[0.4, 1.0, 0.0], [0.34, 1.36, 0.02]]],
  both: [[[-0.44, 1.0, 0.0], [-0.42, 1.36, 0.04]], [[0.44, 1.0, 0.0], [0.42, 1.36, 0.04]]],
  hips: [[[-0.46, 0.62, 0.0], [-0.24, 0.48, 0.12]], [[0.46, 0.62, 0.0], [0.24, 0.48, 0.12]]],
  folded: [[[-0.34, 0.6, 0.18], [0.1, 0.64, 0.29]], [[0.34, 0.6, 0.18], [-0.1, 0.7, 0.29]]],
  point: [[[-0.46, 0.62, 0.0], [-0.24, 0.48, 0.12]], [[0.36, 0.82, 0.18], [0.44, 0.95, 0.5]]],
  hold: [[[-0.42, 0.62, 0.05], [-0.34, 0.45, 0.2]], [[0.42, 0.64, 0.1], [0.4, 0.62, 0.32]]],
};
const PROP = {
  orb: c => [[0.27, 0.47, 0.42]].flatMap(p => [glow(ball(0.11, c, { p })), { ...ball(0.17, c, { p }), m: 'clear', hit: false }, ...times(5, i => glow(star(0.05, c, [p[0] + Math.cos(i * TAU / 5) * 0.23, p[1] + Math.sin(i * TAU / 5) * 0.21, p[2] + 0.02])))]),
  bigorb: c => [glow(ball(0.27, c, { p: [0, 1.95, 0] })), { ...ball(0.36, c, { p: [0, 1.95, 0] }), m: 'clear', hit: false }],
  rod: () => [rod([0.4, 0.3, 0.34], [0.46, 1.5, 0.3], 0.02, '#7a4a30', {}, 0.01), plain(rod([0.46, 1.5, 0.3], [0.62, 0.95, 0.34], 0.005, WHITE)), ball(0.1, '#9fc4d6', { s: [0.6, 1.25, 0.4], p: [0.62, 0.84, 0.34] }), flat([[0, 0], [0.07, -0.1], [-0.07, -0.1]], 0.03, '#9fc4d6', { p: [0.62, 0.74, 0.34] })],
  spear: () => [rod([0.4, 0.1, 0.33], [0.4, 1.4, 0.33], 0.026, '#4a3040'), flat([[-0.09, 0], [0.09, 0], [0, 0.32]], 0.04, '#d3dbe4', { p: [0.4, 1.4, 0.33] }), ball(0.06, RED, { p: [0.4, 1.37, 0.33] })],
  forms: () => [box(0.24, 0.3, 0.025, '#c98a5c', { r: [-0.35, 0, 0], p: [0.38, 0.72, 0.38] }), box(0.2, 0.25, 0.03, WHITE, { r: [-0.35, 0, 0], p: [0.38, 0.72, 0.384] }), ...times(4, i => plain(box(0.13, 0.014, 0.034, '#8b929c', { r: [-0.35, 0, 0], p: [0.38, 0.8 - i * 0.05, 0.353 + i * 0.019 + 0.002] })))],
  pop: (c, c2) => [rod([0.4, 0.4, 0.33], [0.46, 1.2, 0.33], 0.02, WHITE), cyl(0.2, 0.2, 0.07, c, { r: UP, p: [0.47, 1.34, 0.33] }), ...[0.055, 0.12].map(r => plain(ring(r, 0.018, c2, { p: [0.47, 1.34, 0.372] })))],
};
// Flames that stand around a fighter who is about to do something.
const aura = (c, k = 1) => times(13, i => { const a = i * TAU / 13, h = (0.75 + (i * 7 % 5) * 0.16) * k, q = cone(0.17 * k, h, c, { s: [1, 1, 0.45] }, 7); q.geo.rotateY(Math.PI / 2 - a); q.geo.translate(Math.cos(a) * 0.5 * k, h / 2 + 0.07, Math.sin(a) * 0.4 * k - 0.05); q.m = 'clear'; q.hit = false; return q; });

export function fighter({ skin = '#ffd2ad', eyes = 'fierce', eyeC, mouth = 'grin', stache, stacheC = WHITE, hair = 'none', hairC = INK, hair2 = hairC, horns = 'none', hornC = '#f0e2c4', extra = [], extraC = RED, blush, fx = [], coat = '#e8772e', trim = '#2f5f9a', pants = coat, boots = '#2f3a5a', belt = trim, open, bulk = 1, tall = 0, small = 1, legs = 'stand', pose = 'power', prop, propC = '#8fe0ff', cape, capeC, fur, belly, stripes, tail, spots, glowAura, ground = '#ffe08a', raw } = {}) {
  const o = [], y = 0.08, T = tall, cuff = belt; const up = list => { for (const q of list) q.geo.translate(0, T, 0); return list; };
  if (legs === 'smoke') o.push(...times(9, i => { const k = i / 8, r = 0.05 + k * 0.23; return part(new THREE.TorusGeometry(r * 0.62, r * 0.5, 10, 20), i % 2 ? pants : trim, { r: UP, p: [Math.sin(k * 5) * 0.14 * (1 - k), y + 0.05 + k * 0.36, 0] }); }));
  else if (legs === 'gown') o.push(cyl(0.16, 0.36, 0.42 + T, pants, { p: [0, y + 0.21 + T / 2, 0] }, 26), part(new THREE.TorusGeometry(0.35, 0.03, 8, 28), trim, { r: UP, p: [0, y + 0.03, 0] }));
  else o.push(...both(s => { const w = legs === 'low' ? 0.24 : 0.15; return [rod([s * 0.09, 0.44 + T, 0], [s * w, 0.2, 0.02], 0.1 * Math.sqrt(bulk), pants, {}, 0.115 * Math.sqrt(bulk)), cyl(0.085, 0.09, 0.12, boots, { p: [s * w, y + 0.1, 0.02] }), ball(0.1, boots, { s: [0.9, 0.62, 1.45], p: [s * w * 1.05, y + 0.06, 0.07] })]; }));
  // The chest is a wedge. A belly is a ball.
  if (belly) o.push(...up([ball(0.33 * bulk, open ? skin : coat, { s: [1.05, 0.98, 0.95], p: [0, 0.62, 0.02] }), ...(open ? both(s => [flat([[0, 0.26], [s * 0.16, 0.24], [s * 0.3, -0.02], [s * 0.2, -0.2], [s * 0.11, 0]], 0.05, coat, { r: [0, s * 0.62, 0], p: [s * 0.13, 0.64, 0.24 * bulk] })]) : []), ...(stripes ? times(3, i => part(new THREE.TorusGeometry(0.335 * bulk * Math.sqrt(1 - ((i - 1) * 0.5) ** 2), 0.03, 8, 32), stripes, { r: [Math.PI / 2 + 0.25, 0, 0], p: [0, 0.62 + (i - 1) * 0.16 * bulk, 0.02] })) : []), part(new THREE.TorusGeometry(0.255 * bulk, 0.045, 8, 28), belt, { r: UP, p: [0, 0.43, 0] })]));
  else o.push(...up([cyl(0.225 * bulk, 0.14 * Math.sqrt(bulk), 0.36, coat, { s: [1, 1, 0.78], p: [0, 0.64, 0] }, 22), ...both(s => [ball(0.105 * bulk, open ? skin : coat, { s: [1.05, 0.8, 0.6], p: [s * 0.095 * bulk, 0.73, 0.115 * bulk] })]), ...(open ? [flat([[-0.1, 0.12], [0.1, 0.12], [0.04, -0.16], [-0.04, -0.16]], 0.02, skin, { p: [0, 0.64, 0.145 * bulk] })] : both(s => [plain(rod([s * 0.11, 0.81, 0.13 * bulk], [0, 0.58, 0.155 * bulk], 0.02, trim))])), cyl(0.155 * Math.sqrt(bulk), 0.155 * Math.sqrt(bulk), 0.075, belt, { s: [1, 1, 0.85], p: [0, 0.465, 0] }, 22), ...both(s => [flat([[0, 0], [s * 0.05, -0.17], [s * 0.1, -0.15], [s * 0.035, 0.02]], 0.03, belt, { p: [0.05, 0.46, 0.15 * Math.sqrt(bulk)] })])]));
  for (const [i, s] of [[0, -1], [1, 1]]) { const [e, h] = POSE[pose][i], t = 0.068 * Math.sqrt(bulk) * (bulk > 1.2 ? 1.12 : 1); o.push(...up([ball(0.1 * Math.sqrt(bulk), open ? skin : coat, { p: [s * 0.225 * bulk, 0.79, 0] }), rod([s * 0.225 * bulk, 0.79, 0], e, t, skin, {}, t * 1.1), ball(t * 1.08, skin, { p: e }), rod(e, h, t * 1.05, skin, {}, t * 0.8), rod([e[0] + (h[0] - e[0]) * 0.55, e[1] + (h[1] - e[1]) * 0.55, e[2] + (h[2] - e[2]) * 0.55], [e[0] + (h[0] - e[0]) * 0.9, e[1] + (h[1] - e[1]) * 0.9, e[2] + (h[2] - e[2]) * 0.9], t * 1.16, cuff), ball(0.082 * Math.sqrt(bulk), skin, { p: h })])); }
  if (prop) o.push(...up(PROP[prop](propC, trim)));
  if (cape) { const g = new THREE.PlaneGeometry(1, 1, 16, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = 0.5 - p.getY(i); p.setXYZ(i, x * (0.55 * bulk + v * 0.5), 0.9 + T - v * (0.8 + T), -0.13 - v * 0.24 + Math.cos(x * 14) * 0.035 * v); } g.computeVertexNormals(); o.push(part(g, capeC, {}), ...up(both(s => [flat([[0, 0], [s * 0.2, 0.2], [s * 0.3, 0.02], [s * 0.12, -0.08]], 0.09, capeC, { p: [s * 0.13, 0.84, -0.09] })]))); }
  if (fur) o.push(...up(times(11, i => ball(0.085, fur, { p: [Math.cos(i * TAU / 11) * 0.25 * bulk, 0.86, Math.sin(i * TAU / 11) * 0.17] }))));
  if (tail) o.push(...up(times(8, i => ball(0.075 - i * 0.006, tail, { p: [0.05 + i * 0.075, 0.42 + Math.sin(i * 0.7) * 0.14, -0.18 - i * 0.03] }))));
  const face = [ball(R, skin, { s: [1, 0.92, 1] }), ...HAIR[hair](hairC, hair2), ...HORNS[horns](hornC), ...extra.flatMap(k => EXTRA[k](skin, extraC)), ...both(s => LOOK[eyes](s, eyeC)), ...(blush ? both(s => [mark(0.05, blush, at(s * 0.255, -0.12, -0.002), [1.2, 0.7, 0.3])]) : []), ...(spots ? [[-0.2, 0.2], [0.05, 0.28], [0.22, 0.17]].map(([a, b]) => mark(0.04, spots, at(a, b), [1, 1, 0.3])) : []), ...TALK[mouth](), ...(stache ? STACHE[stache](stacheC) : []), ...fx.flatMap(f => FX[f]())];
  o.push(...place(face, 0, 1.12 + T + (belly ? 0.05 : 0), 0.03, 0.8)); if (small !== 1) { for (const q of o) { q.geo.translate(0, -y, 0); q.geo.scale(small, small, small); q.geo.translate(0, y, 0); } }
  if (raw) return o; if (glowAura) o.push(...aura(glowAura, 1 + T * 0.5)); return inked([...o, ...stage(ground, 1.08)], 0.012);
}

// A hockey puck with a frozen star inside it.
const puck = (x, y, z, k = 1) => place([cyl(0.2, 0.2, 0.12, '#2b303a', { r: UP }, 30), glow(ring(0.165, 0.016, '#7fe0ff', { p: [0, 0, 0.06] })), glow(star(0.14, '#c8f4ff', [0, 0, 0.066], 6, 0.3))], x, y, z, k);
export const SHOUNEN = {
  fighter,
  // Six hockey pucks. Gather them all and a very large fish appears.
  pucks: () => inked([...puck(-0.42, 0.28, 0.1), ...puck(0, 0.28, 0.16), ...puck(0.42, 0.28, 0.1), ...puck(-0.21, 0.62, 0.04), ...puck(0.21, 0.62, 0.04), ...puck(0, 0.96, -0.02), ...stage('#8fd8ff', 1.75)]),
  // A very large walleye, straight up out of the ice. Tired of being asked for a boat.
  wishfish: () => {
    const C = new THREE.CatmullRomCurve3([[0.1, 0.1, -0.05], [0.16, 0.42, -0.08], [0.08, 0.8, -0.06], [-0.04, 1.12, 0.02], [-0.16, 1.36, 0.1]].map(p => V(p))), n = 13, o = [];
    for (let i = 0; i < n; i++) { const k = i / (n - 1), p = C.getPoint(k), r = 0.12 + Math.sin(Math.min(1, k * 1.25) * Math.PI * 0.68) * 0.21; o.push(ball(r, i % 3 ? '#c9962e' : '#7d6a2c', { s: [0.82, 1, 1], p: p.toArray() }), ball(r * 0.86, '#fff6dc', { s: [0.8, 1, 0.9], p: [p.x - 0.02, p.y - 0.02, p.z + r * 0.24] })); }
    // The tall spiny fin down the back, and the side fins.
    o.push(...times(6, i => { const p = C.getPoint(0.42 + i * 0.075); return cone(0.05, 0.3 - Math.abs(i - 2) * 0.03, '#7d6a2c', { s: [0.4, 1, 1.5], r: [-1.05, 0, 0], p: [p.x, p.y + 0.07, p.z - 0.38] }, 6); }));
    o.push(...both(s => flat([[0, 0.05], [s * 0.34, 0.16], [s * 0.3, -0.06], [0, -0.07]], 0.03, '#ef9a3a', { p: [0.06 + s * 0.25, 0.78, 0.08] })));
    // Head, open mouth, and the big glassy eyes a walleye is named for.
    o.push(...place([ball(0.27, '#c9962e', { s: [0.86, 1.2, 0.95] }), ball(0.2, '#fff6dc', { s: [0.86, 1.05, 0.7], p: [0, -0.04, 0.13] }), plain(ball(0.115, INK, { s: [1, 0.8, 0.5], p: [0, 0.05, 0.235] })), plain(ball(0.07, '#ff7f8c', { s: [1, 0.5, 0.4], p: [0, 0.01, 0.275] })), ...both(s => [ball(0.105, '#e8fbff', { p: [s * 0.18, 0.2, 0.1] }), glow(mark(0.05, '#7fe0ff', [s * 0.215, 0.215, 0.185])), mark(0.022, INK, [s * 0.225, 0.215, 0.212]), plain(cone(0.018, 0.06, WHITE, { r: [Math.PI, 0, 0], p: [s * 0.05, 0.115, 0.28] }, 6))])], -0.16, 1.42, 0.14, 1));
    o.push(cyl(0.34, 0.34, 0.03, '#2f7fb8', { p: [0.08, 0.095, -0.02] }, 30), ...times(9, i => { const a = i * TAU / 9; return ball(0.1, i % 2 ? '#e8f8ff' : '#c4ecff', { s: [1.3, 0.8, 1], p: [0.08 + Math.cos(a) * 0.38, 0.12, -0.02 + Math.sin(a) * 0.38] }); }), ...times(7, i => { const a = i * TAU / 7 + 0.3; return ball(0.035 + (i % 3) * 0.012, '#a8e4ff', { s: [1, 1.5, 1], p: [0.08 + Math.cos(a) * 0.44, 0.34 + (i % 3) * 0.13, Math.sin(a) * 0.36] }); }));
    return inked([...o, ...puck(-0.46, 0.2, 0.42, 0.5), ...puck(0.52, 0.2, 0.4, 0.5), ...puck(0.03, 0.2, 0.52, 0.5), ...stage('#8fd8ff', 1.5)]);
  },
  // It reads one number, and then it breaks.
  meter: () => inked([box(0.62, 0.7, 0.24, '#7fa08f', { p: [0, 0.5, 0] }), cyl(0.25, 0.25, 0.05, WHITE, { r: UP, p: [0, 0.6, 0.12] }, 30), ...times(7, i => { const a = Math.PI * (1.15 - i * 0.215); return plain(box(0.016, 0.05, 0.02, i > 4 ? RED : INK, { r: [0, 0, a - Math.PI / 2], p: [Math.cos(a) * 0.2, 0.57 + Math.sin(a) * 0.2, 0.15] })); }), rod([0, 0.56, 0.17], [0.23, 0.63, 0.17], 0.014, RED), ball(0.03, INK, { p: [0, 0.56, 0.17] }), ...both(s => [cyl(0.04, 0.04, 0.05, GOLD, { r: UP, p: [s * 0.18, 0.26, 0.13] }), rod([s * 0.2, 0.84, 0], [s * 0.32, 1.12, 0], 0.016, '#8b929c'), glow(ball(0.04, RED, { p: [s * 0.32, 1.14, 0] }))]), ...both(s => [curve([[s * 0.32, 0.7, 0.05], [s * 0.5, 0.78, 0.1], [s * 0.44, 0.92, 0.06], [s * 0.6, 0.98, 0.1]], 0.02, '#f2b63c')]), ...times(4, i => ball(0.07 + (i % 2) * 0.03, WHITE, { p: [-0.1 + i * 0.075, 0.95 + (i % 2) * 0.08, 0] })), ...stage('#cfe8a8')]),
  // Forty pounds each. Good to twenty below.
  mittens: () => inked([...both(s => place([ball(0.21, RED, { s: [0.9, 1.15, 0.6], p: [0, 0.32, 0] }), ball(0.09, RED, { s: [0.8, 1.35, 0.8], r: [0, 0, -s * 0.6], p: [-s * 0.2, 0.26, 0.02] }), cyl(0.15, 0.165, 0.13, WHITE, { p: [0, 0.1, 0] }), ...times(3, i => plain(star(0.05, WHITE, [(i - 1) * 0.1, 0.34 + (i % 2) * 0.05, 0.125], 6, 0.4))), box(0.17, 0.11, 0.05, '#6b7480', { p: [0, 0.2, 0.15] }), plain(box(0.09, 0.02, 0.055, WHITE, { p: [0, 0.2, 0.152] }))], s * 0.29, 0.1, 0, 1.05, -s * 0.15)), curve([[-0.29, 0.2, -0.14], [-0.2, 0.75, -0.1], [0.2, 0.75, -0.1], [0.29, 0.2, -0.14]], 0.02, GOLD), ...stage('#d8f0ff', 1.3)]),
  // Where it all gets settled, after nine episodes of standing still.
  ring: ({ pair = [] } = {}) => { const o = [box(2.1, 0.16, 1.3, '#e8dcc0', { p: [0, 0.02, 0] }), box(1.95, 0.02, 1.15, '#f6efdc', { p: [0, 0.11, 0] }), ...times(4, i => plain(box(0.012, 0.024, 1.15, '#cbbf9f', { p: [-0.6 + i * 0.4, 0.112, 0] }))), ...both(s => both(q => [box(0.14, 0.34, 0.14, RED, { p: [s * 1.02, 0.12, q * 0.62] }), ball(0.07, GOLD, { p: [s * 1.02, 0.34, q * 0.62] })])), ...times(3, i => ball(0.07 + i * 0.02, '#e6d9ba', { p: [-0.2 + i * 0.2, 0.13, 0.32 - (i % 2) * 0.1] }))]; pair.forEach((f, i) => { const s = i ? 1 : -1, l = fighter({ ...f, raw: true }); o.push(...place(l, s * 0.5, 0.07, -0.05, 0.72, -s * 0.85)); }); o.push(...both(s => [glow(star(0.17, s > 0 ? '#ffe36a' : '#8fe0ff', [s * 0.04, 0.75, 0.2], 8, 0.4))])); return inked(o, 0.01); },
  // Wild rice, one pinch of salt. Heals broken bones and most regrets.
  rice: () => inked([flat([[-0.36, 0], [0.36, 0], [0.4, 0.1], [0.08, 0.62], [-0.08, 0.62], [-0.4, 0.1]], 0.3, '#f7f0dc', { p: [0, 0.14, 0] }, 0.06), box(0.34, 0.24, 0.33, '#2f4a3a', { p: [0, 0.24, 0] }), ...times(22, i => { const a = i * 2.4, r = 0.09 + (i % 6) * 0.035; return plain(pill(0.013, 0.04, i % 3 ? '#4a2f22' : '#8a5a34', { r: [0, 0, a], p: [Math.cos(a) * r, 0.5 + Math.sin(a) * r * 0.5, 0.155] })); }), ...both(s => LOOK.happy(s).map(q => (q.geo.translate(0, 0, -R), q.geo.scale(0.6, 0.6, 0.6), q.geo.translate(0, 0.44, 0.17), q))), ...times(3, i => star(0.055, GOLD, [-0.4 + i * 0.42, 0.72 + (i % 2) * 0.12, 0.1])), ...stage('#cfe8a8')]),
};
