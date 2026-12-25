// Picks a capsule's contents from the same odds table the player sees. Nothing else goes in.
export function draw(station, rand = Math.random) {
  let roll = rand() * 100, rarity;
  for (const [r, pct] of Object.entries(station.odds)) { rarity = r; if ((roll -= pct) < 0) break; }
  const list = station.items.filter(i => i.rarity === rarity);
  return list[Math.floor(rand() * list.length)];
}
