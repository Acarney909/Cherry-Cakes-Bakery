// Menus and cards, in plain HTML over the canvas.
import { CATS, CAT_IDS, RECIPES, FLAVORS, TOPPINGS, SHAPES, pool } from './recipes.js';
import { GUESTS, TRAITS, SKIN, HAIR, CLOTH, HAIRS, ANIMALS } from './people.js';
import * as st from './store.js';
import { S, save, up, UPGRADES, DECO, stars, hearts, NEXT_STAR } from './store.js';
import { PACE, dayPlan } from './shift.js';
import { food, DONE, icon } from './art-food.js';
import { portrait, person } from './art-people.js';
import { sprite, coin as drawCoin } from './draw.js';
import { shopBack, counterFront, valance, lights } from './scene.js';
import { sfx, setMusic, wake } from './audio.js';

const ui = document.getElementById('ui'), toastEl = document.getElementById('toast');
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstChild; }
let tt; export function toast(s) { toastEl.textContent = s; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2200); }
export const clear = () => { ui.replaceChildren(); };
const P = { gear: 'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Zm8.5 5 1.6 1.3-2 3.4-2-.7a8 8 0 0 1-1.8 1l-.3 2.1h-4l-.4-2.1a8 8 0 0 1-1.7-1l-2 .7-2-3.4 1.6-1.3a8 8 0 0 1 0-2L5.900 9.900l2-3.400 2 .700a8 8 0 0 1 1.700-1l.400-2.100h4l.300 2.100a8 8 0 0 1 1.800 1l2-.700 2 3.400-1.600 1.300a8 8 0 0 1 0 2Z',
  back: 'M15 4 7 12l8 8', gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C8 7 7 2 10 3s2 4 2 4 0-3 2-4 2 4-2 4', note: 'M3 6h18v13H3zM3 7l9 7 9-7', oven: 'M4 3h16v18H4zM4 8h16M7 12h10v6H7zM8 5.500h.01M12 5.500h.01M16 5.500h.01', counter: 'M2 9h20v4H2zM4 13v8M20 13v8M7 9V5h4v4', heat: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 1 2 1 3 2-2 2-5 2-8', bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4', hands: 'M12 21s-8-5-8-11a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11', chairs: 'M7 3v11h10V3M5 14h14M7 14v7M17 14v7', jar: 'M7 3h10v4H7zM6 7h12v14H6zM12 11v6M10 12.500h4M10 15.500h4', sign: 'M4 4h16v9H4zM12 13v8M8 21h8M8 8.500h8', helper: 'M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8M4 21c0-5 4-7 8-7s8 2 8 7', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3' };
const svg = (n, z = 24, w = 2.4) => `<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const starSvg = (on, z = 15) => `<svg viewBox="0 0 24 24" width="${z}" height="${z}" aria-hidden="true"><path d="M12 2l3 6.700 7.200.800-5.400 4.900 1.500 7.200L12 18l-6.300 3.600 1.500-7.200L1.800 9.500 9 8.700z" fill="${on ? '#ffc62e' : '#f1d5db'}"/></svg>`;
const heartSvg = on => `<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 21C3 14 1 10 3 6c2-4 7-3 9 1 2-4 7-5 9-1 2 4 0 8-9 15z" fill="${on ? '#f0536e' : '#f1d5db'}"/></svg>`;
const pips = (n, f, label) => `<span class="pips" role="img" aria-label="${n} of 5 ${label}">${[1, 2, 3, 4, 5].map(i => f(i <= n)).join('')}</span>`;
const coins = n => `<span class="coins">${Math.round(n).toLocaleString('en-US')}</span>`;
const put = (root, sel, node) => { const q = root.querySelector(sel); q.replaceWith(node); return node; };
const on = (root, sel, fn) => root.querySelectorAll(sel).forEach(b => b.addEventListener('click', e => { sfx('tap'); fn(b, e); }));
export const me = () => ({ id: 'me', rev: Object.values(S.me).join(), skin: SKIN[S.me.skin], hair: S.me.hair, hairC: HAIR[S.me.hairC], cloth: '#ffb9c8', apron: CLOTH[S.me.apron], extra: ['chef'] });

export function card(html, { veil = true, cls = '' } = {}) { const v = el(`<div class="veil" role="dialog" aria-modal="true"><div class="card ${cls}">${html}</div></div>`); ui.append(v); return v; }
export function ask(title, text, yes, fn, no = 'Cancel') { const v = card(`<h2>${title}</h2><p>${text}</p><button class="btn" data-y>${yes}</button><button class="btn alt" data-n>${no}</button>`); on(v, '[data-y]', () => { v.remove(); fn(); }); on(v, '[data-n]', () => v.remove()); }
function page(title, { tabs = '', onBack, money = true } = {}) {
  clear(); const p = el(`<div class="page"><header><button class="round" data-back aria-label="Back">${svg('back', 24, 3)}</button><h2>${title}</h2>${money ? coins(S.coins) : ''}</header>${tabs}<div class="body"></div></div>`);
  ui.append(p); on(p, '[data-back]', () => { save(); onBack(); }); p.b = p.querySelector('.body'); return p;
}

// ---- home
export function home(go) {
  clear(); const o = st.occasion(), waiting = st.found().length > 0, d = S.gift.last !== st.today();
  const inv = S.lvl >= 5 && !S.custom.length, buy = UPGRADES.filter(u => up(u.id) < u.cost.length && S.coins >= u.cost[up(u.id)]).length;
  ui.append(el(`<div class="top"><button class="pill lvl" data-lvl aria-label="Level ${S.lvl}, see details"><b>${S.lvl}</b><div>${st.title(S.lvl)}<span class="bar"><i style="width:${Math.min(100, S.xp / st.xpNeed(S.lvl) * 100)}%"></i></span></div></button><div class="pill">${coins(S.coins)}</div><button class="round" data-set aria-label="Settings">${svg('gear', 24, 2)}</button></div>`));
  if (o) ui.append(el(`<div class="cheer">${esc(o.name)}</div>`));
  ui.append(el(`<div class="side">${d ? `<button data-gift aria-label="Daily gift" style="color:#d8314f">${svg('gift', 30, 2)}<span class="dot">1</span></button>` : ''}${waiting ? `<button data-notes aria-label="Love notes" style="color:#e0405b">${svg('note', 30, 2)}</button>` : ''}</div>`));
  const dock = el(`<div class="dock"><button class="btn sun open" data-open>Open the shop <small>Day ${S.day}</small></button><div class="nav"><button data-book><i></i>Recipes${inv ? '<span class="dot">New</span>' : ''}</button><button data-guests><i></i>Guests</button><button data-shop><i></i>Shop${buy ? `<span class="dot">${buy}</span>` : ''}</button><button data-rush><i></i>${S.lvl >= 4 ? 'Endless' : 'Level 4'}</button></div></div>`);
  put(dock, '[data-book] i', sprite(46, 46, 3, c => food(c, RECIPES[0], DONE, 23, 24, 0.42))); put(dock, '[data-guests] i', portrait(GUESTS[1 + S.day % 9], 46, 2));
  put(dock, '[data-shop] i', sprite(46, 46, 3, c => { drawCoin(c, 17, 27, 12); drawCoin(c, 30, 20, 13); })); put(dock, '[data-rush] i', sprite(46, 46, 3, c => food(c, RECIPES.find(r => r.id === 'layer0'), DONE, 23, 24, 0.4)));
  ui.append(dock);
  on(ui, '[data-open]', () => go('intro')); on(ui, '[data-set]', () => settings(go)); on(ui, '[data-lvl]', () => level(go)); on(ui, '[data-gift]', () => gift(go)); on(ui, '[data-notes]', () => notes(go)); on(ui, '[data-book]', () => book(go)); on(ui, '[data-guests]', () => guests(go)); on(ui, '[data-shop]', () => shop(go));
  on(ui, '[data-rush]', () => (S.lvl >= 4 ? rushIntro(go) : toast('Endless Rush opens at level 4')));
}
// ---- level details
function level(go) {
  const p = page('Your level', { onBack: () => go('home'), money: false }), need = st.xpNeed(S.lvl), left = need - S.xp, n = S.lvl + 1, f = v => Math.round(v).toLocaleString('en-US'), nt = st.nextTitle(S.lvl);
  const days = S.lastXp > 0 ? Math.max(1, Math.ceil(left / S.lastXp)) : 0, total = st.xpTotal(), src = Object.entries(st.XP_FROM).map(([k, [name, how]]) => [name, how, Number(S.xpBy[k]) || 0]).sort((a, b) => b[2] - a[2]), known = src.reduce((s, q) => s + q[2], 0);
  if (total - known > 0 && known >= 0) src.push(['Before this was tracked', 'XP earned in an earlier version', total - known]);
  p.b.append(el(`<div class="lvhead"><b>${S.lvl}</b><div><h2>${st.title(S.lvl)}</h2><p>${nt ? `${nt[1]} at level ${nt[0]}` : 'The highest title there is'}</p></div></div>`));
  p.b.append(el(`<div class="row lvbar"><div><h3>${f(left)} XP to level ${n}</h3><span class="bar" role="img" aria-label="${f(S.xp)} of ${f(need)} XP"><i style="width:${Math.min(100, S.xp / need * 100)}%"></i></span><p>${f(S.xp)} of ${f(need)} XP${days ? `. About ${days} more ${days === 1 ? 'shift' : 'shifts'} like your last one (${f(S.lastXp)} XP).` : ''}</p></div></div>`));
  const rs = RECIPES.filter(r => r.lvl === n), gs = GUESTS.filter(g => g.lvl === n), cat = CAT_IDS.find(c => CATS[c].lvl === n), extra = [cat && `${CATS[cat].name} join the menu`, n === 4 && 'Endless Rush opens', n === 5 && 'Invent your own recipes', gs.length && `${gs.length} new customers move to town`].filter(Boolean);
  p.b.append(el(`<h3 class="sect">Waiting at level ${n}</h3>`));
  if (rs.length) { const g = el(`<div class="grid ${rs.length > 3 ? 'two' : ''}">${rs.map((r, i) => `<div class="tile"><i data-r${i}></i>${esc(r.name)}</div>`).join('')}</div>`); rs.forEach((r, i) => put(g, `[data-r${i}]`, sprite(72, 72, 3, c => food(c, r, DONE, 36, 38, 0.64)))); p.b.append(g); }
  p.b.append(el(`<div class="row" style="margin-top:9px"><div>${extra.map(esc).map(x => `<b style="display:block">${x}</b>`).join('')}<b>Level-up bonus</b></div>${coins(25 + n * 5)}</div>`));
  p.b.append(el('<h3 class="sect">Where your XP comes from</h3>'));
  for (const [name, how, v] of src) p.b.append(el(`<div class="row lvbar"><div><span class="xpline"><b>${name}</b><b>${f(v)} XP</b></span><span class="bar"><i style="width:${total ? v / total * 100 : 0}%"></i></span><p>${how}</p></div></div>`));
  p.b.append(el(`<p class="lead" style="margin-top:14px">${f(total)} XP earned in all.</p>`));
}
export function intro(go) {
  const pl = dayPlan(), v = card(`<h2>${S.day === 1 ? 'Opening day!' : 'Day ' + S.day}</h2>${S.day > 3 ? `<p><b>${esc(pl.ev.name)}.</b> ${pl.ev.text}</p>` : S.day === 1 ? '<p>Tap an order bubble, then follow the finger. Nobody walks out today.</p>' : ''}<div class="goal"><span><b>Goal:</b> <span data-goal>${pl.goal.text}</span></span>${coins(pl.goal.pay)}</div>${pl.special ? `<div class="goal"><i data-sp></i><span>Special: <b>${esc(pl.special.name)}</b><br>pays 50% extra</span></div>` : ''}<div class="trio">${Object.entries(PACE).map(([k, q]) => `<button class="opt" style="justify-content:center" data-pace="${k}" aria-pressed="${S.set.pace === k}">${q.name}</button>`).join('')}</div><p data-pt>${PACE[S.set.pace].text}</p><button class="btn sun" data-go>Start baking</button><button class="btn alt small" data-no>Not yet</button>`);
  if (pl.special) put(v, '[data-sp]', sprite(44, 44, 3, c => food(c, pl.special, DONE, 22, 23, 0.39)));
  on(v, '[data-pace]', b => { S.set.pace = b.dataset.pace; save(); v.querySelectorAll('[data-pace]').forEach(x => x.setAttribute('aria-pressed', x === b)); v.querySelector('[data-pt]').textContent = PACE[S.set.pace].text; v.querySelector('[data-goal]').textContent = dayPlan().goal.text; });
  on(v, '[data-go]', () => go('day')); on(v, '[data-no]', () => v.remove());
}
function rushIntro(go) { const v = card(`<h2>Endless Rush</h2><p>It never closes and it keeps getting faster. Lose three customers and the night is over.</p><div class="facts" style="grid-template-columns:1fr"><div><b>${S.best}</b>best night, customers served</div></div><button class="btn sun" data-go>Bring it on</button><button class="btn alt small" data-no>Not yet</button>`); on(v, '[data-go]', () => go('rush')); on(v, '[data-no]', () => v.remove()); }
export function pause(go, resume) { const v = card(`<h2>Paused</h2><button class="btn sun" data-r>Keep baking</button><button class="btn alt" data-m>${S.set.music ? 'Music off' : 'Music on'}</button><button class="btn alt" data-q>Close up and go home</button><p>Going home early keeps your coins and skips the goal.</p>`); on(v, '[data-r]', () => { v.remove(); resume(); }); on(v, '[data-m]', b => { setMusic(!S.set.music); save(); b.textContent = S.set.music ? 'Music off' : 'Music on'; }); on(v, '[data-q]', () => { v.remove(); go('quit'); }); }

// ---- end of the day
export function summary(res, go) {
  const { stat, mode, stars3, goalHit, goal, ups, note, record } = res;
  const v = card(`<h2>${mode === 'rush' ? (record ? 'New best night!' : 'What a night!') : 'Shop closed'}</h2>${mode === 'rush' ? '' : `<div class="stars">${[1, 2, 3].map(i => `<span style="display:block"><svg viewBox="0 0 24 24" width="${i === 2 ? 74 : 60}" height="${i === 2 ? 74 : 60}" style="animation-delay:${0.2 + i * 0.25}s"><path d="M12 2l3 6.700 7.200.800-5.400 4.900 1.500 7.200L12 18l-6.300 3.600 1.500-7.200L1.800 9.500 9 8.700z" fill="${i <= stars3 ? '#ffc62e' : '#f1d5db'}"/></svg></span>`).join('')}</div>`}<div class="coins big" data-c>0</div><div class="facts"><div><b>${stat.served}</b>served</div><div><b>${stat.perfect}</b>Perfects</div><div><b>${stat.bestCombo}</b>best combo</div></div>${goal ? `<div class="goal"><span>${goalHit ? '<b>Goal done!</b> ' : 'Goal: '}${goal.text}</span>${goalHit ? coins(goal.pay) : ''}</div>` : ''}${stat.starUps.slice(0, 2).map((s, i) => `<div class="goal"><i data-s${i}></i><span>${esc(s[0].name)}<br>${pips(s[1], starSvg, 'stars')}</span></div>`).join('')}<div class="goal"><span>Level ${S.lvl}<span class="bar"><i style="width:0" data-x></i></span></span></div><button class="btn sun" data-n>${ups.length ? 'Level up!' : note ? 'You have mail' : 'Lovely'}</button>`);
  stat.starUps.slice(0, 2).forEach((s, i) => put(v, `[data-s${i}]`, sprite(44, 44, 3, c => food(c, s[0], DONE, 22, 23, 0.39))));
  const big = v.querySelector('[data-c]'), t0 = performance.now(), total = stat.coins + (goalHit ? goal.pay : 0); (function tick(n) { if (!big.isConnected) return; const f = Math.min(1, (n - t0) / 900); big.textContent = Math.round(total * (1 - (1 - f) ** 3)).toLocaleString('en-US'); if (f < 1) requestAnimationFrame(tick); })(t0);
  for (let i = 0; i < stars3; i++) setTimeout(() => sfx('star', i), 450 + i * 250); setTimeout(() => { const x = v.querySelector('[data-x]'); if (x) x.style.width = Math.min(100, S.xp / st.xpNeed(S.lvl) * 100) + '%'; }, 500);
  on(v, '[data-n]', () => { v.remove(); const next = () => (ups.length ? levelUp(ups.shift(), next) : note ? letter(note, () => go('home')) : go('home')); next(); });
}
function levelUp(l, next) {
  sfx('level'); const rs = RECIPES.filter(r => r.lvl === l), gs = GUESTS.filter(g => g.lvl === l), cat = CAT_IDS.find(c => CATS[c].lvl === l && l > 1);
  const v = card(`<h2>Level ${l}!</h2><p>${st.title(l)}</p>${rs.length ? `<h3 class="sect">${cat ? CATS[cat].name + ' are on the menu!' : 'New recipes'}</h3><div class="grid ${rs.length > 3 ? 'two' : ''}">${rs.map((r, i) => `<div class="tile"><i data-r${i}></i>${esc(r.name)}</div>`).join('')}</div>` : ''}${gs.length ? `<h3 class="sect">New in town</h3><div class="grid ${gs.length > 3 ? 'four' : ''}">${gs.map((g, i) => `<div class="tile"><i data-g${i}></i>${esc(g.name)}</div>`).join('')}</div>` : ''}${l === 4 ? '<p><b>Endless Rush is open!</b></p>' : ''}${l === 5 ? '<p><b>You can now invent your own recipes!</b> Look in the recipe book.</p>' : ''}<p class="coins" style="justify-content:center;margin-top:12px">+${25 + l * 5}</p><button class="btn sun" data-n>Hooray!</button>`);
  rs.forEach((r, i) => put(v, `[data-r${i}]`, icon(r, 72).getContext ? sprite(72, 72, 3, c => food(c, r, DONE, 36, 38, 0.64)) : null)); gs.forEach((g, i) => { const n = put(v, `[data-g${i}]`, portrait(g, 60, 2)); n.style.width = n.style.height = '60px'; });
  on(v, '[data-n]', () => { v.remove(); next(); });
}
function letter(text, next, back = 'Keep it safe') { sfx('level'); const v = card(`<h2>${S.personal?.from ? 'From ' + esc(S.personal.from) : 'A note for you'}</h2><p class="letter" style="margin-top:14px">${esc(text)}</p><button class="btn" data-n>${back}</button>`); on(v, '[data-n]', () => { v.remove(); next(); }); }
export function occasionCard(o, coinsN, next) { sfx('level'); const v = card(`<h2>${esc(o.name)}</h2>${o.msg ? `<p class="letter" style="margin-top:14px">${esc(o.msg)}</p>` : '<p>The shop is dressed up and everyone is in a giving mood. Tips are doubled today.</p>'}<p>A little something for the baker:</p><div class="coins big">${coinsN}</div>${o.msg ? '<p>Double tips all day.</p>' : ''}<button class="btn sun" data-n>Thank you!</button>`); on(v, '[data-n]', () => { v.remove(); next(); }); }
function gift(go) {
  const y = new Date(); y.setDate(y.getDate() - 1); const z = n => String(n).padStart(2, '0'), yd = `${y.getFullYear()}-${z(y.getMonth() + 1)}-${z(y.getDate())}`, n = (S.gift.last === yd ? S.gift.streak % 7 : 0) + 1, prize = (n === 7 ? 150 : 15 + n * 10) + S.lvl * (n === 7 ? 15 : 3);
  S.gift = { last: st.today(), streak: n }; S.coins += prize; save(); sfx('buy');
  const v = card(`<h2>Daily treat</h2><div class="days">${[1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= n ? 'on' : ''}">${i}</i>`).join('')}</div><div class="coins big">${prize}</div><p>${n === 7 ? 'A whole week! That was the big one.' : 'Come back tomorrow for a bigger one. Day 7 is the big one.'}</p><button class="btn sun" data-n>Yum</button>`); on(v, '[data-n]', () => go('home'));
}
function notes(go) { const p = page('Love notes', { onBack: () => go('home'), money: false }), L = st.found(); p.b.append(el(`<p class="lead">${L.length} of ${S.personal.notes.length} found. A new one arrives after each day at the shop.</p>`)); [...L].reverse().forEach(n => p.b.append(el(`<p class="letter" style="margin-bottom:12px">${esc(n)}</p>`))); }

// ---- recipe book
function book(go, tab = 'cupcake') {
  const open = CAT_IDS.map(c => `<button role="tab" data-t="${c}" aria-selected="${c === tab}">${CATS[c].name}</button>`).join(''), p = page('Recipe book', { onBack: () => go('home'), money: false, tabs: `<div class="tabs" role="tablist"><button role="tab" data-t="mine" aria-selected="${tab === 'mine'}">My inventions</button>${open}</div>` });
  on(p, '[data-t]', b => { const x = p.querySelector('.tabs').scrollLeft; book(go, b.dataset.t); document.querySelector('.tabs').scrollLeft = x; });
  if (tab === 'mine') {
    p.b.append(el(`<p class="lead">Invent anything. Customers will start ordering it.</p>`)); if (S.lvl < 5) { p.b.append(el('<p>Your test kitchen opens at level 5.</p>')); return; }
    if (S.custom.length < 30) { const b = el('<button class="btn" style="width:100%;margin-bottom:14px">Invent a recipe</button>'); b.onclick = () => { sfx('tap'); invent(go); }; p.b.append(b); }
  }
  const list = tab === 'mine' ? S.custom : RECIPES.filter(r => r.cat === tab), g = el('<div class="grid"></div>'); if (tab !== 'mine') p.b.append(el(`<p class="lead">${RECIPES.filter(r => r.lvl <= S.lvl).length} of ${RECIPES.length} recipes unlocked. Bake with skill to earn stars and better prices.</p>`));
  for (const r of list) {
    const off = r.lvl > S.lvl, n = stars(r.id), t = el(`<button class="tile ${off ? 'off' : ''}"><i></i>${off ? `Level ${r.lvl}` : esc(r.name)}${off ? '' : pips(n, starSvg, 'stars')}</button>`); put(t, 'i', sprite(72, 72, 3, c => food(c, r, DONE, 36, 38, 0.64)));
    if (!off) t.onclick = () => { sfx('tap'); const q = S.rec[r.id] || { n: 0, p: 0 }, need = NEXT_STAR[n], v = card(`<i></i><h2>${esc(r.name)}</h2>${pips(n, on1 => starSvg(on1, 24), 'stars')}<p>${[r.a && CATS[r.cat].aName + ': ' + FLAVORS[r.a][0], r.b && CATS[r.cat].bName + ': ' + FLAVORS[r.b][0], r.t && 'Topping: ' + TOPPINGS[r.t][0]].filter(Boolean).join('<br>')}</p><p>Baked ${q.n} times, ${q.p} of them superb.${need ? ` ${need - q.p} more superb for the next star.` : ' Fully mastered!'}</p><button class="btn" data-c>Close</button>${r.mine ? '<button class="btn alt" data-d>Take off the menu</button>' : ''}`); const im = put(v, 'i', sprite(120, 120, 3, c => food(c, r, DONE, 60, 63, 1.08))); im.style.cssText = 'width:120px;height:120px;margin:0 auto;display:block'; on(v, '[data-c]', () => v.remove()); on(v, '[data-d]', () => { S.custom = S.custom.filter(x => x.id !== r.id); save(); book(go, 'mine'); }); };
    g.append(t);
  }
  p.b.append(g);
}
function invent(go, d = { cat: 'cupcake' }) {
  const cats = CAT_IDS.filter(c => CATS[c].lvl <= S.lvl), p = page('Invent a recipe', { onBack: () => book(go, 'mine'), money: false }), C = CATS[d.cat], keys = [['a', C.aName], ['b', C.bName], ['t', 'Topping']].map(([k, n]) => [k, n, pool(d.cat, k)]).filter(q => q[2].length);
  for (const [k, , l] of keys) if (!l.includes(d[k])) d[k] = l[0]; for (const k of ['a', 'b', 't']) if (!keys.some(q => q[0] === k)) d[k] = ''; if (SHAPES[d.cat]) { if (!SHAPES[d.cat].includes(d.shape)) d.shape = SHAPES[d.cat][0]; } else d.shape = undefined;
  const pic = sprite(150, 150, 3, c => food(c, d, DONE, 75, 79, 1.36)); pic.style.cssText = 'width:150px;height:150px;display:block;margin:0 auto 8px'; p.b.append(pic);
  p.b.append(el(`<label class="f">Name it<input id="inv-name" maxlength="26" value="${esc(d.name || '')}" placeholder="Give it a delicious name"></label>`)); const redo = () => { d.name = document.getElementById('inv-name').value; const y = p.b.scrollTop; invent(go, d); document.querySelector('.body').scrollTop = y; };
  const group = (t, k, L, lab) => { p.b.append(el(`<h3 class="sect">${t}</h3>`)); const w = el(`<div class="wrap">${L.map(x => `<button class="opt" data-v="${x}" aria-pressed="${d[k] === x}">${lab(x)}</button>`).join('')}</div>`); on(w, 'button', b => { d[k] = b.dataset.v; redo(); }); p.b.append(w); };
  group('What is it?', 'cat', cats, x => CATS[x].one); if (SHAPES[d.cat]) group('Shape', 'shape', SHAPES[d.cat], x => x[0].toUpperCase() + x.slice(1)); for (const [k, n, l] of keys) group(n, k, l, x => { const q = (k === 't' ? TOPPINGS : FLAVORS)[x]; return `<i style="background:${q[1]}"></i>${q[0]}`; });
  const b = el('<button class="btn sun" style="width:100%;margin-top:20px">Put it on the menu</button>'); b.onclick = () => { const name = document.getElementById('inv-name').value.trim(); if (!name) { toast('It needs a name first'); document.getElementById('inv-name').focus(); return; } S.custom.push({ id: 'mine' + Date.now(), mine: true, cat: d.cat, a: d.a, b: d.b, t: d.t, shape: d.shape, name, lvl: 1, price: Math.round(C.price * 1.5) }); save(); sfx('level'); toast('On the menu!'); book(go, 'mine'); }; p.b.append(b);
}

// ---- guests
function guests(go) {
  const p = page('Guest book', { onBack: () => go('home'), money: false }), all = [...st.family(), ...GUESTS], met = all.filter(g => S.met[g.id]); p.b.append(el(`<p class="lead">${met.length} of ${all.length} regulars met. Friends tip better. Serve their favorite to win them over faster.</p>`)); const g = el('<div class="grid"></div>');
  for (const x of all) { const k = S.met[x.id], t = el(`<button class="tile ${k ? '' : 'off'}"><i></i>${k ? esc(x.name) + pips(hearts(x.id), heartSvg, 'hearts') : '?'}</button>`); put(t, 'i', portrait(x, 72, 1)); if (k) t.onclick = () => { sfx('tap'); const v = card(`<i></i><h2>${esc(x.name)}</h2>${pips(hearts(x.id), heartSvg, 'hearts')}<p>“${esc(x.line)}”</p><p>${TRAITS[x.trait]}. Loves ${CATS[x.fav].name.toLowerCase()}. ${k.v ? '' : 'Still waiting for a first proper order.'}</p><button class="btn" data-c>Close</button>`); const im = put(v, 'i', portrait(x, 130, 2)); im.style.cssText = 'width:130px;height:130px;margin:0 auto;display:block'; on(v, '[data-c]', () => v.remove()); }; g.append(t); }
  p.b.append(g);
}

// ---- shop
function preview(slot, i) { const was = S.deco[slot]; S.deco[slot] = i; try { return sprite(390, 270, 2, c => { c.drawImage(shopBack(390, 20, 225, 2, st.occasion()?.look || st.season()), 0, 0, 390, 255); lights(c, 34, 390, 1); counterFront(c, 225, 390, 45); valance(c, 20, 390); }); } finally { S.deco[slot] = was; } }
function shop(go, tab = 'up') {
  const T = { up: 'Kitchen', deco: 'Decorate', me: 'Baker' }, p = page('Shop', { onBack: () => go('home'), tabs: `<div class="tabs" role="tablist">${Object.entries(T).map(([k, n]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${n}</button>`).join('')}</div>` });
  on(p, '[data-t]', b => shop(go, b.dataset.t)); const again = () => { const y = p.b.scrollTop; shop(go, tab); document.querySelector('.body').scrollTop = y; };
  if (tab === 'up') for (const u of UPGRADES) {
    const n = up(u.id), cost = u.cost[n], r = el(`<div class="row"><span class="ic">${svg(u.icon, 32, 2)}</span><div><h3>${u.name}</h3><p>${u.text}</p><span class="lv" role="img" aria-label="${n} of ${u.cost.length}">${u.cost.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div>${cost ? `<button class="btn small sun" ${S.coins < cost ? 'disabled' : ''} aria-label="Buy ${u.name} for ${cost}">${coins(cost)}</button>` : '<b>Best!</b>'}</div>`);
    on(r, 'button', () => { if (S.coins < cost) return; S.coins -= cost; S.up[u.id] = n + 1; save(); sfx('buy'); toast(u.name + ' upgraded'); again(); }); p.b.append(r);
  }
  if (tab === 'deco') {
    p.b.append(el(`<p class="lead">Every decoration you own adds 1.5% to tips. Charm so far: ${st.charm()}.</p>`));
    for (const [slot, D] of Object.entries(DECO)) { p.b.append(el(`<h3 class="sect">${D.name}</h3>`)); const w = el('<div class="wrap"></div>'); D.list.forEach(([n, cost], i) => { const own = !cost || S.own[slot]?.[i], b = el(`<button class="opt" aria-pressed="${st.eq(slot) === i}" ${!own && S.coins < cost ? 'style="color:#97717b"' : ''}>${n}${own ? '' : ' ' + coins(cost)}</button>`); const use = () => { S.deco[slot] = i; save(); go('redraw'); again(); }; b.onclick = () => { sfx('tap'); if (own) return use(); const v = card(`<i></i><h2>${n}</h2><p>${S.coins < cost ? `${(cost - S.coins).toLocaleString('en-US')} more coins and it is yours.` : 'Adds 1.5% to every tip.'}</p><button class="btn sun" data-y ${S.coins < cost ? 'disabled' : ''}>${coins(cost)}</button><button class="btn alt small" data-n>Not now</button>`); const im = put(v, 'i', preview(slot, i)); im.style.cssText = 'width:100%;display:block;border-radius:20px;margin-bottom:12px'; on(v, '[data-n]', () => v.remove()); on(v, '[data-y]', () => { S.coins -= cost; (S.own[slot] ||= {})[i] = 1; sfx('buy'); use(); }); }; w.append(b); }); p.b.append(w); }
  }
  if (tab === 'me') {
    const pic = sprite(170, 170, 3, c => person(c, me(), 85, 176, 146, 2, 1, 0)); pic.style.cssText = 'width:170px;height:170px;display:block;margin:0 auto'; p.b.append(pic); const pick = (t, k, L, c) => { p.b.append(el(`<h3 class="sect">${t}</h3>`)); const w = el(`<div class="wrap">${L.map(x => (c ? `<button class="sw" data-v="${x}" aria-label="${t} ${x}" aria-pressed="${String(S.me[k]) === String(x)}" style="background:${c[x]}"></button>` : `<button class="opt" data-v="${x}" aria-pressed="${S.me[k] === x}">${x[0].toUpperCase() + x.slice(1)}</button>`)).join('')}</div>`); on(w, 'button', b => { S.me[k] = k === 'skin' ? +b.dataset.v : b.dataset.v; save(); again(); }); p.b.append(w); };
    pick('Skin', 'skin', [0, 1, 2, 3, 4, 5], SKIN); pick('Hair', 'hair', HAIRS); pick('Hair color', 'hairC', Object.keys(HAIR), HAIR); pick('Apron', 'apron', Object.keys(CLOTH), CLOTH);
  }
}

// ---- settings
function settings(go) {
  const p = page('Settings', { onBack: () => go('home'), money: false }), sw = (n, k, f) => { const b = el(`<button class="row" aria-pressed="${S.set[k]}"><div><h3>${n}</h3></div><b>${S.set[k] ? 'On' : 'Off'}</b></button>`); b.onclick = () => { f ? f(!S.set[k]) : (S.set[k] = !S.set[k]); save(); sfx('tap'); settings(go); }; p.b.append(b); };
  sw('Music', 'music', setMusic); sw('Sound effects', 'sfx'); p.b.append(el('<p class="lead">No sound? Check that the phone is not on silent.</p>')); sw('Fewer sparkles', 'calm');
  const row = (n, t, fn) => { const b = el(`<button class="row"><div><h3>${n}</h3><p>${t}</p></div></button>`); b.onclick = () => { sfx('tap'); fn(); }; p.b.append(b); };
  row('Personal touches', 'Names, love notes, family, pets and special dates. Spoilers inside!', () => ask('Spoilers ahead', 'This is where surprises are set up. If somebody made this game for you, turn back now!', "I'm the one setting it up", () => setup(go), 'Turn back'));
  row('Save a backup code', 'Copies your progress as text, to keep or move to a new phone', () => { save(); showCode('Backup code', 'Keep this text somewhere safe, such as Notes.', st.encode({ ...S, personal: S.personal })); });
  row('Restore from a code', 'Paste a backup code or a gift code', () => pasteCode(go));
  const rb = el('<button class="btn" style="width:100%;margin-top:8px" data-reset>Reset progress</button>'); p.b.append(rb);
  rb.onclick = () => { sfx('tap'); ask('Are you sure?', `This erases everything earned on this phone: level ${S.lvl}, ${S.coins.toLocaleString('en-US')} coins, recipe stars, friendships, upgrades, decorations and inventions. It cannot be undone. Names, love notes and special dates stay.`, 'Yes, reset it all', () => { st.wipe(); go('arrive'); toast('Fresh start!'); }, 'No, keep playing'); };
  p.b.append(el(`<p class="lead" style="margin-top:16px">${S.total.served.toLocaleString('en-US')} customers served, ${S.total.perfect.toLocaleString('en-US')} Perfects, best combo ${S.total.combo}.</p>`));
}
function showCode(t, text, code) { const v = card(`<h2>${t}</h2><p>${text}</p><textarea class="code" readonly>${esc(code)}</textarea><button class="btn" data-c>Copy</button><button class="btn alt" data-n>Done</button>`), a = v.querySelector('textarea'); on(v, '[data-c]', () => { const ok = () => toast('Copied'); const old = () => { a.focus(); a.select(); a.setSelectionRange(0, 1e6); document.execCommand('copy') ? ok() : toast('Press and hold the text to copy it'); }; navigator.clipboard?.writeText ? navigator.clipboard.writeText(code).then(ok, old) : old(); }); on(v, '[data-n]', () => v.remove()); }
function pasteCode(go) { const v = card('<h2>Paste a code</h2><textarea id="paste" class="code" placeholder="Paste it here"></textarea><button class="btn" data-g>Use this code</button><button class="btn alt" data-n>Cancel</button>'); on(v, '[data-n]', () => v.remove()); on(v, '[data-g]', () => { const s = v.querySelector('textarea').value.trim().replace(/^.*#gift=/, '').replace(/\s/g, ''); try { const d = st.decode(s); if (d.v === 1) { v.remove(); ask('Replace progress?', `This code holds level ${Number(d.lvl) || 1}. It replaces what is on this phone.`, 'Replace', () => { try { st.restore(s); setMusic(S.set.music); go('arrive'); toast('Welcome back!'); } catch { toast('That code does not work'); } }); } else { const c = st.cleanPersonal(d.gift); if (!c) throw 0; S.personal = c; save(); v.remove(); go('arrive'); toast('Gift unwrapped'); } } catch { toast('That code does not work'); } }); }

// a half-finished setup survives the app being closed
const DRAFT = 'cherry-cakes-draft';
function localDraft(d) { try { d ? localStorage.setItem(DRAFT, JSON.stringify(d)) : localStorage.removeItem(DRAFT); } catch { /* storage is off */ } }
function readDraft() { try { const d = JSON.parse(localStorage.getItem(DRAFT)); return d && Array.isArray(d.people) && Array.isArray(d.dates) && Array.isArray(d.notes) ? d : null; } catch { return null; } }
export function install(next) { const v = card(`<h2>One quick thing</h2><p>For the full bakery, tap <b>Share</b> in Safari, then <b>Add to Home Screen</b>, and play from the new icon.</p><p>${S.seen.hello ? 'Progress made here stays here. To bring it along, use Settings, Save a backup code.' : 'The icon keeps its own progress, so it is best to start there.'}</p><button class="btn alt" data-n>Play here anyway</button>`); on(v, '[data-n]', () => { v.remove(); next(); }); }

// ---- personal touches, for whoever is giving the game
export function setup(go) {
  const d = readDraft() || structuredClone(S.personal || { her: '', from: '', notes: [], people: [], dates: [] }), leave = msg => { done(); localDraft(null); go('arrive'); if (msg) toast(msg); }, gaps = () => d.people.some(q => !q.name.trim()) || d.dates.some(q => !q.md);
  const check = fn => { read(); gaps() ? ask('Some are unfinished', 'People without a name and dates without a day will be left out.', 'Leave them out', fn, 'Keep editing') : fn(); }, p = page('Personal touches', { onBack: () => check(() => leave('Saved')), money: false });
  p.b.addEventListener('input', e => { const f = e.target, i = f.id.match(/^([fd])(\d+)-/); if (i && f.dataset.k) { const q = (i[1] === 'f' ? d.people : d.dates)[+i[2]]; if (q) q[f.dataset.k] = f.dataset.k === 'md' ? f.value.slice(5) : f.dataset.k === 'skin' ? +f.value : f.value; } read(); localDraft(d); });
  const read = () => { d.her = p.b.querySelector('#s-her').value; d.from = p.b.querySelector('#s-from').value; d.notes = p.b.querySelector('#s-notes').value.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean); }, done = () => { read(); S.personal = st.cleanPersonal(d); save(); }, draw = () => { if (p.b.querySelector('#s-her')) localDraft(d);
    const y = p.b.scrollTop; p.b.replaceChildren(); const add = h => { const n = el(h); p.b.append(n); return n; };
    add(`<div class="duo"><label class="f">Baker's name<input id="s-her" maxlength="24" value="${esc(d.her)}"></label><label class="f">Notes are from<input id="s-from" maxlength="24" value="${esc(d.from)}"></label></div>`);
    add(`<label class="f">Love notes. Leave an empty line between notes. One arrives after each day at the shop.<textarea id="s-notes" style="min-height:170px">${esc(d.notes.join('\n\n'))}</textarea></label>`);
    add('<h3 class="sect">Family and pets</h3>');
    d.people.forEach((q, i) => {
      const o = (L, v) => L.map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join(''), cap = s => s[0].toUpperCase() + s.slice(1), hex = { k: 'Black', b: 'Brown', o: 'Auburn', y: 'Blonde', g: 'Gray', r: 'Red', t: 'Teal', v: 'Purple', p: 'Pink', c: 'Cherry', w: 'White' };
      const b = add(`<div class="box"><i></i><div class="duo"><label class="f">Name<input id="f${i}-name" data-k="name" maxlength="16" value="${esc(q.name)}"></label><label class="f">Who<select id="f${i}-animal" data-k="animal">${o([['', 'Person'], ...ANIMALS.map(a => [a, cap(a)])], q.animal)}</select></label>${q.animal ? `<label class="f">Fur<input id="f${i}-fur" type="color" data-k="fur" value="${q.fur}" style="display:block;width:100%;height:46px;margin-top:4px"></label>` : `<label class="f">Skin<select id="f${i}-skin" data-k="skin">${o([0, 1, 2, 3, 4, 5].map(n => [n, ['Fair', 'Light', 'Tan', 'Medium', 'Brown', 'Deep'][n]]), q.skin)}</select></label><label class="f">Hair<select id="f${i}-hair" data-k="hair">${o(HAIRS.map(h => [h, cap(h)]), q.hair)}</select></label><label class="f">Hair color<select id="f${i}-hairC" data-k="hairC">${o(Object.entries(hex), q.hairC)}</select></label><label class="f">Voice<select id="f${i}-voice" data-k="voice">${o([['', 'In between'], ['f', 'Higher'], ['m', 'Lower']], q.voice || '')}</select></label>`}<label class="f">Clothes<input id="f${i}-cloth" type="color" data-k="cloth" value="${q.cloth}" style="display:block;width:100%;height:46px;margin-top:4px"></label><label class="f">Wears<select id="f${i}-extra" data-k="extra">${o([['', 'Nothing extra'], ...['glasses', 'beard', 'mustache', 'cap', 'hat', 'bow', 'flower', 'earrings', 'headphones', 'crown'].map(e => [e, cap(e)])], q.extra)}</select></label><label class="f">Loves<select id="f${i}-fav" data-k="fav">${o(CAT_IDS.map(c => [c, CATS[c].name]), q.fav)}</select></label></div><label class="f">Their line in the guest book<input id="f${i}-line" data-k="line" maxlength="90" value="${esc(q.line)}"></label><button class="btn alt small" data-del>Remove</button></div>`);
      const g = { id: 'x' + i, rev: JSON.stringify(q), ...q, animal: q.animal || undefined, skin: SKIN[q.skin], hairC: HAIR[q.hairC], extra: q.extra ? [q.extra] : [] }, im = put(b, 'i', portrait(g, 96, 1)); im.style.cssText = 'width:96px;height:96px;display:block;margin:0 auto 6px';
      b.querySelectorAll('[data-k]').forEach(f => f.addEventListener('change', () => { q[f.dataset.k] = f.dataset.k === 'skin' ? +f.value : f.value; read(); if (!['name', 'line'].includes(f.dataset.k)) draw(); })); on(b, '[data-del]', () => { read(); d.people.splice(i, 1); draw(); });
    });
    on(add('<div><button class="btn small" data-a>Add someone</button></div>'), '[data-a]', () => { read(); if (d.people.length >= 24) return toast('That is a full house'); d.people.push({ id: 'f' + Date.now().toString(36), name: '', animal: '', skin: 1, hair: 'short', hairC: 'b', voice: '', cloth: '#4b83c4', fur: '#d8a05c', extra: '', fav: 'cupcake', line: '' }); draw(); });
    add('<h3 class="sect">Special dates</h3>'); add('<p class="lead">Birthday, anniversary, the day you met. The shop celebrates all day, every year.</p>');
    d.dates.forEach((q, i) => { const b = add(`<div class="box"><div class="duo"><label class="f">Date<input id="d${i}-md" type="date" data-k="md" value="${q.md ? '2024-' + q.md : ''}"></label><label class="f">Banner<input id="d${i}-label" data-k="label" maxlength="40" value="${esc(q.label)}" placeholder="Happy birthday!"></label></div><label class="f">Message<textarea id="d${i}-msg" data-k="msg" maxlength="300">${esc(q.msg)}</textarea></label><button class="btn alt small" data-del>Remove</button></div>`); b.querySelectorAll('[data-k]').forEach(f => f.addEventListener('change', () => { q[f.dataset.k] = f.dataset.k === 'md' ? f.value.slice(5) : f.value; })); on(b, '[data-del]', () => { read(); d.dates.splice(i, 1); draw(); }); });
    on(add('<div><button class="btn small" data-a>Add a date</button></div>'), '[data-a]', () => { read(); if (d.dates.length >= 20) return toast('That is plenty of dates'); d.dates.push({ md: '', label: '', msg: '' }); draw(); });
    const end = add(`<div style="margin-top:22px"><button class="btn sun" style="width:100%" data-s>Save on this phone</button><button class="btn alt" style="width:100%;margin-top:10px" data-l>Make a gift link</button><p class="lead" style="margin-top:10px">The gift link carries all of this inside it, so send it only to her. Nothing is uploaded anywhere.</p></div>`);
    on(end, '[data-s]', () => check(() => leave('Saved')));
    on(end, '[data-l]', () => check(() => { done(); const code = st.encode({ gift: S.personal }); showCode('Gift link', 'Open it on her phone in Safari, tap Share, then Add to Home Screen, and play from the new icon. Or paste it under Settings, Restore from a code.', location.protocol.startsWith('http') ? location.origin + location.pathname + '#gift=' + code : code); })); p.b.scrollTop = y;
  }; draw();
}
export function welcome(next) { const n = S.personal?.her, v = card(`<i></i><h2>${n ? 'Welcome, ' + esc(n) + '!' : 'Welcome, baker!'}</h2><p>${S.personal?.from ? `${esc(S.personal.from)} built you a bakery. ` : ''}The keys are yours, the ovens are warm, and the whole town is hungry.</p><button class="btn sun" data-n>Let me in!</button>`); const im = put(v, 'i', portrait(me(), 120, 2)); im.style.cssText = 'width:120px;height:120px;display:block;margin:0 auto 8px'; on(v, '[data-n]', () => { wake(); v.remove(); next(); }); }
