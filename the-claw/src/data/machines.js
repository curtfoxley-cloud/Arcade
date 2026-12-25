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
  stock: 16,
  prizeScale: 1,
  pool: ['loon', 'rock', 'pinecone', 'thermos', 'canoe', 'frog', 'disco', 'saturn', 'ufo', 'egg', 'vhs', 'robot', 'potato', 'cone', 'brick', 'goose', 'execgoose', 'goldloon'],
}];
