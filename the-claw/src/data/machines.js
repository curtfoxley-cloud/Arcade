// Claw machines. Units: one prize is about 1 unit wide.
export const MACHINES = [{
  id: 'northstar',
  name: 'The Lucky Loon',
  tagline: 'Assorted treasures and nonsense',
  cost: 1,
  // Interior size of the cabinet and the chute hole in its front-left corner.
  width: 6.6, depth: 4.8, height: 5.6,
  chute: { size: 2.0, wall: 1.15 },
  claw: {
    fingers: 3,
    // Torque limit of each finger motor. This number is constant. It is shown to the
    // player as the grip rating and nothing in the game ever changes it.
    gripTorque: 40,
    openAngle: 0.72,
    tipWidth: 0.16,
    // How hard the claw presses down before its cable goes slack.
    weight: 90,
    fingerFriction: 1.5,
    speed: 2.3, lowerSpeed: 2.0, liftSpeed: 1.7, carrySpeed: 1.8,
  },
  gripRating: 4,
  stock: 24,
  prizeScale: 1,
  pool: ['loon', 'rock', 'pinecone', 'thermos', 'canoe', 'frog', 'disco', 'saturn', 'ufo', 'egg', 'vhs', 'robot', 'potato', 'cone', 'brick', 'goose', 'execgoose', 'goldloon', 'key', 'battery', 'sandwich', 'croc', 'yogurt', 'sock'],
  // How many of each may be inside at once. Rare prizes are not listed, so they stay single.
  piles: { pinecone: 4, potato: 3, cone: 3, rock: 3, loon: 2, vhs: 2, thermos: 2, battery: 2, sandwich: 2, yogurt: 2 },
  short: 'Lucky Loon', kind: 'Claw', card: ['#2fa394', '#13605a'],
  theme: { shell: '#1f8a80', trim: '#e4473a', post: '#e4473a', sign: '#1f6f68', floor: '#f6d69a', skirt: '#f0bd6d', backdrop: 'sunset', lamp: '#ffe2b0' },
}, {
  id: 'iceshack',
  name: 'The Ice Shack',
  short: 'Ice Shack', kind: 'Ice fishing', card: ['#2f6f9f', '#17405f'],
  tagline: 'Whatever is biting',
  cost: 1,
  width: 6.6, depth: 4.8, height: 5.6,
  chute: { size: 2.0, wall: 1.15 },
  // Four narrow prongs suit long fish. The floor is ice, so the catch slides when bumped.
  floorFriction: 0.08,
  claw: {
    fingers: 4, gripTorque: 34, openAngle: 0.72, tipWidth: 0.16, weight: 90, fingerFriction: 1.4,
    speed: 2.3, lowerSpeed: 2.0, liftSpeed: 1.7, carrySpeed: 1.8,
  },
  gripRating: 3,
  stock: 21,
  prizeScale: 1,
  pool: ['walleye', 'perch', 'crappie', 'bluegill', 'tullibee', 'pike', 'laketrout', 'eelpout', 'muskie', 'sturgeon', 'goldwalleye', 'bucket', 'tipup', 'auger', 'hotdish', 'shack', 'bobber', 'minnow', 'glove', 'puck', 'mug'],
  piles: { perch: 4, minnow: 4, walleye: 3, bobber: 3, bluegill: 2, crappie: 2, tullibee: 2, glove: 2 },
  theme: { shell: '#8f4a2c', trim: '#f3f8fb', post: '#b0623a', sign: '#1d4f78', floor: '#cfeaf5', skirt: '#f3f9fc', backdrop: 'ice', lamp: '#fff0d8', snow: true },
}];
