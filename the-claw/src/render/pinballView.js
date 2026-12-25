// Ragnarok & Roll: the cabinet, the table, and everything on it that moves or lights up.
// The physics works in flat table units. `field` holds the table: x is x, height is y, and up the table is -z.
import * as THREE from 'three';
import { plain, canvasTex, fitText, meshFor, MAT } from './materials.js';
import { fuse, live } from './fuse.js';
import { mergeParts } from './models.js';
import { part, ball, box, cyl } from './parts.js';
import { longship, serpentHead, shieldFace, RUNES } from './norse.js';
import { PINBALL as P } from '../data/pinball.js';
import { R, CX, LANE, WALLS, POSTS, BUMPERS, DROPS, HAMMERS, SERPENT, HALL, FLIPPERS, SLING, RAMP } from '../pinball/table.js';
const S = 0.38, Y0 = 7.4, TILT = 0.1, V3 = (x, y, z) => new THREE.Vector3(x, y, z), at = (x, y, h = 0) => V3(x, h, Y0 - y), mir = x => 2 * CX - x;
const COL = { gold: '#ffc845', red: '#ff5a45', blue: '#4fa8ff', green: '#4fe0a0', ice: '#bff0ff', violet: '#b98aff', orange: '#ff9a3c' };
const RAINBOW = ['#e4473a', '#f28c3a', '#f7d046', '#4fae5c', '#3f8fd6', '#7a4fb0'];
const mid = d => [(d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2], angle = d => Math.atan2(d.b[1] - d.a[1], d.b[0] - d.a[0]);

// Every light in the table: where it is, its size, its color, and its shape.
const LAMPS = [
  ...[-1.225, -0.175, 0.875].map((x, i) => ({ id: `lane${i}`, x, y: 12.0, r: 0.24, c: COL.gold })), ...DROPS.map((d, i) => { const [x, y] = mid(d); return { id: `drop${i}`, x: x + 0.42, y: y - 0.56, r: 0.16, c: COL.blue }; }), ...HAMMERS.map((d, i) => { const [x, y] = mid(d); return { id: `hammer${i}`, x: x - 0.4, y: y - 0.54, r: 0.16, c: COL.red }; }),
  ...[0, 1, 2].map(i => ({ id: 'orbitL', i, x: -4.45 - i * 0.33, y: 6.2 + i * 0.36, r: 0.15, c: COL.green })), ...[0, 1, 2].map(i => ({ id: 'orbitR', i, x: 3.65 + i * 0.33, y: 6.2 + i * 0.36, r: 0.15, c: COL.green })),
  ...[0, 1, 2].map(i => ({ id: 'ramp', i, x: 1.32 + i * 0.07, y: 5.3 + i * 0.46, r: 0.17, c: COL.violet })), ...[0, 1, 2].map(i => ({ id: 'hall', i, x: -2.02 - i * 0.12, y: 7.05 + i * 0.44, r: 0.16, c: COL.orange })),
  ...Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1.06 + i / 9 * 0.88); return { id: 'bite', i, x: SERPENT.x + Math.cos(a) * 1.02, y: SERPENT.y + Math.sin(a) * 1.02, r: 0.1, c: COL.green }; }),
  ...[2, 3, 4, 5, 6].map((n, i) => ({ id: 'bonus', i: n, x: CX + (i - 2) * 0.56, y: 3.55 + Math.abs(i - 2) * 0.12, r: 0.17, c: COL.gold })), { id: 'valkyrie', x: -5.58, y: 3.6, r: 0.2, c: COL.ice }, { id: 'valkyrie', x: 4.78, y: 3.6, r: 0.2, c: COL.ice }, { id: 'save', x: CX, y: 1.25, r: 0.3, c: COL.ice },
  ...[0, 1, 2, 3].map(i => ({ id: 'saga', i, x: CX + (i - 1.5) * 0.62, y: 4.5, r: 0.21, c: COL.orange })), { id: 'hot', x: CX, y: 5.35, r: 0.32, c: COL.red },
];

function paint(c, W, H) {
  const k = W / 12.4, X = x => (x + 6.2) * k, Y = y => (15.4 - y) * k, line = (pts, w, col, close) => { c.strokeStyle = col; c.lineWidth = w * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y))); if (close) c.closePath(); c.stroke(); }, disc = (x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(X(x), Y(y), r * k, 0, 7); c.fill(); };
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b1d57'); g.addColorStop(0.3, '#23437c'); g.addColorStop(0.55, '#1d5f7d'); g.addColorStop(0.8, '#17405c'); g.addColorStop(1, '#141d38'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // Northern lights, stars, and mountains at the far end.
  for (let i = 0; i < 4; i++) { const q = c.createLinearGradient(0, Y(15), 0, Y(9)); q.addColorStop(0, 'transparent'); q.addColorStop(0.5, ['rgba(80,230,170,.28)', 'rgba(170,110,255,.25)', 'rgba(80,190,255,.22)', 'rgba(255,120,190,.16)'][i]); q.addColorStop(1, 'transparent'); c.fillStyle = q; c.beginPath(); for (let x = 0; x <= 40; x++) c.lineTo(x / 40 * W, Y(13.6 - i * 0.6 + Math.sin(x * 0.3 + i * 2) * 0.7)); for (let x = 40; x >= 0; x--) c.lineTo(x / 40 * W, Y(11.2 - i * 0.6 + Math.sin(x * 0.3 + i * 2 + 0.6) * 0.7)); c.fill(); }
  let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) disc(-6 + r() * 12, 9.4 + r() * 5.8, 0.02 + r() * 0.035, 'rgba(255,255,255,.75)');
  for (const [base, h, col] of [[8.9, 1.5, '#274a78'], [8.5, 1.0, '#1f5a78']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, Y(base - 1)); for (let i = 0; i <= 14; i++) c.lineTo(i / 14 * W, Y(base + (i % 2 ? h : h * 0.25) * (0.6 + 0.4 * Math.sin(i * 2.3)))); c.lineTo(W, Y(base - 1)); c.fill(); }
  // Waves.
  for (let y = 0; y < 15; y++) line(Array.from({ length: 50 }, (_, i) => [-6.2 + i * 0.253, 7.7 - y * 0.55 + Math.sin(i * 0.8 + y * 1.7) * 0.09]), 0.045, `rgba(160,225,240,${0.2 - y * 0.008})`);
  // The serpent in the water, as a knot around the middle.
  const knot = Array.from({ length: 81 }, (_, i) => { const a = i / 80 * Math.PI * 2, q = 2.05 + Math.sin(a * 6) * 0.2; return [CX + Math.cos(a) * q * 1.28, 4.75 + Math.sin(a) * q * 0.82]; }); line(knot, 0.4, '#0e2b3d'); line(knot, 0.3, '#2f9a6f'); line(knot, 0.07, '#bfe6a0');
  // A ship under sail.
  const sx = CX, sy = 4.35; c.fillStyle = '#6b3f26'; c.beginPath(); c.moveTo(X(sx - 1.15), Y(sy + 0.42)); c.quadraticCurveTo(X(sx), Y(sy - 0.75), X(sx + 1.15), Y(sy + 0.42)); c.quadraticCurveTo(X(sx), Y(sy - 0.1), X(sx - 1.15), Y(sy + 0.42)); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#f1e4c4' : '#c8372d'; c.fillRect(X(sx - 0.72 + i * 0.24), Y(sy + 1.5), 0.245 * k, 1.05 * k); } line([[sx, sy - 0.1], [sx, sy + 1.7]], 0.07, '#3a261c');
  // Rays under the shields, and rings where things stand.
  for (const b of BUMPERS) { disc(b.x, b.y, 1.0, 'rgba(255,200,69,.22)'); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line([[b.x + Math.cos(a) * 0.72, b.y + Math.sin(a) * 0.72], [b.x + Math.cos(a) * 0.98, b.y + Math.sin(a) * 0.98]], 0.06, 'rgba(255,200,69,.7)'); } } disc(SERPENT.x, SERPENT.y, 0.86, 'rgba(12,40,50,.6)');
  // Sockets for the lights.
  for (const l of LAMPS) { disc(l.x, l.y, l.r + 0.07, 'rgba(8,10,26,.85)'); }
  const word = (t, x, y, size, col, rot = 0) => { c.save(); c.translate(X(x), Y(y)); c.rotate(rot); c.fillStyle = col; c.textAlign = 'center'; c.font = `700 ${size * k}px Rubik`; c.fillText(t, 0, 0); c.restore(); };
  word('RAINBOW', 1.45, 4.72, 0.26, '#d9c4ff'); word('ORBIT', -4.12, 5.98, 0.24, '#bff5dc', -0.8); word('ORBIT', 3.32, 5.98, 0.24, '#bff5dc', 0.8); word('MEAD HALL', -1.95, 6.55, 0.23, '#ffd9ae'); word('VALKYRIE', -5.38, 3.05, 0.14, '#dff7ff'); word('VALKYRIE', 4.58, 3.05, 0.14, '#dff7ff'); word('BONUS', CX, 2.66, 0.2, '#ffe6a6'); word('2X', CX, 5.96, 0.26, '#ffc9bd');
  [2, 3, 4, 5, 6].forEach((n, i) => word(`${n}`, CX + (i - 2) * 0.56, 3.98 + Math.abs(i - 2) * 0.12, 0.2, '#ffe6a6'));
}
// A low wall that follows a list of points.
function fence(pts, h, w, color, o = {}) { const out = []; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay); out.push(box(L + w * 0.6, h, w, color, { r: [0, Math.atan2(by - ay, bx - ax), 0], p: [(ax + bx) / 2, h / 2 + (o.lift ?? 0), Y0 - (ay + by) / 2], m: o.m })); } return out; }
const runeTex = (l, bg, ink) => canvasTex(64, 64, (c, w) => { c.fillStyle = bg; c.fillRect(0, 0, w, w); c.strokeStyle = ink; c.lineWidth = 8; c.lineCap = 'round'; for (const [a, b, d, e] of RUNES[l]) { c.beginPath(); c.moveTo(14 + a * 58, 54 - b * 44); c.lineTo(14 + d * 58, 54 - e * 44); c.stroke(); } });

export class PinballView {
  constructor(world, rules) {
    this.w = world; this.rules = rules; const r = this.root = new THREE.Group(), W = 5.1, D = 6.5, wood = plain('#4b2f6b', { roughness: 0.55 }), dark = plain('#241a3a'), gold = plain('#e8b23d', { roughness: 0.3, metalness: 0.4 }), red = plain('#a8352d', { roughness: 0.5 });
    const add = (w, h, d, m, x, y, z, rx = 0) => { const q = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); q.position.set(x, y, z); q.rotation.x = rx; q.castShadow = q.receiveShadow = true; r.add(q); return q; };
    // The cabinet: legs, a painted box, and a tall back with the sign.
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(0.34, 2.3, 0.34, gold, x * (W / 2 - 0.2), 1.15, z * (D / 2 - 0.35)); add(W, 1.25, D, wood, 0, 2.42, 0, TILT); add(W + 0.04, 0.14, D + 0.04, gold, 0, 2.05, 0);
    for (const x of [-1, 1]) add(0.18, 0.62, D + 0.1, red, x * (W / 2 - 0.02), 3.42, 0, TILT); add(W + 0.14, 0.5, 0.2, gold, 0, 3.05, D / 2 + 0.02); add(W, 0.9, 0.3, wood, 0, 3.75, -D / 2 + 0.1);
    add(W + 0.2, 3.5, 0.9, wood, 0, 5.75, -D / 2 + 0.05); add(W + 0.34, 0.2, 1.05, gold, 0, 7.5, -D / 2 + 0.05); add(W + 0.34, 0.2, 1.05, gold, 0, 4.05, -D / 2 + 0.05); add(1.9, 0.18, 0.8, dark, 0, 7.66, -D / 2 + 0.05);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.2, 3.1), new THREE.MeshBasicMaterial({ map: canvasTex(980, 620, (c, w, h) => this.poster(c, w, h)) })); glass.position.set(0, 5.78, -D / 2 + 0.52); r.add(glass);
    const side = longship(); const ship = meshFor(mergeParts(side), 1.35); ship.position.set(0, 7.68, -D / 2 + 0.05); r.add(ship); live(ship); this.ship = ship;
    const f = this.field = live(new THREE.Group()); f.scale.setScalar(S); f.position.set(0, 3.22, 0.1); f.rotation.x = TILT; r.add(f);
    // The painted floor, and everything that stands still.
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(12.4, 16.4).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: canvasTex(1024, 1354, (c, w, h) => paint(c, w, h)), roughness: 0.42, metalness: 0.05 })); floor.material.map.anisotropy = 8; floor.position.z = Y0 - 7.2; floor.receiveShadow = true; f.add(floor);
    const still = [], W0 = '#5a3a24', TOP = '#e8b23d', wall = (id, h = 0.5, w = 0.14, c = W0, m) => { const { pts } = WALLS.find(q => q.id === id); still.push(...fence(pts, h, w, c), ...fence(pts, 0.07, w * 1.25, TOP, { lift: h, m: m ?? 'metal' })); };
    const outer = (pts, dx) => pts.map(([x, y]) => { const a = Math.atan2(y - 9, x), up = y >= 9; return up ? [x + Math.cos(a) * dx, y + Math.sin(a) * dx] : [x + Math.sign(x) * dx, y]; }); still.push(...fence(outer(WALLS[0].pts, 0.12), 0.75, 0.24, '#6b2f3a'), ...fence(outer(WALLS[0].pts, 0.12), 0.08, 0.28, TOP, { lift: 0.75, m: 'metal' }), ...fence([[-6.12, 6.9], [-6.12, -0.6]], 0.75, 0.24, '#6b2f3a'), ...fence([[-6.12, 6.9], [-6.12, -0.6]], 0.08, 0.28, TOP, { lift: 0.75, m: 'metal' }), ...fence([[6.12, 0.4], [6.12, -0.6]], 0.75, 0.24, '#6b2f3a'));
    for (const id of ['wedgeL', 'wedgeR', 'divider', 'guideL', 'guideR', 'bankL', 'bankR', 'inlaneL', 'inlaneR']) wall(id); still.push(...fence(WALLS.find(q => q.id === 'gate').pts, 0.34, 0.06, '#c9d0d8', { lift: 0.12, m: 'metal' }), ...fence(WALLS.find(q => q.id === 'gateTop').pts, 0.34, 0.06, '#c9d0d8', { lift: 0.12, m: 'metal' }));
    for (const p of POSTS) { const L = Math.hypot(p.a[0] - p.b[0], p.a[1] - p.b[1]); still.push(L ? box(0.2, 0.55, L + 0.2, RED2, { p: [p.a[0], 0.28, Y0 - (p.a[1] + p.b[1]) / 2] }) : cyl(0.13, 0.13, 0.55, RED2, { p: [p.a[0], 0.28, Y0 - p.a[1]] }), cyl(0.1, 0.1, 0.1, TOP, { p: [p.a[0], 0.6, Y0 - (p.a[1] + p.b[1]) / 2], m: 'metal' })); }
    // Slings: a block with a rubber band.
    for (const s of [1, -1]) { const pts = SLING.map(([x, y]) => [s > 0 ? x : mir(x), y]), sh = new THREE.Shape(); pts.forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y)); still.push(part(new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: false }).rotateX(-Math.PI / 2), '#8a2f3a', { p: [0, 0, Y0] }), ...fence([...pts, pts[0]], 0.12, 0.12, '#fff0cf', { lift: 0.2 }), ...pts.map(([x, y]) => cyl(0.12, 0.12, 0.56, TOP, { p: [x, 0.28, Y0 - y], m: 'metal' }))); }
    // The mead hall, with its door toward you.
    const hx = -2.55, hy = 9.3; still.push(box(1.35, 0.55, 0.12, WOOD2, { p: [hx, 0.3, Y0 - hy - 0.42], r: [0, -0.35, 0] }), ...[-1, 1].flatMap(s => [box(0.12, 0.62, 0.95, WOOD2, { p: [hx + s * 0.64, 0.31, Y0 - hy + 0.02 + s * 0.06] }), box(0.98, 0.08, 1.25, s > 0 ? '#7a4a2c' : '#8a5a34', { r: [0, 0, s * -0.72], p: [hx + s * 0.36, 0.98, Y0 - hy] }), box(0.06, 0.62, 0.06, TOP, { r: [0, 0, s * 0.72], p: [hx + s * 0.14, 1.42, Y0 - hy + 0.62], m: 'metal' })]), ball(0.3, '#0c0a14', { s: [1.15, 0.05, 1.15], p: [HALL.x, 0.02, Y0 - HALL.y] }));
    // The apron covers the drain, and the ball rests at the bottom of the lane.
    still.push(box(11.3, 0.12, 1.55, '#3b2560', { p: [-0.45, 0.72, Y0 + 0.05], r: [0.12, 0, 0] }), box(11.3, 0.05, 0.1, TOP, { p: [-0.45, 0.82, Y0 - 0.74], m: 'metal' }), ...[-3.2, 2.4].flatMap(x => shieldFace(0.42, '#c8372d', '#f1e4c4', 0, 0.08).map(q => { q.geo.rotateX(0.12); q.geo.translate(x, 0.84, Y0 + 0.05); return q; })));
    const fixed = meshFor(mergeParts(still)); f.add(fixed);
    this.#ramp(f);
    // Shields on springs.
    this.shields = BUMPERS.map((b, i) => { const g = new THREE.Group(), cs = [['#c8372d', '#f1e4c4'], ['#2f62a8', '#f2c23c'], ['#2f8a5f', '#f1e4c4']][i], top = meshFor(mergeParts([...shieldFace(0.68, ...cs, 0, 0.16)])); top.position.y = 0.78; g.add(meshFor(mergeParts([cyl(0.5, 0.58, 0.7, '#3a2a55', { p: [0, 0.35, 0] })])), top); const ringM = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 8, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#7a5a20' })); ringM.position.y = 0.42; g.add(ringM); g.position.copy(at(b.x, b.y)); f.add(g); return { g, top, ringM, hit: 0, spin: 0 }; });
    // Rune targets.
    const target = (d, l, w, bg, ink) => { const [x, y] = mid(d), a = angle(d), m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.62, 0.14), [bg, bg, bg, bg, null, null].map(c => plain(c ?? bg))); const face = plain('#ffffff', { map: runeTex(l, bg, ink), emissive: '#ffffff', emissiveIntensity: 0.25 }); face.emissiveMap = face.map; m.material[4] = face; m.position.copy(at(x, y, 0.32)); m.rotation.y = a; m.castShadow = true; f.add(m); return { m, hit: 0, y: 0.32 }; };
    this.drops = DROPS.map((d, i) => target(d, 'ODIN'[i], 0.42, '#f1e4c4', '#2f4f8f')); this.hammers = HAMMERS.map((d, i) => target(d, 'THOR'[i], 0.36, '#ffc845', '#8c1f2f'));
    // The World Serpent.
    const head = this.head = new THREE.Group(), hm = meshFor(mergeParts(serpentHead()), 1.1); head.add(hm); head.position.copy(at(SERPENT.x, SERPENT.y, 0)); f.add(head); this.bite = 0;
    const hump = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.2, 10, 22, Math.PI), plain('#2f9a6f')); hump.position.copy(at(-0.62, 8.55, 0.42)); hump.scale.set(1, 0.9, 1); hump.rotation.y = 0.25; hump.castShadow = true; f.add(hump);
    // Flippers: gold with a red rubber edge.
    this.flips = FLIPPERS.map(q => { const g = new THREE.Group(), bar = (k, h, y, c, m) => { const sh = new THREE.Shape(), a = Math.asin((q.r0 - q.r1) / q.len), r0 = q.r0 * k, r1 = q.r1 * k; sh.absarc(0, 0, r0, Math.PI / 2 - a, Math.PI * 1.5 + a, false); sh.absarc(q.len, 0, r1, -Math.PI / 2 + a, Math.PI / 2 - a, false); return part(new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false, curveSegments: 10 }).rotateX(-Math.PI / 2), c, { p: [0, y, 0], m }); }; const m = meshFor(mergeParts([bar(1, 0.3, 0.1, '#c8372d'), bar(0.78, 0.42, 0.07, '#ffd76a', 'satin'), cyl(0.12, 0.12, 0.56, '#f4eedd', { p: [0, 0.28, 0], m: 'metal' })])); if (q.side < 0) m.scale.x = -1; if (q.side < 0) for (const c of m.children) { c.material = c.material.clone(); c.material.side = THREE.DoubleSide; } g.add(m); g.position.copy(at(q.x, q.y)); f.add(g); return g; });
    const bm = new THREE.MeshStandardMaterial({ color: '#eef3f8', metalness: 1, roughness: 0.12, envMapIntensity: 3.4, emissive: '#5a6470' }); this.balls = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 16), bm); m.castShadow = true; m.visible = false; f.add(m); return m; });
    this.trail = new THREE.InstancedMesh(new THREE.SphereGeometry(R * 0.8, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.3, depthWrite: false }), 40); this.trail.frustumCulled = false; f.add(this.trail); this.path = [];
    this.rod = meshFor(mergeParts([cyl(0.2, 0.2, 0.16, '#c8372d', { r: [Math.PI / 2, 0, 0], p: [0, 0, 0] }), cyl(0.07, 0.07, 1.7, '#c9d0d8', { r: [Math.PI / 2, 0, 0], p: [0, 0, 0.9], m: 'metal' }), ball(0.2, '#ffc845', { p: [0, 0, 1.8], m: 'metal' })])); f.add(this.rod);
    // Lights, all in one draw.
    const n = LAMPS.length; this.lamps = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial(), n); const M = new THREE.Matrix4(), c = new THREE.Color(); LAMPS.forEach((l, i) => { M.makeScale(l.r, 1, l.r).setPosition(at(l.x, l.y, 0.015)); this.lamps.setMatrixAt(i, M); this.lamps.setColorAt(i, c.set(l.c)); }); this.lamps.frustumCulled = false; f.add(this.lamps); this.base = LAMPS.map(l => new THREE.Color(l.c)); this.flash = {};
    this.bits = []; this.sparks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.13, 0.13, 0.13), new THREE.MeshBasicMaterial(), 150); this.sparks.frustumCulled = false; this.sparks.count = 0; f.add(this.sparks);
    fuse(r); this.lamp = { color: '#ffd9a0', power: 16, reach: 9, x: 0, y: 6.4, z: 0.6 }; this.glow = 0; this.shake = 0; this.cams = new Map();
  }
  poster(c, w, h) {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b1450'); g.addColorStop(0.55, '#8a2f5f'); g.addColorStop(0.8, '#f08a4a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(w / 2, h * 0.72, 150, 0, 7); c.fill(); c.fillStyle = '#16304a'; c.beginPath(); c.moveTo(0, h * 0.78); for (let i = 0; i <= 40; i++) c.lineTo(i / 40 * w, h * 0.78 + Math.sin(i * 0.9) * 9); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    c.strokeStyle = '#2f9a6f'; c.lineWidth = 34; c.lineCap = 'round'; for (const x of [90, 250, 730, 890]) { c.beginPath(); c.arc(x, h * 0.82, 62, Math.PI, 0); c.stroke(); } c.textAlign = 'center'; c.lineJoin = 'round';
    for (const [t, y, s] of [['Ragnarok', 220, 190], ['& Roll', 370, 150]]) { c.font = `${s}px Shrikhand`; c.strokeStyle = '#241a3a'; c.lineWidth = 26; c.strokeText(t, w / 2, y); c.fillStyle = y > 300 ? '#ffd98a' : '#fff0cf'; c.fillText(t, w / 2, y); }
  }
  // A clear ribbon in six colors, with gold rails.
  #ramp(f) {
    const { pts } = RAMP, N = pts.length, half = 0.5, pos = [], col = [], idx = [], c = new THREE.Color(), L = [], Q = []; for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, [x, y, z] = pts[i]; L.push(at(x + nx * half, y + ny * half, z + 0.26)); Q.push(at(x - nx * half, y - ny * half, z + 0.26));
      for (let k = 0; k < 6; k++) for (const e of [k, k + 1]) { const t = half - e / 6 * half * 2, v = at(x + nx * t, y + ny * t, z + 0.03); pos.push(v.x, v.y, v.z); c.set(RAINBOW[k]); col.push(c.r, c.g, c.b); } if (i) for (let k = 0; k < 6; k++) { const o = (i - 1) * 12 + k * 2, p = i * 12 + k * 2; idx.push(o, p, o + 1, o + 1, p, p + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); const m = this.rainbow = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 2; f.add(m);
    const rails = [L, Q].map(p => part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 60, 0.05, 6), '#ffd76a', { m: 'metal' })); for (const i of [30, 48, 64]) if (pts[i]) rails.push(cyl(0.045, 0.045, pts[i][2], '#c9d0d8', { p: [pts[i][0] + 0.45, pts[i][2] / 2, Y0 - pts[i][1]], m: 'metal' })); f.add(meshFor(mergeParts(rails)));
  }
  // Where to stand so the whole table fits the free part of the screen, whatever its shape.
  camera(aspect, box) {
    const key = `${aspect.toFixed(3)}|${Object.values(box).map(v => v.toFixed(2))}`; if (this.cams.has(key)) return this.cams.get(key); this.root.updateMatrixWorld(true); const wide = aspect > 1, el = wide ? 0.98 : 1.12, dir = V3(0, Math.sin(el), Math.cos(el)), cam = new THREE.PerspectiveCamera(38, aspect, 0.1, 100), look = V3(0, 0, 0), pts = [[-6.3, 0.1], [6.3, 0.1], [-6.3, 9], [6.3, 9], [-4.4, 14], [4.4, 14], [0, 15.3]].flatMap(([x, y]) => [this.field.localToWorld(at(x, y, 0)), this.field.localToWorld(at(x, y, 0.8))]).map(p => p.sub(this.root.position)); look.copy(pts[4]).add(pts[6]).multiplyScalar(0.5); let d = 12;
    for (let k = 0; k < 40; k++) { cam.position.copy(look).addScaledVector(dir, d); cam.lookAt(look); cam.updateMatrixWorld(true); cam.updateProjectionMatrix(); const q = pts.map(p => p.clone().project(cam)), x0 = Math.min(...q.map(p => p.x)), x1 = Math.max(...q.map(p => p.x)), y0 = Math.min(...q.map(p => p.y)), y1 = Math.max(...q.map(p => p.y)), grow = Math.max((x1 - x0) / (box.x1 - box.x0), (y1 - y0) / (box.y1 - box.y0)); d *= 1 + (grow - 1) * 0.7; const h = Math.tan(19 * Math.PI / 180) * d, ex = (x0 + x1 - box.x0 - box.x1) / 2, ey = (y0 + y1 - box.y0 - box.y1) / 2, up = V3(0, 1, 0).applyQuaternion(cam.quaternion); look.x += ex * h * aspect * 0.8; look.addScaledVector(up, ey * h * 0.8); }
    const out = { pos: look.clone().addScaledVector(dir, d), look }; this.cams.set(key, out); return out;
  }
  world(x, y, h = 0.5) { return this.field.localToWorld(at(x, y, h)); }
  burst(x, y, n, colors, speed = 5, h = 0.6) { for (let i = 0; i < n && this.bits.length < 150; i++) { const a = Math.random() * 6.3, v = speed * (0.4 + Math.random()); this.bits.push({ p: at(x, y, h), v: V3(Math.cos(a) * v, 2 + Math.random() * speed, Math.sin(a) * v), t: 0.5 + Math.random() * 0.45, c: new THREE.Color(colors[i % colors.length]) }); } }
  // Lights a lamp, or a whole family of them, for a moment.
  zap(id, t = 0.5) { this.flash[id] = t; }
  // What each note looks like.
  react(n) {
    const g = COL; if (n.type === 'bumper') { const s = this.shields[n.i]; s.hit = 1; s.spin += 9; this.burst(n.x, n.y, 7, [g.gold, '#ffffff'], 5); this.glow = Math.max(this.glow, 0.35); } else if (n.type === 'sling') this.burst(n.x, n.y, 4, ['#fff0cf', g.red], 3.5);
    else if (n.type === 'drop') { this.burst(n.x, n.y, 9, [g.blue, '#f1e4c4'], 4.5); this.zap(`drop${n.i}`); } else if (n.type === 'hammer') { this.hammers[n.i].hit = 1; this.burst(n.x, n.y, 8, [g.gold, g.red], 4.5); this.zap(`hammer${n.i}`); } else if (n.type === 'serpent') { this.bite = 1; this.burst(n.x, n.y, 9, [g.green, '#d9e8a0'], 5); this.zap('bite', 0.4); this.shake = Math.max(this.shake, 0.25); }
    else if (n.type === 'nose') this.bite = 0.3; else if (n.type === 'lane') { this.zap(`lane${n.i}`); this.burst(n.x, n.y, 5, [g.gold], 3); } else if (n.type === 'ramp') { this.arc = 1.6; this.burst(n.x, n.y, 24, RAINBOW, 6, 1.6); this.glow = 0.7; } else if (n.type === 'orbit') { this.zap('orbitL', 1); this.zap('orbitR', 1); this.burst(n.x, n.y, 16, [g.green, '#ffffff'], 6); this.glow = 0.6; } else if (n.type === 'hall') { this.zap('hall', 1.2); this.burst(HALL.x, HALL.y, 14, [g.orange, g.gold], 4, 1.3); }
    else if (['drops', 'hammers', 'lanes', 'skill', 'sagaWon'].includes(n.type)) { this.zap('all', 0.9); this.burst(n.x, n.y, 30, [g.gold, g.red, g.blue, g.green], 7); this.glow = 1; this.shake = Math.max(this.shake, 0.4); } else if (['ragnarok', 'jackpot', 'super', 'valhalla'].includes(n.type)) { this.zap('all', n.type === 'jackpot' ? 1.2 : 2.4); for (const [x, y] of [[-3, 5], [2.4, 5], [CX, 9], [-3, 11], [2, 11]]) this.burst(x, y, n.type === 'jackpot' ? 10 : 24, [...RAINBOW, '#ffffff'], 9); this.glow = 1.6; this.shake = n.type === 'jackpot' ? 0.6 : 1; } else if (n.type === 'nudge') this.shake = 0.7; else if (n.type === 'tilt') this.shake = 1; else if (n.type === 'saved' || n.type === 'valkyrie') this.zap('save', 1.5);
  }
  // How bright each light is right now, from 0 to 1.
  lit(l, t) {
    const q = this.rules, blink = Math.sin(t * 9) > 0 ? 1 : 0.12, chase = Math.floor(t * 7) % 3 === (l.i ?? 0) ? 1 : 0.18, saga = q.saga?.def.light, fast = (this.flash[l.id] ?? 0) > 0 || (this.flash.all ?? 0) > 0; if (fast) return Math.sin(t * 38 + (l.x + l.y) * 2) > 0 ? 1 : 0.1;
    if (q.over) return 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.4 - l.y * 0.7)); if (q.tilted) return 0.02; const id = l.id, jack = q.battle && q.jackpots < P.jackpots;
    if (id.startsWith('lane')) { const i = +id[4]; return q.fresh && i === q.skill ? blink : q.lanes[i] ? 1 : 0.1; } if (id.startsWith('drop')) return q.drops[+id[4]] ? 1 : saga === 'runes' ? blink : 0.12; if (id.startsWith('hammer')) return q.hammers[+id[6]] ? 1 : saga === 'runes' ? blink : 0.12;
    if (id === 'orbitL' || id === 'orbitR') return saga === 'orbit' || jack ? chase : q.combo ? chase * 0.6 : 0.12; if (id === 'ramp') return saga === 'ramp' || jack ? chase : q.combo ? chase * 0.6 : 0.12; if (id === 'hall') return q.saga ? 0.15 : chase; if (id === 'bite') return q.battle ? (q.jackpots >= P.jackpots ? blink : 0.12) : l.i < Math.round(q.bites / q.need * 10) ? 1 : 0.1;
    if (id === 'bonus') return q.bonusX >= l.i ? 1 : 0.1; if (id === 'valkyrie') return q.valkyrie ? 1 : 0.06; if (id === 'save') return q.saveT > 0 ? (q.saveT > 3 ? 1 : blink) : 0.05; if (id === 'saga') { const s = P.sagas[l.i].id; return q.saga?.def.id === s ? blink : q.done.includes(s) ? 1 : 0.1; } if (id === 'hot') return q.hot > 0 ? (q.hot > 4 ? 1 : blink) : 0.06; return 0.1;
  }
  sync(t, dt = 1 / 60) {
    const w = this.w, M = new THREE.Matrix4(), c = new THREE.Color(); this.flips.forEach((g, i) => { const q = w.flippers[i]; g.rotation.y = q.a * q.side; });
    this.balls.forEach((m, i) => { const b = w.balls[i]; m.visible = !!b && !b.held; if (b) { m.position.copy(at(b.x, b.y, R + (b.rail != null ? (b.z ?? 0) + 0.05 : 0))); m.rotation.x += b.vy * dt; } });
    this.path.push(...w.balls.filter(b => !b.held && Math.hypot(b.vx, b.vy) > 9).map(b => at(b.x, b.y, R + (b.rail != null ? b.z : 0)))); while (this.path.length > 9 * Math.max(1, w.balls.length)) this.path.shift(); if (!w.balls.length || !w.balls.some(b => Math.hypot(b.vx, b.vy) > 9)) this.path.splice(0, 2); const hue = this.rules.battle ? RAINBOW : this.rules.hot > 0 ? [COL.red, COL.orange] : [COL.ice]; this.path.slice(-40).forEach((p, i, a) => { M.makeScale((i + 1) / a.length, (i + 1) / a.length, (i + 1) / a.length).setPosition(p); this.trail.setMatrixAt(i, M); this.trail.setColorAt(i, c.set(hue[i % hue.length])); }); this.trail.count = Math.min(40, this.path.length); this.trail.instanceMatrix.needsUpdate = true; if (this.trail.instanceColor) this.trail.instanceColor.needsUpdate = true;
    for (const s of this.shields) { s.hit *= Math.exp(-dt * 9); s.spin *= Math.exp(-dt * 2.2); s.top.rotation.y += s.spin * dt; s.top.position.y = 0.78 - s.hit * 0.2; s.top.scale.setScalar(1 + s.hit * 0.16); s.ringM.material.color.set('#7a5a20').lerp(c.set('#fff2c0'), Math.min(1, s.hit * 1.3 + (this.rules.saga?.def.light === 'bumper' ? 0.35 + 0.35 * Math.sin(t * 9) : 0))); }
    this.drops.forEach((q, i) => { const goal = w.drops[i].up ? 0.32 : -0.36; q.y += (goal - q.y) * Math.min(1, dt * 22); q.m.position.y = q.y; }); this.hammers.forEach(q => { q.hit *= Math.exp(-dt * 12); q.m.rotation.x = -q.hit * 0.45; });
    this.bite *= Math.exp(-dt * 7); this.head.rotation.x = -this.bite * 0.75 + Math.sin(t * 1.7) * 0.06; this.head.rotation.y = Math.sin(t * 0.9) * 0.22; this.head.position.y = Math.sin(t * 1.7) * 0.05 + (this.rules.battle ? 0.12 + 0.12 * Math.sin(t * 11) : 0); this.head.scale.setScalar(1 + this.bite * 0.14);
    this.rod.position.copy(at(LANE.x, LANE.rest - 0.1 - w.pull * 0.75, R)); this.arc = Math.max(0, (this.arc ?? 0) - dt); this.rainbow.material.opacity = 0.36 + (this.arc > 0 ? 0.4 * Math.abs(Math.sin(t * 16)) : 0); this.ship.rotation.z = Math.sin(t * 1.3) * 0.05; this.ship.position.y = 7.72 + Math.sin(t * 1.3 + 0.8) * 0.05;
    for (const k in this.flash) this.flash[k] = Math.max(0, this.flash[k] - dt); LAMPS.forEach((l, i) => this.lamps.setColorAt(i, c.copy(this.base[i]).multiplyScalar(this.lit(l, t)))); this.lamps.instanceColor.needsUpdate = true;
    this.bits = this.bits.filter(b => (b.t -= dt) > 0); this.bits.forEach((b, i) => { b.v.y -= 15 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < 0.07) { b.p.y = 0.07; b.v.y *= -0.4; } const k = Math.min(1, b.t * 3); M.makeScale(k, k, k).setPosition(b.p); this.sparks.setMatrixAt(i, M); this.sparks.setColorAt(i, b.c); }); this.sparks.count = this.bits.length; if (this.bits.length) { this.sparks.instanceMatrix.needsUpdate = true; this.sparks.instanceColor.needsUpdate = true; }
    this.glow *= Math.exp(-dt * 3.4); this.shake *= Math.exp(-dt * 7); this.lamp.power = 16 + this.glow * 46;
  }
}
const RED2 = '#c8372d', WOOD2 = '#6b4226';
