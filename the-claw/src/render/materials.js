import * as THREE from 'three';
const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, ...o });
// Shared looks for merged models. 'soft' and 'clear' accept a poke dent, see softMaterial().
export const MAT = {
  matte: std(), satin: std({ roughness: 0.35, metalness: 0.25 }), metal: std({ roughness: 0.22, metalness: 0.9 }), flat: std({ flatShading: true, roughness: 0.85 }),
  mirror: std({ flatShading: true, roughness: 0.08, metalness: 1 }), double: std({ side: THREE.DoubleSide }), glow: std({ roughness: 0.3, emissive: 0xffffff, emissiveIntensity: 0.25 }),
  brass: std({ roughness: 0.25, metalness: 0.85, side: THREE.DoubleSide }), blueprint: std({ transparent: true, opacity: 0.22, depthWrite: false, emissive: 0x3f8fc0, emissiveIntensity: 0.35 }),
  // The gag manga look: two flat tones of light, marks with no shading, and an ink line around the outside.
  toon: new THREE.MeshToonMaterial({ vertexColors: true, side: THREE.DoubleSide }), plain: new THREE.MeshBasicMaterial({ vertexColors: true }), ink: new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }),
  neon: new THREE.MeshBasicMaterial({ vertexColors: true }),
  soft: std({ roughness: 0.55 }), clear: std({ roughness: 0.15, transparent: true, opacity: 0.6 }),
};
export const plain = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });

// Clone with a finger-shaped dent: vertices near uPoke move along uDir.
export function dented(kind, u) {
  const m = MAT[kind].clone();
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'uniform vec3 uPoke; uniform vec3 uDir; uniform float uDepth;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 q = position - uPoke; transformed += uDir * uDepth * exp(-dot(q, q) * 9.0); }`);
  };
  m.customProgramCacheKey = () => 'dent-' + kind; return m;
}
export function meshFor(model, scale = 1, make = k => MAT[k]) {
  const g = new THREE.Group();
  for (const { m, geo } of model.meshes) { const q = new THREE.Mesh(geo, make(m)); q.castShadow = !MAT[m].transparent; q.receiveShadow = true; g.add(q); }
  g.scale.setScalar(scale); return g;
}
export function canvasTex(w, h, paint, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; paint(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t;
}
export function fitText(g, text, x, y, max, size, font = 'Shrikhand') { do { g.font = `${size}px ${font}`; size -= 2; } while (g.measureText(text).width > max && size > 8); g.fillText(text, x, y); }
