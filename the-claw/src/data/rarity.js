// Rarity changes looks and rewards only. It never touches claw grip or physics.
// tickets: a claw win. trade: an extra, in tokens. redeem: the price in tokens. find: a new capsule item. sell: an extra, in tickets.
export const RARITY = {
  common:    { name: 'Common',    color: '#d9c9a8', tickets: 5,  trade: 1,  redeem: 3, find: 4, sell: 2 },
  uncommon:  { name: 'Uncommon',  color: '#7fd1ae', tickets: 7,  trade: 2,  redeem: 6, find: 6, sell: 3 },
  rare:      { name: 'Rare',      color: '#6fb7ff', tickets: 10, trade: 4,  redeem: 12, find: 10, sell: 6 },
  veryRare:  { name: 'Very Rare', color: '#f08bd0', tickets: 15, trade: 7,  redeem: 20, find: 16, sell: 10 },
  legendary: { name: 'Legendary', color: '#ffc845', tickets: 25, trade: 12, redeem: 30, find: 30, sell: 18 },
};
export const RARITY_ORDER = Object.keys(RARITY);
