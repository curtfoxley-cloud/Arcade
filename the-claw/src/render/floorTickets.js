// Strips of tickets that someone dropped on the arcade carpet. Tap one, or press the button, to pick them up.
import * as THREE from 'three';
import { canvasTex } from './materials.js';
import { ARCADE, SPOTS } from '../data/catalog.js';

export class FloorTickets {
  constructor(scene) {
    const map = canvasTex(192, 64, (g, w, h) => { g.fillStyle = '#ffc845'; g.fillRect(0, 0, w, h); g.fillStyle = '#c4302f'; for (let i = 0; i < 3; i++) { g.fillRect(i * 64 + 7, 9, 50, 46); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(i * 64 + 32, 32, 13, 0, 7); g.fill(); g.fillStyle = '#c4302f'; } g.fillStyle = '#7a3b1a'; for (let i = 1; i < 3; i++) for (let y = 3; y < 64; y += 10) g.fillRect(i * 64 - 1, y, 3, 5); });
    // Three tickets in a curl that stands on its edge, so the strip is easy to see from the front.
    const geo = new THREE.PlaneGeometry(2.7, 0.95, 18, 1).rotateZ(0.42), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2.3) * 0.3); geo.computeVertexNormals();
    this.root = new THREE.Group(); this.root.name = 'floor'; this.strips = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.6, emissive: '#6a4300', emissiveIntensity: 0.5 })); m.castShadow = true; m.visible = false; this.root.add(m); return m; }); scene.add(this.root);
  }
  // `list` holds the id of the machine each strip fell beside.
  show(list) { const seen = {}; this.strips.forEach((m, i) => { const id = list[i]; m.visible = !!id; if (!id) return; const n = seen[id] = (seen[id] ?? 0) + 1; m.position.set(Math.min(SPOTS[ARCADE.at(-1)] - 1, SPOTS[id] + (id === 'northstar' || id === 'iceshack' ? 4.4 : 3.5) - (n - 1) * 1.5), 1.75, 2.3 + n * 0.25); m.rotation.y = 0.3 - n * 0.2; }); }
  sync(t) { this.strips.forEach((m, i) => { if (m.visible) { m.position.y = 1.75 + Math.abs(Math.sin(t * 2.4 + i)) * 0.22; m.rotation.z = Math.sin(t * 2.4 + i) * 0.07; } }); }
}
