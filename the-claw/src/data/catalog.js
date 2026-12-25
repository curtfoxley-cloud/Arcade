import { PRIZES } from './prizes.js';
import { STATIONS } from './stations.js';
import { MACHINES } from './machines.js';
import { PULLTAB, ticketId } from './pulltabs.js';
import { TROPHIES } from './challenges.js';

export const ITEMS = new Map();
for (const p of PRIZES) ITEMS.set(p.id, { ...p, source: 'claw' });
for (const s of STATIONS) {
  for (const i of s.items) ITEMS.set(i.id, { ...i, source: s.id, ...(s.stomps ? { stomp: true } : {}) });
  for (const m of s.build?.models ?? []) ITEMS.set(m.id, { ...m, rarity: 'rare', source: s.id, built: true });
}

// Every pull-tab ticket is an album entry, once for each finish. `art` means it is printed, not modeled.
const tickets = [
  ...PULLTAB.designs.flatMap(d => PULLTAB.finishes.map(f => ({ id: ticketId(d.id, f.id), name: f.name ? `${d.name}, ${f.name}` : d.name, text: d.text, rarity: f.rarity, art: { design: d.id, finish: f.id } }))),
  ...PULLTAB.rare.map(d => ({ id: d.id, name: d.name, text: d.text, rarity: 'legendary', art: { design: d.id, finish: 'foil' } })),
];
for (const i of [...tickets, ...PULLTAB.trinkets]) ITEMS.set(i.id, { ...i, source: PULLTAB.id });
for (const t of TROPHIES) ITEMS.set(t.id, { ...t, source: 'challenge' });

export const COLLECTIONS = [
  ...MACHINES.map(m => ({ id: m.id, name: m.short, machine: m.name, items: m.pool })),
  ...STATIONS.flatMap(s => [{ id: s.id, name: s.short, items: s.items.map(i => i.id) }, ...(s.build ? [{ id: buildTab(s), name: s.build.name, items: s.build.models.map(m => m.id), station: s }] : [])]),
  { id: PULLTAB.id, name: PULLTAB.short, items: [...tickets, ...PULLTAB.trinkets].map(i => i.id) },
  { id: 'trophies', name: 'Trophies', items: TROPHIES.map(t => t.id) },
];
export function buildTab(s) { return s.id + '-build'; }

// Where everything stands, left to right.
export const ARCADE = ['northstar', 'dumpling', 'iceshack', 'northwoods', 'greatlakes', 'pulltab', 'squishy', 'kaiju', 'flightline'];
export { PRIZES, STATIONS, MACHINES, PULLTAB };
