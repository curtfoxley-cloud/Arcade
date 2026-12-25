// Plays pinball by itself, to tune scores and to look for places where a ball gets stuck.
import { PinWorld, STEP } from '../src/pinball/world.js'; import { Rules } from '../src/pinball/rules.js'; import { rng } from './bot.mjs';
const N = +(process.argv[2] ?? 40), skill = +(process.argv[3] ?? 0.7), scores = [], times = [], hits = {}, tix = []; let shakes = 0, drains = {}, feats = {};
for (let g = 0; g < N; g++) {
  const r = rng(g + 1), w = new PinWorld(), rules = new Rules(w); rules.start(); let t = 0; const hold = [0, 0], cool = [0, 0]; let last = null;
  while (!rules.over && t < 900) {
    t += STEP; if (w.waiting && !w.waiting.auto && r() < 0.002) w.launch(0.3 + r() * 0.7);
    if (Math.round(t / STEP) % 8 === 0) w.flippers.forEach((f, i) => { cool[i] -= 0.008; hold[i] -= 0.008; const b = w.balls.find(b => b.rail == null && b.y < 3.4 && b.y > 1.2 && (b.x - f.x) * f.side > -0.2 && (b.x - f.x) * f.side < 2.2); if (b && cool[i] <= 0) { const u = (b.x - f.x) * f.side, y = f.y + Math.sin(f.rest) * u; if (b.y - y < 0.75 && (b.vy < 1) && u > 0.35 + r() * 1.2) { cool[i] = 0.45; if (r() < skill + 0.25) hold[i] = 0.13; } } w.flip(f.id, hold[i] > 0); });
    w.step(); for (const e of w.events) { const k = e.type === 'over' ? e.id : e.type; hits[k] = (hits[k] ?? 0) + 1; if (e.type === 'shake') { shakes++; if (process.env.V) console.log('shake', e.x.toFixed(2), e.y.toFixed(2)); } }
    rules.update(STEP); 
  }
  if (t >= 900) console.log('endless', g, w.balls.map(b => [b.x.toFixed(2), b.y.toFixed(2), b.rail, b.held])); scores.push(rules.score); times.push(t); tix.push(rules.tickets()); for (const f of rules.feats) feats[f] = (feats[f] ?? 0) + 1;
}
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(p * (a.length - 1))]; for (const [n, a] of [['score', scores], ['seconds', times], ['tickets', tix]]) console.log(n, [0.1, 0.25, 0.5, 0.75, 0.9].map(p => Math.round(q(a, p))).join(' '), 'mean', (a.reduce((x, y) => x + y) / a.length).toFixed(1)); console.log(Object.entries(hits).map(([k, v]) => `${k} ${(v / N).toFixed(1)}`).join(', ')); console.log('shakes', shakes, feats);
