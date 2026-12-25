import { PRIZES } from './prizes.js';
import { STATIONS } from './stations.js';
import { MACHINES } from './machines.js';

export const ITEMS = new Map();
for (const p of PRIZES) ITEMS.set(p.id, { ...p, source: 'claw' });
for (const s of STATIONS) for (const i of s.items) ITEMS.set(i.id, { ...i, source: s.id });

export const COLLECTIONS = [
  { id: 'claw', name: 'Claw prizes', items: PRIZES.map(p => p.id) },
  ...STATIONS.map(s => ({ id: s.id, name: s.short, items: s.items.map(i => i.id) })),
];
export { PRIZES, STATIONS, MACHINES };
