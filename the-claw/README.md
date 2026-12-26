# The Claw

An offline arcade collection game. Win prizes from two claw machines with real physics, spend tickets at eleven gashapon stations, squish the soft ones, stomp the monsters, tap the cute figures for a reaction, build ships, aircraft, and robots from the parts you find, set up an army on the War Table, tear open pull-tab tickets, play viking pinball, roll for the Blues in the alley, put it all on show in the collection room, and take on challenges.

Zen Mode makes every play free, and takes away clocks, tilt, and lost pinballs. The claw physics stay the same. A Zen play keeps nothing and pays no tickets. Each play remembers if it was free, so a capsule bought in Zen stays free after you leave, and a paid one still counts. The switch is `toggleZen` in `src/main.js`, the price rule is `Store.spend`, and the reward rule is `Store.win`.

## Play

`npm install && npm run build` writes one file, `dist/index.html`. Open it in any modern browser. It needs no server and no internet.

| Action | Steam Deck | Keyboard | Touch |
| --- | --- | --- | --- |
| Move claw, menus | Left stick, D-pad | Arrows, WASD | Joystick |
| Lower, then grab early | A | Space, Enter | Lower / Grab |
| Side view | Y | V | Side view |
| Swing the camera | Right stick, LB / RB | Q, E | Drag |
| Turn the crank | Rotate left stick, or hold A | Hold Space | Drag the crank |
| Open a capsule | Hold A | Hold Space | Drag |
| Squish | Hold Y | Hold V | Press |
| Back | B | Esc | Leave |

## How it is built

- `src/claw/nudge.js` holds the push and lean, and the tilt meter.
- `src/challenge/` holds the challenge rules. The rounds, goals, and trophies are listed in `src/data/challenges.js`.
- `src/room/` holds the collection room rules and screens. Its cabinets are listed in `src/data/displays.js`.
- `src/data/` holds the content: machines, stations, prizes, odds, rarity. Add a machine or station here, then give it a spot in `ARCADE` in `catalog.js`. A station with a `build` also hands out parts for models.
- `src/claw/` is the claw. `world.js` is the physics. `controller.js` is the sequence.
- `src/gasha/` is the capsule tank, the draw, and the squish spring.
- `src/render/` draws everything. `models.js` builds each prize from simple solids. The colliders come from the same solids.
- `src/core/` is input, audio, and the save.
- `src/ui/` is styles and menu focus.

## Fairness

- The claw has no randomness. Each finger is a motor with a fixed torque limit, `gripTorque`. The same inputs give the same result, and a test checks it.
- Rarity never touches grip or physics.
- Capsules are drawn from the odds table printed on the machine.
- Tickets are only ever earned in the game. If you run out, you get more.

## Tests

- `npm test` checks the rules and physics in Node.
- `node tests/bot.mjs 6` reports the win rate of a simple bot. `SMART=1` makes it pick easier targets. `M=1` plays The Ice Shack.
- `node tests/singles.mjs` checks that every prize can be picked up.
- `node tests/e2e.mjs <chromium path>` drives the built game with a fake gamepad, touch, and keyboard.

## Pinball

`src/alley/lane.js` is the shape of the alley roller, and both the physics and the drawing read it. `world.js` rolls the ball with no random numbers, `rules.js` keeps the score, and `src/data/alley.js` holds the lit rings, the prizes, and the ticket payouts. The band is in `Audio.blues`: one part for each player.

`src/pinball/table.js` is the layout. `world.js` is the ball physics: 1,000 steps a second and no random numbers. `rules.js` keeps the score, and `src/data/pinball.js` holds the points, sagas, prizes, and ticket payouts. `node tests/pinbot.mjs 12 0.7` plays twelve games with a middling player and prints the scores. `dmd.js` is the dot-matrix display: 96 by 48 dots, one short scene for each callout. The music is in `Audio.synths`. On a wide screen the camera follows the lowest ball; with reduced motion turned on, it shows the whole table and stays still.
