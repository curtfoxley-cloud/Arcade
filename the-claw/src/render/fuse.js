// Merges the still parts of a machine into a few meshes, so the graphics chip gets a few big jobs instead of hundreds of small ones.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const shared = new Map();
// Colors move from the material into the vertices, so parts that differ only in color can share one mesh.
function material(m, key) { if (!shared.has(key)) { const c = m.clone(); c.color.set('#ffffff'); c.vertexColors = true; shared.set(key, c); } return shared.get(key); }
const fusable = o => o.isMesh && !o.isInstancedMesh && !o.userData.live && !o.renderOrder && o.material.isMeshStandardMaterial && !o.material.map && !o.material.transparent;

// Anything marked `userData.live` moves on its own and is left alone, with everything inside it.
export function fuse(root) {
  root.updateMatrixWorld(true); const inv = root.matrixWorld.clone().invert(), sets = new Map(), gone = [];
  const walk = o => { for (const c of o.children) { if (c.userData.live) continue; if (fusable(c) && !c.children.length) {
    const m = c.material, key = [m.roughness, m.metalness, m.side, m.flatShading, m.emissive.getHex(), m.emissiveIntensity, c.castShadow, c.receiveShadow].join(); if (!sets.has(key)) sets.set(key, { m, cast: c.castShadow, take: c.receiveShadow, list: [] });
    const g = (c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone()).applyMatrix4(c.matrixWorld).applyMatrix4(inv), n = g.attributes.position.count, old = m.vertexColors && g.attributes.color, col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { col[i * 3] = m.color.r * (old ? old.getX(i) : 1); col[i * 3 + 1] = m.color.g * (old ? old.getY(i) : 1); col[i * 3 + 2] = m.color.b * (old ? old.getZ(i) : 1); }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', g.attributes.position); q.setAttribute('normal', g.attributes.normal); q.setAttribute('color', new THREE.BufferAttribute(col, 3)); sets.get(key).list.push(q); gone.push(c);
  } else walk(c); } };
  walk(root); for (const c of gone) c.parent.remove(c);
  for (const [key, { m, cast, take, list }] of sets) { const q = new THREE.Mesh(mergeGeometries(list), material(m, key)); q.castShadow = cast; q.receiveShadow = take; root.add(q); }
  return root;
}
export const live = o => { o.userData.live = true; return o; };
