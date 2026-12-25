// Picks a capsule's contents from the same odds table the player sees. Nothing else goes in.
export function draw(station, rand = Math.random) {
  let roll = rand() * 100, rarity;
  for (const [r, pct] of Object.entries(station.odds)) { rarity = r; if ((roll -= pct) < 0) break; }
  const list = station.items.filter(i => i.rarity === rarity);
  return list[Math.floor(rand() * list.length)];
}
// Some capsules also hold a part for the model being built. It is always a part that is still missing.
// This roll is separate, so it never changes the odds above.
export function drawPart(station, needed, rand = Math.random) {
  if (!station.build || !needed.length || rand() * 100 >= station.build.odds) return null;
  return needed[Math.floor(rand() * needed.length)];
}
