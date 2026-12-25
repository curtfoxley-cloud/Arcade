// What goes into a claw machine next. Common things come in piles, like pinecones or perch. Rare things stay single.
// `piles` in the machine's data says how many of a prize may be inside at once. Anything not listed there is a single.
// This only decides what is on the floor. It never touches the claw.
export const STOCKED = 2; // Goes up when the piles change, so machines in old saves get restocked once.
export const most = (def, id) => def.piles?.[id] ?? 1;
export function nextPrize(def, inside, rng = Math.random) {
  const have = {}; for (const id of inside) have[id] = (have[id] ?? 0) + 1;
  // Every copy that still fits is one ticket in the hat.
  const hat = def.pool.flatMap(id => Array(Math.max(0, most(def, id) - (have[id] ?? 0))).fill(id)), from = hat.length ? hat : def.pool;
  return from[Math.floor(rng() * from.length)];
}
