// The outermost points of a model. With these, a turned item can rest on a surface instead of sinking into it.
import * as THREE from 'three';
const DIRS = Array.from({ length: 420 }, (_, i) => { const y = 1 - 2 * (i + 0.5) / 420, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; });
const known = new WeakMap();
export function outline(model) {
  if (known.has(model)) return known.get(model); let out = [];
  if (!model.meshes) for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) out.push(new THREE.Vector3(x * model.size.x / 2, y * model.size.y / 2, z * model.size.z / 2).add(model.center));
  else {
    const best = DIRS.map(() => -Infinity), at = DIRS.map(() => null);
    for (const { geo } of model.meshes) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (let d = 0; d < DIRS.length; d++) { const D = DIRS[d], v = x * D[0] + y * D[1] + z * D[2]; if (v > best[d]) { best[d] = v; at[d] = [x, y, z]; } } } }
    out = [...new Map(at.map(q => [q.join(), new THREE.Vector3(...q)])).values()];
  }
  known.set(model, out); return out;
}
// The lowest height the model reaches under this transform.
const v = new THREE.Vector3(); export function lowest(model, matrix) { let y = Infinity; for (const p of outline(model)) y = Math.min(y, v.copy(p).applyMatrix4(matrix).y); return y; }
// How far it reaches sideways from its center, whichever way it is turned.
export function reach(model) { let r = 0; for (const p of outline(model)) r = Math.max(r, Math.hypot(p.x - model.center.x, p.z - model.center.z)); return r; }
