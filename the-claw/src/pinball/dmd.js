// The dot-matrix display: 96 by 48 dots in four shades of orange, like the machines of 1991.
// It shows the score, and it plays a short scene for each big moment. The page draws it as one small picture.
export const W = 96, H = 48;
const CELL = 6;
// Each letter is five columns. The lowest bit is the top dot.
const FONT = {}; {
  const put = (chars, hex) => [...chars].forEach((c, i) => { FONT[c] = [0, 1, 2, 3, 4].map(k => parseInt(hex.slice(i * 10 + k * 2, i * 10 + k * 2 + 2), 16)); });
  put('ABCDEFGHIJKLM', '7E1111117E7F494949363E414141227F4141221C7F494949417F090909013E4149497A7F0808087F00417F41002040413F017F081422417F404040407F020C027F');
  put('NOPQRSTUVWXYZ', '7F0408107F3E4141413E7F090909063E4151215E7F09192946464949493101017F01013F4040403F1F2040201F3F4038403F631408146307087008076151494543');
  put('0123456789', '3E5149453E00427F400042615149462141454B311814127F1027454545393C4A49493001710905033649494936064949291E');
  put('.,\'!?:-+/&%', '00606000000050300000000003000000005F000002015109060036360000080808080808083E0808201008040236495522502313086462');
}
export const width = (t, k = 1) => [...t].reduce((w, c) => w + (c === ' ' ? 4 : c === ',' || c === '.' || c === '\'' || c === '!' ? 4 : 6) * k, -k);
// Breaks a line of words so that each row fits.
export function wrap(t, k = 1, room = W - 4) { const rows = []; for (const w of t.split(' ')) { const at = rows.length - 1; if (at >= 0 && width(`${rows[at]} ${w}`, k) <= room) rows[at] += ` ${w}`; else rows.push(w); } return rows; }

export class Dots {
  constructor() { this.d = new Uint8Array(W * H); }
  clear() { this.d.fill(0); }
  set(x, y, v = 3) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) this.d[y * W + x] = v; }
  rect(x, y, w, h, v = 3) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, v); }
  line(x0, y0, x1, y1, v = 3, t = 1) { const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)); for (let i = 0; i <= n; i++) for (let k = 0; k < t; k++) this.set(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n + k, v); }
  disc(x, y, r, v = 3, s = 1) { for (let j = -Math.ceil(r * s); j <= r * s; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + (j / s) ** 2 <= r * r) this.set(x + i, y + j, v); }
  // `kx` and `ky` make the letters wider and taller.
  text(t, x, y, v = 3, kx = 1, ky = kx) { for (const c of t.toUpperCase()) { const g = FONT[c], thin = '.,\'!'.includes(c); if (g) for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) if (g[i] >> j & 1) this.rect(x + (i - (thin ? 1 : 0)) * kx, y + j * ky, kx, ky, v); x += (c === ' ' || thin ? 4 : 6) * kx; } }
  mid(t, y, v = 3, kx = 1, ky = kx) { this.text(t, Math.round((W - width(t.toUpperCase(), kx)) / 2), y, v, kx, ky); }
  // The largest letters that fit on one row.
  fit(t, y, v = 3, tall = 2) { const kx = width(t.toUpperCase(), 2) <= W ? 2 : 1; this.mid(t, y, v, kx, tall); }
}

const sea = (d, y, t, v = 1) => { for (let x = 0; x < W; x++) { const h = Math.round(Math.sin(x * 0.22 + t * 4) * 1.4); d.set(x, y + h, v + 1); for (let j = y + h + 1; j < H; j++) if ((x + j) % 3 === 0) d.set(x, j, v); } };
function ship(d, x, y, t) { const b = Math.sin(t * 5) * 1.2; y += b; for (let i = -14; i <= 14; i++) { const lift = Math.abs(i / 14) ** 3 * 7; d.line(x + i, y - lift, x + i, y + 3 - lift * 0.7, 3); } d.line(x, y, x, y - 19, 2); for (let i = -8; i <= 8; i++) d.line(x + i, y - 17, x + i, y - 7 + Math.abs(i) * 0.2, (i + 40) % 4 < 2 ? 3 : 1); d.disc(x + 15, y - 9, 1.5, 3); }
// The serpent from the side, with a jaw that opens from 0 to 1.
function serpent(d, x, y, jaw, t) { for (let i = 0; i < 4; i++) d.disc(x - 18 - i * 13, y + 15, 8, i % 2 ? 1 : 2, 0.8); d.line(x - 14, y + 16, x - 5, y + 3, 2, 8); d.disc(x, y, 8, 3, 0.7); d.line(x, y - 4 - jaw * 3, x + 18, y - 3 - jaw * 7, 3, 5); d.line(x, y + 2 + jaw, x + 16, y + 3 + jaw * 7, 2, 4); for (let i = 0; i < 4; i++) { d.line(x + 6 + i * 3, y + 2 - jaw * (3 + i), x + 6 + i * 3, y + 4 - jaw * (3 + i), 3); } d.rect(x + 1, y - 3, 3, 2, 0); d.set(x + 2, y - 3, Math.sin(t * 20) > 0 ? 3 : 1); d.line(x - 4, y - 6, x - 9, y - 11, 2, 2); }
const hammer = (d, x, y, s = 1) => { d.rect(x - 11 * s, y - 6 * s, 22 * s, 12 * s, 3); d.rect(x - 8 * s, y - 3 * s, 16 * s, 6 * s, 1); d.rect(x - 2 * s, y + 6 * s, 4 * s, 13 * s, 2); };
const rays = (d, t, v = 1) => { for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7 + t * 0.9; for (let r = 12; r < 60; r += 1) d.set(48 + Math.cos(a) * r, 24 + Math.sin(a) * r, v); } };
const flash = t => (Math.sin(t * 26) > 0 ? 3 : 2), num = n => Math.round(n).toLocaleString('en-US');
// Letters that sit in a black box, so a scene can move behind them.
const sign = (d, t, y, v = 3, kx = 1, ky = kx) => { const w = width(t.toUpperCase(), kx); d.rect(Math.round((W - w) / 2) - 2, y - 2, w + 4, 7 * ky + 4, 0); d.mid(t, y, v, kx, ky); };
const HEAD = [d => { d.rect(-7, -10, 14, 4, 2); d.line(-9, -6, -9, 5, 2, 3); d.line(8, -6, 8, 5, 2, 3); }, d => { d.rect(-6, -10, 13, 4, 2); d.disc(-5, -12, 3, 2); d.disc(5, -12, 3, 2); d.disc(0, -13, 4, 2); }, d => { d.disc(0, -8, 8, 1, 0.5); d.line(-8, 4, 8, 4, 1, 2); }, d => { d.line(-9, -4, -11, 8, 2, 3); d.line(9, -4, 11, 8, 2, 3); d.rect(-7, -9, 14, 3, 3); }, d => { d.rect(-7, -9, 14, 3, 2); d.disc(0, 7, 6, 2, 0.8); }];
// One of the crew, from the front.
function face(d, i, x, y, t) { const at = { rect: (a, b, w, h, v) => d.rect(x + a, y + b, w, h, v), line: (a, b, c, e, v, k) => d.line(x + a, y + b, x + c, y + e, v, k), disc: (a, b, r, v, s) => d.disc(x + a, y + b, r, v, s) }; at.disc(0, 0, 8, 3); HEAD[i](at); const wink = Math.sin(t * 3) > 0.93; at.rect(-4, -2, 2, wink ? 1 : 2, 0); at.rect(3, -2, 2, wink ? 1 : 2, 0); at.rect(-2, 4, 5, Math.sin(t * 18) > 0 ? 2 : 1, i === 4 ? 1 : 0); }

// Each scene gets the time since it began and the note that started it. `long` is how many seconds it plays.
export const SCENES = {
  ball: { long: 1.5, draw: (d, t, n) => { sea(d, 40, t); ship(d, -20 + t * 90, 38, t); sign(d, `Ball ${n.n}`, 6, 3, 2); } },
  again: { long: 1.8, draw: (d, t) => { d.mid('Shoot again', 8, flash(t), 1, 2); d.mid('Same ball number', 32, 2); } },
  skill: { long: 1.5, draw: (d, t, n) => { rays(d, t * 3); sign(d, 'Skill shot', 8, flash(t), 1, 2); sign(d, num(n.points), 30, 3); } },
  drops: { long: 1.6, draw: (d, t, n) => { d.mid('ODIN', 6, 3, 3); if (t < 0.25) d.rect(0, 0, W, H, 2); d.mid(num(n.points), 36, flash(t)); } },
  hammers: { long: 1.9, draw: (d, t) => { const y = Math.min(18, -20 + t * 160), hit = t > 0.24; if (hit) for (let i = 0; i < 9; i++) d.line(24, 42, 24 + Math.cos(i * 0.7) * t * 50, 42 - Math.sin(i * 0.35) * t * 40, 1); hammer(d, 24, y); if (hit) { d.text('Hammer', 50, 8, 3); d.text('Time', 56, 18, 3); d.text('2X', 58, 31, flash(t), 2); } } },
  lanes: { long: 1.6, draw: (d, t, n) => { d.mid(`Bonus ${n.x2}X`, 8, flash(t), 1, 2); d.mid('Valkyries ready', 32, 2); } },
  saga: { long: 2.4, draw: (d, t, n) => { if (t < 0.5) { const k = t * 100; d.rect(48 - k, 0, k * 2, H, 1); d.mid('Saga', 14, 3, 2); return; } const a = wrap(n.name); a.forEach((r, i) => d.mid(r, 5 + i * 9, 3)); wrap(n.task).forEach((r, i) => d.mid(r, 10 + a.length * 9 + i * 9, 2)); } },
  sagaStep: { long: 0.9, small: true, draw: (d, t, n) => { d.mid(`${n.count - n.have}`, 6, flash(t), 3); d.mid('to go', 34, 2); } },
  sagaTime: { long: 1, small: true, draw: (d, t) => { d.mid('+10', 8, 3, 2); d.mid('seconds', 30, 2); } },
  sagaLost: { long: 1.5, draw: d => { d.mid('Next time', 12, 2); d.mid('Nobody saw that', 28, 1); } },
  sagaWon: { long: 2, draw: (d, t, n) => { rays(d, t); sign(d, 'Saga won', 7, flash(t), 1, 2); sign(d, num(n.points), 30, 3); } },
  crew: { long: 2, draw: (d, t, n) => { const c = n.who; face(d, n.i, 14, 17, t); const a = wrap(c.name, 1, 66); a.forEach((r, i) => d.text(r, 30, 4 + i * 9, 3)); wrap(c.line, 1, 92).slice(0, 2).forEach((r, i) => d.text(r, 2, 31 + i * 9, 2)); if (a.length < 2) d.text(n.left ? `${n.left} to go` : 'All aboard', 30, 16, 1 + (t * 6 & 1)); } },
  voyage: { long: 2.8, draw: (d, t, n) => { sea(d, 40, t * 1.6, 1); ship(d, -16 + t * 46, 37, t); sign(d, 'The ship sails', 3, 3); if (t > 0.9) sign(d, num(n.points), 16, flash(t), 1); if (n.extra && t > 1.5) sign(d, 'Extra ball', 28, 3); } },
  hungry: { long: 2.2, draw: (d, t) => { serpent(d, 44, 20, Math.abs(Math.sin(t * 5)), t); sign(d, t % 0.8 < 0.4 ? 'It is hungry' : 'Hit the serpent', 39, 3); } },
  swallow: { long: 2.5, draw: (d, t) => { if (t < 0.8) { serpent(d, 30, 20, 1 - Math.max(0, t - 0.45) * 2.8, t); d.disc(90 - t * 90, 22, 3, t < 0.55 ? 3 : 0); return; } if (t < 1.5) { d.mid('Gulp', 16, 3, 2); return; } const k = Math.sin(t * 40) * 1.5; d.mid('...', 16 + k, 3, 3); } },
  ragnarok: { long: 2.6, draw: (d, t) => { for (let x = 0; x < W; x += 2) d.line(x, H, x, H - 8 - 9 * Math.abs(Math.sin(x * 0.4 + t * 9)), 1); sign(d, 'Ragnarok', 6, flash(t), 1, 3); if (t > 0.9) sign(d, 'Three balls', 33, 3); } },
  jackpot: { long: 1.6, draw: (d, t, n) => { for (let i = 0; i < 26; i++) d.disc((i * 37) % W, (i * 23 + t * 70) % H, 1.5, 1); sign(d, 'Jackpot', 6, flash(t), 2); sign(d, num(n.points), 29, 3); } },
  super: { long: 2.6, draw: (d, t, n) => { rays(d, t * 4, 2); sign(d, 'Super', 3, 3); sign(d, 'Jackpot', 13, flash(t), 2); sign(d, num(n.points), 34, 3); } },
  valhalla: { long: 3, draw: (d, t) => { rays(d, t, 1); for (const s of [-1, 1]) { const x = 48 + s * Math.min(40, 6 + t * 30); d.rect(x - 3, 4, 6, 40, 2); } sign(d, 'Valhalla', 9, flash(t), 1, 2); if (t > 1) sign(d, 'All shots pay', 32, 3); } },
  feastOver: { long: 1.6, draw: d => { d.mid('The feast', 10, 2); d.mid('is over', 20, 2); d.mid('Bring a coat', 34, 1); } },
  battleOver: { long: 1.4, draw: d => { d.mid('The battle', 12, 2); d.mid('is over', 24, 2); } },
  saved: { long: 1.4, draw: (d, t) => { d.mid('Ball saved', 10, flash(t), 1, 2); d.mid('Go again', 32, 2); } },
  valkyrie: { long: 2, draw: (d, t) => { const x = -10 + t * 60, f = Math.sin(t * 16) * 7; d.disc(x, 24, 3); d.line(x, 22, x - 14, 14 - f, 2, 2); d.line(x, 22, x + 10, 12 - f, 2, 2); d.disc(x, 32, 2.5, 3); sign(d, 'Valkyrie', 2, 3); sign(d, 'She caught it', 38, 2); } },
  tilt: { long: 2, draw: (d, t) => { d.mid('Tilt', 12 + Math.sin(t * 30) * 2, 3, 3); } },
  lost: { long: 2.2, draw: (d, t, n) => { if (!n.points) { d.mid('No bonus', 19, 2); return; } d.mid(`${n.hits} hits`, 3, 2); d.mid(n.x > 1 ? `Bonus ${n.x}X` : 'Bonus', 13, 2); d.fit(num(n.points * Math.min(1, t / 1.3)), 27, t > 1.3 ? flash(t) : 3); } },
};
const BIG = ['ragnarok', 'super', 'valhalla', 'voyage', 'swallow', 'tilt', 'lost', 'again', 'valkyrie'];

export class Display {
  constructor(canvas) { this.dots = new Dots(); this.canvas = canvas; canvas.width = W * CELL; canvas.height = H * CELL; this.g = canvas.getContext('2d', { alpha: false }); this.old = new Uint8Array(W * H).fill(9); this.lamps = Object.assign(document.createElement('canvas'), { width: CELL * 4, height: CELL });
    const c = this.lamps.getContext('2d'); c.fillStyle = '#0d0710'; c.fillRect(0, 0, CELL * 4, CELL); ['#2b140e', '#8a3a10', '#e06a18', '#ffbe48'].forEach((q, i) => { c.fillStyle = q; c.beginPath(); c.arc((i + 0.5) * CELL, CELL / 2, CELL * 0.5, 0, 7); c.fill(); }); this.queue = []; this.now = null; this.clock = this.last = 0; }
  // A big moment cuts in. Small ones wait their turn, and a crowd of them is thinned out.
  show(type, n = {}) {
    const s = SCENES[type]; if (!s) return; const rank = BIG.includes(type) ? 2 : s.small ? 0 : 1, item = { type, n, s, rank, t: 0 }; if (this.now && this.now.type === type) { this.now = item; return; }
    if (!this.now || rank > this.now.rank || (rank === this.now.rank && this.now.t > 0.7)) { this.now = item; return; } if (rank > 0 && !this.queue.some(q => q.type === type)) { this.queue.push(item); if (this.queue.length > 2) this.queue.shift(); }
  }
  stop() { this.now = null; this.queue.length = 0; }
  // `idle` draws what stands there between the scenes. Twenty-four pictures a second is plenty.
  tick(dt, idle) { const t = this.clock += dt;
    if (this.now && (this.now.t += dt) > this.now.s.long) this.now = this.queue.shift() ?? null; if (t - this.last < 1 / 25) return; this.last = t; const d = this.dots; d.clear(); if (this.now) this.now.s.draw(d, this.now.t, this.now.n); else idle(d, t); this.paint();
  }
  // Only the dots that changed are drawn again. Each one is a round light with a dark gap around it.
  paint() {
    const g = this.g, d = this.dots.d; for (let i = 0; i < d.length; i++) { const v = d[i]; if (v === this.old[i]) continue; this.old[i] = v; g.drawImage(this.lamps, v * CELL, 0, CELL, CELL, (i % W) * CELL, Math.floor(i / W) * CELL, CELL, CELL); }
  }
}
