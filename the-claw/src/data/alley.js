// Twelve-Bar Roll, the alley roller. Every number a player might ask about is in this file.
export const ALLEY = {
  id: 'alley', name: 'Twelve-Bar Roll', short: 'Twelve-Bar', cost: 2, card: ['#2f5fa8', '#1d2f66'], tagline: 'Nine balls. Bad luck is allowed. It is the Blues.',
  gutter: 10, full: 200, // What the gutter pays, and what a full band pays once in a game.
  // The lit ring for each ball. It pays double. The list has one entry for each ball, and it never changes.
  lit: ['20', '30', '40', '50', '30', '100', '40', '50', '100'],
  // The first ball in each ring brings a player on stage.
  band: [
    { ring: '20', id: 'bass', who: 'Moose', plays: 'bass' }, { ring: '30', id: 'drums', who: 'Beaver', plays: 'drums' }, { ring: '40', id: 'piano', who: 'Goose', plays: 'piano' },
    { ring: '50', id: 'harp', who: 'Frog', plays: 'harmonica' }, { ring: '100', id: 'guitar', who: 'Loon', plays: 'guitar' },
  ],
  // Tickets for a finished game: the best line you reach.
  payout: [{ score: 0, tickets: 2 }, { score: 250, tickets: 4 }, { score: 400, tickets: 6 }, { score: 550, tickets: 9 }, { score: 700, tickets: 13 }, { score: 1000, tickets: 20 }],
  // Each prize is won by doing something on the lane. There is no luck in it.
  gigs: [
    { id: 'b-bass', name: 'Low-End Moose', rarity: 'common', model: 'bluesman', opts: { who: 'bass' }, feat: 'lit20', how: 'Hit the 20 while it is lit in Twelve-Bar Roll.', text: 'He knows four notes. They are the right ones.' },
    { id: 'b-drums', name: 'Backbeat Beaver', rarity: 'common', model: 'bluesman', opts: { who: 'drums' }, feat: 'lit30', how: 'Hit the 30 while it is lit in Twelve-Bar Roll.', text: 'He plays the drums. Then he eats the sticks.' },
    { id: 'b-notice', name: 'Rent Notice', rarity: 'common', model: 'rentnotice', feat: 'gutters', how: 'Roll 3 gutter balls in one game of Twelve-Bar Roll.', text: 'Past due. Good for at least two verses.' },
    { id: 'b-piano', name: 'Barrelhouse Goose', rarity: 'uncommon', model: 'bluesman', opts: { who: 'piano' }, feat: 'lit40', how: 'Hit the 40 while it is lit in Twelve-Bar Roll.', text: 'Management by day. Regret by night.' },
    { id: 'b-harp', name: 'Harmonica Frog', rarity: 'uncommon', model: 'bluesman', opts: { who: 'harp' }, feat: 'lit50', how: 'Hit the 50 while it is lit in Twelve-Bar Roll.', text: 'He was already melancholy. Now he gets paid for it.' },
    { id: 'b-hat', name: 'Porkpie Hat', rarity: 'uncommon', model: 'porkpie', feat: 'score', score: 400, how: 'Score 400 in Twelve-Bar Roll.', text: 'It contains no pork and no pie. That is why it is sad.' },
    { id: 'b-guitar', name: 'Slide Guitar Loon', rarity: 'rare', model: 'bluesman', opts: { who: 'guitar' }, feat: 'lit100', how: 'Hit a 100 while it is lit in Twelve-Bar Roll.', text: 'Nobody taught her that wail. She came with it.' },
    { id: 'b-crossroads', name: 'Crossroads Sign', rarity: 'rare', model: 'crossroads', feat: 'crossroads', how: 'Hit both 100s in one game of Twelve-Bar Roll.', text: 'You can sell your soul here. The window closes at five.' },
    { id: 'b-joint', name: 'Juke Joint', rarity: 'veryRare', model: 'jukejoint', feat: 'band', how: 'Bring the whole band on stage in one game of Twelve-Bar Roll.', text: 'The floor leans. So does everybody on it.' },
    { id: 'b-resonator', name: 'Golden Resonator', rarity: 'legendary', model: 'resonator', opts: { gold: true }, feat: 'legend', score: 1000, how: 'Score 1,000 in Twelve-Bar Roll.', text: 'It woke up this morning. It was still a guitar.' },
  ],
};
ALLEY.balls = ALLEY.lit.length;
for (const i of ALLEY.gigs) i.built = true; // Won by playing, so tokens cannot buy it.
export const alleyTickets = score => ALLEY.payout.findLast(p => score >= p.score).tickets;
