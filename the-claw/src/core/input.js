// One input layer for gamepad, keyboard, and touch. The game reads `axes`, `look`, and `held`,
// and gets button presses through `onAction`.
const PAD = { 0: 'confirm', 1: 'back', 2: 'x', 3: 'y', 4: 'lb', 5: 'rb', 6: 'lt', 7: 'rt', 9: 'menu', 12: 'up', 13: 'down', 14: 'left', 15: 'right' };
const KEYS = {
  Enter: 'confirm', Space: 'confirm', Escape: 'back', Backspace: 'back', KeyC: 'x', KeyV: 'y', KeyQ: 'lb', KeyE: 'rb', KeyR: 'lt', KeyF: 'rt', KeyZ: 'lb', Slash: 'rb', ShiftLeft: 'lb', ShiftRight: 'rb',
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
};
const DIRS = ['up', 'down', 'left', 'right'];
const dead = v => Math.abs(v) < 0.18 ? 0 : (v - Math.sign(v) * 0.18) / 0.82;

export class Input {
  constructor() {
    this.axes = { x: 0, y: 0 }; this.look = { x: 0, y: 0 }; this.stick = { x: 0, y: 0 }; this.touch = { x: 0, y: 0 };
    this.keys = new Set(); this.pad = new Set(); this.virtual = new Set(); this.repeat = {};
    this.onAction = () => {}; this.onDevice = () => {}; this.rumbleOn = true;
    this.device = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
    addEventListener('keydown', e => {
      const a = KEYS[e.code]; if (!a || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.matches?.('input') && DIRS.includes(a)) { if (a === 'left' || a === 'right') return; }
      e.preventDefault(); this.setDevice('keys'); if (e.repeat) { if (DIRS.includes(a)) this.onAction(a, true); return; }
      this.keys.add(a); this.onAction(a);
    });
    addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) this.keys.delete(a); });
    addEventListener('pointerdown', e => this.setDevice(e.pointerType === 'mouse' ? 'keys' : 'touch'), true);
    this.drop = () => { this.keys.clear(); this.virtual.clear(); this.touch.x = this.touch.y = 0; };
    addEventListener('blur', this.drop); document.addEventListener('visibilitychange', this.drop);
  }
  setDevice(d) { if (d !== this.device) { this.device = d; this.onDevice(d); } }
  held(a) { return this.keys.has(a) || this.pad.has(a) || this.virtual.has(a); }
  poll(now) {
    let pad = null; try { pad = [...navigator.getGamepads()].find(p => p?.connected && p.mapping === 'standard') ?? [...navigator.getGamepads()].find(p => p?.connected); } catch { /* blocked in some embeds */ }
    this.gamepad = pad; const was = this.pad, nowHeld = new Set();
    this.stick = { x: 0, y: 0 }; this.look = { x: 0, y: 0 };
    if (pad) {
      this.stick = { x: dead(pad.axes[0] ?? 0), y: dead(pad.axes[1] ?? 0) }; this.look = { x: dead(pad.axes[2] ?? 0), y: dead(pad.axes[3] ?? 0) };
      for (const [i, a] of Object.entries(PAD)) if (pad.buttons[i]?.pressed) nowHeld.add(a);
      if (nowHeld.size || this.stick.x || this.stick.y || this.look.x) this.setDevice('pad');
    }
    this.pad = nowHeld;
    for (const a of nowHeld) if (!was.has(a) && !DIRS.includes(a)) this.onAction(a);
    // Stick and D-pad both walk menus, with key-repeat. `now` is game time, so one slow frame cannot turn a tap into a hold.
    for (const d of DIRS) {
      const s = this.stick, on = nowHeld.has(d) || (d === 'left' && s.x < -0.55) || (d === 'right' && s.x > 0.55) || (d === 'up' && s.y < -0.55) || (d === 'down' && s.y > 0.55);
      if (!on) this.repeat[d] = 0; else if (!this.repeat[d]) { this.repeat[d] = now + 380; this.onAction(d); } else if (now > this.repeat[d]) { this.repeat[d] = now + 120; this.onAction(d, true); }
    }
    const h = a => this.held(a) ? 1 : 0;
    let x = this.stick.x + this.touch.x + h('right') - h('left'), y = this.stick.y + this.touch.y + h('down') - h('up'); const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; } this.axes.x = x; this.axes.y = y;
  }
  rumble(ms = 40, strength = 0.5) {
    if (!this.rumbleOn) return;
    try { if (this.device === 'pad') this.gamepad?.vibrationActuator?.playEffect('dual-rumble', { duration: ms, strongMagnitude: strength, weakMagnitude: strength }).catch(() => {}); else if (this.device === 'touch') navigator.vibrate?.(ms); } catch { /* optional */ }
  }
}
