import { PRIZES } from './prizes.js';
import { STATIONS } from './stations.js';
import { MACHINES } from './machines.js';

export const ITEMS = new Map();
for (const p of PRIZES) ITEMS.set(p.id, { ...p, source: 'claw' });
for (const s of STATIONS) {
  for (const i of s.items) ITEMS.set(i.id, { ...i, source: s.id });
  for (const m of s.build?.models ?? []) ITEMS.set(m.id, { ...m, rarity: 'rare', source: s.id, built: true });
}

export const COLLECTIONS = [
  ...MACHINES.map(m => ({ id: m.id, name: m.short, machine: m.name, items: m.pool })),
  ...STATIONS.flatMap(s => [{ id: s.id, name: s.short, items: s.items.map(i => i.id) }, ...(s.build ? [{ id: buildTab(s), name: s.build.name, items: s.build.models.map(m => m.id), station: s }] : [])]),
];
export function buildTab(s) { return s.id + '-build'; }

// Where everything stands, left to right.
export const ARCADE = ['northstar', 'dumpling', 'iceshack', 'northwoods', 'greatlakes'];
export { PRIZES, STATIONS, MACHINES };
