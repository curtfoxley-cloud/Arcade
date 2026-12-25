// What each robot is made of. The recipes are in src/render/robots.js.
// head: cab, stache, dome, diver, hat, fin, beacon, hairnet, hardhat, cap, toaster, lamp, kettle, shades
// tools: hand, claw, cannon, plow, wrench, hammer, blade, ladle, tray, mug, lantern, clipboard, wave
// gear: jets, guns, tanks, bedroll, stacks, salt, urn, cape, cooler, battery. legs: boots, slim, skates, fins, treads
// pose is [raise, out, bend] for the left arm on screen, then the right one.
export const LOOKS = {
  white: { trim: '#4f7f72', accent: '#e08a3a', head: 'cab', chest: 'number', gear: 'jets', pose: [[0.05, 0.14, 0.4], [0.2, 0.2, 1.5]], tools: ['hand', 'wrench'], ground: '#7fa08f' },
  red: { main: '#b5342b', trim: '#33262a', joint: '#4a4148', accent: '#e0b04a', eye: '#ffe49a', head: 'stache', chest: 'buttons', gear: 'cape', tools: ['hand', 'blade'], pose: [[-0.1, 0.45, 1.3], [0.25, 0.25, 1.35]], ground: '#8a6a4a' },
  artillery: { main: '#7f8a4c', trim: '#4b5230', accent: '#e8d9a0', eye: '#ffb04a', head: 'dome', chest: 'hazard', gear: 'guns', tools: ['cannon', 'cannon'], pose: [[0.35, 0.12, 1.1], [0.35, 0.12, 1.1]], belly: 1.15, ground: '#8a7f58' },
  desert: { main: '#d9b676', trim: '#8a6238', accent: '#c9573f', eye: '#7fe3e0', head: 'hat', chest: 'grille', gear: 'bedroll', legs: 'treads', ground: '#d2b07a' },
  aqua: { main: '#2f8f9a', trim: '#1f4f63', accent: '#d9a848', eye: '#d8fff0', head: 'diver', chest: 'port', gear: 'tanks', legs: 'fins', tools: ['claw', 'claw'], pads: 'round', pose: [[0.3, 0.35, 0.7], [0.3, 0.35, 0.7]], ground: '#3f6f8f' },
  plow: { main: '#e8772e', trim: '#3a4048', accent: '#ffd257', eye: '#fff3c4', head: 'beacon', chest: 'hazard', gear: 'salt', tools: ['hand', 'plow'], pose: [[0.05, 0.16, 0.4], [0.1, 0.05, 1.45]], belly: 1.15, ground: '#eef4f8' },
  lunch: { main: '#a8d0b4', trim: '#5f8f78', accent: '#8a5a4a', eye: '#fff3c4', head: 'hairnet', chest: 'apron', gear: 'urn', tools: ['tray', 'ladle'], pads: 'round', pose: [[0.15, 0.1, 1.4], [0.2, 0.22, 1.6]], belly: 1.2, ground: '#e6ddc6' },
  mobile: { main: '#e2578a', trim: '#3a2f55', accent: '#7fe3e0', eye: '#f4ff9a', head: 'fin', chest: 'number', gear: 'jets', legs: 'skates', pads: 'round', pose: [[0.9, 0.3, 1.3], [-0.7, 0.25, 1.2]], ground: '#4a4f63' },
  proto: { main: '#c3c9cf', trim: '#7d8792', joint: '#e08a3a', accent: '#f0c24a', eye: '#ff7a5c', head: 'hardhat', chest: 'tape', gear: 'battery', legs: 'slim', pads: 'none', tools: ['claw', 'hand'], ground: '#4a505a' },
  commander: { main: '#2f4270', trim: '#e6dfcf', joint: '#4a5162', accent: '#e0b04a', eye: '#ffd257', head: 'cap', chest: 'buttons', gear: 'cape', tools: ['clipboard', 'hand'], pose: [[0.1, 0.12, 1.35], [0.0, 0.5, 1.4]], ground: '#5a2333' },
  experimental: { main: '#8a6fc0', trim: '#4fae8c', joint: '#e4473a', accent: '#ffd257', eye: '#a8ff7a', head: 'toaster', chest: 'tape', gear: 'stacks', legs: 'fins', tools: ['claw', 'mug'], extraArms: ['wrench', 'hand'], pose: [[0.2, 0.75, 0.6], [0.25, 0.65, 1.2]], ground: '#4a4a52' },
};

// The robots you build on the Workbench, in order.
export const BUILT_ROBOTS = [
  { id: 'w-night', name: 'Night Shift', model: 'robot', opts: { main: '#3a4668', trim: '#232a40', joint: '#5f6880', accent: '#d9a848', eye: '#ffe08a', head: 'lamp', chest: 'port', gear: 'battery', tools: ['lantern', 'hand'], pose: [[0.35, 0.3, 1.1], [0.05, 0.14, 0.4]], ground: '#3a4048' }, text: 'Works eleven to seven. Has never seen a sandwich shop open.' },
  { id: 'w-overtime', name: 'Overtime', model: 'robot', opts: { main: '#eab22e', trim: '#4a4438', accent: '#e4622f', eye: '#fff3c4', head: 'hardhat', chest: 'hazard', gear: 'stacks', tools: ['hand', 'hammer'], pose: [[0.05, 0.16, 0.5], [0.2, 0.25, 1.4]], belly: 1.2, ground: '#8a7f68' }, text: 'Said "one more bolt" on Tuesday. It is Friday.' },
  { id: 'w-coffee', name: 'Coffee Break', model: 'robot', opts: { main: '#8a4f38', trim: '#f0dfc0', joint: '#5a4a44', accent: '#d9a848', eye: '#fff3c4', head: 'kettle', chest: 'apron', gear: 'urn', tools: ['hand', 'mug'], pads: 'round', pose: [[0.05, 0.16, 0.5], [0.25, 0.15, 1.35]], ground: '#5a3a28' }, text: 'Fifteen minutes, twice a day. It is in the contract.' },
  { id: 'w-friday', name: 'Casual Friday', model: 'robot', opts: { main: '#2fa39a', trim: '#f2e3bd', joint: '#6a7480', accent: '#ff7f6a', head: 'shades', chest: 'flowers', gear: 'cooler', legs: 'slim', tools: ['wave', 'mug'], pose: [[2.6, 0.35, 0.3], [0.2, 0.15, 1.35]], ground: '#e6cf98' }, text: 'Forty feet tall. Out of the office.' },
];
