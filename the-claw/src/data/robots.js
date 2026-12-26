// What each robot is made of. The recipes are in src/render/mecha.js. The names of the entries are old working names, and saves never see them.
// Three moods: winged heroes with one huge weapon, bright aces with fans of light, and bare iron frames with blunt tools.
// crest: vee, sweep, bull, horn, ears, mohawk, halo, crown, goggles. visor: one slit for eyes. frame: the waist and thighs show the works inside. naked: no armor at all.
// tools: hand, claws, mace, greatsword, katana, scimitar, saber, scythe, lance, trident, rifle, sniper, gatling, axe, shield, dragon, bunker
// gear: feathers, binders, rails, drones, bat, glider, boosters, cannons, tail, cloak. pads: wing, slab, spike, round. feet: hero, talon, skate, fin
// pose is [raise, out, bend, twist of the wrist] for the left arm on screen, then the right one.
const REST = [0.1, 0.32, 0.35], UPRIGHT = [0.15, 0.42, 1.45], AIM = [0.75, 0.22, 0.75], TRAIL = [-0.35, 0.5, 0.75];
export const LOOKS = {
  white: { main: '#f4f3ee', trim: '#2c4a8f', accent: '#f2c33a', eye: '#6fe8c0', crest: 'vee', gear: 'feathers', wing: '#f4f3ee', tip: '#7fa8e0', tools: ['shield', 'rifle'], pose: [[0.3, 0.5, 0.3], AIM], ground: '#4a5f8f' },
  desert: { main: '#e4d3ae', trim: '#7a5a3a', accent: '#d8a03a', eye: '#7fe3e0', crest: 'vee', gear: 'cloak', wing: '#b8864a', pads: 'round', tools: ['scimitar', 'scimitar'], pose: [[-0.1, 0.6, 1.0], UPRIGHT], ground: '#d2b07a' },
  moose: { main: '#d9dde0', trim: '#3a4250', accent: '#c8372d', eye: '#ffd257', crest: 'bull', visor: true, gear: 'boosters', pads: 'slab', frame: true, bulk: 1.18, stance: 0.16, tools: ['hand', 'mace'], pose: [REST, UPRIGHT], ground: '#8f4a34' },
  wolf: { main: '#eceae4', trim: '#2f4f86', accent: '#e0a83a', eye: '#ff4a3a', crest: 'vee', gear: 'tail', pads: 'spike', frame: true, feet: 'talon', stance: 0.17, tools: ['claws', 'mace'], pose: [[0.35, 0.6, 0.7], UPRIGHT], ground: '#a8553a' },
  aqua: { main: '#2f8f9a', trim: '#1c3f57', accent: '#f0b04a', eye: '#a8fff0', crest: 'mohawk', visor: true, gear: 'boosters', pads: 'round', feet: 'fin', tools: ['claws', 'trident'], pose: [[0.3, 0.6, 0.6], UPRIGHT], ground: '#3f6f8f' },
  artillery: { main: '#d8542e', trim: '#3a3f4a', accent: '#f2e6c8', eye: '#8fffb0', crest: 'vee', gear: 'cannons', pads: 'slab', bulk: 1.15, stance: 0.16, tools: ['gatling', 'gatling'], pose: [[0.4, 0.3, 1.0], [0.4, 0.3, 1.0]], ground: '#8a7f58' },
  plow: { main: '#6d5a8a', trim: '#2f2a3a', accent: '#d8c04a', eye: '#ffb04a', crest: 'horn', visor: true, gear: 'boosters', pads: 'slab', frame: true, bulk: 1.2, stance: 0.16, tools: ['axe', 'bunker'], pose: [UPRIGHT, [0.5, 0.4, 0.6]], ground: '#7a4a3a' },
  lunch: { main: '#f0efe6', trim: '#2f7a56', accent: '#d8a83a', eye: '#ff6a4a', crest: 'vee', gear: 'glider', wing: '#2f7a56', pads: 'round', tools: ['trident', 'dragon'], pose: [UPRIGHT, [0.55, 0.6, 0.35]], ground: '#7a2f33' },
  moth: { main: '#9aa3ae', trim: '#4a4f66', accent: '#c8b05a', eye: '#ff7ac0', crest: 'sweep', gear: 'drones', wing: '#5a6078', tip: '#aeb6bf', pads: 'slab', tools: ['shield', 'saber'], pose: [[0.3, 0.5, 0.3], UPRIGHT], ground: '#2f3452' },
  harvest: { main: '#2f323e', trim: '#15171f', accent: '#e0b83a', eye: '#7dff9a', crest: 'vee', gear: 'bat', wing: '#23252f', tip: '#6d7482', pads: 'wing', tools: ['hand', 'scythe'], pose: [[0.05, 0.5, 0.5], [0.3, 0.35, 1.3]], ground: '#4a3a5a' },
  heron: { main: '#4f8a5a', trim: '#e2cf9a', accent: '#c8553a', eye: '#ffe08a', crest: 'sweep', gear: 'cannons', pads: 'wing', stance: 0.11, tools: ['hand', 'sniper'], pose: [REST, [0.35, 0.3, 1.15]], ground: '#6f7a5a' },
  red: { main: '#b5282e', trim: '#2c2028', accent: '#e0b04a', eye: '#7fe6ff', crest: 'crown', visor: true, gear: 'bat', wing: '#8a1d28', tip: '#e0b04a', pads: 'spike', tools: ['shield', 'greatsword'], pose: [[0.35, 0.4, 0.3], UPRIGHT], ground: '#4a2a3a' },
  mobile: { main: '#e2486a', trim: '#3a2f45', accent: '#f0e6d2', eye: '#f4ff9a', crest: 'vee', gear: 'glider', pads: 'wing', feet: 'skate', stance: 0.18, tools: ['saber', 'saber'], pose: [TRAIL, [0.8, 0.4, 0.9]], ground: '#4a4f63' },
  aurora: { main: '#f2f5f8', trim: '#23283a', accent: '#e8b83a', eye: '#6fd0ff', crest: 'vee', gear: 'rails', wing: '#2f56a8', tip: '#6fd0ff', tools: ['rifle', 'saber'], pose: [[0.55, 0.75, 0.55], UPRIGHT], ground: '#1f2f5f' },
  proto: { main: '#c3c9cf', trim: '#6d7782', joint: '#5a626e', accent: '#e8772e', eye: '#ff7a5c', crest: 'vee', gear: 'none', naked: true, tools: ['hand', 'mace'], pose: [REST, UPRIGHT], ground: '#8f4a34' },
  commander: { main: '#2f4270', trim: '#e6dfcf', joint: '#4a5162', accent: '#e0b04a', eye: '#ffd257', crest: 'crown', gear: 'binders', wing: '#e6dfcf', tip: '#ffcf5a', n: 6, tools: ['hand', 'greatsword'], pose: [[0.0, 0.7, 0.7], UPRIGHT], ground: '#5a2333' },
  experimental: { main: '#7a5fb8', trim: '#2f2a48', joint: '#d8434a', accent: '#a8ff5a', eye: '#a8ff7a', crest: 'halo', gear: 'tail', frame: true, pads: 'spike', feet: 'talon', tools: ['katana', 'saber'], extraArms: ['claws', 'claws'], pose: [[0.3, 0.6, 1.6], [0.3, 0.5, 1.45]], ground: '#4a4a52' },
};
const L = LOOKS;
// Rare versions of robots you may already know: other colors, more weapons, and special finishes.
export const VARIANTS = {
  redwolf: { ...L.wolf, main: '#2a2430', trim: '#7a1420', accent: '#ff5a3c', eye: '#ff3a2a', tools: ['greatsword', 'claws'], pose: [UPRIGHT, [0.1, 0.75, 0.6]], ground: '#7a1f28' },
  nightloon: { ...L.white, main: '#23283a', trim: '#6a1a2a', accent: '#c8d4e8', eye: '#ff4a5a', wing: '#1a1d2a', tip: '#8a2436', tools: ['rifle', 'greatsword'], pose: [[0.55, 0.6, 0.6], UPRIGHT], ground: '#3a2a4a' },
  clear: { ...L.aurora, main: '#d8f4ff', trim: '#a8d0f0', wing: '#c0e4ff', accent: '#ffffff', finish: 'clear', joint: '#e08a3a', ground: '#dfeaf2' },
  chrome: { ...L.red, finish: 'chrome', gear: 'feathers', wing: '#d8343c', tip: '#e0b04a', tools: ['shield', 'greatsword'], ground: '#33262a' },
  champion: { ...L.moose, main: '#8a1f2a', trim: '#2a2a33', accent: '#ffcf4a', gear: 'cloak', wing: '#f0e6d2', tools: ['axe', 'mace'], pose: [UPRIGHT, UPRIGHT], ground: '#d8b46a' },
  gold: { ...L.white, finish: 'gold', gear: 'feathers', spread: 1.12, tools: ['shield', 'greatsword'], pose: [[0.35, 0.45, 0.3], UPRIGHT], ground: '#7a2333' },
};

// The robots you build on the Workbench, in order.
export const BUILT_ROBOTS = [
  { id: 'w-night', name: 'Midnight Oath', model: 'robot', opts: { main: '#33405f', trim: '#1c2236', accent: '#e8b23c', eye: '#ffe08a', crest: 'vee', gear: 'bat', wing: '#2a3452', tip: '#e8b23c', pads: 'wing', tools: ['hand', 'scythe'], pose: [REST, [0.3, 0.35, 1.3]], ground: '#3a4048' }, text: 'Sworn at midnight. Regretted by breakfast.' },
  { id: 'w-overtime', name: 'Twin Hammers', model: 'robot', opts: { main: '#eab22e', trim: '#3a352c', accent: '#e4622f', eye: '#fff3c4', crest: 'horn', visor: true, gear: 'boosters', pads: 'slab', frame: true, bulk: 1.2, stance: 0.17, tools: ['mace', 'mace'], pose: [UPRIGHT, UPRIGHT], ground: '#8f4a34' }, text: 'Two hammers. Nobody brought nails.' },
  { id: 'w-coffee', name: 'Red Vow', model: 'robot', opts: { main: '#c23a34', trim: '#33211c', accent: '#f0dfc0', eye: '#8fffb0', crest: 'vee', gear: 'cloak', wing: '#f0dfc0', pads: 'round', tools: ['shield', 'lance'], pose: [[0.35, 0.4, 0.3], UPRIGHT], ground: '#5a3a28' }, text: 'Swore to protect you. Has not said from what.' },
  { id: 'w-friday', name: 'Horizon Break', model: 'robot', opts: { main: '#2fa39a', trim: '#1f3f4a', accent: '#ff7f6a', eye: '#ffef8a', crest: 'vee', gear: 'glider', wing: '#f0efe6', pads: 'wing', feet: 'skate', stance: 0.17, tools: ['rifle', 'saber'], pose: [[0.6, 0.5, 0.6], UPRIGHT], ground: '#8fb8d8' }, text: 'Turns into a jet. Turns back over the wrong country.' },
  { id: 'w-wind', name: 'Second Wind', model: 'robot', opts: { main: '#e8f0f4', trim: '#4a6a8a', accent: '#6fb7e8', eye: '#5ad0ff', crest: 'halo', gear: 'feathers', wing: '#9fd0ee', tip: '#ffffff', spread: 1.1, tools: ['hand', 'sniper'], pose: [[0.05, 0.6, 0.6], [0.35, 0.3, 1.15]], ground: '#8fb8d8' }, text: 'Lost in the first half. New wings in the second.' },
  { id: 'w-double', name: 'Four Regrets', model: 'robot', opts: { main: '#3a3040', trim: '#8a2f5a', accent: '#ffb04a', eye: '#ff7ac0', crest: 'crown', gear: 'cannons', wing: '#8a2f5a', frame: true, pads: 'spike', tools: ['katana', 'rifle'], extraArms: ['katana', 'axe'], pose: [UPRIGHT, AIM], ground: '#5a3a5a' }, text: 'One for each arm.' },
];
