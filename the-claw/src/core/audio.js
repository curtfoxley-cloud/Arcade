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
  drumroll() { for (let i = 0; i < 14; i++) this.hiss({ t: i * 0.055, len: 0.05, f: 900, q: 0.8, gain: 0.1 + i * 0.012 }); this.tone(110, { t: 0.8, len: 0.3, to: 70, gain: 0.35 }); }
  bell() { for (const [f, g] of [[440, 0.16], [886, 0.07], [1322, 0.04]]) this.tone(f, { len: 2.4, gain: g, type: 'sine' }); }
  rip() { this.hiss({ len: 0.05, f: 3400, to: 2400, q: 1.5, gain: 0.3 }); }
  tear() { this.hiss({ len: 0.2, f: 2600, to: 5200, q: 1.2, gain: 0.4 }); }
  // The machine rocks, then lands.
  shove() { this.hiss({ len: 0.18, f: 240, to: 160, q: 1.2, gain: 0.3 }); this.tone(74, { len: 0.2, to: 58, gain: 0.16, type: 'sawtooth' }); }
  thump() { this.tone(82, { len: 0.2, to: 38, gain: 0.5 }); this.hiss({ len: 0.09, f: 420, gain: 0.35 }); for (let i = 0; i < 4; i++) this.tone(1500 + i * 310, { t: 0.02 + i * 0.035, len: 0.03, gain: 0.03 }); }
  alarm() { for (let i = 0; i < 4; i++) { this.tone(740, { t: i * 0.24, len: 0.11, gain: 0.1, type: 'square' }); this.tone(560, { t: i * 0.24 + 0.12, len: 0.11, gain: 0.1, type: 'square' }); } }
  miss() { this.tone(330, { len: 0.18, gain: 0.12 }); this.tone(247, { t: 0.16, len: 0.32, gain: 0.12 }); }
}
