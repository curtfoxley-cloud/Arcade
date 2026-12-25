// The spotlight view: opens capsules, shows one item large, and lets you rotate or squish it.
import * as THREE from 'three';
import { buildModel } from './models.js';
import { dented, meshFor, MAT, plain } from './materials.js';
import { capsuleMesh } from './capsule.js';
import { ticketModel } from './ticket.js';
import { lowest } from './support.js';
import { Squish } from '../gasha/squish.js';
import { RARITY } from '../data/rarity.js';

const M = new THREE.Matrix4();
export class Stage {
  constructor(env, view) {
    this.view = view;
    this.scene = new THREE.Scene(); this.scene.environment = env; this.scene.environmentIntensity = 0.42; this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60); this.cam.position.set(0, 0.55, 5.2); this.cam.lookAt(0, 0, 0);
    this.scene.add(new THREE.HemisphereLight('#fff4e0', '#7a3b4a', 1.1)); this.lamps = [this.scene.children.at(-1)]; const k = new THREE.DirectionalLight('#fff1d8', 1.9); k.position.set(2.5, 4, 4); this.scene.add(k); this.lamps.push(k); this.lit = this.lamps.map(l => l.intensity); this.dark = 0;
    this.dim = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshBasicMaterial({ color: '#2a1220', transparent: true, opacity: 0.86, depthWrite: false })); this.dim.position.z = -8; this.dim.renderOrder = -10; this.scene.add(this.dim);
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.translate(256, 256); g.fillStyle = '#fff'; for (let i = 0; i < 14; i++) { g.rotate(Math.PI / 7); g.beginPath(); g.moveTo(0, 0); g.lineTo(-34, -256); g.lineTo(34, -256); g.fill(); } g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; const q = g.createRadialGradient(256, 256, 20, 256, 256, 256); q.addColorStop(0, '#fff'); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, 512, 512);
    this.rays = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0.4, depthWrite: false })); this.rays.position.z = -3; this.rays.renderOrder = -5; this.scene.add(this.rays);
    this.foot = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.16, 48), plain('#8e2a3c', { roughness: 0.8 })); this.scene.add(this.foot); this.rim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.03, 8, 48).rotateX(Math.PI / 2), plain('#f4b13d', { metalness: 0.7, roughness: 0.3 })); this.scene.add(this.rim);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.6, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#2a0a14', transparent: true, opacity: 0.35, depthWrite: false })); this.scene.add(this.shadow);
    this.holder = new THREE.Group(); this.scene.add(this.holder); this.u = { uPoke: { value: new THREE.Vector3() }, uDir: { value: new THREE.Vector3(0, -1, 0) }, uDepth: { value: 0 } }; this.ray = new THREE.Raycaster(); this.item = null; this.spin = 0; this.bits = [];
  }
  clear() { this.live?.dispose(); this.live = null; this.foot.visible = this.rim.visible = this.shadow.visible = true; this.holder.clear(); this.item = null; this.capsule = null; this.bits = []; this.scene.remove(...(this.loose ?? [])); this.loose = []; }
  #put(item) {
    const model = item.art ? ticketModel(this.view, item) : buildModel(item), soft = !!item.squish; this.item = item; this.softItem = soft; this.squish = new Squish(item.squish);
    // A monster and its city are two pieces, so one can jump and the other can feel it.
    this.town = this.beast = null; this.air = this.fall = this.hit = this.vhit = 0; const cut = only => meshFor(buildModel({ ...item, id: `${item.id}:${only}`, opts: { ...item.opts, only } }));
    if (item.stomp) { this.mesh = new THREE.Group(); this.beast = item.opts?.city ? cut('body') : meshFor(model); this.mesh.add(this.beast); if (item.opts?.city) this.mesh.add(this.town = cut('city')); }
    else this.mesh = model.group ?? meshFor(model, 1, k => soft ? dented(k, this.u) : MAT[k]); this.fit = soft ? 1.45 / Math.max(model.size.x, model.size.y, model.size.z * 0.9) : Math.min(1.9 / Math.max(model.size.x, model.size.z * 0.9), 1.45 / model.size.y); this.mesh.scale.setScalar(this.fit); this.mesh.position.set(-model.center.x * this.fit, -model.minY * this.fit, -model.center.z * this.fit); this.half = model.size.y * this.fit / 2; this.model = model;
    // Pivot sits on the plinth so squishing flattens onto it.
    this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.pivot.position.y = -this.half; this.holder.add(this.pivot); this.age = 0; this.yaw = soft ? 0 : item.source === 'claw' ? -0.4 : -0.15; this.pitch = item.tilt ?? 0; this.vyaw = 0; this.grow = 1; this.u.uDepth.value = 0;
    this.rays.material.color.set(RARITY[item.rarity].color);
  }
  show(item, { hop = true } = {}) { this.clear(); this.#put(item); if (hop) { this.grow = 0.3; this.squish.kick(-5); } }
  showCapsule(item, color, style) { this.clear(); this.#put(item); this.pivot.visible = false; this.capsule = capsuleMesh(color, style); this.capsule.scale.setScalar(2.7); this.holder.add(this.capsule); this.twist = 0; this.wob = 0; this.rays.material.color.set('#ffd98a'); }
  // A pull-tab ticket, facing you.
  showTicket(live) { this.clear(); this.live = live; this.foot.visible = this.rim.visible = this.shadow.visible = false; live.group.scale.setScalar(1.2); live.group.rotation.x = -0.13; this.holder.add(live.group); this.rays.material.color.set('#ffd98a'); }
  // The box around tab i, in screen pixels.
  tabBox(i) { this.live.group.updateWorldMatrix(true, false); this.cam.updateMatrixWorld(); const [a, b] = this.live.corners(i).map(v => this.live.group.localToWorld(v).project(this.cam)); return { x0: (a.x + 1) / 2 * innerWidth, x1: (b.x + 1) / 2 * innerWidth, y0: (1 - a.y) / 2 * innerHeight, y1: (1 - b.y) / 2 * innerHeight }; }
  // p goes 0 to 1 as the player twists.
  setTwist(p) { this.twist = p; }
  pop() {
    const c = this.capsule; if (!c) return; this.capsule = null; this.holder.remove(c); this.loose = [];
    for (const [h, vx, vy, w] of [[c.top, 1.3, 5.2, 7], [c.bottom, -1.5, 2.4, -6]]) { h.scale.setScalar(2.7); h.position.set(0, 0, 0.1); this.scene.add(h); this.loose.push(h); this.bits.push({ m: h, v: new THREE.Vector3(vx, vy, 1), w }); }
    this.pivot.visible = true; this.grow = 0.35; this.squish.kick(-8); this.rays.material.color.set(RARITY[this.item.rarity].color);
  }
  // Slot is the DOM box the item should sit inside. Zoom above 1 suits wide, flat things.
  layout(rect, W, H, zoom = 1) {
    this.rect = rect; this.cam.aspect = W / H; const need = Math.min(rect.width, rect.height * 1.05) * zoom, scale = H / Math.max(60, need); this.cam.setViewOffset(W, H, W / 2 - (rect.left + rect.width / 2), H / 2 - (rect.top + rect.height / 2), W, H);
    const d = 5 * scale; this.cam.position.set(0, d * 0.13, d); this.cam.lookAt(0, 0, 0); this.cam.far = d + 40; this.cam.updateProjectionMatrix(); this.dim.scale.setScalar(scale);
  }
  #pick(x, y) { const n = new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); this.ray.setFromCamera(n, this.cam); return this.ray.intersectObject(this.pivot, true)[0]; }
  // The point of the item under the finger, in the item's own space.
  pointAt(x, y) { const h = this.item && this.#pick(x, y); if (!h) return null; this.mesh.updateWorldMatrix(true, false); return this.mesh.worldToLocal(h.point.clone()); }
  // Returns 'squish' when a soft item was hit, else 'spin'.
  down(x, y) {
    if (!this.item || this.capsule) return null; const h = this.#pick(x, y); this.last = [x, y]; this.from = [x, y];
    if (h && this.softItem) { this.mesh.updateWorldMatrix(true, false); this.poke(this.mesh.worldToLocal(h.point.clone()), h.point.clone().sub(this.cam.position).normalize().transformDirection(this.mesh.matrixWorld.clone().invert())); this.mode = 'squish'; } else this.mode = 'spin'; this.onBeast = !!h && !!this.beast; return this.mode;
  }
  poke(at, dir) { this.u.uPoke.value.copy(at); this.u.uDir.value.copy(dir); this.squish.press = 1; }
  pokeTop() { const m = this.model; this.poke(new THREE.Vector3(m.center.x, m.center.y + m.size.y / 2, m.center.z + m.size.z * 0.25), new THREE.Vector3(0, -1, 0)); }
  move(x, y) { if (!this.mode) return; if (this.mode === 'spin') { this.vyaw = (x - this.last[0]) * 0.6; this.yaw += (x - this.last[0]) * 0.012; this.pitch = Math.max(-0.6, Math.min(0.9, this.pitch + (y - this.last[1]) * 0.008)); } else this.squish.lean = Math.max(-1, Math.min(1, (x - this.from[0]) / 110)); this.last = [x, y]; }
  up() { const m = this.mode === 'spin' && this.onBeast && Math.hypot(this.last[0] - this.from[0], this.last[1] - this.from[1]) < 8 ? 'tap' : this.mode; this.mode = null; this.release(); return m; }
  // Up, and down hard. Returns false in mid-air.
  stomp() { if (!this.beast || this.capsule || this.air > 0) return false; this.fall = 4.4; this.air = 0.001; return true; }
  #land(dt) {
    if (this.air > 0) { this.fall -= 15 * dt; this.air += this.fall * dt; if (this.air <= 0) { this.air = 0; this.vhit = 13; this.onLand?.(); } }
    this.vhit += (-this.hit * 420 - this.vhit * 13) * dt; this.hit += this.vhit * dt; const h = this.hit; this.beast.position.y = this.air; this.beast.scale.set(1 + h * 0.22, 1 - h * 0.35, 1 + h * 0.22); if (this.town) this.town.scale.y = Math.max(0.35, 1 - h * 1.1);
  }
  release() { this.squish?.release(); }
  // The lights dip twice, slowly enough to be safe for anyone sensitive to flashing.
  flicker() { if (this.dark <= 0) this.dark = 1.1; }
  update(dt, t, turn = 0) {
    if (this.dark > 0) { this.dark = Math.max(0, this.dark - dt); const k = 1 - 0.72 * Math.sin((1.1 - this.dark) / 1.1 * Math.PI * 2) ** 2; this.lamps.forEach((l, i) => { l.intensity = this.lit[i] * k; }); this.scene.environmentIntensity = 0.42 * k; }
    this.rays.rotation.z = t * 0.12; this.live?.update(dt, t); const base = -(this.half ?? 0.6); this.foot.position.y = base - 0.09; this.rim.position.y = base - 0.02; this.shadow.position.y = base + 0.005;
    if (this.capsule) { const w = this.twist; this.capsule.top.rotation.y = w * Math.PI * 1.5; this.capsule.top.position.y = w * 0.035; this.capsule.rotation.z = Math.sin(t * 40) * 0.025 * w; this.capsule.position.y = base + 0.81; this.shadow.scale.setScalar(1.1); }
    if (this.item && !this.capsule) {
      if (this.beast) for (let i = 0, n = Math.ceil(dt / 0.006); i < n; i++) this.#land(dt / n);
      const s = this.squish; s.update(dt); if (!this.mode) this.age += dt; this.grow += (1 - this.grow) * Math.min(1, dt * 9); const g = this.grow; this.vyaw *= Math.exp(-dt * 3); this.yaw += this.vyaw * dt + turn * dt * 2.6; const xz = s.scaleXZ * g;
      this.pivot.scale.set(xz, s.scaleY * g, xz); this.pivot.rotation.set(this.pitch, this.yaw + (this.softItem ? 0 : Math.sin(this.age * 0.7) * 0.5), -s.x * 0.7); this.pivot.position.x = s.x * 0.25;
      // Tipped over, an item reaches below its own base. Lift it so its lowest point rests on the platter.
      this.pivot.position.y = 0; this.pivot.updateMatrix(); this.mesh.updateMatrix(); this.pivot.position.y = base + 0.004 - Math.min(0, lowest(this.model, M.multiplyMatrices(this.pivot.matrix, this.mesh.matrix))); this.u.uDepth.value = Math.max(-0.1, s.poke) * 0.28 * (this.item.squish?.soft ?? 0) / this.fit * 1.4; this.shadow.scale.setScalar(xz * 1.05);
    }
    for (const b of this.bits) { b.v.y -= 11 * dt; b.m.position.addScaledVector(b.v, dt); b.m.rotation.z -= b.w * dt; b.m.rotation.x += b.w * 0.5 * dt; }
  }
}
