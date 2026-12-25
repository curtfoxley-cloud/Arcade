// Challenge Mode. Everything here is optional, and nothing else in the game waits on it.
// A ROUND is played on a claw machine with its own set of prizes. They start in the same spots every time.
//   goal: { from: ids that count (leave out for any), count, each: true when every id is needed once }
//   limit: { plays } or { seconds }. The clock starts with the first move.
// A GOAL watches the rest of the game. See src/challenge/goals.js for the kinds.
// `reward` is paid once, in tickets. Winning a round again pays AGAIN.
export const AGAIN = 3;
const FISH = ['walleye', 'perch', 'crappie', 'bluegill', 'tullibee', 'pike', 'laketrout', 'eelpout', 'muskie', 'sturgeon', 'goldwalleye'];
const SMALL = ['key', 'battery', 'sandwich', 'croc', 'yogurt', 'sock'];

export const ROUNDS = [
  { id: 'goosechase', name: 'Goose Chase', machine: 'northstar', icon: 'goose', task: 'Win the Business Goose', limit: { plays: 6 }, goal: { from: ['goose'], count: 1 }, reward: 10, seed: 3,
    stock: ['goose', 'potato', 'loon', 'vhs', 'cone', 'frog', 'thermos', 'pinecone', 'rock'], text: 'He has a two o\'clock. Make him late.' },
  { id: 'pockets', name: 'Pocket Change', machine: 'northstar', icon: 'croc', task: 'Win 3 pocket-size prizes', limit: { plays: 8 }, goal: { from: SMALL, count: 3 }, reward: 12, seed: 5,
    stock: [...SMALL, 'cone', 'pinecone', ...SMALL, 'vhs', 'potato'], text: 'Small prizes. Small pockets. Large ambitions.' },
  { id: 'heavy', name: 'Heavy Lifting', machine: 'northstar', icon: 'brick', task: 'Win a brick and a rock', limit: { plays: 9 }, goal: { from: ['brick', 'rock'], count: 2, each: true }, reward: 15, seed: 7,
    stock: ['brick', 'rock', 'brick', 'rock', 'cone', 'pinecone', 'vhs', 'potato', 'brick', 'rock'], text: 'Lift with the legs. The claw has three.' },
  { id: 'closing', name: 'Closing Time', machine: 'northstar', icon: 'disco', task: 'Win 3 prizes', limit: { seconds: 100 }, goal: { count: 3 }, reward: 15, seed: 11,
    stock: ['loon', 'frog', 'disco', 'saturn', 'potato', 'robot', 'egg', 'goose', 'cone', 'rock', 'thermos', 'ufo', 'pinecone', 'brick'], text: 'The lights go off soon. The claw does not mind the dark.' },
  { id: 'opener', name: 'The Opener', machine: 'iceshack', icon: 'walleye', task: 'Win a walleye', limit: { plays: 6 }, goal: { from: ['walleye'], count: 1 }, reward: 10, seed: 2,
    stock: ['walleye', 'perch', 'bucket', 'crappie', 'tullibee', 'walleye', 'bluegill', 'tipup'], text: 'Every year. Same spot. Same sandwich.' },
  { id: 'panfish', name: 'Panfish Special', machine: 'iceshack', icon: 'bluegill', task: 'Win a perch, a crappie, and a bluegill', limit: { plays: 10 }, goal: { from: ['perch', 'crappie', 'bluegill'], count: 3, each: true }, reward: 18, seed: 4,
    stock: ['perch', 'crappie', 'bluegill', 'perch', 'crappie', 'bluegill', 'perch', 'crappie', 'bluegill', 'bucket'], text: 'One of each. The pan is already hot.' },
  { id: 'casts', name: 'Ten Thousand Casts', machine: 'iceshack', icon: 'muskie', task: 'Win the muskie', limit: { plays: 6 }, goal: { from: ['muskie'], count: 1 }, reward: 18, seed: 8,
    stock: ['muskie', 'perch', 'tullibee', 'pike', 'bluegill', 'eelpout', 'crappie', 'laketrout', 'perch', 'tullibee', 'pike', 'walleye'], text: 'You get six. Make them count for the other 9,994.' },
  { id: 'lunch', name: 'Shore Lunch', machine: 'iceshack', icon: 'hotdish', task: 'Win 3 fish', limit: { seconds: 150 }, goal: { from: FISH, count: 3 }, reward: 15, seed: 9,
    stock: ['walleye', 'perch', 'crappie', 'bluegill', 'tullibee', 'laketrout', 'eelpout', 'walleye', 'perch', 'bucket', 'pike', 'crappie'], text: 'The guide has a stove going and no patience.' },
];
export const GOALS = [
  { id: 'fishbook', name: 'The Whole Lake', icon: 'sturgeon', task: 'Find all 11 fish at The Ice Shack', kind: 'find', ids: FISH, count: 11, reward: 30, text: 'Every fish with a name, and one with two.' },
  { id: 'dimsum', name: 'Dim Sum for One', icon: 'd-pork', task: 'Find 10 different dumplings', kind: 'find', collection: 'dumpling', count: 10, reward: 20, text: 'No sharing. No questions.' },
  { id: 'cabinweek', name: 'A Week at the Cabin', icon: 'n-lantern', task: 'Find 14 things from Up North', kind: 'find', collection: 'northwoods', count: 14, reward: 25, text: 'You packed for all of it. You used the lantern.' },
  { id: 'launch', name: 'Launch Day', icon: 'l-tug', task: 'Finish a ship in the Shipyard', kind: 'find', collection: 'greatlakes-build', count: 1, reward: 20, text: 'Five parts. One bottle. Stand back.' },
  { id: 'wheelsup', name: 'Wheels Up', icon: 'a-biplane', task: 'Finish an aircraft in the Hangar', kind: 'find', collection: 'flightline-build', count: 1, reward: 20, text: 'Five parts. The stand counts. The stand always counts.' },
  { id: 'assembly', name: 'Extra Parts', icon: 'r-sprue', task: 'Finish a robot on the Workbench', kind: 'find', collection: 'robots-build', count: 1, reward: 20, text: 'Five parts went in. Six came out. Do not ask it about the sixth.' },
  { id: 'fallin', name: 'Fall In', icon: 'c-drum', task: 'Complete a formation on the War Table', kind: 'find', collection: 'history-army', count: 1, reward: 20, text: 'Shoulders back. Hats straight. Ignore the one who wants soup.' },
  { id: 'cheeks', name: 'The Great Powers', icon: 'g-boney', task: 'Find 8 different figures at The Adorable Archive', kind: 'find', collection: 'cuties', count: 8, reward: 20, text: 'They are in one room at last. Somebody hide the map.' },
  { id: 'bracket', name: 'Fill the Bracket', icon: 'j-bjorn', task: 'Find 8 different things at Tournament Arc', kind: 'find', collection: 'arc', count: 8, reward: 20, text: 'Eight names on the board. One of them is a capybara.' },
  { id: 'paperwork', name: 'Paperwork', icon: 'x-tape', task: 'File an Incident Report at Do Not Open', kind: 'find', collection: 'lab-cases', count: 1, reward: 20, text: 'In triplicate. The third copy bit someone.' },
  { id: 'band', name: 'Paid Your Dues', icon: 'b-guitar', task: 'Win 5 prizes in Twelve-Bar Roll', kind: 'find', collection: 'alley', count: 5, reward: 25, text: 'The dues were reasonable. The parking was not.' },
  { id: 'saga', name: 'A Saga of Your Own', icon: 'v-ship', task: 'Win 5 things from the viking hoard in Ragnarok & Roll', kind: 'find', collection: 'pinball', count: 5, reward: 25, text: 'Every saga ends the same way. Someone rows home.' },
  { id: 'shelf', name: 'A Full Shelf', icon: 'saturn', task: 'Fill one whole shelf in the Room', kind: 'shelf', count: 5, reward: 10, text: 'Five things in a row. That is a museum.' },
  { id: 'board', name: 'The Board Meets', icon: 'goose', task: 'Stand 3 birds together on one shelf in the Room', kind: 'shelf', ids: ['goose', 'execgoose', 'loon', 'goldloon', 'n-loon', 'n-goldloon', 'n-owl'], count: 3, reward: 15, text: 'Geese, loons, and owls all count. The minutes will be unreadable.' },
  { id: 'fiveways', name: 'Something for Everyone', icon: 't-dumpling', task: 'Open 5 different pull-tab designs in a row', kind: 'streak', count: 5, reward: 12, text: 'Win or lose, they all count. Only a repeat starts it over.' },
  { id: 'route', name: 'The Scenic Route', icon: 't-lakes', task: 'Open Lucky Loon, then Big Fish, then The Great Lakes', kind: 'order', ids: ['t-loon', 't-fish', 't-lakes'], count: 3, reward: 12, text: 'Three pull-tabs, in that order. Do not stop for gas.' },
];
// Cups for the shelf. Each one needs every challenge in its list.
export const TROPHIES = [
  { id: 'c-operator', name: 'Okayest Claw Operator', rarity: 'rare', model: 'trophy', opts: { top: 'claw', plate: '#1f8a80' }, needs: ROUNDS.filter(r => r.machine === 'northstar').map(r => r.id), how: 'Finish every Lucky Loon round in Challenges.', text: 'Certified adequate by a panel of one.' },
  { id: 'c-fisherman', name: 'Okayest Fisherman', rarity: 'rare', model: 'trophy', opts: { top: 'fish', plate: '#1d4f78' }, needs: ROUNDS.filter(r => r.machine === 'iceshack').map(r => r.id), how: 'Finish every Ice Shack round in Challenges.', text: 'It was this big. The trophy, not the fish.' },
  { id: 'c-taste', name: 'Award for Questionable Taste', rarity: 'legendary', model: 'trophy', opts: { top: 'star', plate: '#7d2a3a' }, needs: GOALS.map(g => g.id), how: 'Finish every long goal in Challenges.', text: 'The committee had concerns. The committee was overruled.' },
];
