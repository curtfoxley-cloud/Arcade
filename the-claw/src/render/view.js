// Renderer, lights, cameras, and thumbnails.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildRoom } from './room.js';
import { Stage } from './stage.js';
import { meshFor } from './materials.js';
import { buildModel } from './models.js';
import { ticketThumb } from './ticket.js';

export class View {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: matchMedia('(pointer: coarse)').matches ? 'default' : 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 0.92; r.autoClear = false; r.setClearColor('#2a1220');
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    const s = this.scene = new THREE.Scene(); s.environment = this.env; s.environmentIntensity = 0.32; s.fog = new THREE.Fog('#3a1a2c', 26, 60);
    const sky = new THREE.HemisphereLight('#ffe9cf', '#5a2f4a', 1.15); s.add(sky); const k = this.key = new THREE.DirectionalLight('#fff0d6', 2.1); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); k.shadow.bias = -0.0006; k.shadow.normalBias = 0.03; Object.assign(k.shadow.camera, { left: -5, right: 5, top: 7, bottom: -5, near: 1, far: 34 }); s.add(k, k.target);
    // The arcade by day, and after hours for Zen Mode. `mood` fades from 0 to 1.
    const DAY = { sky: '#ffe9cf', key: '#fff0d6', fog: '#3a1a2c', a: 1.15, b: 2.1 }, NIGHT = { sky: '#9fb0ff', key: '#ffb678', fog: '#141433', a: 0.5, b: 0.8 }, tint = k => new THREE.Color(DAY[k]).lerp(new THREE.Color(NIGHT[k]), this.mood); this.mood = this.evening = 0;
    this.light = () => { sky.color.copy(tint('sky')); k.color.copy(tint('key')); s.fog.color.copy(tint('fog')); sky.intensity = DAY.a + (NIGHT.a - DAY.a) * this.mood; k.intensity = DAY.b + (NIGHT.b - DAY.b) * this.mood; s.environmentIntensity = 0.32 - 0.1 * this.mood; };
    s.add(buildRoom()); this.cam = new THREE.PerspectiveCamera(38, 1, 0.3, 140); this.pos = new THREE.Vector3(3, 7, 26); this.at = new THREE.Vector3(5, 5, 0); this.look = this.at.clone(); this.cam.position.copy(this.pos); this.stage = new Stage(this.env, this); this.lamps = [0, 1].map(() => { const l = new THREE.PointLight('#ffffff', 0, 10, 1.8); s.add(l); return l; }); this.thumbs = new Map(); this.quality = 'auto'; this.handheld = matchMedia('(pointer: coarse)').matches;
    this.resize();
  }
  // 'auto' draws fewer pixels on a phone, 'high' draws them all, and 'low' also drops the shadows.
  setQuality(q) { this.quality = q; const on = q !== 'low'; if (on === this.r.shadowMap.enabled) { this.resize(); return; } this.r.shadowMap.enabled = this.key.castShadow = on; this.scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); this.resize(); }
  // A phone can report its old size when it turns, so the draw loop calls this on every refresh. True means the size changed.
  fit() { if (innerWidth === this.w && innerHeight === this.h) return false; this.resize(); return true; }
  resize() { const w = this.w = innerWidth, h = this.h = innerHeight; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.quality === 'low' ? 1 : this.quality === 'auto' && this.handheld ? 1.25 : 1.75)); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // Aim the camera. Narrow screens step back so the machine still fits.
  aim(pos, look, { width = 9, snap = false } = {}) { const dir = pos.clone().sub(look), dist = dir.length(), need = width / (2 * Math.tan(this.cam.fov * Math.PI / 360) * this.cam.aspect); this.pos.copy(look).addScaledVector(dir, Math.max(1, need / dist)); this.look.copy(look); if (snap) { this.cam.position.copy(this.pos); this.at.copy(this.look); } }
  lightOn(x, z = 0, wide = false) { if (wide !== this.wide) { this.wide = wide; const s = this.key.shadow.camera, k = wide ? 3 : 1; s.left = -5 * k; s.right = 5 * k; s.top = wide ? 9 : 7; s.updateProjectionMatrix(); } this.key.position.set(x + 4, 17, z + 9); this.key.target.position.set(x, 4, z); }
  // Moves the light toward evening, or back to day.
  fade(dt) { if (this.mood === this.evening) return; const d = this.evening - this.mood; this.mood = Math.abs(d) < 0.01 ? this.evening : this.mood + d * (1 - Math.exp(-dt * 2.5)); this.light(); }
  // Every light costs time on every pixel, so there are two lamps in the whole arcade. They go where you look.
  lampsAt(views) { this.lamps.forEach((l, i) => { const v = views[i]?.lamp; l.intensity = v?.power ?? 0; if (!v) return; l.color.set(v.color); l.distance = v.reach; l.position.set(views[i].root.position.x + v.x, v.y, v.z); }); }
  // `still` scenes keep their shadows for a while instead of drawing them again every frame.
  shadows(still, dt) { const m = this.r.shadowMap; m.autoUpdate = !still && !(this.quality === 'auto' && this.handheld); if (!still) { this.shT = 0; if (!m.autoUpdate) { this.odd = !this.odd; if (this.odd) m.needsUpdate = true; } return; } if ((this.shT -= dt) <= 0) { this.shT = 0.5; m.needsUpdate = true; } }
  render(dt, { world = true, stage = false } = {}) {
    const k = this.snap ? 1 : 1 - Math.exp(-dt * 6); this.snap = false; this.cam.position.lerp(this.pos, k); this.at.lerp(this.look, k); this.cam.lookAt(this.at); const far = this.cam.position.distanceTo(this.at); this.scene.fog.near = far + 3; this.scene.fog.far = far + 42; this.r.clear(); if (world) this.r.render(this.scene, this.cam); if (stage) { this.r.clearDepth(); this.r.render(this.stage.scene, this.stage.cam); }
  }
  project(v) { const p = v.clone().project(this.cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }
  thumb(item) {
    if (item.art) return ticketThumb(this, item); if (this.thumbs.has(item.id)) return this.thumbs.get(item.id);
    const c = document.createElement('canvas'); c.width = c.height = 144; c.getContext('2d').drawImage(this.icon(item), 0, 0, 144, 144); const url = c.toDataURL(); this.thumbs.set(item.id, url); return url;
  }
  // A small picture of a model, on a clear background.
  icon(item) {
    this.icons ??= new Map(); if (this.icons.has(item.id)) return this.icons.get(item.id);
    if (!this.th) { const s = new THREE.Scene(); s.environment = this.env; s.environmentIntensity = 0.36; s.add(new THREE.HemisphereLight('#fff4e0', '#7a3b4a', 0.95)); const l = new THREE.DirectionalLight('#fff1d8', 1.6); l.position.set(2, 4, 4); s.add(l); const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 30); this.th = { s, cam, rt: new THREE.WebGLRenderTarget(288, 288, { samples: 4, colorSpace: THREE.SRGBColorSpace }) }; }
    const { s, cam, rt } = this.th, model = buildModel(item), g = meshFor(model), R = model.size.length() / 2; g.position.copy(model.center).negate(); const piv = new THREE.Group(); piv.add(g); piv.rotation.y = item.source === 'claw' ? -0.45 : 0.15; s.add(piv); cam.position.set(0, R * 1.3, R * 4.3); cam.lookAt(0, 0, 0);
    const px = new Uint8Array(288 * 288 * 4), old = this.r.getClearAlpha(), oc = this.r.getClearColor(new THREE.Color()); this.r.setRenderTarget(rt); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(s, cam); this.r.readRenderTargetPixels(rt, 0, 0, 288, 288, px); this.r.setRenderTarget(null); this.r.setClearColor(oc, old); s.remove(piv);
    const big = document.createElement('canvas'); big.width = big.height = 288; const im = new ImageData(288, 288); for (let y = 0; y < 288; y++) for (let x = 0; x < 288; x++) { const a = ((287 - y) * 288 + x) * 4, b = (y * 288 + x) * 4; for (let i = 0; i < 3; i++) im.data[b + i] = px[a + i]; im.data[b + 3] = px[a + 3]; } big.getContext('2d').putImageData(im, 0, 0);
    this.icons.set(item.id, big); return big;
  }
}
