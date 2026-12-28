// Runs in the page before the game, only in the Android app.
// The game keeps its save in localStorage. Here that is a file the app owns.
Object.defineProperty(window, 'localStorage', { value: {
  getItem: k => ClawSaves.get(k), setItem: (k, v) => ClawSaves.set(k, String(v)), removeItem: k => ClawSaves.remove(k),
} });
// The Back button. Returns false on the arcade floor, where Back leaves the app.
window.clawBack = () => { const g = window.theClaw; if (!g || g.mode === 'home') return false; g.input.onAction('back'); return true; };
