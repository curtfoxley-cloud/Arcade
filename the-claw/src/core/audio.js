// Every sound is synthesized here. No audio files.
export class Audio {
  constructor() { this.volume = 0.7; }
  // Browsers want a tap or key press first.
  wake() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC(); this.out = c.createGain(); this.out.gain.value = this.volume; this.out.connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(); this.motorGain = c.createGain(); this.motorGain.gain.value = 0;
    o.type = 'sawtooth'; o.frequency.value = 62; o2.type = 'square'; o2.frequency.value = 93.5; f.type = 'lowpass'; f.frequency.value = 420; this.motorOsc = [o, o2];
    o.connect(f); o2.connect(f); f.connect(this.motorGain).connect(this.out); o.start(); o2.start();
  }
  // An audio engine uses power even when it is silent. Stop it while nobody plays.
  rest() { if (this.ctx?.state === 'running') this.ctx.suspend().catch(() => {}); }
  setVolume(v) { this.volume = v; if (this.out) this.out.gain.value = v; }
  motor(speed) { if (!this.ctx) return; const t = this.ctx.currentTime; this.motorGain.gain.setTargetAtTime(Math.min(0.1, speed * 0.05), t, 0.05); this.motorOsc.forEach((o, i) => o.frequency.setTargetAtTime((i ? 93.5 : 62) * (0.8 + speed * 0.2), t, 0.08)); }
  tone(f, { t = 0, len = 0.12, type = 'triangle', gain = 0.2, to = f } = {}) {
    if (!this.ctx) return; const c = this.ctx, s = c.currentTime + t, o = c.createOscillator(), g = c.createGain(); o.type = type;
    o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + len); g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(gain, s + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, s + len);
    o.connect(g).connect(this.out); o.start(s); o.stop(s + len + 0.02);
  }
  hiss({ t = 0, len = 0.1, f = 1200, q = 1, gain = 0.25, to = f } = {}) {
    if (!this.ctx) return; const c = this.ctx, s = c.currentTime + t, n = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); n.buffer = this.noise; b.type = 'bandpass'; b.Q.value = q;
    b.frequency.setValueAtTime(f, s); b.frequency.exponentialRampToValueAtTime(to, s + len); g.gain.setValueAtTime(gain, s); g.gain.exponentialRampToValueAtTime(0.0001, s + len); n.connect(b).connect(g).connect(this.out); n.start(s, Math.random() * 0.5); n.stop(s + len);
  }
  // Zen Mode music: slow chords, and now and then one soft note on top. Written as it plays, so it never loops.
  // Call it every frame. It writes the next chord shortly before the last one fades.
  music(on) {
    if (!this.ctx || this.ctx.state !== 'running') return; const c = this.ctx, now = c.currentTime;
    if (!this.band) { this.band = c.createGain(); this.band.gain.value = 0; const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; this.band.connect(f).connect(this.out); this.next = 0; this.bar = 0; }
    if (on !== this.playing) { this.playing = on; this.band.gain.setTargetAtTime(on ? 1 : 0, now, on ? 1.2 : 0.4); if (on) this.next = now + 0.1; } if (!on || now < this.next - 0.3) return;
    const at = Math.max(now + 0.05, this.next), chord = [[130.8, 196, 329.6, 493.9], [110, 164.8, 261.6, 392], [87.3, 174.6, 261.6, 329.6], [98, 146.8, 293.7, 440]][this.bar++ % 4]; this.next = at + 6;
    chord.forEach((f, i) => this.#swell(f, at + i * 0.12, 7.6, i ? 0.034 : 0.06, 2.2)); const scale = [523.3, 587.3, 659.3, 784, 880, 1046.5]; for (let i = 0; i < 4; i++) if (Math.random() < 0.55) this.#swell(scale[Math.floor(Math.random() * 6)], at + 1 + i * 1.25, 2.6, 0.03, 0.03);
  }
  #swell(f, t, len, gain, rise) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + rise); g.gain.setTargetAtTime(0, t + rise, (len - rise) / 4); o.connect(g).connect(this.band); o.start(t); o.stop(t + len); }
  ui() { this.tone(520, { len: 0.05, gain: 0.07 }); }
  press() { this.tone(300, { len: 0.08, gain: 0.16, to: 220, type: 'square' }); }
  coin() { this.tone(1250, { len: 0.09, gain: 0.12 }); this.tone(1680, { t: 0.07, len: 0.22, gain: 0.12 }); }
  clunk(g = 1) { this.tone(130, { len: 0.12, to: 60, gain: 0.35 * g }); this.hiss({ len: 0.05, f: 900, gain: 0.2 * g }); }
  ratchet() { this.hiss({ len: 0.025, f: 2600, q: 4, gain: 0.35 }); this.tone(210, { len: 0.03, gain: 0.08, type: 'square' }); }
  tap(g = 1) { this.tone(700, { len: 0.05, to: 380, gain: 0.12 * g }); }
  pop() { this.tone(260, { len: 0.12, to: 900, gain: 0.3 }); this.hiss({ len: 0.08, f: 1800, gain: 0.3 }); }
  squish() { this.hiss({ len: 0.16, f: 700, to: 260, q: 2.5, gain: 0.35 }); this.tone(190, { len: 0.16, to: 110, gain: 0.14, type: 'sine' }); }
  boing() { this.tone(150, { len: 0.2, to: 330, gain: 0.16, type: 'sine' }); }
  win(big) { const n = big ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047]; n.forEach((f, i) => this.tone(f, { t: i * 0.09, len: 0.28, gain: 0.16 })); }
  horn() { for (const [t, len] of [[0, 0.9], [1.05, 0.35], [1.5, 0.35]]) for (const f of [87, 110, 131]) this.tone(f, { t, len, gain: 0.13, type: 'sawtooth', to: f * 0.97 }); }
  flyby() { this.hiss({ len: 1.5, f: 300, to: 1500, q: 0.9, gain: 0.3 }); this.tone(92, { len: 0.8, to: 150, gain: 0.14, type: 'sawtooth' }); this.tone(150, { t: 0.8, len: 0.9, to: 70, gain: 0.14, type: 'sawtooth' }); }
  // A low swell, a creak, and one wrong note on a small piano.
  spook() { this.tone(62, { len: 0.9, to: 48, gain: 0.16, type: 'sawtooth' }); this.tone(310, { t: 0.08, len: 0.35, to: 190, gain: 0.04, type: 'sawtooth' }); this.tone(1245, { t: 0.3, len: 0.7, gain: 0.05 }); this.tone(1319, { t: 0.32, len: 0.7, gain: 0.04 }); }
  // A rubber stamp comes down on a form.
  stamp() { this.tone(110, { len: 0.12, to: 60, gain: 0.3 }); this.hiss({ len: 0.06, f: 900, q: 0.8, gain: 0.25 }); }
  // Somebody is gathering energy, and then letting it go.
  charge() { this.tone(90, { len: 0.42, to: 620, gain: 0.13, type: 'sawtooth' }); this.hiss({ len: 0.4, f: 400, to: 2600, q: 1.5, gain: 0.2 }); this.tone(880, { t: 0.38, len: 0.3, to: 220, gain: 0.13, type: 'square' }); }
  powerup() { for (let i = 0; i < 4; i++) { this.clunk(0.5); this.hiss({ t: i * 0.16, len: 0.06, f: 1500 + i * 300, q: 3, gain: 0.22 }); this.tone(140 + i * 30, { t: i * 0.16, len: 0.08, gain: 0.16, type: 'square' }); } this.tone(70, { t: 0.7, len: 0.9, to: 420, gain: 0.14, type: 'sawtooth' }); this.tone(840, { t: 1.55, len: 0.35, gain: 0.12 }); this.tone(1260, { t: 1.65, len: 0.4, gain: 0.1 }); }
  drumroll() { for (let i = 0; i < 14; i++) this.hiss({ t: i * 0.055, len: 0.05, f: 900, q: 0.8, gain: 0.1 + i * 0.012 }); this.tone(110, { t: 0.8, len: 0.3, to: 70, gain: 0.35 }); }
  // Pinball. Hits climb a five-note scale, so a run of them turns into a tune.
  note(i) { const s = [0, 2, 4, 7, 9]; return 392 * 2 ** ((s[i % 5] + 12 * Math.floor(i / 5)) / 12); }
  flip() { this.tone(170, { len: 0.045, to: 90, gain: 0.22, type: 'square' }); this.hiss({ len: 0.025, f: 1900, gain: 0.2 }); }
  bat(v) { this.tone(240, { len: 0.06, to: 120, gain: Math.min(0.3, v * 0.012) }); this.hiss({ len: 0.03, f: 2400, gain: Math.min(0.25, v * 0.01) }); }
  tick(v) { this.hiss({ len: 0.02, f: 2900, q: 3, gain: Math.min(0.14, v * 0.006) }); }
  shield(i) { const f = this.note(i); this.tone(f, { len: 0.2, gain: 0.2 }); this.tone(f * 2.01, { len: 0.12, gain: 0.08, type: 'square' }); this.tone(120, { len: 0.09, to: 55, gain: 0.35 }); this.hiss({ len: 0.04, f: 3200, gain: 0.2 }); }
  sling() { this.tone(300, { len: 0.08, to: 520, gain: 0.16, type: 'square' }); this.hiss({ len: 0.03, f: 1500, gain: 0.2 }); }
  hissy(i) { this.hiss({ len: 0.18, f: 3600, to: 5600, q: 2, gain: 0.22 }); this.tone(this.note(i) / 2, { len: 0.16, to: this.note(i) / 3, gain: 0.2, type: 'sawtooth' }); }
  knock(n) { this.tone(190 + n * 45, { len: 0.09, to: 120, gain: 0.35 }); this.hiss({ len: 0.05, f: 800, gain: 0.3 }); this.tone(this.note(n + 2), { t: 0.05, len: 0.18, gain: 0.13 }); }
  anvil(n) { for (const [k, g] of [[1, 0.16], [2.76, 0.09], [5.4, 0.05]]) this.tone((520 + n * 70) * k, { len: 0.45, gain: g, type: 'sine' }); this.hiss({ len: 0.03, f: 5000, gain: 0.25 }); }
  chime(i) { this.tone(this.note(5 + i * 2), { len: 0.35, gain: 0.15, type: 'sine' }); }
  whirl() { for (let i = 0; i < 6; i++) this.hiss({ t: i * 0.045, len: 0.025, f: 2100 + i * 160, q: 5, gain: 0.22 }); }
  climb() { this.tone(260, { len: 0.4, to: 700, gain: 0.1, type: 'sine' }); }
  rainbow(c = 1) { for (let i = 0; i < 6; i++) this.tone(this.note(i + c * 2), { t: i * 0.05, len: 0.22, gain: 0.13 }); }
  swoosh(c = 1) { this.hiss({ len: 0.32, f: 500, to: 3200, q: 1.1, gain: 0.25 }); this.tone(this.note(c + 4), { t: 0.1, len: 0.25, gain: 0.12 }); }
  horn2() { for (const f of [98, 147, 196]) { this.tone(f, { len: 0.28, gain: 0.12, type: 'sawtooth' }); this.tone(f * 1.335, { t: 0.26, len: 0.7, gain: 0.13, type: 'sawtooth' }); } }
  jackpot() { for (let i = 0; i < 12; i++) this.tone(this.note(i + 3), { t: i * 0.045, len: 0.2, gain: 0.13, type: i % 2 ? 'square' : 'triangle' }); this.tone(90, { len: 0.6, to: 45, gain: 0.45 }); for (let i = 0; i < 5; i++) this.hiss({ t: 0.5 + i * 0.07, len: 0.06, f: 4200 + i * 300, gain: 0.16 }); }
  drums(i) { const k = [1, 0, 0.5, 0.7, 1, 0, 0.7, 0.5][i]; if (k) { this.tone(i % 4 ? 105 : 78, { len: 0.16, to: 44, gain: 0.34 * k }); this.hiss({ len: 0.04, f: 380, gain: 0.16 * k }); } }
  sink() { this.tone(330, { len: 0.7, to: 82, gain: 0.2 }); this.tone(220, { t: 0.12, len: 0.8, to: 55, gain: 0.16, type: 'sawtooth' }); }
  bell() { for (const [f, g] of [[440, 0.16], [886, 0.07], [1322, 0.04]]) this.tone(f, { len: 2.4, gain: g, type: 'sine' }); }
  rip() { this.hiss({ len: 0.05, f: 3400, to: 2400, q: 1.5, gain: 0.3 }); }
  tear() { this.hiss({ len: 0.2, f: 2600, to: 5200, q: 1.2, gain: 0.4 }); }
  // The machine rocks, then lands.
  shove() { this.hiss({ len: 0.18, f: 240, to: 160, q: 1.2, gain: 0.3 }); this.tone(74, { len: 0.2, to: 58, gain: 0.16, type: 'sawtooth' }); }
  thump() { this.tone(82, { len: 0.2, to: 38, gain: 0.5 }); this.hiss({ len: 0.09, f: 420, gain: 0.35 }); for (let i = 0; i < 4; i++) this.tone(1500 + i * 310, { t: 0.02 + i * 0.035, len: 0.03, gain: 0.03 }); }
  alarm() { for (let i = 0; i < 4; i++) { this.tone(740, { t: i * 0.24, len: 0.11, gain: 0.1, type: 'square' }); this.tone(560, { t: i * 0.24 + 0.12, len: 0.11, gain: 0.1, type: 'square' }); } }
  miss() { this.tone(330, { len: 0.18, gain: 0.12 }); this.tone(247, { t: 0.16, len: 0.32, gain: 0.12 }); }
}
