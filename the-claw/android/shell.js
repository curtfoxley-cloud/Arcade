// Runs in the page before the game, only in the Android app.
// The game keeps its save in localStorage. Here that is a file the app owns.
Object.defineProperty(window, 'localStorage', { value: {
  getItem: k => ClawSaves.get(k), setItem: (k, v) => ClawSaves.set(k, String(v)), removeItem: k => ClawSaves.remove(k),
} });
// The Back button. Returns false on the arcade floor, where Back leaves the app.
window.clawBack = () => { const g = window.theClaw; if (!g || g.mode === 'home') return false; g.input.onAction('back'); return true; };
// A WebView can report the old size while the screen turns. Look again once the turn is over.
const settle = () => { const g = document.getElementById('gl'); if (g && Math.abs(g.width / g.height - innerWidth / innerHeight) > 0.02) window.dispatchEvent(new Event('resize')); };
for (const e of ['resize', 'orientationchange', 'load']) addEventListener(e, () => { setTimeout(settle, 250); setTimeout(settle, 1000); });
