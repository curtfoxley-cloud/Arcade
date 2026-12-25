// Building blocks for the model recipes: simple solids, faces, and stands.
// No renderer in here, so the physics tests can load it in Node.
import * as THREE from 'three';

export const V = (a = [0, 0, 0]) => new THREE.Vector3(...a);
// `paint(v)` colors a part by vertex position, measured before it is moved into place.
export function part(geo, color, { p, r, s, hit = false, m = 'matte', paint } = {}) {
  if (s) { geo.scale(...s); s = null; }
  if (paint) { const a = geo.attributes.position, v = V(), c = new THREE.Color(), out = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { c.set(paint(v.fromBufferAttribute(a, i))); out.set([c.r, c.g, c.b], i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(out, 3)); }
  if (s) geo.scale(...s);
  if (r) geo.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r)));
  if (p) geo.translate(...p);
  return { geo, color, hit, m };
}
// Small decorations need fewer triangles. Colliders keep full detail, so this never touches the physics.
export const ball = (r, c, o) => { const [w, h] = o?.hit || r >= 0.13 ? [18, 13] : r < 0.06 ? [8, 6] : [12, 8]; return part(new THREE.SphereGeometry(r, w, h), c, o); };
export const box = (w, h, d, c, o) => part(new THREE.BoxGeometry(w, h, d), c, o);
export const cyl = (rt, rb, h, c, o, seg = 18) => part(new THREE.CylinderGeometry(rt, rb, h, seg), c, o);
export const ring = (r, t, c, o, arc = Math.PI * 2) => part(new THREE.TorusGeometry(r, t, 8, 26, arc), c, o);
export const pill = (r, l, c, o) => part(new THREE.CapsuleGeometry(r, l, 5, 12), c, o);
export const HIT = { hit: true };

// Pushes sphere vertices around with a function of the unit direction.
export function shaped(fn, segs = 40) {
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
export const wobble = (v, f, a) => 1 + a * (Math.sin(v.x * f + 1.3) * Math.cos(v.y * f * 1.3) + Math.sin(v.z * f * 1.1 + 2));

export function face(kind, z, y = 0, w = 0.17, tilt = 0) {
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

// Stands for the miniatures.
export const slab = kind => kind === 'log' ? [cyl(0.13, 0.13, 0.9, '#7a4a26', { r: [0, 0, Math.PI / 2], p: [0, -0.06, 0.12], hit: true }), cyl(0.1, 0.1, 0.91, '#d9b27c', { r: [0, 0, Math.PI / 2], p: [0, -0.06, 0.12] })] : [cyl(0.5, 0.53, 0.1, '#7a4a26', { p: [0, -0.05, 0], s: [1, 1, 1.2], hit: true }, 30), cyl(0.45, 0.45, 0.012, '#d9b27c', { p: [0, 0.003, 0], s: [1, 1, 1.2] }, 30), ring(0.28, 0.008, '#b98149', { r: [Math.PI / 2, 0, 0], p: [0, 0.008, 0], s: [1, 1, 1.2] })];
export const ground = (c, w = 1.2) => [cyl(0.62, 0.62, 0.08, c, { p: [0, 0.03, 0], s: [w, 1, 0.95], hit: true }, 36), cyl(0.64, 0.66, 0.08, '#7a4a26', { p: [0, -0.04, 0], s: [w, 1, 0.95] }, 36)];
export const pine = (x, z, h, snow) => [cyl(0.03, 0.04, h * 0.3, '#5a3a22', { p: [x, 0.07 + h * 0.12, z] }), ...[0, 1, 2].flatMap(i => { const y = 0.07 + h * (0.36 + i * 0.22), r = h * (0.24 - i * 0.055), t = [part(new THREE.ConeGeometry(r, h * 0.36, 9), ['#2c5a3c', '#33694a', '#3d7a52'][i], { p: [x, y, z] })]; if (snow) t.push(part(new THREE.ConeGeometry(r * 0.6, h * 0.2, 9), '#f4fafc', { p: [x, y + h * 0.085, z] })); return t; })];
