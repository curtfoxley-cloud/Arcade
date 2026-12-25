// Drives the built game in Chromium with a fake gamepad, real touch events, and the keyboard.
// Run: node tests/e2e.mjs [path to chromium]. Writes screenshots to shots/.
import { chromium } from 'playwright-core'; import { mkdirSync } from 'node:fs'; import assert from 'node:assert/strict';
mkdirSync('shots', { recursive: true });
const exe = process.argv[2] ?? process.env.CHROMIUM ?? '/opt/pw-browsers/chromium', url = 'file://' + new URL('../dist/index.html', import.meta.url).pathname;
const b = await chromium.launch({ executablePath: exe, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const errors = [];
async function open(ctx) {
  const p = await ctx.newPage(); p.on('console', m => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', e => errors.push(e.stack)); p.on('request', r => { if (!/^(file|data|blob):/.test(r.url())) errors.push('Network request: ' + r.url()); });
  await p.addInitScript(() => { const pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) }; window.fakePad = pad; navigator.getGamepads = () => window.padOn ? [pad] : []; });
  await p.goto(url); await p.waitForFunction(() => globalThis.theClaw, null, { timeout: 60000 }); await p.evaluate(() => theClaw.pause(true)); return p;
}
// Step the clock without drawing, then draw one frame.
const adv = (p, sec) => p.evaluate(s => { const v = theClaw.view, o = v.render; v.render = () => {}; for (let i = 0; i < s * 60; i++) theClaw.frame(1 / 60); v.render = o; v.cam.position.copy(v.pos); v.at.copy(v.look); theClaw.frame(1 / 60); }, sec);
const shot = async (p, n) => { await p.waitForTimeout(420); await p.screenshot({ path: `shots/${n}.jpg`, type: 'jpeg', quality: 85 }); };
const get = (p, f) => p.evaluate(f), press = async (p, i) => { await p.evaluate(i => { fakePad.buttons[i].pressed = true; }, i); await adv(p, 0.05); await p.evaluate(i => { fakePad.buttons[i].pressed = false; }, i); await adv(p, 0.05); };
// Steer with the stick toward the easiest-looking prize.
const steer = async (p, set) => { for (let i = 0; i < 80; i++) { const d = await get(p, () => { const { cw, ctl } = theClaw; const T = cw.prizes.map(q => q.body.translation()); globalThis.goal ??= T.map(u => [u, Math.min(...T.filter(v => v !== u).map(v => Math.hypot(u.x - v.x, u.z - v.z) + Math.max(0, u.y - v.y))) + u.y * 0.8]).filter(([u]) => Math.abs(u.x) < 2.3 && Math.abs(u.z) < 1.4).sort((a, b) => b[1] - a[1])[0][0]; return [goal.x - cw.target.x, goal.z - cw.target.z]; }); if (Math.hypot(...d) < 0.06) break; await set(d.map(n => Math.max(-1, Math.min(1, n * 2.5)))); await adv(p, 0.05); } await set([0, 0]); await adv(p, 0.3); await p.evaluate(() => { goal = undefined; }); };

const only = process.env.ONLY; let p;
if (only !== 'phone') {
// 1. Steam Deck: 1280x800, gamepad only.
const deck = await b.newContext({ viewport: { width: 1280, height: 800 } }); p = await open(deck); await p.evaluate(() => { padOn = true; });
await adv(p, 0.5); await press(p, 15); await press(p, 14); await shot(p, 'deck-home'); await press(p, 0); assert.equal(await get(p, () => theClaw.mode), 'claw'); await adv(p, 1); await shot(p, 'deck-claw');
const stick = d => p.evaluate(d => { fakePad.axes[0] = d[0]; fakePad.axes[1] = d[1]; }, d);
const playUntilWin = async tag => { let won = false, plays = 0; while (!won && plays < 14) {
  const t0 = await get(p, () => theClaw.store.s.tickets); await steer(p, stick); if (!plays) { await press(p, 3); await adv(p, 1); await shot(p, tag + '-side'); await press(p, 3); await adv(p, 0.5); }
  await press(p, 0); plays++; if (await get(p, () => theClaw.ctl.busy)) assert.equal(await get(p, () => theClaw.store.s.claw.inPlay), 1);
  let snapped = false; for (let i = 0; i < 60; i++) { await adv(p, 0.25); if (!snapped && await get(p, () => theClaw.ctl.state === 'carry' && theClaw.cw.prizes.some(q => q.body.translation().y > 2.6))) { snapped = true; await shot(p, tag + '-carry'); } if (!await get(p, () => theClaw.ctl.busy)) break; }
  won = await get(p, () => theClaw.mode === 'reveal'); const t1 = await get(p, () => theClaw.store.s.tickets); if (won) assert.ok(t1 > t0 - 1 && await get(p, () => Object.keys(theClaw.store.s.items).length > 0)); 
}
console.log(`${tag}: ${plays} plays to first win`); assert.ok(won, 'no win in 14 plays'); await adv(p, 1); await shot(p, tag + '-win'); while (await get(p, () => theClaw.mode) === 'reveal') await press(p, 0); assert.equal(await get(p, () => theClaw.mode), 'claw'); };
await playUntilWin('deck');
// The second machine, reached with the D-pad from the home screen.
await press(p, 1); await press(p, 15); await press(p, 15); await press(p, 0); assert.equal(await get(p, () => theClaw.cw.def.id), 'iceshack'); await adv(p, 0.5); await playUntilWin('ice'); assert.ok(await get(p, () => theClaw.bays[1].def.pool.some(i => theClaw.store.s.items[i])));
await press(p, 1); assert.equal(await get(p, () => theClaw.mode), 'home'); await p.evaluate(() => { theClaw.store.update(s => { s.tickets = 40; }); });
await press(p, 15); await press(p, 0); assert.equal(await get(p, () => theClaw.mode), 'gasha'); const before = await get(p, () => theClaw.store.s.tickets); await press(p, 0); assert.equal(await get(p, () => theClaw.store.s.tickets), before - 5); await shot(p, 'deck-gasha');
// Rotate the stick clockwise to crank.
for (let i = 0; i < 30; i++) { await p.evaluate(i => { fakePad.axes[0] = Math.cos(i * 0.4); fakePad.axes[1] = Math.sin(i * 0.4); }, i); await adv(p, 0.02); } await stick([0, 0]); await adv(p, 4.5); assert.ok(await get(p, () => theClaw.disp.landed), 'capsule did not land'); await shot(p, 'deck-tray');
const cap = await get(p, () => theClaw.store.s.gasha.capsule.id);
// 2. Close the game with an unopened capsule. It must come back.
const snap = await get(p, () => ({ t: theClaw.store.s.tickets, items: theClaw.store.s.items, layout: theClaw.bays.map(b => b.cw.layout().map(l => l[0]).sort()) })); await p.close(); p = await open(deck); await p.evaluate(() => { padOn = true; });
const again = await get(p, () => ({ t: theClaw.store.s.tickets, items: theClaw.store.s.items, layout: theClaw.bays.map(b => b.cw.layout().map(l => l[0]).sort()) })); assert.deepEqual(again, snap); assert.equal(await get(p, () => theClaw.store.s.gasha.capsule.id), cap);
await p.evaluate(() => theClaw.go('gasha')); await adv(p, 0.3); await press(p, 0); assert.equal(await get(p, () => theClaw.mode), 'reveal'); await adv(p, 0.2); await p.evaluate(() => { fakePad.buttons[0].pressed = true; }); await adv(p, 0.4); await shot(p, 'deck-twist'); await adv(p, 1); await p.evaluate(() => { fakePad.buttons[0].pressed = false; }); await adv(p, 0.12); await shot(p, 'deck-pop'); await adv(p, 1);
assert.equal(await get(p, () => theClaw.store.s.gasha.capsule), null); assert.ok(await get(p, () => Object.keys(theClaw.store.s.items).some(i => i.startsWith('d-')))); await shot(p, 'deck-dumpling');
await p.evaluate(() => { fakePad.buttons[3].pressed = true; }); await adv(p, 0.3); assert.ok(await get(p, () => theClaw.stage.squish.c > 0.05)); await shot(p, 'deck-squish'); await p.evaluate(() => { fakePad.buttons[3].pressed = false; }); await adv(p, 3); assert.ok(await get(p, () => Math.abs(theClaw.stage.squish.c) < 0.03), 'dumpling did not spring back');
// 3. Quit mid-play refunds the ticket.
await p.evaluate(() => { theClaw.use(theClaw.bays[0]); theClaw.go('claw'); theClaw.cw.target.x = 1; }); await adv(p, 0.5); const tk = await get(p, () => theClaw.store.s.tickets); await press(p, 0); assert.equal(await get(p, () => theClaw.store.s.tickets), tk - 1); await p.close(); p = await open(deck); assert.equal(await get(p, () => theClaw.store.s.tickets), tk);
// 4. Duplicates trade for tokens, tokens claim a missing capsule item.
await p.evaluate(() => { const s = theClaw.store.s; for (const i of ['loon','goldloon','goose','execgoose','canoe','frog','robot','ufo','saturn','rock','potato','brick','cone','vhs','egg','disco']) s.items[i] = 1; for (const i of ['d-pork','d-soup','d-angry','d-sleepy','d-nested','d-siumai','d-wonton','d-steamer','d-shrimp','d-mochi','d-nervous','d-large','d-veg','d-potsticker','d-bao']) s.items[i] = 1; delete s.items['d-gold']; s.items['d-pork'] = 3; s.tokens = 29; theClaw.go('collection', { tab: 'northstar' }); }); await adv(p, 1); await shot(p, 'deck-coll-claw');
await p.evaluate(() => theClaw.go('collection', { tab: 'dumpling' })); await adv(p, 1); await shot(p, 'deck-coll-dump'); await p.click('text=Trade an extra'); assert.deepEqual(await get(p, () => [theClaw.store.s.items['d-pork'], theClaw.store.s.tokens]), [2, 30]); await p.click('[data-id=d-gold]'); await p.click('text=Claim for 30'); assert.deepEqual(await get(p, () => [theClaw.store.s.items['d-gold'], theClaw.store.s.tokens]), [1, 0]); await adv(p, 1); await shot(p, 'deck-gold');
// 5. Keyboard only, from the menu.
await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); await adv(p, 0.1); await p.evaluate(() => theClaw.go('home')); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowRight'); await p.keyboard.press('Enter'); assert.equal(await get(p, () => theClaw.mode), 'settings'); await adv(p, 0.2); await shot(p, 'deck-settings'); await p.close(); await deck.close();

}
if (only !== 'deck') {
// 6. Android phone, landscape, touch only.
const ph = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); p = await open(ph); const tap = async q => { await p.tap(q); await p.waitForTimeout(150); }; await adv(p, 0.3); await shot(p, 'phone-home'); await tap('[data-go=claw]'); await adv(p, 0.5); await shot(p, 'phone-claw');
const cdp = await ph.newCDPSession(p), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y]) => ({ x, y })) }), J = await p.locator('#joy').boundingBox(), jc = [J.x + J.width / 2, J.y + J.height / 2];
const x0 = await get(p, () => theClaw.cw.target.x); await touch('touchStart', [jc]); await touch('touchMove', [[jc[0] + 50, jc[1] - 25]]); await adv(p, 1); await touch('touchEnd', []); const x1 = await get(p, () => theClaw.cw.target.x); assert.ok(x1 > x0 + 0.8, 'joystick did not move the claw'); await adv(p, 0.5); assert.ok(Math.abs(await get(p, () => theClaw.ctl.vel.x)) < 0.1);
await tap('#dropBtn'); assert.equal(await get(p, () => theClaw.ctl.state), 'lower', await get(p, () => JSON.stringify([theClaw.mode, theClaw.cw.target, theClaw.store.s.tickets, document.querySelector('#toast').textContent]))); await adv(p, 0.4); await tap('#dropBtn'); assert.equal(await get(p, () => theClaw.ctl.state), 'settle', 'early grab'); await adv(p, 11); if (await get(p, () => theClaw.mode) === 'reveal') await tap('#rvBtns button');
await tap('#claw .corner'); await tap('[data-go=gasha]'); await adv(p, 0.4); await tap('#gashaBtn'); await adv(p, 0.1); await shot(p, 'phone-gasha');
const cr = await get(p, () => theClaw.view.project(theClaw.view.cam.position.clone().set(7, 3.35, 1.42))); const at = a => [cr[0] + 45 * Math.cos(a), cr[1] + 45 * Math.sin(a)]; await touch('touchStart', [at(0)]); for (let a = 0.3; a < 7; a += 0.3) await touch('touchMove', [at(a)]); await touch('touchEnd', []); await adv(p, 4.5); assert.ok(await get(p, () => theClaw.disp.landed), 'touch crank'); await tap('#gashaBtn'); assert.equal(await get(p, () => theClaw.mode), 'reveal'); await adv(p, 0.1);
await touch('touchStart', [[120, 200]]); for (let i = 0; i < 12; i++) await touch('touchMove', [[120 + (i % 2 ? 0 : 60) + i, 200]]); await touch('touchEnd', []); await adv(p, 1.5); assert.equal(await get(p, () => theClaw.store.s.gasha.capsule), null); await shot(p, 'phone-dumpling'); await touch('touchStart', [[230, 200]]); await adv(p, 0.3); assert.ok(await get(p, () => theClaw.stage.squish.c > 0.05), 'touch squish'); await touch('touchEnd', []);
await p.evaluate(() => theClaw.go('collection', { tab: 'dumpling' })); await adv(p, 1); await shot(p, 'phone-coll'); 
// Lower with one thumb still on the joystick.
await p.evaluate(() => { theClaw.go('claw'); theClaw.cw.target.x = 0.5; theClaw.ctl.vel.x = 0; }); await adv(p, 0.3); const D = await p.locator('#dropBtn').boundingBox(), dc = [D.x + D.width / 2, D.y + D.height / 2]; await touch('touchStart', [jc]); await touch('touchStart', [jc, dc]); await touch('touchEnd', [jc]); await touch('touchEnd', []); assert.equal(await get(p, () => theClaw.ctl.state), 'lower', 'two-finger lower'); await adv(p, 12); if (await get(p, () => theClaw.mode) === 'reveal') await shot(p, 'phone-win');
await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); for (const m of ['home', 'claw', 'gasha', 'collection']) { await p.evaluate(m => theClaw.go(m), m); await adv(p, 0.5); await shot(p, 'tall-' + m); }
}
await b.close(); assert.deepEqual(errors, []); console.log('e2e ok, no console errors, no network requests');
