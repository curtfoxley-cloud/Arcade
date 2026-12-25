// Capsules: a colored cup, and a lid that fits the station. Styles: 'wrapper', 'acorn', 'float', 'puff', 'egg', 'reentry', 'orb', 'nut', 'bear', 'bolt', 'drum'.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { plain } from './materials.js';
const R = 0.3, HALF = Math.PI / 2, bent = (g, fn) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...fn(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
// q scales the detail. The one in your hand is fine, the ones in the tank are coarse.
const kit = q => {
  const n = v => Math.max(5, Math.round(v * q)), dome = (r, w, h) => new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, HALF), hoop = (r, t, seg, arc = 30) => new THREE.TorusGeometry(r, t, seg, n(arc)).rotateX(HALF);
  return {
    cup: [new THREE.SphereGeometry(R, n(26), n(10), 0, Math.PI * 2, HALF, HALF), hoop(R, 0.022, n(8))],
    // A pleated, steamy dumpling top.
    wrapper: { lid: [bent(dome(R, Math.max(30, n(40)), n(12)), (x, y, z) => { const t = Math.min(1, y / R * 1.6), k = 1 - t * 0.13 * (0.5 + 0.5 * Math.cos((Math.atan2(z, x) + y * 3) * 10)); return [x * k, y * (y > R * 0.97 ? 1.09 : 1), z * k]; })], tint: [] },
    // A bumpy brown cap with a stem.
    acorn: { lid: [bent(dome(R * 1.07, n(44), n(16)), (x, y, z) => { const k = 1 + 0.035 * Math.cos(Math.atan2(z, x) * 14 + y * 22) * Math.cos(y * 40); return [x * k, y * 0.86, z * k]; }), new THREE.CylinderGeometry(0.028, 0.04, 0.13, 8).translate(0.01, 0.31, 0)], tint: [] },
    // The top of a speckled egg, cracked around the edge.
    egg: { lid: [bent(dome(R, Math.max(28, n(36)), n(12)), (x, y, z) => { const a = Math.atan2(z, x); return [x, y * 1.4 + (y < R * 0.12 ? 0.018 * Math.cos(a * 14) : 0), z]; })], tint: [[0.6, 0.5], [2.2, 0.9], [3.7, 0.4], [5.1, 0.75], [1.4, 1.2], [4.4, 1.15]].map(([a, e]) => new THREE.SphereGeometry(0.045, n(8), n(6)).translate(Math.cos(a) * Math.cos(e) * R * 0.97, Math.sin(e) * R * 1.35, Math.sin(a) * Math.cos(e) * R * 0.97)) },
    // A blunt little spacecraft with a colored hatch ring.
    reentry: { lid: [new THREE.LatheGeometry([[R * 1.06, 0], [R * 1.02, 0.05], [R * 0.45, R * 1.15], [R * 0.4, R * 1.38], [0.001, R * 1.42]].map(([x, y]) => new THREE.Vector2(x, y)), Math.max(30, n(60)))], tint: [hoop(R * 0.8, 0.026, n(8), 60).translate(0, R * 0.47, 0), new THREE.SphereGeometry(0.05, n(10), n(8)).translate(0, R * 0.8, R * 0.62)] },
    // A brass orb with a colored band and a knob.
    orb: { lid: [dome(R, n(34), n(12)), new THREE.SphereGeometry(0.07, n(12), n(8)).translate(0, R + 0.05, 0)], tint: [new THREE.TorusGeometry(R, 0.03, n(8), n(30), Math.PI), hoop(0.1, 0.022, n(8), 24).translate(0, R * 0.95, 0)] },
    // A hex nut with a bolt through it.
    nut: { lid: [new THREE.CylinderGeometry(R * 0.98, R * 1.1, R * 0.72, 6).translate(0, R * 0.36, 0).toNonIndexed(), new THREE.CylinderGeometry(R * 0.42, R * 0.42, R * 0.4, n(18)).translate(0, R * 0.9, 0)].map(g => { g.computeVertexNormals(); return g; }), tint: [hoop(R * 0.66, 0.026, n(8)).translate(0, R * 0.73, 0)] },
    // A steel lid with a colored seal and a carrying handle.
    drum: { lid: [new THREE.LatheGeometry([[R * 1.08, 0], [R * 1.08, R * 0.22], [R * 0.94, R * 0.3], [R * 0.9, R * 0.8], [0.001, R * 0.86]].map(([x, y]) => new THREE.Vector2(x, y)), Math.max(24, n(40))), new THREE.TorusGeometry(R * 0.4, R * 0.09, n(8), n(20), Math.PI).translate(0, R * 0.84, 0)], tint: [hoop(R * 0.95, 0.03, n(8)).translate(0, R * 0.55, 0)] },
    // Spiky hair for a lid.
    bolt: { lid: [dome(R, n(30), n(12)), ...[[0, 0, 1], [0.7, 0.35, 0.8], [-0.7, 0.35, 0.8], [0.45, -0.6, 0.85], [-0.45, -0.6, 0.85]].map(([x, z, k]) => new THREE.ConeGeometry(R * 0.36, R * 0.95 * k, n(8)).translate(0, R * 1.18, 0).rotateX(z * 0.8).rotateZ(-x * 0.9))], tint: [new THREE.TorusGeometry(R * 1.0, R * 0.09, n(8), n(30)).rotateX(Math.PI / 2).translate(0, R * 0.14, 0)] },
    // A round lid with two round ears.
    bear: { lid: [dome(R, n(30), n(12)), ...[-1, 1].map(s => new THREE.SphereGeometry(R * 0.36, n(14), n(10)).translate(s * R * 0.66, R * 0.84, 0))], tint: [-1, 1].map(s => new THREE.SphereGeometry(R * 0.2, n(10), n(8)).translate(s * R * 0.66, R * 0.86, R * 0.22)) },
    // A lumpy little cloud.
    puff: { lid: [dome(R * 0.98, n(24), n(8)), ...[0, 1, 2, 3, 4].map(i => new THREE.SphereGeometry(R * 0.42, n(14), n(10)).translate(Math.cos(i * 1.2566) * R * 0.62, R * 0.42, Math.sin(i * 1.2566) * R * 0.62)), new THREE.SphereGeometry(R * 0.5, n(14), n(10)).translate(0, R * 0.78, 0)], tint: [] },
    // A white cap with a stripe and a ring to grab.
    float: { lid: [dome(R, n(30), n(12))], tint: [hoop(R * 0.83, 0.024, n(8)).translate(0, R * 0.56, 0), new THREE.TorusGeometry(0.065, 0.018, n(8), n(18)).translate(0, R + 0.045, 0)] },
  };
};
const FINE = kit(1), COARSE = kit(0.5), both = { side: THREE.DoubleSide };
const LID = { wrapper: plain('#fbe6c4', { roughness: 0.4, ...both }), drum: plain('#4a5452', { roughness: 0.42, metalness: 0.4, ...both }), bolt: plain('#2b303a', { roughness: 0.4, ...both }), bear: plain('#fffaf0', { roughness: 0.4, ...both }), nut: plain('#c3c9cf', { roughness: 0.35, metalness: 0.5, ...both }), egg: plain('#f3ead2', { roughness: 0.5, ...both }), reentry: plain('#e6eaec', { roughness: 0.32, metalness: 0.25, ...both }), orb: plain('#d9a63e', { roughness: 0.3, metalness: 0.7, ...both }), puff: plain('#fdf7ff', { roughness: 0.6, ...both }), acorn: plain('#8a5a30', { roughness: 0.85, ...both }), float: plain('#f6f2e6', { roughness: 0.35, ...both }) }, cups = new Map();
export function capsuleMesh(color, style = 'wrapper') {
  if (!cups.has(color)) cups.set(color, plain(color, { roughness: 0.3, ...both })); const m = cups.get(color), g = new THREE.Group(), K = FINE[style], set = (geos, mat) => geos.map(q => { const o = new THREE.Mesh(q, mat); o.castShadow = true; return o; });
  g.top = new THREE.Group(); g.bottom = new THREE.Group(); g.top.add(...set(K.lid, LID[style]), ...set(K.tint, m)); g.bottom.add(...set(FINE.cup, m)); g.add(g.top, g.bottom); return g;
}

// All the capsules in one machine, drawn in two calls: the lids, and the colored cups.
export class CapsuleSwarm {
  constructor(style, max, center, radius) {
    const K = COARSE[style], flat = l => mergeGeometries(l.map(g => { g = g.toNonIndexed(); g.deleteAttribute('uv'); return g; })); this.max = max; this.o = new THREE.Object3D(); this.c = new THREE.Color();
    this.meshes = [new THREE.InstancedMesh(flat(K.lid), LID[style], max), new THREE.InstancedMesh(flat([...COARSE.cup, ...K.tint]), plain('#ffffff', { roughness: 0.3, ...both }), max)];
    for (const m of this.meshes) { m.castShadow = true; m.userData.live = true; m.boundingSphere = new THREE.Sphere(center, radius); } this.meshes[1].setColorAt(0, this.c);
  }
  sync(balls) {
    const n = Math.min(this.max, balls.length), [a, b] = this.meshes; a.count = b.count = n;
    for (let i = 0; i < n; i++) { this.o.position.copy(balls[i].body.translation()); this.o.quaternion.copy(balls[i].body.rotation()); this.o.updateMatrix(); a.setMatrixAt(i, this.o.matrix); b.setMatrixAt(i, this.o.matrix); b.setColorAt(i, this.c.set(balls[i].color)); }
    a.instanceMatrix.needsUpdate = b.instanceMatrix.needsUpdate = b.instanceColor.needsUpdate = true;
  }
}
