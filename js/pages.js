// The sticker book, the story book, the travel page, and the scenes that play after closing time.
import * as st from './store.js';
import { S, save, hearts, HAT_FOR } from './store.js';
import { esc, el, put, on, card, page, coins, toast, me, levels, HATS } from './ui.js';
import { LOCALS } from './recipes.js';
import { TOWNIES } from './people.js';
import { PAGES, STICKERS, PAGE_BONUS, stickerPic, fresh, peel, worth, whole, voyage } from './stickers.js';
import { STORIES, actor, at, finished, active, waitingFor, played, tonight, familyParts } from './stories.js';
import { TOWNS, FIRST5, FIRST10, townOf, inText, inCaps, opened, canOpen, open, toNext, progress, complete, before, after } from './towns.js';
import { view, shopBack, counterFront, valance, lights } from './scene.js';
import { food, DONE } from './art-food.js';
import { person, portrait, airOf } from './art-people.js';
import './coach.js';
import { sprite, ell, rr, rnd, line, star, heart, curve, clamp, lerp } from './draw.js';
import { describe } from './kitchen.js';
import { sfx } from './audio.js';
import { contestsOf, record } from './contest.js';

const pic = (r, z, k = 0.0089) => sprite(z, z, 3, c => food(c, r, DONE, z / 2, z * 0.53, z * k));
const css = (n, s) => { n.style.cssText = s; return n; };

// ---- the sticker book
export function stickers(go, tab = null) {
  if (tab == null) tab = Math.max(0, PAGES.findIndex(p => p.list.some(s => S.stick[s.id] === 1))); const P = PAGES[tab], news = fresh(), got = STICKERS.filter(s => S.stick[s.id]).length, mine = P.list.filter(s => S.stick[s.id] === 2).length;
  const p = page('Sticker book', { onBack: () => go('home'), tabs: `<div class="tabs" role="tablist">${PAGES.map((q, i) => `<button role="tab" data-t="${i}" aria-selected="${i === tab}">${q.name}${q.list.some(s => S.stick[s.id] === 1) ? '<span class="new"></span>' : ''}</button>`).join('')}</div>` });
  const turn = i => { const x = p.querySelector('.tabs').scrollLeft, y = i === tab ? p.b.scrollTop : 0; stickers(go, i); document.querySelector('.tabs').scrollLeft = x; document.querySelector('.page .body').scrollTop = y; }; on(p, '[data-t]', b => turn(+b.dataset.t)); p.querySelector('[aria-selected=true]').scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  p.b.style.background = P.color; p.b.append(el(`<p class="lead">${got} of ${STICKERS.length} stickers. ${mine === P.list.length ? 'This page is complete!' : `${mine} of ${P.list.length} on this page.${S.pages[tab] ? '' : ` Fill it for ${coins(PAGE_BONUS)}.`}`}</p>`));
  if (news.length > 1) { const b = el(`<button class="btn sun" style="width:100%;margin-bottom:12px" data-all>Peel all ${news.length} new stickers</button>`); p.b.append(b); on(p.b, '[data-all]', () => { let n = 0; for (const s of news) { const r = peel(s); if (r) n += r.coins + r.bonus; } sfx('buy'); turn(tab); toast(`+${n.toLocaleString('en-US')} coins`); }); }
  const g = el('<div class="grid stick"></div>'); p.b.append(g);
  for (const s of P.list) {
    const k = S.stick[s.id], n = Math.min(s.need, s.count()), t = el(`<button class="tile ${k === 1 ? 'fresh' : k ? '' : 'blank'}"><i></i>${k || !s.hidden ? esc(s.name) : '???'}${k === 1 ? '<small><b>Tap to peel!</b></small>' : !k && s.need > 1 && !s.hidden ? `<span class="bar" style="width:80%"><i style="width:${n / s.need * 100}%"></i></span>` : ''}</button>`);
    put(t, 'i', stickerPic(s, 96, !k)); g.append(t);
    t.onclick = () => {
      const r = peel(s); sfx(r ? 'peel' : 'tap'); const v = card(`<i></i><h2>${k || !s.hidden ? esc(s.name) : 'A secret sticker'}</h2><p>${k || !s.hidden ? esc(s.how) : 'Nobody knows how to get this one. Keep baking and it may find you.'}</p>${r ? `<div class="coins big">${r.coins}</div>${r.bonus ? `<p><b>The ${r.page.name} page is full!</b> ${coins(r.bonus)}</p>` : ''}` : k ? '<p><b>It is yours!</b></p>' : s.hidden ? '' : `<span class="bar" style="height:12px;margin-top:12px"><i style="width:${n / s.need * 100}%"></i></span><p>${n.toLocaleString('en-US')} of ${s.need.toLocaleString('en-US')}. Pays ${coins(worth(s))}</p>`}<button class="btn ${r ? 'sun' : ''}" data-c>${r ? 'Stick it in!' : 'Close'}</button>`);
      put(v, 'i', css(stickerPic(s, 168, !k), '')); const im = v.querySelector('canvas'); im.className = r ? 'peel' : ''; css(im, 'width:168px;height:168px;display:block;margin:0 auto'); if (r) setTimeout(() => sfx(r.bonus ? 'level' : 'coin'), 260); on(v, '[data-c]', () => { v.remove(); if (r) turn(tab); });
    };
  }
}

// ---- scenes. A little stage, whoever is in it, and one line at a time
function backdrop(c, place, W, H, town = 'home') {
  const was = S.town; S.town = opened(place) && townOf(place).id === place ? place : town;
  try {
    if (place === 'shop' || place === 'party') {
      c.drawImage(shopBack(390, 12, H - 34, 2, ''), 0, 0, 390, H - 4); lights(c, 26, 390, 1);
      if (place === 'party') { c.fillStyle = 'rgba(70,20,80,.32)'; c.fillRect(0, 0, W, H); for (let i = 0; i < 16; i++) { const x = i * 26, y = 34 + Math.sin(i / 15 * Math.PI) * 26; ell(c, x, y, 5, 6, ['#ffd23e', '#ff6f91', '#8fdbe0', '#a6d68c'][i % 4]); } for (let i = 0; i < 40; i++) rr(c, rnd(i) * W, rnd(i * 3) * H * 0.8, 7, 4, 1, ['#ffd23e', '#ff6f91', '#fff', '#8fdbe0'][i % 4]); }
    } else {
      const night = place === 'night'; view(c, S.town, 0, 0, W, H, night ? 'night' : 'day');
      if (night && ['home', 'china'].includes(S.town)) { line(c, [[335, H], [335, 74]], '#3b3340', 7); rr(c, 320, 54, 30, 24, 8, '#ffe28c'); const g = c.createRadialGradient(335, 70, 8, 335, 70, 120); g.addColorStop(0, 'rgba(255,226,140,.5)'); g.addColorStop(1, 'rgba(255,226,140,0)'); c.fillStyle = g; c.fillRect(200, 0, 190, H); }
    }
  } finally { S.town = was; }
}
// parts: [[who, text]], cast: people. again = only re-reading
// finale: the last scene of the journey. From one line on, friends from the other shops come in behind the cast, five in the back and the rest in the gaps: { from, who: ids, mail: from which line on front() draws on the counter }
export function scene({ title, sub, cast, place, town = 'home', lines, last = 'The end', done, finale }) {
  const W = 390, H = 250, v = card(`<div class="stage"><i></i></div><p class="sub">${esc(sub)}</p><h2>${esc(title)}</h2><div class="line" aria-live="polite"><b></b><p></p></div><button class="btn sun" data-next></button>`, { cls: 'scene' }), cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; put(v, 'i', cv);
  const bg = document.createElement('canvas'); bg.width = W * 2; bg.height = H * 2; { const c = bg.getContext('2d'); c.scale(2, 2); backdrop(c, place, W, H, town); }
  const c = cv.getContext('2d'), inn = place === 'shop' || place === 'party', you = lines.some(l => l[0] === 'you'), who = [...cast.map((g, i) => [i, g]), ...(you ? [['you', me()]] : [])], n = who.length, X = i => (n === 1 ? 195 : n === 2 ? [118, 272][i] : n === 3 ? [82, 308, 195][i] : [48, 342, 146, 244][i]), Z = n > 3 ? 0.9 : 1, more = (finale?.who || []).map(actor).filter(Boolean); let k = 0, t = 0, was = performance.now(), here = 0, post = 0;
  const say = () => { const [w, s] = lines[k], b = v.querySelector('.line'); b.className = 'line' + (w === '' ? ' tell' : ''); b.querySelector('b').textContent = w === 'you' ? S.personal?.her || 'You' : w === '' ? '' : cast[w].name; b.querySelector('p').textContent = s; v.querySelector('[data-next]').textContent = k < lines.length - 1 ? 'Next' : last; };
  (function draw(now) { if (!cv.isConnected) return; requestAnimationFrame(draw); const dt = Math.min(0.05, (now - was) / 1000 || 0); t += dt; was = now; if (finale && k >= finale.from) here += dt; if (finale && k >= finale.mail) post += dt; c.setTransform(2, 0, 0, 2, 0, 0); c.drawImage(bg, 0, 0, W, H); const sp = lines[k][0]; if (here) more.forEach((g, i) => { const u = clamp((here - i * 0.17) / 0.85), v = 1 - (1 - u) ** 2, back = i < 5, x = back ? 38 + i * 78.5 : [19, 139, 251, 371][i - 5], y = i === 2 ? 173 : back ? 200 : 240; if (u) person(c, g, lerp(x < 195 ? -70 : 460, x, v), y - Math.abs(Math.sin(u * Math.PI * 3)) * 9 * (1 - u * 0.4), back ? 122 : 98, k > lines.length - 5 ? 2 : 1, t + i * 0.7, 1, airOf(g.town, g)); }); who.forEach(([id, g], i) => { const on = id === sp; person(c, g, X(i), H + 6 + (on ? -4 : 6), (on ? 158 : 142) * Z, on ? (/[!]/.test(lines[k][1]) ? 2 : 1) : 1, t, 1, airOf(town, g)); }); if (inn) { const q = S.town; S.town = town; counterFront(c, H - 26, W, 40); if (post) finale.front?.(c, W, H - 26, post); valance(c, 12, W); S.town = q; } })(was);
  say(); const next = () => { if (k < lines.length - 1) { k++; sfx('tap'); say(); } else { v.remove(); done?.(); } }; v.querySelector('[data-next]').onclick = next; v.querySelector('.stage').onclick = () => { if (k < lines.length - 1) next(); };
}
const chapterScene = (s, n, after, more) => { const c = s.ch[n]; scene({ title: c[0], sub: `${s.name}, part ${n + 1} of ${s.ch.length}`, cast: s.cast.map(actor), place: c[2], town: s.town || 'home', lines: after ? c[5] : c[3], finale: s.finale?.ch === n && !after ? s.finale : null, ...more }); };
function familyScene(q, n, text, done, again) { const v = card(`<i></i><p class="sub">${esc(q.name)}'s story, part ${n + 1}</p><p class="letter" style="margin-top:10px">${esc(text)}</p><button class="btn" data-n>${again ? 'Close' : 'What a story!'}</button>`); css(put(v, 'i', portrait(q, 120, 2)), 'width:120px;height:120px;display:block;margin:0 auto'); on(v, '[data-n]', () => { v.remove(); done?.(); }); }
// plays what tonight() found, then pays, then goes on
export function tell(t, then) {
  const next = () => { const more = tonight(); more ? tell(more, then) : then(); };
  sfx('level'); const end = () => {
    const r = played(t), after = () => levels(r.ups, next);
    if (r.order) { const o = r.order, who = actor(t.story.cast[[...t.story.ch[t.n][3]].reverse().find(l => typeof l[0] === 'number')[0]]), R = { id: 'tale', cat: o.cat, a: o.a, b: o.b, t: '', shape: o.shape, spec: o, name: o.name }, v = card(`<h2>A special order</h2><i></i><p><b>${esc(o.name)}</b><br>${describe({ ...o, no: [], chips: [] }).map(q => esc(q[0])).join(', ')}</p><p>${esc(who.name)} will come in for it on your next day ${townOf(t.story.town || 'home').in}. Make it a great one!</p><button class="btn sun" data-n>I will be ready</button>`); css(put(v, 'i', pic(R, 130, o.cat === 'layer' && o.n > 3 ? 0.0066 : 0.0089)), 'width:130px;height:130px;display:block;margin:6px auto 0'); on(v, '[data-n]', () => { v.remove(); after(); }); return; }
    sfx(r.end ? 'cheer' : 'buy'); const v = card(`<h2>${r.end ? 'The end' : 'To be continued'}</h2><p>${r.end ? `<b>${esc(t.story.name)}</b><br>${esc(t.story.end)}` : t.person ? (t.last ? `That was the whole story of ${esc(t.person.name)}. So far!` : `Grow closer to ${esc(t.person.name)} to hear the rest.`) : esc(waitingFor(t.story)) + '.'}</p><div class="coins big">${r.coins}</div><p>and ${r.xp} XP</p><button class="btn sun" data-n>${r.end ? 'What a story!' : 'Lovely'}</button>`); on(v, '[data-n]', () => { v.remove(); after(); });
  };
  if (t.person) return familyScene(t.person, t.n, t.text, end); chapterScene(t.story, t.n, t.after, { last: t.after || !t.story.ch[t.n][4] ? 'Aww!' : 'I will do it!', done: end });
}
export function tales(go) {
  const p = page('Story book', { onBack: () => go('home'), money: false }), add = h => { const n = el(h); p.b.append(n); return n; }, running = active(), done = STORIES.filter(finished).length;
  add(`<p class="lead">${done} of ${STORIES.length} stories finished. New chapters play after closing time.</p>`);
  const fam = st.family().filter(q => familyParts(q).length); for (const q of fam) { const L = familyParts(q), n = Math.min(L.length, S.tale['f_' + q.id]?.c || 0), r = add(`<button class="row"><i></i><div><h3>${esc(q.name)}</h3><p>${n < L.length ? (hearts(q.id) > n ? `Part ${n + 1} comes at closing time` : `Part ${n + 1} comes at ${n + 1} ${n ? 'hearts' : 'heart'}`) : 'The whole story'}</p><span class="lv">${L.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div></button>`); put(r, 'i', portrait(q, 56, 1)); r.onclick = () => { sfx('tap'); if (!n) return toast(hearts(q.id) ? 'The first part comes at closing time' : `Bake for ${q.name} first`); parts(q.name, L.slice(0, n).map((t, i) => [`Part ${i + 1}`, () => familyScene(q, i, t, null, true)])); }; }
  // stories from shops that are still far away are only counted
  const near = q => !q.town || opened(q.town) || opened(before(q.town).id), later = STORIES.filter(q => !near(q)).length;
  for (const s of [...running, ...STORIES.filter(q => near(q) && !running.includes(q) && !finished(q)), ...STORIES.filter(finished)]) {
    const n = Math.min(at(s.id), s.ch.length), on1 = running.includes(s), known = on1 || n > 0, end = finished(s), r = add(`<button class="row ${known ? '' : 'dim'}"><span class="pair">${s.cast.map((_, i) => `<i data-f${i}></i>`).join('')}</span><div><h3>${known ? esc(s.name) : 'A story yet to come'}</h3><p>${end ? esc(s.end) : esc(waitingFor(s)) + (on1 && S.town !== (s.town || 'home') ? ` (at ${townOf(s.town || 'home').shop === 'Bakery' ? 'Cherry Cakes' : 'the ' + townOf(s.town).shop})` : '')}</p><span class="lv">${s.ch.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span></div></button>`);
    s.cast.forEach((id, i) => put(r, `[data-f${i}]`, portrait(actor(id), 52, end ? 2 : 1)));
    r.onclick = () => { sfx('tap'); const L = s.ch.slice(0, n).flatMap((c, i) => [[c[0], () => chapterScene(s, i, false, {})], ...(c[5] ? [[`${c[0]}, afterwards`, () => chapterScene(s, i, true, {})]] : [])]); if (S.tale[s.id]?.o) L.push([s.ch[n][0], () => chapterScene(s, n, false, {})]); L.length ? parts(s.name, L) : toast(on1 ? 'Nothing to read yet' : waitingFor(s)); };
  }
  if (later) add(`<p class="lead" style="margin-top:14px">And ${later} more stories in the shops further down the road.</p>`);
}
function parts(name, L) { const v = card(`<h2>${esc(name)}</h2>${L.map(([t], i) => `<button class="opt" data-p="${i}" style="width:100%;margin-top:8px;justify-content:center">${esc(t)}</button>`).join('')}<button class="btn alt" data-n>Close</button>`); on(v, '[data-p]', b => L[+b.dataset.p][1]()); on(v, '[data-n]', () => v.remove()); }

// ---- the travel page
export const postcard = (t, w = 354, h = 128) => sprite(w, h, 2, c => { view(c, t.id, 0, 0, w, h, 'day'); });
// a shop's contests are an extra: it can be finished without winning them
const fair = id => { const L = contestsOf(id); return `<p>Contests won: ${L.filter(i => record(i).won).length} of ${L.length}</p>`; };
export function travel(go) {
  const p = page('Travel', { onBack: () => go('home'), money: false }); p.b.append(el('<p class="lead">Finish every day and every story in one shop, and the next one opens. Everything you earn travels with you.</p>')); { const m = el('<button class="row" data-map><i></i><div><h3>Your map</h3><p>Every shop, every day, and the stars you got.</p></div></button>'); put(m, 'i', sprite(56, 56, 3, c => { c.scale(1.4, 1.4); sidePics.map(c); })); p.b.append(m); on(p, '[data-map]', () => go('map', 'travel')); }
  let at = null; for (const t of TOWNS) {
    // what comes after the next shop is only a name on the map
    if (!opened(t.id) && !opened(before(t.id).id)) { p.b.append(el(`<div class="row dim"><div><h3>${t.name}</h3><p>Somewhere past ${inText(before(t.id))}.</p></div></div>`)); continue; }
    const here = S.town === t.id, has = opened(t.id), can = canOpen(t), g = progress(t.id), left = toNext(t.id), L = LOCALS.filter(x => x.town === t.id), know = L.filter(x => x.rank <= st.townRank(t.id)).length, b4 = before(t.id);
    const line = (n, a, b) => `<div class="check ${a >= b ? 'on' : ''}"><i></i><span>${n}</span><b>${a} of ${b}</b></div>`;
    const b = el(`<div class="town ${has || can ? '' : 'far'}"><i></i><div><h3>${t.name}</h3>${here ? '<span class="chip">You are here</span>' : has && complete(t.id) ? '<span class="chip">Finished!</span>' : ''}<p>${t.text}</p>${has ? line('Days', g.days, g.of) + line('Stories', g.tales, g.all) + (L.length ? line('Local recipes', know, L.length) + (left ? `<p>${left} more day ${left > 1 ? 'stars' : 'star'} for two new recipes.</p>` : '') : '') + fair(t.id) : ''}${here ? '' : has ? '<button class="btn" data-go>Go there</button>' : can ? '<button class="btn sun" data-buy>Open a shop here</button>' : `<button class="btn" disabled>Finish ${inText(b4)} first</button>`}</div></div>`); put(b, 'i', postcard(t)); p.b.append(b); if (here && t.id !== 'home') at ||= b; if (can) at = b;
    const move = quiet => { save(); go('redraw'); go('home', quiet); }; on(b, '[data-go]', () => { S.town = t.id; move(); toast(t.id === 'home' ? 'Home again!' : `Welcome back to ${inText(t)}`); });
    on(b, '[data-buy]', () => { if (!open(t.id)) return; move('quiet'); sfx('level'); const L4 = L.filter(x => x.rank === 0), v = card(`<h2>${t.shop}</h2><i data-p></i><p>${t.hello}</p><h3 class="sect">On the menu here</h3><div class="grid two">${L4.map((x, i) => `<div class="tile"><i data-r${i}></i>${esc(x.name)}</div>`).join('')}</div><button class="btn sun" data-n>Let's open up!</button>`); css(put(v, '[data-p]', postcard(t)), 'width:100%;height:auto;border-radius:18px;margin-top:12px;display:block'); L4.forEach((x, i) => put(v, `[data-r${i}]`, pic(x, 72))); on(v, '[data-n]', () => { v.remove(); go('home'); }); });
  }
  at?.scrollIntoView({ block: 'start' });
}
// every day and every story of a shop is done: said once, then the road to the next one is open
export const doneNow = () => TOWNS.find(t => opened(t.id) && complete(t.id) && !S.seen['done_' + t.id]);
export function shopDone(t, go) {
  const n = after(t.id), gift = Object.keys(HAT_FOR).find(h => HAT_FOR[h] === t.id); S.seen['done_' + t.id] = 1; if (n && !n.invite) S.seen['inv_' + n.id] = 1; save(); sfx('cheer'); const v = card(`<h2>${inCaps(t)} is finished!</h2>${n ? '<i></i>' : ''}<p>Every day worked and every story told. ${n ? `<b>The road to ${inText(n)} is open!</b> You can always come back here.` : 'You have baked your way across the whole world, and then some.'}</p>${gift ? `<p><b>${HATS[gift]}:</b> a present from everybody here. It hangs in the shop, under Baker.</p>` : ''}${n?.invite ? '<button class="btn sun" data-l>Open your letter</button>' : n ? '<button class="btn sun" data-t>Show me!</button><button class="btn alt" data-n>Later</button>' : '<button class="btn sun" data-n>What a journey!</button>'}`);
  on(v, '[data-l]', () => { v.remove(); invitation(n, go); }); if (n) css(put(v, 'i', postcard(n)), 'width:100%;height:auto;border-radius:18px;margin-top:12px;display:block'); on(v, '[data-t]', () => { v.remove(); travel(go); }); on(v, '[data-n]', () => { v.remove(); n ? go('home') : finale(() => go('home'), true); });
}
// a shop that is ready to be opened by somebody who finished the one before it long ago: that card came before there was any road
export const invited = () => TOWNS.find(t => t.invite && canOpen(t) && !S.seen['inv_' + t.id]);
export function invitation(t, go) {
  S.seen['inv_' + t.id] = 1; save(); sfx('ring'); const v = card(`<h2>A letter for you</h2><i></i><p>${t.invite}</p><p><b>The road to ${inText(t)} is open!</b></p><button class="btn sun" data-t>Show me!</button><button class="btn alt" data-n>Later</button>`);
  css(put(v, 'i', postcard(t)), 'width:100%;height:auto;border-radius:18px;margin-top:12px;display:block'); on(v, '[data-t]', () => { v.remove(); travel(go); }); on(v, '[data-n]', () => { v.remove(); go('home'); });
}
export function newLocals(town, L, next) { sfx('level'); const v = card(`<h2>${inCaps(townOf(town))} loves you</h2><p>The locals shared two of their recipes.</p><div class="grid two" style="margin-top:12px">${L.map((r, i) => `<div class="tile"><i data-r${i}></i>${esc(r.name)}</div>`).join('')}</div><button class="btn sun" data-n>Delicious</button>`); L.forEach((r, i) => put(v, `[data-r${i}]`, pic(r, 72))); on(v, '[data-n]', () => { v.remove(); next(); }); }

// ---- finishing the game: every contest, every story, every town
export function ending(next) {
  S.done = 1; S.me.hat = 'gold'; for (const t of FIRST5) S.seen['done_' + t.id] = 1; save(); sfx('cheer'); setTimeout(() => sfx('level'), 500); const her = S.personal?.her, v = card(`<h2>You did it!</h2><i></i><p>Every contest won. Every story told. Every shop finished, from here to the moon.</p><p><b>${her ? esc(her) + ', there' : 'There'} is nobody quite like you.</b> The golden chef's hat is yours to keep.</p><button class="btn sun" data-n>Take a bow</button>`); css(put(v, 'i', portrait(me(), 190, 2)), 'width:190px;height:190px;display:block;margin:4px auto'); on(v, '[data-n]', () => { v.remove(); next(); });
}
// the grand finale, when the tenth shop is finished: somebody from every shop comes to the party on deck.
// far = the one after the very last shop: the same kind of party, with the friends made since, and no hat, because that shop has its own
const FAR = ['swamp-10', 'pastel-2', 'candy-6', 'carnival-5', 'tavern-5', 'dino-3', 'love-8', 'cruise-10', 'snow-11'];
export function finale(next, far) {
  if (!far) { S.done2 = 1; S.me.hat = 'rainbow'; for (const t of FIRST10) S.seen['done_' + t.id] = 1; } else S.seen.party = 1; /* so the last party is not lost when the phone goes dark before it */ save(); sfx('cheer'); setTimeout(() => sfx('level'), 500); setTimeout(() => sfx('cheer'), 1500);
  const W = 354, H = 236, her = S.personal?.her, v = card(far ? `<h2>The whole road!</h2><i></i><p>${TOWNS.length} shops. ${TOWNS.reduce((k, t) => k + progress(t.id).all, 0)} stories. From a corner with one oven to the first oven there ever was, and home by way of love.</p><p><b>${her ? esc(her) + ', everybody' : 'Everybody'} is here, and nobody came only for the cake.</b> Well. Two of them did. The shops stay open for as long as you like.</p><button class="btn sun" data-n>One more dance</button>` : `<h2>What a journey!</h2><i></i><p>${FIRST10.length} shops. ${voyage()[1][2]} stories. One small bakery on a corner, and it fed the whole wide world, the moon, and quite a few places that are on no map.</p><p><b>${her ? esc(her) + ', they' : 'They'} all came to say thank you.</b> The rainbow chef's hat is yours to keep. The shops stay open for as long as you like.</p><button class="btn sun" data-n>Dance until morning</button>`), cv = document.createElement('canvas'); cv.width = W * 2; cv.height = H * 2; css(put(v, 'i', cv), 'width:100%;height:auto;border-radius:18px;margin-top:12px;display:block');
  const c = cv.getContext('2d'), crowd = far ? [...FAR.map(id => TOWNIES.find(g => g.id === id)).filter(Boolean), actor('p0')] : FIRST10.map((t, i) => (t.id === 'home' ? actor('p0') : TOWNIES.filter(g => g.town === t.id)[(i * 3) % 12])), X = i => 20 + (i % 5) * 78.5, K = ['#ffd23e', '#ff6f91', '#8fdbe0', '#a6d68c', '#c9b2f2']; let t = 0, was = performance.now();
  (function draw(now) {
    if (!cv.isConnected) return; requestAnimationFrame(draw); if (!S.set.calm || !t) t += Math.min(0.05, (now - was) / 1000 || 0.001); was = now; c.setTransform(2, 0, 0, 2, 0, 0); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2560'); g.addColorStop(1, '#a45a9a'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 30; i++) ell(c, rnd(i) * W, rnd(i * 3) * H * 0.5, 1.2, 1.2, '#fff');
    for (let i = 0; i < 4; i++) { const u = (t * 0.45 + i * 0.27) % 1, n = Math.floor(t * 0.45 + i * 0.27), x = 40 + rnd(n * 5 + i) * (W - 80), y = 26 + rnd(n * 3 + i * 7) * 50, r = 6 + 34 * Math.sqrt(u); c.globalAlpha = 1 - u; for (let j = 0; j < 14; j++) { const a = j * 0.4488; ell(c, x + Math.cos(a) * r, y + Math.sin(a) * r + u * u * 12, 2.6, 2.6, K[(n + i + j % 2) % 5]); } c.globalAlpha = 1; }
    for (let i = 0; i < 12; i++) { const x = i * 32.2, y = 88 + Math.sin(i / 11 * Math.PI) * 14; ell(c, x, y, 4, 5, K[i % 5]); }
    crowd.slice(5).forEach((q, i) => person(c, q, X(i) + (far ? 18 : 0), H - (far ? 76 : 34) - Math.abs(Math.sin(t * 5 + i)) * 4, far ? 74 : 82, 2, t + i, 1)); crowd.slice(0, 5).forEach((q, i) => i !== 2 && person(c, q, X(i), H + 4 - Math.abs(Math.sin(t * 5 + i * 2)) * 4, 92, 2, t + i, 1)); person(c, crowd[2], X(2) + 40, H - (far ? 8 : 26), far ? 66 : 82, 2, t, 1); person(c, me(), W / 2, H + 8, 122, 2, t, 1);
  })(was); on(v, '[data-n]', () => { v.remove(); next(); });
}
export const voyageRoad = () => checks(voyage());
export const road = () => checks(whole());
const checks = L => L.map(([n, a, b]) => `<div class="check ${a >= b ? 'on' : ''}"><i></i><span>${n}</span><b>${a} of ${b}</b></div>`).join('');

// ---- little pictures for the home screen
export const sidePics = {
  album: c => { c.save(); c.translate(20, 20); c.rotate(0.14); rr(c, -14, -15, 28, 32, 3, '#e6c3cc'); c.restore(); c.save(); c.translate(20, 20); c.rotate(-0.1); rr(c, -15, -16, 30, 34, 3, '#fff'); rr(c, -12, -13, 24, 22, 2, '#8fd3f4'); c.beginPath(); c.arc(0, 9, 11, Math.PI, 0); c.closePath(); c.fillStyle = '#ff8fa3'; c.fill(); ell(c, 0, -5, 4, 4, '#e0405b'); rr(c, -9, 12, 18, 2.6, 1, '#e6c3cc'); c.restore(); },
  week: c => { rr(c, 4, 7, 32, 30, 5, '#fff'); rr(c, 4, 7, 32, 10, 5, '#e0405b'); rr(c, 4, 12, 32, 5, 0, '#e0405b'); for (const x of [12, 28]) rr(c, x - 2, 3, 4, 8, 2, '#8e1c33'); star(c, 20, 27, 9, '#ffb02e'); },
  gift: c => { rr(c, 6, 14, 28, 21, 4, '#d8314f'); rr(c, 4, 10, 32, 9, 3, '#f0536e'); c.fillStyle = '#ffd23e'; c.fillRect(17.5, 10, 5, 25); curve(c, 20, 10, 8, -2, 10, 9, '#ffd23e', 3.4); curve(c, 20, 10, 32, -2, 30, 9, '#ffd23e', 3.4); },
  notes: c => { rr(c, 4, 9, 32, 24, 4, '#fff0f2'); c.lineJoin = 'round'; line(c, [[4, 11], [20, 23], [36, 11]], '#f0a5b2', 2.6); rr(c, 4, 31, 32, 2.5, 1, '#f3c2cc'); heart(c, 20, 22, 7, '#e0405b'); },
  stick: c => { rr(c, 6, 5, 28, 31, 4, '#7a4fb5'); rr(c, 9, 5, 26, 29, 3, '#a987d8'); star(c, 22, 20, 11.5, '#fff'); star(c, 22, 20, 8.5, '#ffd23e'); },
  tales: c => { rr(c, 3, 8, 34, 26, 4, '#2f8da3'); rr(c, 5, 7, 15, 24, 3, '#fffaf0'); rr(c, 20, 7, 15, 24, 3, '#fff2dc'); for (const y of [13, 18, 23]) line(c, [[8, y], [16, y]], '#d9c4ae', 2); heart(c, 27.5, 18, 5.5, '#e0405b'); },
  map: c => { for (const [i, k] of [[0, '#fff6df'], [1, '#f6e3b8'], [2, '#fff6df']]) { const x = 4 + i * 10.7, d = i % 2 ? 3 : 0; c.beginPath(); c.moveTo(x, 8 - d + 3); c.lineTo(x + 10.7, 8 + d); c.lineTo(x + 10.7, 32 + d); c.lineTo(x, 32 - d + 3); c.closePath(); c.fillStyle = k; c.fill(); } c.setLineDash([3, 3.6]); curve(c, 9, 29, 13, 17, 20, 23, '#c97250', 2.6); curve(c, 20, 23, 26, 27, 28, 19, '#c97250', 2.6); c.setLineDash([]); ell(c, 28, 12, 6.4, 6.4, '#e0405b'); c.beginPath(); c.moveTo(22.4, 14.6); c.lineTo(28, 23); c.lineTo(33.6, 14.6); c.closePath(); c.fillStyle = '#e0405b'; c.fill(); ell(c, 28, 12, 2.6, 2.6, '#fff'); },
  travel: c => { rr(c, 13, 5, 14, 9, 4, '#8d4f2c'); rr(c, 16, 8, 8, 7, 2, '#fff'); rr(c, 4, 11, 32, 24, 5, '#c97250'); rr(c, 4, 11, 32, 22, 5, '#e39a56'); for (const x of [10, 27]) { c.fillStyle = '#8d4f2c'; c.fillRect(x, 11, 3.4, 22); } heart(c, 20, 22, 4.6, '#fff'); },
};
