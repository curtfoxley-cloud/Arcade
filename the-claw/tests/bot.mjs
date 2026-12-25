// Plays the machine in Node with a simple aim-at-the-middle player. Prints a report per prize.
import { ready, ClawWorld, STEP } from '../src/claw/world.js';
import { ClawController } from '../src/claw/controller.js';
import { MACHINES } from '../src/data/catalog.js';
export function rng(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function fill(cw, r, n = cw.def.stock) {
  let pool = [];
  for (let i = 0; i < n; i++) { if (!pool.length) pool = [...cw.def.pool]; cw.addPrize(pool.splice(Math.floor(r() * pool.length), 1)[0], ...cw.dropSpot(r)); for (let k = 0; k < 50; k++) cw.step(); }
  for (let k = 0; k < 300; k++) cw.step();
}
export function attempt(cw, ctl, goal, off = [0, 0]) {
  const wins = []; let lifted = false, steps = 0;
  const run = (ax) => { ctl.step(ax); const w = cw.step(); steps++; if (w) for (const p of w) { wins.push(p.id); cw.removePrize(p); } };
  for (let k = 0; k < 1200; k++) {
    const dx = goal.x + off[0] - cw.target.x, dz = goal.z + off[1] - cw.target.z;
    if (Math.hypot(dx, dz) < 0.03 && Math.hypot(ctl.vel.x, ctl.vel.z) < 0.1) break;
    run({ x: Math.max(-1, Math.min(1, dx * 3)), y: Math.max(-1, Math.min(1, dz * 3)) });
  }
  if (!ctl.lower()) return { wins, blocked: true };
  while (ctl.busy && steps < 9000) { run({ x: 0, y: 0 }); if (ctl.state === 'close') cw.dbg = cw.hub.translation().y; if (ctl.state === 'carry') lifted ||= cw.prizes.some(p => p.body.translation().y > 2.4); }
  return { wins, lifted, stuck: steps >= 9000 };
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  await ready(); const stats = {}; let n = 0, w = 0, multi = 0; const t0 = performance.now(); let maxStep = 0;
  for (let seed = 1; seed <= +(process.argv[2]||8); seed++) {
    const D = structuredClone(MACHINES[+(process.env.M ?? 0)]); for (const kv of process.argv.slice(3)) { const [k, v] = kv.split('='); (k in D ? D : D.claw)[k] = +v; } const cw = new ClawWorld(D), r = rng(seed); fill(cw, r); const ctl = new ClawController(cw);
    for (let a = 0; a < 12 && cw.prizes.length; a++) {
      // Humans go for something near the top of the pile that is not against the glass.
      const c = cw.prizes.filter(p => { const t = p.body.translation(); return Math.abs(t.x) < 2.5 && Math.abs(t.z) < 1.6; });
      if (!c.length) break;
      if (process.env.SMART) { // Picks the prize that looks easiest: raised or with space around it.
        const T = new Map(cw.prizes.map(q => [q, q.body.translation()]));
        const score = q => { const u = T.get(q); let near = 9; for (const [o, v] of T) if (o !== q) near = Math.min(near, Math.hypot(u.x - v.x, u.z - v.z) + Math.max(0, u.y - v.y)); return near + u.y * 0.8; };
        const sc = new Map(c.map(q => [q, score(q)])); c.sort((a, b) => sc.get(b) - sc.get(a)); c.length = Math.min(3, c.length);
      }
      const p = c[Math.floor(r() * c.length)], id = p.id, t = p.body.translation();
      const goalY = t.y, e = 0.12, res = attempt(cw, ctl, t, [(r() - .5) * 2 * e, (r() - .5) * 2 * e]);
      const s = stats[id] ??= { tries: 0, won: 0, lifted: 0, block: 0 };
      if (res.blocked) { s.block++; continue; }
      if (res.stuck) console.log('STUCK', ctl.state);
      if (process.env.DBG) console.log(id, 'prizeY', goalY.toFixed(2), 'hub', cw.dbg?.toFixed(2), res.wins.join());
      s.tries++; n++; if (res.wins.includes(id)) s.won++; if (res.wins.length) w++; if (res.wins.length > 1) multi++; if (res.lifted) s.lifted++;
      const oob = cw.prizes.filter(q => { const u = q.body.translation(); return Math.abs(u.x) > 3.3 || Math.abs(u.z) > 2.4 || u.y > 6; }); if (oob.length) console.log('OOB', oob.map(o => o.id));
    }
  }
  console.table(stats); console.log({ plays: n, playsWithWin: w, rate: (w / n).toFixed(2), multi, secs: ((performance.now() - t0) / 1000).toFixed(1) });
}
