// Ways to get tickets besides winning. All of it is certain: no luck, no waiting, and no streaks to lose.
export const BONUS = {
  // The first time you open the game on a day.
  daily: 15,
  // Each collection pays at a quarter, half, three quarters, and all of it.
  marks: [{ part: 0.25, tickets: 10, label: 'a quarter' }, { part: 0.5, tickets: 15, label: 'half' }, { part: 0.75, tickets: 20, label: 'three quarters' }, { part: 1, tickets: 40, label: 'all of it' }],
  markSize: 8, // Smaller collections have no marks.
  // Every few paid plays, someone drops tickets on the carpet next to that machine.
  floor: { every: 3, tickets: 3, max: 5 },
};
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
