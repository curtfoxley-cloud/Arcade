// The arcade itself: carpet, wall, and a back row of old cabinets.
import * as THREE from 'three';
import { SPOTS } from '../data/catalog.js';
import { plain, canvasTex, fitText } from './materials.js';
import { fuse } from './fuse.js';
const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };

export function buildRoom() {
  const g = new THREE.Group(), END = Math.max(...Object.values(SPOTS));
  const carpet = canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#3a1f3f'; c.fillRect(0, 0, w, w); const col = ['#e4573d', '#f2b13d', '#2fa394', '#d9669a', '#6b4a8f']; c.lineCap = 'round';
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 46; i++) {
      const x = 40 + r() * (w - 80), y = 40 + r() * (w - 80), a = r() * 6.3; c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = c.fillStyle = col[i % 5]; c.lineWidth = 7; c.beginPath();
      if (i % 4 === 0) { for (let k = 0; k < 4; k++) c.arc(-24 + k * 16, 0, 8, Math.PI, 0, k % 2); c.stroke(); } else if (i % 4 === 1) { c.moveTo(0, -13); c.lineTo(12, 9); c.lineTo(-12, 9); c.closePath(); c.stroke(); } else if (i % 4 === 2) { c.arc(0, 0, 6, 0, 7); c.fill(); } else { c.moveTo(-14, 0); c.lineTo(14, 0); c.stroke(); } c.restore();
    }
  }, [9.5, 4]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(170, 60), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.position.set(34, 0, 8); floor.receiveShadow = true; g.add(floor);
  const wall = canvasTex(256, 512, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#5d2440'); q.addColorStop(1, '#7d3145'); c.fillStyle = q; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,190,120,.09)'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 30, h); c.fillStyle = '#4a2a24'; c.fillRect(0, h * 0.79, w, h * 0.21); c.fillStyle = '#c98a45'; c.fillRect(0, h * 0.785, w, 6); }, [19, 1]);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(170, 24), new THREE.MeshStandardMaterial({ map: wall, roughness: 0.9 })); back.position.set(34, 12, -9); g.add(back);
  for (const [y, c] of [[17.4, '#ff7a4d'], [17.9, '#ffc45a']]) { const t = new THREE.Mesh(new THREE.BoxGeometry(170, 0.13, 0.13), new THREE.MeshBasicMaterial({ color: c })); t.position.set(34, y, -8.8); g.add(t); }

  // The house sign.
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 6.3), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(840, 630, (c, w) => {
    c.textAlign = 'center'; c.lineJoin = 'round';
    for (const [t, y, s] of [['The', 215, 190], ['Claw', 480, 262]]) { c.font = `${s}px Shrikhand`; c.shadowColor = '#ff5a35'; c.shadowBlur = 46; c.strokeStyle = '#e4473a'; c.lineWidth = 26; c.strokeText(t, w / 2, y + 8); c.shadowBlur = 0; c.fillStyle = '#fff0cf'; c.fillText(t, w / 2, y); }
  }) })); sign.scale.setScalar(0.76); sign.position.set(20.8, 13.4, -8.7); g.add(sign);

  // Out-of-order cabinets. Scenery, and labeled that way.
  const names = [['Moose Command', '#2fa394'], ['Tax Racer', '#e4573d'], ['Pong, Probably', '#f2b13d'], ['Lake Effect', '#5f8fd0'], ['Goose Trial', '#d9669a'], ['Brick Friend', '#8bbf5a']];
  [-17, -13, -9, END + 6.5, END + 10.5, END + 14.5].forEach((x, i) => {
    const [name, color] = names[i], k = new THREE.Group(), body = plain(color, { roughness: 0.7 }), dark = plain('#241723');
    k.add(box(3, 3.6, 2.6, body, 0, 1.8, 0), box(3, 3.2, 1.9, body, 0, 5.2, -0.35), box(3.02, 0.35, 1.3, dark, 0, 3.75, 0.9));
    const label = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.85), new THREE.MeshBasicMaterial({ map: canvasTex(256, 78, (c, w, h) => { c.fillStyle = '#fff0cf'; c.fillRect(0, 0, w, h); c.fillStyle = '#3a1f3f'; c.textAlign = 'center'; fitText(c, name, w / 2, 51, 236, 38); }) })); label.position.set(0, 6.3, 0.62); k.add(label);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.7), new THREE.MeshBasicMaterial({ map: canvasTex(128, 92, (c, w, h) => { c.fillStyle = '#1b2430'; c.fillRect(0, 0, w, h); c.fillStyle = color; c.textAlign = 'center'; c.font = '700 17px Rubik'; c.fillText('OUT OF', w / 2, 42); c.fillText('ORDER', w / 2, 62); }) })); scr.position.set(0, 4.85, 0.61); k.add(scr);
    k.position.set(x, 0, -6.6); g.add(k);
  });
  return fuse(g);
}
