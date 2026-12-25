// Prints one pull-tab ticket. Everything is decided here, from the table on the wall, before the first tab is pulled.
import { PULLTAB, SYMBOLS } from '../data/pulltabs.js';
const roll = (list, rand) => { let r = rand() * 100, last; for (const q of list) { last = q; if ((r -= q.odds) < 0) break; } return last.id; };
export function printTicket(design, rand = Math.random) {
  const prize = roll(PULLTAB.prizes, rand), finish = roll(PULLTAB.finishes, rand), any = () => Math.floor(rand() * SYMBOLS.length);
  const rows = [0, 1, 2].map(() => { let r; do r = [any(), any(), any()]; while (r[0] === r[1] && r[1] === r[2]); return r; });
  if (prize !== 'none') rows[Math.floor(rand() * 3)] = Array(3).fill(SYMBOLS.indexOf(prize));
  return { design, finish, rows, open: [false, false, false] };
}
// Reads a ticket the way a person does: three of a kind in one row. This is the only thing that pays.
export function readTicket({ rows }) { const row = rows.findIndex(r => r[0] === r[1] && r[1] === r[2]); return { row, prize: PULLTAB.prizes.find(p => p.id === (row < 0 ? 'none' : SYMBOLS[rows[row][0]])) }; }
export function validTicket(t) { return !!t && PULLTAB.designs.some(d => d.id === t.design) && PULLTAB.finishes.some(f => f.id === t.finish) && Array.isArray(t.rows) && t.rows.length === 3 && t.rows.every(r => Array.isArray(r) && r.length === 3 && r.every(n => n in SYMBOLS)) && Array.isArray(t.open) && t.open.length === 3; }
// A new one if there is one, else any of them.
export const award = (list, count, rand = Math.random) => { const fresh = list.filter(i => !count(i.id)), l = fresh.length ? fresh : list; return l[Math.floor(rand() * l.length)]; };
