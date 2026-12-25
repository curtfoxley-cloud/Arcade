// What each robot is made of. The recipes are in src/render/mecha.js.
// crest: sweep, antler, horn, ears, mohawk, halo, crown, goggles. visor: one slit for eyes. frame: the waist and thighs show the works inside. naked: no armor at all.
// tools: hand, claws, mace, greatsword, katana, scythe, lance, trident, rifle, sniper, gatling, axe, shield, plow, ladle, mug, lantern
// gear: feathers, binders, moth, glider, boosters, cannons, tail, cloak, urn. pads: wing, slab, spike, round. feet: hero, talon, skate, fin
// pose is [raise, out, bend, twist of the wrist] for the left arm on screen, then the right one.
const REST = [0.1, 0.32, 0.35], UPRIGHT = [0.15, 0.42, 1.45], AIM = [0.75, 0.22, 0.75], TRAIL = [-0.35, 0.5, 0.75];
export const LOOKS = {
  white: { main: '#f3f1ea', trim: '#2a2e38', accent: '#c8372d', eye: '#ff5a46', crest: 'sweep', gear: 'feathers', wing: '#2a2e38', tip: '#f3f1ea', tools: ['hand', 'rifle'], pose: [[0.05, 0.55, 0.5], AIM], ground: '#5f8f9a' },
  desert: { main: '#d9b676', trim: '#6b4a30', accent: '#c9573f', eye: '#7fe3e0', crest: 'goggles', gear: 'cloak', wing: '#a8623f', pads: 'round', frame: true, tools: ['katana', 'katana'], pose: [[-0.1, 0.6, 1.0], UPRIGHT], ground: '#d2b07a' },
  moose: { main: '#7a4f34', trim: '#33261f', accent: '#e8d3a4', eye: '#ffd257', crest: 'antler', visor: true, gear: 'boosters', pads: 'slab', frame: true, bulk: 1.18, stance: 0.16, tools: ['hand', 'mace'], pose: [REST, UPRIGHT], ground: '#4f7a4a' },
  wolf: { main: '#8d9bab', trim: '#333c4a', accent: '#e8b23c', eye: '#ffe14a', crest: 'ears', gear: 'tail', pads: 'spike', frame: true, feet: 'talon', stance: 0.17, tools: ['claws', 'claws'], pose: [[0.35, 0.6, 0.7], [0.1, 0.75, 0.6]], ground: '#dfe6ec' },
  aqua: { main: '#2f8f9a', trim: '#1c3f57', accent: '#f0b04a', eye: '#a8fff0', crest: 'mohawk', visor: true, gear: 'boosters', pads: 'round', feet: 'fin', tools: ['claws', 'trident'], pose: [[0.3, 0.6, 0.6], UPRIGHT], ground: '#3f6f8f' },
  artillery: { main: '#6f7f4a', trim: '#363d28', accent: '#e8a03a', eye: '#ffb04a', crest: 'horn', gear: 'cannons', pads: 'slab', bulk: 1.15, stance: 0.16, tools: ['gatling', 'gatling'], pose: [[0.4, 0.3, 1.0], [0.4, 0.3, 1.0]], ground: '#8a7f58' },
  plow: { main: '#e8772e', trim: '#333a44', accent: '#ffd257', eye: '#dff4ff', crest: 'horn', visor: true, gear: 'boosters', pads: 'slab', frame: true, bulk: 1.12, tools: ['axe', 'plow'], pose: [UPRIGHT, [0.35, 0.1, 1.15]], ground: '#eef4f8' },
  lunch: { main: '#a8d0b4', trim: '#48705e', accent: '#e07a4a', eye: '#fff3c4', crest: 'crown', gear: 'urn', pads: 'round', tools: ['shield', 'ladle'], pose: [[0.3, 0.35, 0.3], UPRIGHT], ground: '#e6ddc6' },
  moth: { main: '#e9f2d8', trim: '#5a7a54', accent: '#b9dc8a', eye: '#ff8fd0', crest: 'mohawk', gear: 'moth', wing: '#b9e08a', tip: '#e58fc0', pads: 'round', feet: 'talon', tools: ['hand', 'lance'], pose: [[0.05, 0.6, 0.7], UPRIGHT], ground: '#3a4668' },
  harvest: { main: '#3f7a3a', trim: '#26331f', accent: '#f0c23a', eye: '#ffd23a', crest: 'sweep', gear: 'cloak', wing: '#c9a24a', pads: 'wing', tools: ['hand', 'scythe'], pose: [[0.05, 0.5, 0.5], [0.3, 0.35, 1.3]], ground: '#c98a3a' },
  heron: { main: '#5f86b8', trim: '#2a3a58', accent: '#f0a04a', eye: '#ffe08a', crest: 'mohawk', gear: 'glider', pads: 'wing', feet: 'talon', stance: 0.11, tools: ['hand', 'sniper'], pose: [REST, [0.35, 0.3, 1.15]], ground: '#6f9a7a' },
  red: { main: '#b5282e', trim: '#2c2028', accent: '#e0b04a', eye: '#ffe49a', crest: 'horn', visor: true, gear: 'cloak', wing: '#3a1a24', pads: 'spike', tools: ['shield', 'lance'], pose: [[0.35, 0.4, 0.3], UPRIGHT], ground: '#8a6a4a' },
  mobile: { main: '#e2578a', trim: '#3a2f55', accent: '#7fe3e0', eye: '#f4ff9a', crest: 'sweep', gear: 'glider', pads: 'wing', feet: 'skate', stance: 0.18, tools: ['katana', 'hand'], pose: [TRAIL, [0.8, 0.4, 0.9]], ground: '#4a4f63' },
  aurora: { main: '#eef4f8', trim: '#26365a', accent: '#5fd8b0', eye: '#7dffc8', crest: 'halo', gear: 'binders', wing: '#2f4a86', tip: '#7dffc8', tools: ['rifle', 'rifle'], pose: [[0.55, 0.75, 0.55], [0.55, 0.75, 0.55]], ground: '#1f2f4f' },
  proto: { main: '#c3c9cf', trim: '#6d7782', joint: '#5a626e', accent: '#e8772e', eye: '#ff7a5c', crest: 'ears', gear: 'none', naked: true, tools: ['hand', 'mace'], pose: [REST, UPRIGHT], ground: '#4a505a' },
  commander: { main: '#2f4270', trim: '#e6dfcf', joint: '#4a5162', accent: '#e0b04a', eye: '#ffd257', crest: 'crown', gear: 'binders', wing: '#e6dfcf', tip: '#ffcf5a', n: 6, tools: ['hand', 'greatsword'], pose: [[0.0, 0.7, 0.7], UPRIGHT], ground: '#5a2333' },
  experimental: { main: '#7a5fb8', trim: '#2f2a48', joint: '#d8434a', accent: '#a8ff5a', eye: '#a8ff7a', crest: 'antler', gear: 'tail', frame: true, pads: 'spike', feet: 'talon', tools: ['katana', 'mug'], extraArms: ['claws', 'claws'], pose: [[0.3, 0.6, 1.6], [0.3, 0.5, 1.45]], ground: '#4a4a52' },
};
const L = LOOKS;
// Rare versions of robots you may already know: other colors, more weapons, and special finishes.
export const VARIANTS = {
  redwolf: { ...L.wolf, main: '#2a2430', trim: '#7a1420', accent: '#ff5a3c', eye: '#ff3a2a', tools: ['greatsword', 'claws'], pose: [UPRIGHT, [0.1, 0.75, 0.6]], ground: '#7a1f28' },
  nightloon: { ...L.white, main: '#23283a', trim: '#0f1220', accent: '#8fd8ff', eye: '#7fe6ff', wing: '#e8eef6', tip: '#3a4668', tools: ['rifle', 'greatsword'], pose: [[0.55, 0.6, 0.6], UPRIGHT], ground: '#2a3a6a' },
  clear: { ...L.aurora, main: '#d8f4ff', trim: '#a8d0f0', wing: '#c0e4ff', accent: '#ffffff', finish: 'clear', joint: '#e08a3a', ground: '#dfeaf2' },
  chrome: { ...L.red, finish: 'chrome', gear: 'feathers', wing: '#d8343c', tip: '#e0b04a', tools: ['shield', 'greatsword'], ground: '#33262a' },
  champion: { ...L.moose, main: '#e6e0d2', trim: '#2f4a6a', accent: '#ffcf4a', gear: 'cloak', wing: '#a8242c', tools: ['axe', 'mace'], pose: [UPRIGHT, UPRIGHT], ground: '#a8242c' },
  gold: { ...L.white, finish: 'gold', gear: 'feathers', spread: 1.12, tools: ['shield', 'greatsword'], pose: [[0.35, 0.45, 0.3], UPRIGHT], ground: '#7a2333' },
};

// The robots you build on the Workbench, in order.
export const BUILT_ROBOTS = [
  { id: 'w-night', name: 'Night Shift', model: 'robot', opts: { main: '#33405f', trim: '#1c2236', accent: '#e8b23c', eye: '#ffe08a', crest: 'goggles', gear: 'moth', wing: '#3f4c74', tip: '#e8b23c', pads: 'slab', tools: ['lantern', 'scythe'], pose: [[0.35, 0.4, 1.1], [0.3, 0.35, 1.3]], ground: '#3a4048' }, text: 'Works eleven to seven. Has never seen a sandwich shop open.' },
  { id: 'w-overtime', name: 'Overtime', model: 'robot', opts: { main: '#eab22e', trim: '#3a352c', accent: '#e4622f', eye: '#fff3c4', crest: 'horn', visor: true, gear: 'boosters', pads: 'slab', frame: true, bulk: 1.2, stance: 0.17, tools: ['mace', 'mace'], pose: [UPRIGHT, UPRIGHT], ground: '#8a7f68' }, text: 'Said "one more bolt" on Tuesday. It is Friday.' },
  { id: 'w-coffee', name: 'Coffee Break', model: 'robot', opts: { main: '#8a4f38', trim: '#33211c', joint: '#5a4a44', accent: '#f0dfc0', eye: '#fff3c4', crest: 'sweep', gear: 'urn', pads: 'round', tools: ['greatsword', 'mug'], pose: [UPRIGHT, [0.3, 0.3, 1.35]], ground: '#5a3a28' }, text: 'Fifteen minutes, twice a day. It is in the contract.' },
  { id: 'w-friday', name: 'Casual Friday', model: 'robot', opts: { main: '#2fa39a', trim: '#f2e3bd', joint: '#5a6470', accent: '#ff7f6a', eye: '#ffef8a', crest: 'mohawk', gear: 'glider', wing: '#ff7f6a', pads: 'wing', feet: 'skate', stance: 0.17, tools: ['hand', 'mug'], pose: [[2.5, 0.35, 0.3], [0.3, 0.3, 1.35]], ground: '#e6cf98' }, text: 'Sixty feet tall. Out of the office.' },
  { id: 'w-wind', name: 'Second Wind', model: 'robot', opts: { main: '#e8f0f4', trim: '#4a6a8a', accent: '#6fb7e8', eye: '#5ad0ff', crest: 'halo', gear: 'feathers', wing: '#9fd0ee', tip: '#ffffff', spread: 1.1, tools: ['hand', 'sniper'], pose: [[0.05, 0.6, 0.6], [0.35, 0.3, 1.15]], ground: '#8fb8d8' }, text: 'Was done by three. Then it had a granola bar.' },
  { id: 'w-double', name: 'Double Booked', model: 'robot', opts: { main: '#3a3040', trim: '#8a2f5a', accent: '#ffb04a', eye: '#ff7ac0', crest: 'crown', gear: 'cannons', wing: '#8a2f5a', frame: true, pads: 'spike', tools: ['katana', 'rifle'], extraArms: ['katana', 'axe'], pose: [UPRIGHT, AIM], ground: '#5a3a5a' }, text: 'Two meetings at once. It brought four arms.' },
];
