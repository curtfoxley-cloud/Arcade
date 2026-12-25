// Decides when to draw. A phone screen can ask for 120 pictures a second, and drawing them all makes the phone hot.
// So the game draws fast while you play, slower while you look, and slowest when nobody touches it.
const FAST = 1000 / 60, CALM = 1000 / 30, IDLE = 1000 / 15;
export class Pace {
  constructor() { this.last = -1e9; this.touched = -1e9; this.cool = false; }
  // Something happened: a touch, a key, a new screen.
  wake(now) { this.touched = now; }
  // `play` is 'reflex' for pinball, 'busy' while something moves that you must watch, or null.
  gap(now, play) {
    const quiet = now - this.touched;
    if (play === 'reflex') return FAST; if (play || quiet < 1500) return this.cool ? CALM : FAST;
    return quiet < 12000 ? CALM : IDLE;
  }
  // Call this once for each screen refresh. True means draw now. Reflex play may also use the full speed of a 90 Hz screen.
  due(now, play) { if (now - this.last < this.gap(now, play) - (play === 'reflex' ? 6 : 2)) return false; this.last = now; return true; }
}
