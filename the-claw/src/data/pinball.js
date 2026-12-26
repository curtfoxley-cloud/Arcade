// Ragnarok & Roll, the pinball table. Every number a player might ask about is in this file.
export const PINBALL = {
  id: 'pinball', name: 'Ragnarok & Roll', short: 'Ragnarok', cost: 2, card: ['#7a3fa8', '#46206b'], tagline: 'Three balls. One end of the world.',
  balls: 3, save: 14, // Seconds after a launch in which a lost ball comes back for free.
  points: { bumper: 500, sling: 150, spinner: 400, lane: 1000, lanes: 5000, drop: 1500, drops: 10000, hammer: 1500, hammers: 10000, orbit: 4000, ramp: 6000, serpent: 1000, hall: 5000, skill: 10000, saga: 30000, valhalla: 100000, ragnarok: 15000, jackpot: 20000, superJackpot: 60000, crew: 3000, voyage: 40000, voyageMore: 20000, feast: 15000, perHit: 100 },
  combo: { time: 6, most: 5 }, hammerTime: 20, serpentHits: [10, 16, 22], maxBonus: 6, multiball: 3, jackpots: 3,
  // Pick up the crew: one viking waits at each big shot. All five aboard, and the ship sails.
  crew: [
    { id: 'orbitL', name: 'Astrid', job: 'The lookout', at: 'Left orbit', line: 'I see land. And snacks.' },
    { id: 'hall', name: 'Gunnar', job: 'The cook', at: 'Mead hall', line: 'I packed the herring.' },
    { id: 'serpent', name: 'Ulf', job: 'Was swallowed once', at: 'Serpent', line: 'It is roomy in there.' },
    { id: 'ramp', name: 'Signe', job: 'The poet', at: 'Rainbow', line: 'Nothing rhymes with fjord.' },
    { id: 'orbitR', name: 'Old Torvald', job: 'The rower', at: 'Right orbit', line: 'Left. Left. No, my left.' },
  ],
  // Finish this many sagas and Valhalla opens: every big shot pays the same large prize, and no ball is lost.
  feastAfter: 4, feastTime: 30,
  // Tickets for a finished game: the best line you reach.
  payout: [{ score: 0, tickets: 2 }, { score: 60000, tickets: 4 }, { score: 200000, tickets: 6 }, { score: 500000, tickets: 10 }, { score: 1000000, tickets: 15 }, { score: 2000000, tickets: 25 }, { score: 5000000, tickets: 40 }],
  // The mead hall starts these, in order. Each one asks for a few shots before the time runs out.
  sagas: [
    { id: 'shields', name: 'Shield Wall', task: 'Hit the shields', on: ['bumper'], count: 12, time: 45, light: 'bumper' },
    { id: 'runes', name: 'Carve the Runes', task: 'Hit any rune', on: ['drop', 'hammer'], count: 4, time: 50, light: 'runes' },
    { id: 'voyage', name: 'The Long Voyage', task: 'Shoot an orbit', on: ['orbit'], count: 2, time: 50, light: 'orbit' },
    { id: 'bifrost', name: 'Over the Rainbow', task: 'Climb the rainbow ramp', on: ['ramp'], count: 2, time: 60, light: 'ramp' },
    { id: 'fishing', name: 'Fishing for the Serpent', task: 'Hit the serpent', on: ['serpent'], count: 5, time: 45, light: 'bite' },
    { id: 'feast', name: 'Second Helpings', task: 'Go back to the mead hall', on: ['hall'], count: 2, time: 60, light: 'hall' },
  ],
  // The hoard. Each thing is won by doing something on the table. There is no luck in it.
  hoard: [
    { id: 'v-horn', name: 'Drinking Horn', rarity: 'common', model: 'horn', feat: 'hall', how: 'Visit the mead hall in Ragnarok & Roll.', text: 'It has no base. You were never meant to put it down.' },
    { id: 'v-rune', name: 'Rune Stone', rarity: 'common', model: 'runestone', feat: 'drops', how: 'Knock down O, D, I, and N in Ragnarok & Roll.', text: 'It says that Olaf was here. Olaf was thorough.' },
    { id: 'v-shield', name: 'Round Shield', rarity: 'common', model: 'roundshield', feat: 'lanes', how: 'Light all three top lanes in Ragnarok & Roll.', text: 'One careful owner. Several careless neighbors.' },
    { id: 'v-hammer', name: 'Thor\'s Other Hammer', rarity: 'uncommon', model: 'hammer', feat: 'hammers', how: 'Light T, H, O, and R in Ragnarok & Roll.', text: 'The good one is at the cleaners.' },
    { id: 'v-raven', name: 'Raven With Opinions', rarity: 'uncommon', model: 'raven', feat: 'combo', how: 'Make a 3-shot combo in Ragnarok & Roll.', text: 'It sees everything. It approves of very little.' },
    { id: 'v-helmet', name: 'Historically Accurate Helmet', rarity: 'rare', model: 'helmet', feat: 'saga', how: 'Finish a saga in Ragnarok & Roll.', text: 'No horns. The historians were very firm.' },
    { id: 'v-serpent', name: 'World Serpent', rarity: 'rare', model: 'worldserpent', feat: 'ragnarok', how: 'Start Ragnarok, the three-ball battle.', text: 'It circles the whole world and bites its own tail. Hobbies vary.' },
    { id: 'v-figure', name: 'Moody Figurehead', rarity: 'rare', model: 'figurehead', feat: 'crew', how: 'Get all five of the crew aboard in Ragnarok & Roll.', text: 'It goes everywhere first. It has never once been asked.' },
    { id: 'v-bridge', name: 'Pocket Rainbow Bridge', rarity: 'veryRare', model: 'bifrost', feat: 'jackpot', how: 'Collect a super jackpot in Ragnarok & Roll.', text: 'Rated for gods, ravens, and one careful ball.' },
    { id: 'v-ship', name: 'Golden Longship', rarity: 'legendary', model: 'longship', opts: { gold: true }, feat: 'valhalla', how: 'Finish four sagas in one game of Ragnarok & Roll.', text: 'It carried forty warriors and one casserole. The casserole came back.' },
  ],
};
for (const i of PINBALL.hoard) i.built = true; // Won by playing, so tokens cannot buy it.
export const ticketsFor = score => PINBALL.payout.findLast(p => score >= p.score).tickets;
