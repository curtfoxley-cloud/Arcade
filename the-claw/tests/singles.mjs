// Every prize, alone on the floor, in several poses. Shows whether each shape can be picked up at all.
import { ready, ClawWorld } from '../src/claw/world.js'; import { ClawController } from '../src/claw/controller.js'; import { MACHINES } from '../src/data/catalog.js'; import { attempt, rng } from './bot.mjs';
await ready(); const out = {};
for (const id of MACHINES[+(process.env.M ?? 0)].pool) { let w = 0, n = 6; for (let s = 0; s < n; s++) { const cw = new ClawWorld(MACHINES[+(process.env.M ?? 0)]), r = rng(s + 7), p = cw.addPrize(id, { x: 1, y: 1.2, z: -0.3 }, cw.dropSpot(r)[1]); for (let i = 0; i < 400; i++) cw.step(); const t = p.body.translation(); if (attempt(cw, new ClawController(cw), t).wins.length) w++; cw.world.free(); } out[id] = `${w}/${n}`; }
console.log(out);
