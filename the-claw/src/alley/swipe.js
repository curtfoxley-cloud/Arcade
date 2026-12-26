// Turns the shape of a swipe into an angle and a spin. No DOM here, so tests can draw swipes.
const clamp = (v, a = -1, b = 1) => Math.max(a, Math.min(b, v));
// No thumb is perfectly straight. A small slant hardly turns the ball, and a small bow does not spin it.
const WIDE = 0.8, STRAIGHT = 0.05, HOOK = 0.16;
export function readSwipe(path) {
  const [x0, y0] = path[0], [x1, y1] = path.at(-1), dx = x1 - x0, dy = y0 - y1, L = Math.hypot(dx, dy); if (L < 1) return { turn: 0, spin: 0 };
  const lean = Math.atan2(dx, Math.max(1, dy)) / WIDE, turn = clamp(Math.sign(lean) * Math.abs(lean) ** 1.5);
  // How far the swipe bows away from a straight line, as a share of its length. A swipe that bows left hooks to the right.
  let bow = 0; for (const [x, y] of path) { const d = ((x - x0) * dy - (y0 - y) * dx) / L; if (Math.abs(d) > Math.abs(bow)) bow = d; } bow /= L;
  return { turn, spin: L < 40 || Math.abs(bow) < STRAIGHT ? 0 : -Math.sign(bow) * clamp((Math.abs(bow) - STRAIGHT) / (HOOK - STRAIGHT), 0, 1) };
}
// A spinning ball starts a little wide and curves back, so it still goes about where you aimed.
export const launch = ({ x, turn, spin = 0 }) => ({ x, spin, turn: clamp(turn - spin * 0.5) });
