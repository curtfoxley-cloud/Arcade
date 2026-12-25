import { PRIZES } from './prizes.js';
import { STATIONS } from './stations.js';
import { MACHINES } from './machines.js';

export const ITEMS = new Map();
for (const p of PRIZES) ITEMS.set(p.id, { ...p, source: 'claw' });
for (const s of STATIONS) for (const i of s.items) ITEMS.set(i.id, { ...i, source: s.id });

export const COLLECTIONS = [
  ...MACHINES.map(m => ({ id: m.id, name: m.short, machine: m.name, items: m.pool })),
  ...STATIONS.map(s => ({ id: s.id, name: s.short, items: s.items.map(i => i.id) })),
];
export { PRIZES, STATIONS, MACHINES };
