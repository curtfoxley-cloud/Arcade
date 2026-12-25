// The cabinets in the collection room, left to right. Any item can stand in any cabinet.
// `home` lists the collections a cabinet is for. Finding things from them opens its shelves.
export const COLS = 5;
export const SHELVES = [0, 4, 10]; // Items found before each shelf opens, from the top down.
export const DISPLAYS = [
  { id: 'prizes', name: 'General Prize Shelves', home: ['northstar', 'trophies'], look: { wood: '#1f6f68', trim: '#f4b13d', back: '#f3dcae', sign: '#17504b', ink: '#ffe6b0' } },
  { id: 'catch', name: 'Catch of the Day', home: ['iceshack'], look: { wood: '#2f5f86', trim: '#f3f8fb', back: '#cfe6f0', sign: '#1d4260', ink: '#f3f8fb' } },
  { id: 'dumplings', name: 'Dumpling Display', home: ['dumpling'], look: { wood: '#b5392c', trim: '#f4b13d', back: '#ffe0b0', sign: '#5a1f1a', ink: '#ffd98a' } },
  { id: 'squishy', name: 'Squishy Shelf', home: ['squishy'], look: { wood: '#a8557f', trim: '#fff0cf', back: '#e6dcf6', sign: '#5c2348', ink: '#ffd3e4' } },
  { id: 'northwoods', name: 'Northwoods Display', home: ['northwoods'], look: { wood: '#7a4a26', trim: '#d9a24e', back: '#cfe0cf', sign: '#2f5d43', ink: '#f3e3bd' } },
  { id: 'harbor', name: 'Great Lakes Harbor', home: ['greatlakes', 'greatlakes-build'], look: { wood: '#33566b', trim: '#d9a848', back: '#c3d6e0', sign: '#16293a', ink: '#f3e3bd' } },
  { id: 'kaiju', name: 'Kaiju Display', home: ['kaiju'], look: { wood: '#22505c', trim: '#ff8a3c', back: '#f3c9a4', sign: '#1a1f2c', ink: '#ffb04a' } },
  { id: 'hangar', name: 'Flightline Hangar', home: ['flightline', 'flightline-build'], look: { wood: '#5d6876', trim: '#e4622f', back: '#b9dcea', sign: '#1d3a5c', ink: '#ffd98a' } },
  { id: 'workbench', name: 'Robot Workbench', home: ['robots', 'robots-build'], look: { wood: '#b98a24', trim: '#e4622f', back: '#cfe0db', sign: '#2b303a', ink: '#ffd257' } },
  { id: 'history', name: 'Historical Curiosity Cabinet', home: ['history', 'history-army'], look: { wood: '#4a2a1c', trim: '#d9a63e', back: '#a85a5f', sign: '#2f1a14', ink: '#f0cf7a' } },
  { id: 'cuties', name: 'The Adorable Archive', home: ['cuties'], look: { wood: '#7fcfc0', trim: '#ff7fa0', back: '#fff0e0', sign: '#c94a74', ink: '#fffdf6' } },
  { id: 'arc', name: 'Hall of Champions', home: ['arc'], look: { wood: '#2f4f9a', trim: '#ffcf3f', back: '#ffe9c0', sign: '#c23a48', ink: '#fffdf6' } },
  { id: 'incident', name: 'Incident Room', home: ['lab', 'lab-cases'], look: { wood: '#4a5650', trim: '#f2c230', back: '#a9bda6', sign: '#1c211f', ink: '#b8ff6a' } },
  { id: 'hoard', name: 'Viking Hoard', home: ['pinball'], look: { wood: '#4b3a6b', trim: '#e8b23d', back: '#c9d3ea', sign: '#241a3a', ink: '#ffd98a' } },
  { id: 'juke', name: 'The Back Room', home: ['alley'], look: { wood: '#2a3a70', trim: '#e2b04a', back: '#c7d2ea', sign: '#151c3a', ink: '#ffe3a0' } },
  { id: 'tickets', name: 'Pull-Tab Wall', home: ['pulltab'], look: { wood: '#5f3472', trim: '#f4b13d', back: '#f0d8ea', sign: '#3a1a4a', ink: '#ff9ad0' } },
];
