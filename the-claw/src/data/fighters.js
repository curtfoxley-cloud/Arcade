// The cast of the Tournament Arc. The recipes are in src/render/shounen.js, and every character is our own.
// Names hide a theme. Heroes come from the hot pot, genies from the candy shop, demons from strong tastes, star keepers from tea, gremlins from beans, and the rest from around the house.
// The keys and the `j-` ids are older working names. Saves use the ids, so they stay.
// hair: gale, blaze, river, sharp, topknot, long, split, comet, ice, bun, and the candy heads: taffy, wheels, studs, slab, bubble, marbles, apple. horns: ram, bull, nubs, trident. extra: points, wrapper, bear, gills, scar, band, specs, flaps
// eyes: fierce, evil, squint, and the ones from chibi.js. pose: power, punch, charge, sky, both, hips, folded, point, hold
const CANDY = { eyes: 'evil', legs: 'smoke' };
export const CAST = {
  bjorn: { hair: 'gale', hairC: '#2fa08f', eyeC: '#2fa08f', coat: '#c23a48', trim: '#fff3d6', pants: '#33405f', belt: '#ffcf3f', boots: '#7a4a30', extra: ['scar'], mouth: 'grin', pose: 'punch', ground: '#d8f0ff' },
  sten: { hair: 'long', hairC: '#dfe6f2', eyeC: '#8a4fc0', extra: ['band'], extraC: '#8a4fc0', coat: '#5a4a8a', trim: '#d3dbe4', pants: '#2b2f42', belt: '#d3dbe4', mouth: 'smug', pose: 'point', fx: ['vein'], ground: '#d8c4ff' },
  master: { hair: 'none', extra: ['flaps'], extraC: '#c23a48', eyes: 'squint', mouth: 'none', stache: 'whiskers', coat: '#4f7a4a', trim: '#e8d3a4', pants: '#6b5a44', belt: '#7a4a30', boots: '#3a2f2a', small: 0.82, pose: 'hold', prop: 'rod', ground: '#cfe8a8' },
  inga: { hair: 'topknot', hairC: '#f0c25a', eyeC: '#3f7fd0', coat: '#2f7fb8', trim: '#fff3d6', pants: '#fff3d6', belt: '#ef4b55', boots: '#2f3a5a', mouth: 'yell', pose: 'charge', prop: 'orb', propC: '#ffb0d8', ground: '#c4dcff' },
  announcer: { hair: 'sharp', hairC: '#c98a5c', eyes: 'happy', mouth: 'yell', extra: ['specs'], coat: '#fffdf6', trim: '#ef4b55', pants: '#2b303a', belt: '#2b303a', boots: '#2b303a', pose: 'point', ground: '#ffe08a' },
  taffy: { ...CANDY, skin: '#8fe0c0', stripes: '#fffdf6', hair: 'taffy', hairC: '#8fe0c0', hair2: '#fffdf6', belly: true, bulk: 1.18, open: true, coat: '#8a3f9a', trim: '#5fc09c', pants: '#8fe0c0', belt: '#ffcf3f', eyes: 'happy', mouth: 'cat', blush: '#ff9fc0', pose: 'hips', ground: '#ffc9d6' },
  licorice: { ...CANDY, skin: '#4a4256', hair: 'wheels', hairC: '#2f2938', hair2: '#d8434a', eyeC: '#ff5a5a', open: true, coat: '#d8434a', trim: '#6a5f7c', pants: '#4a4256', belt: '#d8434a', mouth: 'fangs', bulk: 0.86, pose: 'power', ground: '#ff9f9f' },
  gumdrop: { ...CANDY, skin: '#ffc24a', hair: 'studs', hairC: '#ffc24a', hair2: '#ff9a3c', belly: true, bulk: 0.95, coat: '#4f9ae0', open: true, trim: '#ff9a3c', pants: '#ffc24a', belt: '#4f9ae0', eyes: 'big', mouth: 'open', blush: '#ff8f6a', small: 0.66, pose: 'both', ground: '#ffe08a' },
  nougat: { ...CANDY, skin: '#e0a8b4', hair: 'slab', hairC: '#e0a8b4', hair2: '#7a2f4a', belly: true, bulk: 1.1, open: true, coat: '#4f6a4a', trim: '#7a2f4a', pants: '#e0a8b4', belt: '#7a2f4a', eyes: 'bored', mouth: 'none', stache: 'walrus', stacheC: '#fffdf6', spots: '#7a2f4a', pose: 'hips', ground: '#f0c8d0' },
  peppermint: { ...CANDY, skin: '#fff3f0', hair: 'none', extra: ['wrapper'], extraC: '#ef4b55', stripes: '#ef4b55', belly: true, bulk: 1.0, coat: '#2f8f5a', open: true, trim: '#ef4b55', pants: '#fff3f0', belt: '#2f8f5a', eyes: 'spiral', mouth: 'grin', pose: 'hold', prop: 'pop', propC: '#fff3f0', ground: '#bfe8c8' },
  bubble: { ...CANDY, skin: '#c79af0', hair: 'bubble', hairC: '#c79af0', hair2: '#8fd8ff', extra: ['wrapper'], extraC: '#8fd8ff', stripes: '#8fd8ff', belly: true, bulk: 1.45, open: true, coat: '#2f3a6a', trim: '#8fd8ff', pants: '#c79af0', belt: '#ffcf3f', mouth: 'grin', cape: true, capeC: '#fffdf6', pose: 'both', glowAura: '#d8a8ff', ground: '#8fd8ff' },
  grudge: { skin: '#5a8fb0', horns: 'ram', hornC: '#f0e2c4', extra: ['points'], eyes: 'evil', mouth: 'fangs', coat: '#2f2a44', trim: '#e0b04a', pants: '#2f2a44', belt: '#e0b04a', boots: '#e0b04a', bulk: 1.35, tall: 0.2, cape: true, capeC: '#7a1f3a', fur: '#f0e8dc', stache: 'tips', stacheC: '#1f2a38', pose: 'folded', ground: '#7a1f3a' },
  umbra: { skin: '#c7a0d8', horns: 'nubs', hornC: '#ffcf3f', hair: 'long', hairC: '#f4f0ff', extra: ['points'], eyeC: '#ff7ac0', eyes: 'evil', mouth: 'smug', legs: 'gown', coat: '#3a2050', trim: '#ff7ac0', pants: '#3a2050', belt: '#ff7ac0', cape: true, capeC: '#22123a', tall: 0.12, pose: 'point', ground: '#d8c4ff' },
  assistant: { skin: '#e88a5a', horns: 'nubs', extra: ['points', 'specs'], eyes: 'dot', mouth: 'wavy', coat: '#4a505a', trim: '#fffdf6', pants: '#4a505a', belt: '#2b303a', boots: '#2b303a', small: 0.7, pose: 'hold', prop: 'forms', fx: ['sweat'], ground: '#ffc9a8' },
  prince: { skin: '#e85a6a', horns: 'bull', extra: ['points'], hair: 'sharp', hairC: '#fffdf6', eyes: 'mad', mouth: 'frown', coat: '#fffdf6', trim: '#e0b04a', pants: '#8a2f5a', belt: '#e0b04a', boots: '#e0b04a', cape: true, capeC: '#8a2f5a', small: 0.76, pose: 'hips', fx: ['steam'], ground: '#ffb0b8' },
  doom: { skin: '#7a9a5a', horns: 'trident', hornC: '#2b2430', extra: ['points'], eyes: 'evil', mouth: 'yell', coat: '#4a2a24', trim: '#ff8f3a', pants: '#4a2a24', belt: '#ff8f3a', boots: '#2b2430', open: true, bulk: 1.55, tall: 0.26, legs: 'low', cape: true, capeC: '#2b2430', pose: 'power', glowAura: '#ff9a3c', ground: '#4a2a24' },
  capybara: { skin: '#a8764a', extra: ['bear', 'band'], extraC: '#fffdf6', eyes: 'squint', mouth: 'dash', belly: true, bulk: 1.05, open: true, coat: '#e0a03a', trim: '#8a5a34', pants: '#e0a03a', belt: '#8a3a2a', boots: '#6b4630', pose: 'hips', ground: '#a8d8d0' },
  axolotl: { skin: '#ffc0d0', extra: ['gills'], extraC: '#e85a8a', eyes: 'dot', mouth: 'smile', coat: '#2b3a5a', trim: '#7fe0ff', pants: '#2b3a5a', belt: '#7fe0ff', boots: '#e85a8a', tail: '#ffc0d0', bulk: 0.86, pose: 'charge', prop: 'orb', propC: '#7fe0ff', ground: '#8fd8ff' },
  cactus: { skin: '#6fae5a', spots: '#e8f0c8', hair: 'blaze', hairC: '#4f8a3f', eyes: 'mad', mouth: 'dash', coat: '#e8d3a4', trim: '#c9573f', pants: '#c9573f', belt: '#8a5a34', boots: '#7a4a30', pose: 'both', stache: 'tips', stacheC: '#2f4a28', ground: '#e8d3a4' },
  grandma: { hair: 'bun', hairC: '#e6e3f0', hair2: '#cfcadf', extra: ['specs'], eyes: 'shut', mouth: 'smile', blush: '#ff9fa8', legs: 'gown', coat: '#8a5fb8', trim: '#ffd9e4', pants: '#8a5fb8', belt: '#ffd9e4', bulk: 1.12, small: 0.86, pose: 'power', glowAura: '#c8a8ff', ground: '#ffd9e4' },
  tin: { skin: '#b8c4cf', horns: 'nubs', hornC: '#ef4b55', eyes: 'wide', mouth: 'wavy', coat: '#8a98a8', trim: '#ffcf3f', pants: '#6d7a8a', belt: '#ef4b55', boots: '#4a5562', bulk: 1.5, legs: 'low', pose: 'hips', ground: '#c4dcff' },
  // The kid that two kids make.
  ponzu: { hair: 'split', hairC: '#ff8f3a', hair2: '#3a4fa0', eyeC: '#e07a2a', mouth: 'grin', coat: '#7fd0c0', trim: '#fffdf6', pants: '#3a4fa0', belt: '#ff8f3a', boots: '#fffdf6', small: 0.72, pose: 'folded', fx: ['sparkle'], glowAura: '#ffe08a', ground: '#ffd0a0' },
  // The mentor. Grew out of a cold stream, and never really warmed up.
  wasa: { skin: '#a9cf7a', extra: ['leaves'], extraC: '#4f9a4a', eyeC: '#3a5a2a', mouth: 'frown', coat: '#34495e', trim: '#d8cfa8', pants: '#34495e', belt: '#d8cfa8', boots: '#6b5a44', tall: 0.16, bulk: 1.15, cape: true, capeC: '#d8cfa8', pose: 'folded', ground: '#cfe8a8' },
  // Fighters from another universe. One bows first. The other does not.
  ware: { hair: 'sharp', hairC: '#3a4434', eyes: 'bright', eyeC: '#5a8a3a', mouth: 'smile', coat: '#e8e0c4', trim: '#5a8a3a', pants: '#5a8a3a', belt: '#3a4434', boots: '#e8e0c4', bulk: 0.88, small: 0.9, pose: 'charge', fx: ['sweat'], ground: '#d8eeb0' },
  mizu: { hair: 'comet', hairC: '#b8f07a', hair2: '#ef4b8a', extra: ['lashes'], eyeC: '#2f9a6a', mouth: 'yell', coat: '#ef4b8a', trim: '#fffdf6', pants: '#2f3a5a', belt: '#fffdf6', boots: '#ef4b8a', bulk: 0.9, small: 0.94, legs: 'low', pose: 'power', glowAura: '#d8ff9f', ground: '#d8eeb0' },
  // The tyrant. Shaved ice, cherry syrup, no mercy.
  kakigo: { skin: '#d8f0fa', hair: 'ice', hairC: '#f4fbff', hair2: '#e0405a', eyes: 'evil', eyeC: '#ff5a7a', mouth: 'smug', coat: '#e0405a', trim: '#f4fbff', pants: '#5a7fb0', belt: '#f4fbff', boots: '#e0405a', bulk: 0.86, small: 0.84, cape: true, capeC: '#8fc4e8', pose: 'point', ground: '#c4ecff' },
  // The same face as Negi, and better posture.
  yaki: { hair: 'gale', hairC: '#2b2830', eyeC: '#ff7a3c', extra: ['ember'], mouth: 'smug', coat: '#3a3540', trim: '#ff7a3c', pants: '#2b2830', belt: '#c9402a', boots: '#c9402a', legs: 'stand', cape: true, capeC: '#c9402a', pose: 'hips', glowAura: '#ff9a6a', ground: '#4a2a24' },
  ramu: { ...CANDY, skin: '#8fd0f8', hair: 'marbles', hairC: '#8fd0f8', hair2: '#fffdf6', extra: ['lashes'], eyes: 'bright', eyeC: '#2f6fd0', mouth: 'cat', blush: '#ff9fd0', coat: '#fffdf6', trim: '#2f6fd0', pants: '#8fd0f8', belt: '#ffcf3f', bulk: 0.86, small: 0.88, pose: 'charge', prop: 'orb', propC: '#c4f0ff', ground: '#c4ecff' },
  ringa: { ...CANDY, skin: '#f0606a', hair: 'apple', hairC: '#c9202f', hair2: '#f0606a', extra: ['lashes'], eyeC: '#ffe08a', mouth: 'smug', coat: '#6a1f3a', trim: '#ffcf3f', pants: '#f0606a', belt: '#ffcf3f', bulk: 0.9, tall: 0.1, cape: true, capeC: '#ffe08a', pose: 'hips', ground: '#ffb0b8' },
  // The star keepers. They look after everything, on a rota.
  hoji: { skin: '#f8b8a0', hair: 'long', hairC: '#a83a5a', extra: ['halo', 'brow', 'lashes'], eyes: 'bright', eyeC: '#a83a5a', mouth: 'smile', legs: 'gown', coat: '#2f7f8a', trim: '#ffe08a', pants: '#2f7f8a', belt: '#ffe08a', bulk: 0.88, pose: 'hold', ground: '#fff0a8' },
  genma: { skin: '#9fd8c8', hair: 'sharp', hairC: '#f4ead0', extra: ['halo', 'brow', 'points'], eyes: 'shut', mouth: 'smile', legs: 'gown', coat: '#c9643a', trim: '#ffe08a', pants: '#c9643a', belt: '#2f4a7a', tall: 0.12, pose: 'sky', ground: '#fff0a8' },
  bancha: { skin: '#d8b8e8', extra: ['halo', 'brow', 'points'], eyes: 'bored', mouth: 'none', stache: 'whiskers', legs: 'gown', coat: '#5a6a9a', trim: '#ffe08a', pants: '#5a6a9a', belt: '#ffe08a', small: 0.74, bulk: 0.95, pose: 'hips', ground: '#fff0a8' },
};
export const BEANS = {
  edama: {}, azuki: { skin: '#c9485a', leafC: '#5f9a4a', eyeC: '#fff0a8', belly: '#f0a8a8', pose: 'sneer', ground: '#d8b088' },
  kuro: { skin: '#5a5a8a', leafC: '#8cc152', eyeC: '#ff8f5a', belly: '#a8a8d8', pose: 'sneer' },
};
const B = CAST.bjorn;
export const FORMS = {
  second: { ...B, hair: 'blaze', hairC: '#8ff0ff', eyeC: '#2f9ae0', open: true, mouth: 'yell', bulk: 1.18, legs: 'low', pose: 'power', glowAura: '#9fe8ff', ground: '#33405f' },
  third: { ...B, hair: 'river', hairC: '#7dffb8', eyeC: '#e04aa0', eyes: 'fierce', open: true, mouth: 'yell', bulk: 1.42, tall: 0.08, legs: 'low', pose: 'sky', prop: 'bigorb', propC: '#a8ffd8', glowAura: '#ff8fd8', ground: '#33205f' },
  fused: { ...CAST.sten, hair: 'gale', hairC: '#a8e4dc', eyeC: '#2fa08f', coat: '#c23a48', trim: '#5a4a8a', pants: '#2b2f42', belt: '#ffcf3f', extra: ['scar'], mouth: 'smug', fx: ['sparkle'], pose: 'hips', bulk: 1.15, glowAura: '#ffd88f', ground: '#ffcf3f' },
};
