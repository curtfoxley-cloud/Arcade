// Moves focus between the visible buttons of a screen with the D-pad, stick, or arrow keys.
export function moveFocus(root, dir) {
  const all = [...root.querySelectorAll('button:not(:disabled),input')].filter(e => e.offsetParent), cur = document.activeElement;
  if (!all.includes(cur)) { (root.querySelector('[data-first]') ?? all[0])?.focus(); return true; }
  const a = cur.getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2; let best, bs = Infinity;
  for (const e of all) {
    if (e === cur) continue; const b = e.getBoundingClientRect(), dx = b.left + b.width / 2 - cx, dy = b.top + b.height / 2 - cy;
    const [main, side, gap] = dir === 'left' ? [-dx, dy, a.left - b.right] : dir === 'right' ? [dx, dy, b.left - a.right] : dir === 'up' ? [-dy, dx, a.top - b.bottom] : [dy, dx, b.top - a.bottom];
    if (main <= 4 || gap < -12) continue; const s = Math.max(0, gap) + Math.abs(side) * 2.2; if (s < bs) { bs = s; best = e; }
  }
  if (!best) return false; best.focus(); best.scrollIntoView({ block: 'nearest' }); return true;
}
