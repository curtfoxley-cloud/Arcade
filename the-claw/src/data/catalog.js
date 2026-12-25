import { PRIZES } from './prizes.js';
import { STATIONS } from './stations.js';
import { MACHINES } from './machines.js';
import { PULLTAB, ticketId } from './pulltabs.js';
import { PINBALL } from './pinball.js';
import { ALLEY } from './alley.js';
import { TROPHIES } from './challenges.js';

// The army as it stands in the Room, once a formation is complete.
const MUSTERED = { line: [...Array(4).fill('line'), ...Array(4).fill('prussian'), 'drum'], square: [...Array(12).fill('line'), 'eagle'], cavalry: ['swede', 'hussar', 'hussar', 'swede', 'hussar', 'swede', 'eagle'], battery: ['gun', 'gun', 'gun', 'crew', 'crew', 'crew', 'drum'] };
export const ITEMS = new Map();
for (const p of PRIZES) ITEMS.set(p.id, { ...p, source: 'claw' });
for (const s of STATIONS) {
  for (const i of s.items) ITEMS.set(i.id, { ...i, source: s.id, ...(s.stomps || i.gag ? { stomp: true } : {}) });
  for (const f of s.army?.forms ?? []) ITEMS.set(f.id, { id: f.id, name: f.name, text: f.text, model: 'wartable', opts: { form: f.form, men: MUSTERED[f.form] }, tilt: 0.35, rarity: 'rare', source: s.id, built: true, how: `Set it up on the ${s.army.name}, at ${s.name}.` });
  for (const f of s.cases?.files ?? []) ITEMS.set(f.id, { id: f.id, name: f.name, text: f.text, model: 'incident', opts: { scene: f.scene, clues: f.clues.map(c => { const i = s.items.find(q => q.id === c); return [i.model.slice(3), i.opts]; }), found: f.clues.map(() => true) }, tilt: 0.2, rarity: 'rare', source: s.id, built: true, how: `File it in ${s.cases.name}, at ${s.name}.` });
  for (const m of s.build?.models ?? []) ITEMS.set(m.id, { ...m, rarity: 'rare', source: s.id, built: true });
}

// Every pull-tab ticket is an album entry, once for each finish. `art` means it is printed, not modeled.
const tickets = [
  ...PULLTAB.designs.flatMap(d => PULLTAB.finishes.map(f => ({ id: ticketId(d.id, f.id), name: f.name ? `${d.name}, ${f.name}` : d.name, text: d.text, rarity: f.rarity, art: { design: d.id, finish: f.id } }))),
  ...PULLTAB.rare.map(d => ({ id: d.id, name: d.name, text: d.text, rarity: 'legendary', art: { design: d.id, finish: 'foil' } })),
];
for (const i of [...tickets, ...PULLTAB.trinkets]) ITEMS.set(i.id, { ...i, source: PULLTAB.id });
for (const i of PINBALL.hoard) ITEMS.set(i.id, { ...i, source: PINBALL.id });
for (const i of ALLEY.gigs) ITEMS.set(i.id, { ...i, source: ALLEY.id });
for (const t of TROPHIES) ITEMS.set(t.id, { ...t, source: 'challenge' });

export const COLLECTIONS = [
  ...MACHINES.map(m => ({ id: m.id, name: m.short, machine: m.name, items: m.pool })),
  ...STATIONS.flatMap(s => [{ id: s.id, name: s.short, items: s.items.map(i => i.id) }, ...(s.build ? [{ id: buildTab(s), name: s.build.name, items: s.build.models.map(m => m.id), station: s }] : []), ...(s.army ? [{ id: `${s.id}-army`, name: 'Formations', items: s.army.forms.map(f => f.id) }] : []), ...(s.cases ? [{ id: `${s.id}-cases`, name: 'Incidents', items: s.cases.files.map(f => f.id) }] : [])]),
  { id: PULLTAB.id, name: PULLTAB.short, items: [...tickets, ...PULLTAB.trinkets].map(i => i.id) },
  { id: PINBALL.id, name: 'Viking Hoard', items: PINBALL.hoard.map(i => i.id) },
  { id: ALLEY.id, name: 'The Blues', items: ALLEY.gigs.map(i => i.id) },
  { id: 'trophies', name: 'Trophies', items: TROPHIES.map(t => t.id) },
];
export function buildTab(s) { return s.id + '-build'; }

// Everything on the arcade floor, grouped by type of game, left to right. `gap` is the distance between two machines.
export const GROUPS = [
  { id: 'claws', name: 'Claw machines', how: 'Steer, drop, grab', gap: 8.8, ids: MACHINES.map(m => m.id) },
  { id: 'capsules', name: 'Capsule machines', how: 'Turn the crank', gap: 7, ids: ['dumpling', 'northwoods', 'greatlakes', 'squishy', 'kaiju', 'flightline', 'robots', 'arc', 'lab', 'history', 'cuties'] },
  { id: 'pins', name: 'Pinball', how: 'Flip and aim', gap: 7.6, ids: [PINBALL.id] },
  { id: 'alleys', name: 'Alley roller', how: 'Aim, then roll', gap: 7.6, ids: [ALLEY.id] },
  { id: 'tabs', name: 'Pull-tabs', how: 'Tear and match', gap: 7, ids: [PULLTAB.id] },
];
export const ARCADE = GROUPS.flatMap(g => g.ids);
export const SPOTS = {}; { let x = 0; for (const g of GROUPS) { for (const id of g.ids) { SPOTS[id] = x; x += g.gap; } x += 1.5; } }
export { PRIZES, STATIONS, MACHINES, PULLTAB, PINBALL, ALLEY };
