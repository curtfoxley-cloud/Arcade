// Pull-Tab Palace. The game reads its odds from `prizes` and `finishes`, and the screen prints the same numbers.
// `symbols` are catalogue items, in the order of SYMBOLS: three of one in a row wins that prize. The last one never wins.
export const SYMBOLS = ['large', 'medium', 'small', 'special', 'commemorative', 'dud'];
export const PULLTAB = {
  id: 'pulltab', name: 'Pull-Tab Palace', short: 'Pull-Tabs', kind: 'Counter', card: ['#8a4fa0', '#55296a'], cost: 3,
  prizes: [
    { id: 'none', name: 'No prize', odds: 60 },
    { id: 'small', name: '4 tickets', label: '4', tickets: 4, odds: 20 },
    { id: 'medium', name: '8 tickets', label: '8', tickets: 8, odds: 11 },
    { id: 'large', name: '20 tickets', label: '20', tickets: 20, odds: 4 },
    { id: 'special', name: 'Counter prize', label: 'Prize', odds: 4 },
    { id: 'commemorative', name: 'Rare ticket', label: 'Rare', odds: 1 },
  ],
  finishes: [
    { id: 'plain', name: '', rarity: 'common', odds: 88 },
    { id: 'foil', name: 'Foil', rarity: 'rare', odds: 10 },
    { id: 'holo', name: 'Holographic', rarity: 'veryRare', odds: 2 },
  ],
  designs: [
    { id: 't-loon', name: 'Lucky Loon', bg: '#1f8a80', ray: '#2fa394', ink: '#fff0cf', tab: '#f4b13d', symbols: ['loon', 'canoe', 'thermos', 'n-bear', 'goldloon', 'pinecone'], text: 'The loon has been informed of its responsibilities.' },
    { id: 't-fish', name: 'Big Fish', bg: '#1d4f78', ray: '#2f6f9f', ink: '#e8f5fa', tab: '#ff8a4a', symbols: ['muskie', 'walleye', 'perch', 'bucket', 'goldwalleye', 'tipup'], text: 'It was this big. The ticket was, too.' },
    { id: 't-potato', name: 'Golden Potato', bg: '#8a5a1f', ray: '#b07a2c', ink: '#fff0cf', tab: '#e4573d', symbols: ['potato', 'brick', 'cone', 'frog', 'd-gold', 'rock'], text: 'Starch, but aspirational.' },
    { id: 't-space', name: 'Space Jackpot', bg: '#1b1d45', ray: '#2f3270', ink: '#cfe8ff', tab: '#7fe3c0', symbols: ['ufo', 'saturn', 'robot', 'egg', 'disco', 'rock'], text: 'In space, no one can hear you tear.' },
    { id: 't-mansion', name: 'Mystery Mansion', bg: '#3a2448', ray: '#553565', ink: '#f3d9a0', tab: '#a8c46a', symbols: ['n-owl', 'n-lantern', 'vhs', 'n-wolf', 'disco', 'n-pinecone'], text: 'The butler scratched it. It was a pull-tab.' },
    { id: 't-emperor', name: "Emperor's Fortune", bg: '#7a1f2c', ray: '#9c2f3a', ink: '#ffe0a0', tab: '#f4b13d', symbols: ['p-crown', 'l-hat', 'goose', 'l-foghorn', 'goldloon', 'cone'], text: 'The empire expands by one small rectangle.' },
    { id: 't-dumpling', name: 'Dumpling Fever', bg: '#d8432f', ray: '#ea6a48', ink: '#fff0cf', tab: '#ffd98a', symbols: ['d-soup', 'd-angry', 'd-bao', 'd-steamer', 'd-gold', 'd-siumai'], text: 'The only cure is soup.' },
    { id: 't-lakes', name: 'The Great Lakes', bg: '#33566b', ray: '#4d7488', ink: '#f3e3bd', tab: '#ff7a4a', symbols: ['l-thousand', 'l-canal', 'l-tug', 'l-buoy', 'l-goldtug', 'l-anchor'], text: 'Five lakes. Three tabs. The math is ongoing.' },
    { id: 't-flight', name: 'Flightline Fortune', bg: '#3f7fb0', ray: '#63a0cc', ink: '#ffffff', tab: '#ffd257', symbols: ['p-plane', 'ufo', 'robot', 'l-lifeboat', 'disco', 'cone'], text: 'Please return your tabs to the upright position.' },
    { id: 't-goose', name: 'Executive Goose', bg: '#2c2f3e', ray: '#454a60', ink: '#fff0cf', tab: '#c8372d', symbols: ['execgoose', 'goose', 'vhs', 'd-nervous', 'goldloon', 'potato'], text: 'The goose has acquired executive authority.' },
  ],
  // These come only as a prize. They are for the album, so they have no price and no tabs to open.
  rare: [
    { id: 't-opening', name: 'Grand Opening', bg: '#b8861f', ray: '#dcae43', ink: '#fff8e0', tab: '#7a1f2c', symbols: ['goldloon', 'disco', 'goldwalleye', 'l-goldtug', 'd-gold', 'rock'], text: 'Printed for opening day. Opening day was a Tuesday.' },
    { id: 't-lastcall', name: 'Last Call', bg: '#23173a', ray: '#4a2f78', ink: '#ff9ad0', tab: '#7fe3e0', symbols: ['p-neon', 'p-eggs', 'p-dice', 'p-ham', 'goldloon', 'rock'], text: 'The lights are on. The jukebox is off. Drive safe.' },
  ],
  trinkets: [
    { id: 'p-eggs', name: 'Jar of Pickled Eggs', rarity: 'uncommon', model: 'eggjar', text: 'The jar is older than the lease.' },
    { id: 'p-ham', name: 'Meat Raffle Ham', rarity: 'uncommon', model: 'ham', text: 'You won the raffle. You are the talk of the county.' },
    { id: 'p-dice', name: 'Bar Dice Cup', rarity: 'uncommon', model: 'dicecup', text: 'Loser buys. The cup never loses.' },
    { id: 'p-plane', name: 'Ticket Airplane', rarity: 'uncommon', model: 'paperplane', text: 'Folded from a losing ticket. Cleared for display.' },
    { id: 'p-crown', name: 'Slightly Used Crown', rarity: 'rare', model: 'crown', text: 'One previous owner. He asks about it often.' },
    { id: 'p-neon', name: 'Neon Loon Sign', rarity: 'rare', model: 'neonloon', text: 'It hums. So does everyone who stands near it.' },
  ],
};
// What a ticket pays back in tickets, on average.
export const averageReturn = () => PULLTAB.prizes.reduce((a, p) => a + (p.tickets ?? 0) * p.odds / 100, 0);
export const ticketId = (design, finish) => finish === 'plain' ? design : `${design}-${finish}`;
