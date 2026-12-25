// A capsule that looks like a dumpling wrapper: a colored cup and a pleated, steamy lid.
import * as THREE from 'three';
import { plain } from './materials.js';
const R = 0.3;
const lid = (() => { const g = new THREE.SphereGeometry(R, 40, 12, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = Math.min(1, y / R * 1.6), a = Math.atan2(z, x), k = 1 - t * 0.13 * (0.5 + 0.5 * Math.cos((a + y * 3) * 10)); p.setXYZ(i, x * k, y * (y > R * 0.97 ? 1.09 : 1), z * k); } g.computeVertexNormals(); return g; })();
const cup = new THREE.SphereGeometry(R, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), band = new THREE.TorusGeometry(R, 0.022, 8, 30).rotateX(Math.PI / 2);
const lidMat = plain('#fbe6c4', { roughness: 0.4, side: THREE.DoubleSide }), mats = new Map();
// The acorn: a bumpy brown cap with a stem.
const cap = (() => { const g = new THREE.SphereGeometry(R * 1.07, 44, 16, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.035 * Math.cos(Math.atan2(z, x) * 14 + y * 22) * Math.cos(y * 40); p.setXYZ(i, x * k, y * 0.86, z * k); } g.computeVertexNormals(); return g; })();
const stem = new THREE.CylinderGeometry(0.028, 0.04, 0.13, 8).translate(0.01, 0.31, 0), capMat = plain('#8a5a30', { roughness: 0.85, side: THREE.DoubleSide });
// The float: a white cap with a stripe and a ring to grab.
const dome = new THREE.SphereGeometry(R, 30, 12, 0, Math.PI * 2, 0, Math.PI / 2), hoop = new THREE.TorusGeometry(0.065, 0.018, 8, 18).translate(0, R + 0.045, 0), stripe = new THREE.TorusGeometry(R * 0.83, 0.024, 8, 30).rotateX(Math.PI / 2).translate(0, R * 0.56, 0), white = plain('#f6f2e6', { roughness: 0.35, side: THREE.DoubleSide });
export function capsuleMesh(color, style = 'wrapper') {
  if (!mats.has(color)) mats.set(color, plain(color, { roughness: 0.3, side: THREE.DoubleSide })); const m = mats.get(color), g = new THREE.Group();
  g.top = new THREE.Group(); g.bottom = new THREE.Group(); if (style === 'acorn') g.top.add(new THREE.Mesh(cap, capMat), new THREE.Mesh(stem, capMat)); else if (style === 'float') g.top.add(new THREE.Mesh(dome, white), new THREE.Mesh(stripe, m), new THREE.Mesh(hoop, m)); else g.top.add(new THREE.Mesh(lid, lidMat)); g.bottom.add(new THREE.Mesh(cup, m), new THREE.Mesh(band, m)); g.add(g.top, g.bottom); for (const q of [g.top, g.bottom]) q.children.forEach(c => { c.castShadow = true; }); return g;
}
