// The token exchange: trade extras for tokens, and spend tokens on things you are missing.
import { ITEMS, COLLECTIONS } from '../data/catalog.js';
import { RARITY } from '../data/rarity.js';
const $ = id => document.getElementById(id), many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

export function exchangeMode({ store, input, audio, view, go, toast }) {
  const cell = (item, badge, label, fn) => { const b = document.createElement('button'), im = new Image(), u = document.createElement('u'); b.className = 'cell'; b.dataset.id = item.id; b.style.setProperty('--c', RARITY[item.rarity].color); im.src = view.thumb(item); im.alt = ''; u.textContent = badge; b.setAttribute('aria-label', label); b.append(im, u); b.onclick = fn; return b; };
  const focus = q => { if (input.device !== 'touch') q?.focus(); };
  return { name: 'exchange', id: 'exchange', menu: true,
    enter(_, from) { if (from !== 'collection' && from !== 'exchange') this.back = from; this.paint(); focus($('exExtras').querySelector('button') ?? $('exMissing').querySelector('button') ?? $('exchange').querySelector('button')); },
    paint() {
      const s = store.s, extras = Object.keys(s.items).filter(id => store.canTrade(id)).map(id => ITEMS.get(id)).sort((a, b) => RARITY[b.rarity].trade - RARITY[a.rarity].trade); $('exHave').textContent = `You have ${many(s.tokens, 'token')}.`;
      $('exExtras').replaceChildren(...extras.map(i => cell(i, `+${RARITY[i.rarity].trade}`, `Trade an extra ${i.name} for ${many(RARITY[i.rarity].trade, 'token')}. You have ${store.count(i.id)}.`, () => this.trade(i)))); $('exNone').hidden = !!extras.length;
      const lists = COLLECTIONS.map(c => { const missing = c.items.filter(id => !store.count(id) && store.redeemPrice(id) != null).sort((a, b) => store.redeemPrice(a) - store.redeemPrice(b)); return { c, missing, from: store.redeemPrice(missing[0] ?? c.items[0]) }; }).filter(q => q.missing.length).sort((a, b) => a.from - b.from || a.missing.length - b.missing.length);
      $('exMissing').replaceChildren(...lists.map(({ c, missing, from }) => { const b = document.createElement('button'), n = document.createElement('b'), t = document.createElement('span'); n.textContent = c.name; t.textContent = `${missing.length} missing, from ${from} tokens`; b.dataset.tab = c.id; b.classList.toggle('can', s.tokens >= from); b.append(n, t); b.onclick = () => { audio.press(); go('collection', { tab: c.id, id: missing[0] }); }; return b; })); $('exAll').hidden = !!lists.length;
    },
    trade(i) { const n = store.tradeDuplicate(i.id); if (!n) return; audio.coin(); input.rumble(20, 0.3); toast(`${i.name}: +${many(n, 'token')}`, 1200); const at = [...$('exExtras').children].findIndex(b => b.dataset.id === i.id); this.paint(); const next = $('exExtras').querySelector(`[data-id="${i.id}"]`) ?? $('exExtras').children[Math.min(at, $('exExtras').children.length - 1)] ?? $('exMissing').querySelector('button'); focus(next); },
    action(a) { if (a === 'back') go(this.back ?? 'home'); else if (a === 'menu') go('settings'); }, update() {},
  };
}
