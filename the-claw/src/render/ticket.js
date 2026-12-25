// Pull-tab tickets: the printed art, and the paper you tear.
import * as THREE from 'three';
import { PULLTAB, SYMBOLS } from '../data/pulltabs.js';
import { ITEMS } from '../data/catalog.js';
const W = 512, H = 640, U = 1 / 320; // canvas pixels, and world units per pixel
const TAB = { x: 26, w: 460, h: 98, y: i => 304 + i * 108 };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const DESIGN = new Map([...PULLTAB.designs, ...PULLTAB.rare].map(d => [d.id, d]));

function paintTab(c, d, x, y, i) {
  c.save(); c.translate(x, y); c.fillStyle = d.tab; c.fillRect(0, 0, TAB.w, TAB.h); c.fillStyle = 'rgba(255,255,255,.16)'; for (let k = -1; k < 12; k += 2) { c.beginPath(); c.moveTo(k * 48, 0); c.lineTo(k * 48 + 40, 0); c.lineTo(k * 48 - 10, TAB.h); c.lineTo(k * 48 - 50, TAB.h); c.fill(); } c.strokeStyle = 'rgba(40,16,24,.5)'; c.lineWidth = 3; c.setLineDash([9, 7]); c.strokeRect(3, 3, TAB.w - 6, TAB.h - 6); c.setLineDash([]);
  c.fillStyle = '#33161f'; c.beginPath(); c.moveTo(26, 30); c.lineTo(56, 49); c.lineTo(26, 68); c.fill(); c.font = '40px Shrikhand'; c.textAlign = 'left'; c.fillText('Pull', 74, 63); c.textAlign = 'right'; c.font = '700 26px Rubik'; c.fillText(String(i + 1), TAB.w - 28, 58); c.restore();
}
// The part of an icon that has something in it.
const trims = new Map();
function trim(view, id) {
  if (trims.has(id)) return trims.get(id); const im = view.icon(ITEMS.get(id)), d = im.getContext('2d').getImageData(0, 0, 288, 288).data; let a = 288, b = 288, p = 0, q = 0;
  for (let y = 0; y < 288; y += 2) for (let x = 0; x < 288; x += 2) if (d[(y * 288 + x) * 4 + 3] > 20) { a = Math.min(a, x); b = Math.min(b, y); p = Math.max(p, x + 2); q = Math.max(q, y + 2); }
  const out = [im, a, b, Math.max(1, p - a), Math.max(1, q - b)]; trims.set(id, out); return out;
}
// `rows` prints the symbols under the tabs. Without it, the tabs are printed shut.
function paint(view, d, rows) {
  const cv = canvas(W, H), c = cv.getContext('2d'), put = (id, x, y, w, h = w) => { const [im, a, b, p, q] = trim(view, id), k = Math.min(w / p, h / q); c.drawImage(im, a, b, p, q, x + (w - p * k) / 2, y + (h - q * k) / 2, p * k, q * k); }; c.fillStyle = d.bg; c.fillRect(0, 0, W, H); c.fillStyle = d.ray;
  for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; c.beginPath(); c.moveTo(W / 2, 165); c.lineTo(W / 2 + Math.cos(a) * 700, 165 + Math.sin(a) * 700); c.lineTo(W / 2 + Math.cos(a + 0.17) * 700, 165 + Math.sin(a + 0.17) * 700); c.fill(); }
  c.strokeStyle = d.ink; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); c.fillStyle = d.ink; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = d.bg; c.lineWidth = 12; const big = fitSize(c, d.name, 440, 72); c.font = `${big}px Shrikhand`; c.strokeText(d.name, W / 2, 80); c.fillText(d.name, W / 2, 80);
  put(d.symbols[0], W / 2 - 88, 96, 176, 142);
  c.font = '700 17px Rubik'; c.fillText('3 in a row wins', 92, 150); c.fillText(PULLTAB.rare.includes(d) ? 'Rare ticket' : `${PULLTAB.cost} tickets`, W - 86, 150);
  c.fillStyle = 'rgba(20,8,16,.42)'; c.fillRect(20, 246, W - 40, 50); SYMBOLS.slice(0, 5).forEach((s, i) => { const x = 28 + i * 92; put(d.symbols[i], x - 2, 250, 46, 42); c.fillStyle = '#fff'; c.textAlign = 'left'; c.font = '700 17px Rubik'; c.fillText(PULLTAB.prizes.find(p => p.id === s).label, x + 47, 278); });
  for (let i = 0; i < 3; i++) if (rows) { c.fillStyle = '#fbf3dc'; c.fillRect(TAB.x, TAB.y(i), TAB.w, TAB.h); c.strokeStyle = 'rgba(80,50,30,.3)'; c.lineWidth = 2; c.strokeRect(TAB.x + 1, TAB.y(i) + 1, TAB.w - 2, TAB.h - 2); rows[i].forEach((s, k) => put(d.symbols[s], TAB.x + 26 + k * 144, TAB.y(i) + 8, 120, 82)); } else paintTab(c, d, TAB.x, TAB.y(i), i);
  return cv;
}
const fitSize = (c, t, max, size) => { do { c.font = `${size}px Shrikhand`; size -= 2; } while (c.measureText(t).width > max && size > 10); return size + 2; };

const faces = new Map(), thumbs = new Map();
const face = (view, id) => { if (!faces.has(id)) faces.set(id, paint(view, DESIGN.get(id))); return faces.get(id); };
export function ticketThumb(view, { art }) {
  const key = art.design + art.finish; if (thumbs.has(key)) return thumbs.get(key); const cv = canvas(152, 190), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(face(view, art.design), 0, 0, 152, 190);
  if (art.finish !== 'plain') { const g = c.createLinearGradient(0, 0, 152, 190); (art.finish === 'foil' ? ['#fff6', '#fff0', '#fffa', '#fff0', '#fff7', '#fff0'] : ['#ff5a8a88', '#ffd25788', '#6affa088', '#5ac8ff88', '#b07aff88', '#ff5a8a88']).forEach((q, i) => g.addColorStop(i / 5, q)); c.fillStyle = g; c.fillRect(0, 0, 152, 190); }
  const url = cv.toDataURL(); thumbs.set(key, url); return url;
}
const texture = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }, maps = new Map();
const paper = map => new THREE.MeshStandardMaterial({ map, roughness: 0.75 });
// Foil and holographic paper: bands of light that slide as the ticket turns.
const sheen = finish => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uHolo: { value: finish === 'holo' ? 1 : 0 } },
  vertexShader: 'varying vec2 vUv; varying float vTurn; void main() { vUv = uv; vec4 q = modelViewMatrix * vec4(position, 1.0); vTurn = dot(normalize(normalMatrix * normal), normalize(vec3(1.0, 0.6, 0.0))) + q.x * 0.05; gl_Position = projectionMatrix * q; }',
  fragmentShader: 'uniform float uHolo; varying vec2 vUv; varying float vTurn; void main() { float d = vUv.x * 0.9 + vUv.y * 0.7 + vTurn * 3.2; vec3 rainbow = 0.5 + 0.5 * cos(6.2832 * (d * 1.3 + vec3(0.0, 0.33, 0.67))); float band = pow(0.5 + 0.5 * sin(d * 9.0), 6.0), speck = step(0.93, fract(sin(dot(floor(vUv * vec2(60.0, 75.0)), vec2(12.99, 78.23))) * 43758.5)) * (0.5 + 0.5 * sin(d * 30.0)); vec3 c = mix(vec3(1.0, 0.93, 0.75) * (band * 0.55 + speck * 0.25), rainbow * (0.3 + band * 0.3) + speck * 0.35, uHolo); gl_FragColor = vec4(c, 1.0); }' });
export const ticketTexture = (view, id) => { if (!maps.has(id)) maps.set(id, texture(face(view, id))); return maps.get(id); };
const card = (mat, finish) => { const g = new THREE.Group(), edge = new THREE.Mesh(new THREE.BoxGeometry(W * U, H * U, 0.02), new THREE.MeshStandardMaterial({ color: '#efe3c4', roughness: 0.8 })), f = new THREE.Mesh(new THREE.PlaneGeometry(W * U, H * U), mat); f.position.z = 0.0115; g.add(edge, f); if (finish !== 'plain') { const s = new THREE.Mesh(f.geometry, sheen(finish)); s.position.z = 0.0125; g.add(s); } return g; };
// A whole ticket for the album. Shaped like a built model, so the stage can show it.
export function ticketModel(view, { art }) { const g = card(paper(ticketTexture(view, art.design)), art.finish); return { group: g, size: new THREE.Vector3(W * U, H * U, 0.02), center: new THREE.Vector3(), minY: -H * U / 2 }; }

// A ticket you can open. Pulling lifts a tab from its left end and rolls it over to the right.
const N = 36, ROLL = 0.07, w = TAB.w * U, h = TAB.h * U;
export class LiveTicket {
  constructor(view, ticket) {
    const d = DESIGN.get(ticket.design); this.map = texture(paint(view, d, ticket.rows)); this.group = card(paper(this.map), ticket.finish); this.loose = []; const sheet = canvas(TAB.w, TAB.h * 3), c = sheet.getContext('2d'); for (let i = 0; i < 3; i++) paintTab(c, d, 0, i * TAB.h, i); this.tabMap = texture(sheet);
    const front = new THREE.MeshStandardMaterial({ map: this.tabMap, roughness: 0.75 }), back = new THREE.MeshStandardMaterial({ color: '#f1e6cc', roughness: 0.9, side: THREE.BackSide });
    this.tabs = [0, 1, 2].map(i => {
      if (ticket.open[i]) return null; const g = new THREE.PlaneGeometry(w, h, N, 1), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setY(k, (2 - i + uv.getY(k)) / 3); const o = new THREE.Group(); o.add(new THREE.Mesh(g, front), new THREE.Mesh(g, back)); o.position.set(((TAB.x + TAB.w / 2) - W / 2) * U, (H / 2 - TAB.y(i) - TAB.h / 2) * U, 0.016); o.g = g; o.p = 0; this.group.add(o); return o;
    });
    this.glow = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#ffd257', transparent: true, opacity: 0, depthWrite: false })); this.glow.position.z = 0.014; this.group.add(this.glow);
  }
  // p is how far the hand has moved, 0 to 1. The paper folds back over itself, so the fold moves half as fast.
  bend(i, p, line = p * (w + Math.PI * ROLL) / 2) { const o = this.tabs[i]; if (!o) return; o.p = p; const a = o.g.attributes.position; for (let k = 0; k < a.count; k++) { const u = (k % (N + 1)) / N * w, d = line - u; let x = u, z = 0; if (d > 0) { const t = d / ROLL; if (t < Math.PI) { x = line - Math.sin(t) * ROLL; z = ROLL * (1 - Math.cos(t)); } else { x = line + d - Math.PI * ROLL; z = 2 * ROLL; } } a.setX(k, x - w / 2); a.setZ(k, z); } a.needsUpdate = true; o.g.computeVertexNormals(); }
  tear(i) { const o = this.tabs[i]; this.tabs[i] = null; this.loose.push({ o, i, t: 0, v: new THREE.Vector3(2.6, 1.6, 1.4) }); }
  win(row) { this.glow.position.y = (H / 2 - TAB.y(row) - TAB.h / 2) * U; this.glow.position.x = 0; this.won = true; }
  update(dt, time) {
    this.group.rotation.y = Math.sin(time * 0.9) * 0.07;
    for (const q of this.loose) { q.t += dt; q.v.y -= 9 * dt; q.o.position.addScaledVector(q.v, dt); q.o.rotation.z -= dt * 3; q.o.rotation.y += dt * 2.4; if (q.t > 1.6) this.group.remove(q.o); } this.loose = this.loose.filter(q => q.t <= 1.6);
    if (this.won) this.glow.material.opacity = 0.2 + 0.16 * Math.sin(time * 6);
  }
  // Where tab i sits on the ticket, as two opposite corners.
  corners(i) { const x = ((TAB.x + TAB.w / 2) - W / 2) * U, y = (H / 2 - TAB.y(i) - TAB.h / 2) * U; return [new THREE.Vector3(x - w / 2, y + h / 2, 0.02), new THREE.Vector3(x + w / 2, y - h / 2, 0.02)]; }
  dispose() { this.map.dispose(); this.tabMap.dispose(); }
}
