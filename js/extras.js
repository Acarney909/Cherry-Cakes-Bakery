// Screens for the shop pet, the weekly challenge, the photo album and the secret recipes.
import * as st from './store.js';
import { S, save, tally, price } from './store.js';
import { esc, el, put, on, card, page, coins, toast, me, ask, nameIt, sillPic, starSvg, pips } from './ui.js';
import { CATS } from './recipes.js';
import { rhythm, roam, rise } from './moves.js';
import { KINDS, coat, WEAR, adoptable, pet, petPic, petArt, petShade, kindName, voice, actTime } from './pet.js';
import { RARE } from './people.js';
import { RULES, thisWeek, weekNo, daysLeft, wonNow, owned, returns, when, prizeCoins } from './week.js';
import { SECRETS, secretOf, nearly } from './secrets.js';
import { FULL, scenes, fresh, picture } from './album.js';
import { weekPlan } from './shift.js';
import { food, DONE } from './art-food.js';
import { pipPic } from './coach.js';
import { sprite, ell, star, rnd } from './draw.js';
import { sfx } from './audio.js';
import { describe, snap } from './kitchen.js';

const css = (n, s) => { n.style.cssText = s; return n; }, pic = (r, z, k = 0.0088) => sprite(z, z, 3, c => food(c, r, DONE, z / 2, z * 0.53, z * k));

// ---- the pet, on its own tab in the shop
export function petTab(p, again) {
  const add = h => { const n = el(h); p.b.append(n); return n; };
  if (!S.pet.kind) {
    if (!adoptable()) { add('<p class="lead">After your first three days, and from level 3, somebody may come and ask for a place to nap.</p>'); return; }
    add('<h2 style="margin-bottom:4px">Who is moving in?</h2><p></p>'); add('<p class="lead">A shop pet naps on the counter, wears whatever you like, and sometimes finds a coin. You can change your mind later.</p>'); return choose(p, again);
  }
  const g = pet(), stage = add('<button class="petstage" aria-label="Pet your pet"></button>'), cv = document.createElement('canvas'); cv.width = 354 * 2; cv.height = 240 * 2; stage.append(cv); const c = cv.getContext('2d'); let t = 0, was = performance.now(), act = null, hearts = [], side = 0, from = 0, walked = 0, up = 0, from2 = 0, woke = 9;
  (function draw(now) { if (!cv.isConnected) return; requestAnimationFrame(draw); const dt = Math.min(0.05, (now - was) / 1000 || 0); t += dt; was = now; if (act != null && (act += dt) > actTime(pet())) act = null; c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 354, 240); ell(c, 177, 214, 128, 17, '#e6667b'); ell(c, 177, 209, 118, 13, '#ff9db0'); const w = rhythm(t, 12, 0.62, 3), was2 = side; side = act != null ? from * Math.max(0, 1 - act * 5) : pet().animal === 'crab' && w.on ? roam(w.a, w.n, w.i) : 0; if (act != null) woke = 0; else if (w.on) woke = 9; const go = act == null && dt > 0 && Math.abs(side - was2) / dt > 6; walked += Math.abs(side - was2) / 30; up = act != null ? rise(true, from2, act) : woke < 1.2 ? rise(false, 1, woke) : w.up; woke += dt; petArt(c, pet(), 168 + side, 210, 1.02, { mood: act != null ? 2 : w.on ? 1 : 0, up, t, act, ph: walked, v: go ? Math.min(1, Math.abs(side - was2) / dt / 90) : 0 }); hearts = hearts.filter(q => (q.t += dt) < 1.1); for (const q of hearts) { c.globalAlpha = 1 - q.t / 1.1; c.font = '900 24px Nunito'; c.fillStyle = '#e0405b'; c.textAlign = 'center'; c.fillText('♥', q.x, 96 - q.t * 56); c.globalAlpha = 1; } })(was);
  stage.onclick = () => { if (act == null) { sfx(voice(pet())); act = 0; from = side; from2 = up; } if (pet().animal !== 'fly') for (let i = 0; i < 4; i++) hearts.push({ x: 110 + Math.random() * 90, t: -i * 0.12 }); tally('pets'); };
  const title = add(`<h2 style="text-align:center">${esc(g.name)}</h2>`); add(`<p class="lead" style="text-align:center">${S.tally.petcoins ? `Has found ${S.tally.petcoins} ${S.tally.petcoins > 1 ? 'coins' : 'coin'} so far.` : 'Naps on the counter while you bake. If it finds a coin, tap it!'} Tap to say hello.</p>`);
  add('<h3 class="sect">Pet shop</h3>'); add('<p class="lead">The cat, the dog and the bunny are yours already. The others can move in, in any order. Once a friend is yours, tap it whenever it should have a turn on the counter.</p>'); rare(add('<div class="grid rare"></div>'), again);
  add('<h3 class="sect">Outfits</h3>'); const w = add('<div class="grid"></div>');
  for (const [k, [n, base]] of Object.entries(WEAR)) {
    const cost = price(base);
    const own = !cost || S.pet.own[k], worn = S.pet.wear === k, b = el(`<button class="tile" aria-pressed="${worn}"><i></i>${n}${own ? (worn ? '<small>Wearing it</small>' : '') : coins(cost)}</button>`); put(b, 'i', petPic(pet({ ...S.pet, wear: k }), 60, 1, 86)); w.append(b);
    b.onclick = () => { sfx('tap'); const wear = () => { S.pet.wear = k; save(); again(); }; if (own) return wear(); const v = card(`<i></i><h2>${n}</h2><p>${S.coins < cost ? `${(cost - S.coins).toLocaleString('en-US')} more ${cost - S.coins === 1 ? 'coin' : 'coins'} and ${esc(g.name)} can have it.` : `It would look wonderful on ${esc(g.name)}.`}</p><button class="btn sun" data-y ${S.coins < cost ? 'disabled' : ''}>${coins(cost)}</button><button class="btn alt small" data-n>Not now</button>`); css(put(v, 'i', petPic(pet({ ...S.pet, wear: k }), 130, 2, 180)), 'width:180px;height:130px;display:block;margin:0 auto 6px'); on(v, '[data-n]', () => v.remove()); on(v, '[data-y]', () => { if (S.coins < cost) return; S.coins -= cost; S.pet.own[k] = 1; sfx('buy'); wear(); }); };
  }
  if (!g.from) { // a color it was given before each animal had its own ones stays, until she picks another
    const L = coat(S.pet.kind), its = L.find(q => q[0] === S.pet.fur); add(`<h3 class="sect">Color${its ? `: ${its[1]}` : ''}</h3>`); const f = add(`<div class="wrap">${[...(its || !S.pet.fur ? [] : [[S.pet.fur, 'The one it has now']]), ...L].map(([k, n]) => `<button class="sw" data-f="${k}" aria-label="${n}" aria-pressed="${S.pet.fur === k}" style="background:${k}"></button>`).join('')}</div>`); on(f, '[data-f]', b => { S.pet.fur = b.dataset.f; save(); again(); }); add('<h3 class="sect">Name</h3>'); const i = add(`<input id="pet-name" maxlength="16" value="${esc(S.pet.name)}" aria-label="Pet name" placeholder="Give it a name">`); // no redraw here: the tap that closes the keyboard has to land on something
    i.oninput = () => { S.pet.name = i.value.trim() || kindName(S.pet.kind); title.textContent = S.pet.name; save(); }; }
  const b = add('<button class="btn alt" style="width:100%;margin-top:18px">Swap for another friend</button>'); b.onclick = () => { sfx('tap'); const v = card('<h2>Who naps here?</h2><p>Outfits stay yours, whoever wears them.</p><div data-b></div><button class="btn alt" data-n>Never mind</button>'); choose({ b: v.querySelector('[data-b]') }, () => { v.remove(); again(); }); on(v, '[data-n]', () => v.remove()); };
}
// who was on the counter keeps its name and color for next time
function moveIn(q, name) { const o = S.pet; if (o.kind && !o.from) o.kept[o.kind] = { name: o.name || kindName(o.kind), fur: o.fur }; S.pet = { ...o, kind: q.kind, name, fur: q.fur, from: q.from || '' }; save(); sfx('level'); toast(`${name} moved in!`); }
function naming(q, take) {
  const v = card(`<i></i><h2>What is its name?</h2><label class="f" style="text-align:left;margin-top:10px">Name<input id="pet-new" maxlength="16" placeholder="Biscuit, Muffin, Sir Fluff..." value="${esc(S.pet.kept[q.kind]?.name || '')}"></label><button class="btn sun" data-y>Welcome home!</button><button class="btn alt" data-n>Back</button>`); css(put(v, 'i', petPic(pet({ ...q, wear: '' }), 120, 2, 170)), 'width:170px;height:120px;display:block;margin:0 auto'); on(v, '[data-n]', () => v.remove()); on(v, '[data-y]', () => { const name = v.querySelector('input').value.trim(); if (!name) { toast('It needs a name first'); v.querySelector('input').focus(); return; } v.remove(); take(name); });
}
// everybody in the pet shop. The first three cost nothing and are hers from the start. The rest are bought: any of them, in any order, but each is only a shadow until then
function rare(grid, again) {
  const L = [...Object.entries(KINDS).map(([k, n]) => [k, [n, 0, coat(k)[0][0]]]), ...Object.entries(RARE)];
  L.forEach(([kind, [n, base, fur]]) => {
    const cost = price(base);
    const got = !base || S.pet.got[kind], here = got && S.pet.kind === kind && !S.pet.from, look = { kind, name: n, from: '', wear: '', fur: S.pet.kept[kind]?.fur || fur, ...(here ? { fur: S.pet.fur } : {}) }, g = pet(look), b = el(`<button class="tile ${got ? '' : 'shade'}" ${base ? 'data-rare' : 'data-free'}="${kind}" aria-pressed="${!!here}"><i></i>${n}${got ? `<small>${here ? 'On the counter' : S.pet.kept[kind] ? 'Tap to swap' : 'Tap to name'}</small>` : coins(cost)}</button>`); put(b, 'i', got ? petPic(g, 60, 1, 86) : petShade(g, 60, 86)); grid.append(b);
    b.onclick = () => {
      sfx('tap'); if (here) return; if (got) { const k = S.pet.kept[kind]; const go = name => { moveIn(look, name); again(); }; return k ? go(k.name) : naming(look, go); }
      const poor = S.coins < cost, v = card(`<i></i><h2>${n}</h2><p>${poor ? `${(cost - S.coins).toLocaleString('en-US')} more ${cost - S.coins === 1 ? 'coin' : 'coins'} and it can move in.` : { turtle: 'Never in a hurry. Never late, either.', mouse: 'Small, polite, and very interested in crumbs.', squirrel: 'Brings its own acorn.', fish: 'Brings his own bowl, and finds coins in the treasure chest on the bottom.', parrot: 'Has opinions about your frosting.', worm: 'No face, all charm. Very good listener.', fly: 'Yes. A fly. In a bakery. It wants to work here.', crab: 'Walks sideways, claps along, and pinches nobody.', frog: 'Brings his own lily pad. Best leaper in the pond choir.', mushroom: 'Lives in a flower pot, smiles all day, and dances when you tap him.', raccoon: 'Keeps a bag of treasures. Washes every cookie before he eats it.', axolotl: 'Lives in a teacup, smiles at everybody, and blows perfect rings.', dino: 'The only one in the world. Very small, very brave, and still has his eggshell.' }[kind]}</p><button class="btn sun" data-y ${poor ? 'disabled' : ''}>${coins(cost)}</button><button class="btn alt small" data-n>Not now</button>`); css(put(v, 'i', petShade(g, 130, 180)), 'width:180px;height:130px;display:block;margin:0 auto 6px'); on(v, '[data-n]', () => v.remove());
      on(v, '[data-y]', () => { if (S.coins < cost || S.pet.got[kind]) return; S.coins -= cost; S.pet.got[kind] = 1; save(); sfx('buy'); v.remove(); again(); naming(look, name => { moveIn(look, name); again(); }); });
    };
  });
}
function choose(p, done) {
  const mine = (S.personal?.people || []).filter(q => q.animal), L = [...mine.map(q => ({ kind: q.animal, name: q.name, fur: q.fur, from: q.id })), ...Object.entries(KINDS).map(([kind, n]) => ({ kind, name: S.pet.kept[kind]?.name || '', fur: S.pet.kept[kind]?.fur || coat(kind)[0][0], from: '', label: S.pet.kept[kind] ? '' : `A ${n.toLowerCase()}` })), ...Object.keys(RARE).filter(k => S.pet.got[k]).map(kind => ({ kind, name: S.pet.kept[kind]?.name || kindName(kind), fur: S.pet.kept[kind]?.fur || RARE[kind][2], from: '' }))].map(q => (S.pet.kind && q.kind === S.pet.kind && q.from === S.pet.from ? { ...q, name: pet()?.name || q.name, fur: pet()?.fur || q.fur, label: '', here: true } : q)), g = el('<div class="grid two"></div>'); p.b.append(g);
  for (const q of L) { const b = el(`<button class="tile" aria-pressed="${!!q.here}"><i></i>${esc(q.label || q.name)}${q.here ? '<small>On the counter</small>' : q.from ? '<small>From the family</small>' : ''}</button>`); put(b, 'i', petPic(pet({ ...q, wear: '' }), 92, 1, 130)); g.append(b); b.onclick = () => {
    sfx('tap'); if (q.here) return done(); const take = name => { if (!S.pet.kind) tally('adopted'); moveIn(q, name); done(); }; if (q.from || q.name) return take(q.name); naming(q, take);
  }; }
}

// ---- this week's challenge
export function weekCard(go) {
  const r = thisWeek(), i = RULES.indexOf(r), pl = weekPlan(r), d = daysLeft(), won = wonNow(), had = owned(i) && !won, best = S.week.no === weekNo() ? S.week.best : 0;
  const v = card(`<p class="sub">This week's challenge</p><h2>${r.name}</h2><i data-p></i><p><b>${r.text}</b><br>Hand over ${pl.goals[0].n} great orders in one shift${pl.lives > 1 ? ', before your hearts run out' : ''}.</p><div class="goal"><span>${won ? 'You won it! Play again for fun.' : had ? 'You own this prize already, so it pays double coins' : `The ${r.prize.toLowerCase()} for your window sill`}<small>${won ? '' : had ? '' : 'It can only be won this week. '}${d > 1 ? `${d} days left` : 'Last day!'}${best ? `. Your best: ${best}` : ''}</small></span>${won ? '' : coins(prizeCoins() * (had ? 2 : 1))}</div><button class="btn sun" data-go>Open the doors</button><button class="btn alt small" data-no>Not yet</button>`);
  css(put(v, '[data-p]', sillPic(i + 1, 116)), 'width:116px;height:116px;display:block;margin:4px auto 0'); on(v, '[data-go]', () => go('week')); on(v, '[data-no]', () => v.remove());
}
// a prize in the Decorate list that has not been won
export function prizeCard(k) { const i = k - 1, r = RULES[i], d = returns(i), v = card(`<i></i><h2>${r.prize}</h2><p>${d ? `It is the prize of ${r.name}, which comes round again on ${when(d)}.` : `It is this week's prize! Win ${r.name} to take it home.`}</p><button class="btn" data-c>Close</button>`); css(put(v, 'i', sillPic(k, 130)), 'width:130px;height:130px;display:block;margin:0 auto'); on(v, '[data-c]', () => v.remove()); }

// ---- photos
const blobOf = cv => new Promise((ok, no) => cv.toBlob(b => (b ? ok(b) : no(new Error('no picture'))), 'image/jpeg', 0.93));
async function send(ph, ready) {
  let b; try { b = await ready; } catch { return toast('The picture could not be made'); }
  const f = new File([b], `${(ph.name || 'cherry cakes').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'cherry-cakes'}.jpg`, { type: 'image/jpeg' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); tally('texted'); save(); return; } catch (e) { if (e.name === 'AbortError') return; } }
  // no share sheet here: show the picture itself, which can be held down to save or copy it
  const u = URL.createObjectURL(b), v = card('<h2>Your photo</h2><img class="snap" alt="Your photo"><p>Press and hold the picture to share it or save it to Photos.</p><button class="btn" data-n>Done</button>'); v.querySelector('img').src = u; on(v, '[data-n]', () => { v.remove(); URL.revokeObjectURL(u); });
}
const to = () => (S.personal?.from ? `Text it to ${esc(S.personal.from)}` : 'Text it to someone');
// pose a bake and keep the picture. d = a dish, or a photo that is in the album already
export function photo(d, name, done = () => {}, kept = null) {
  const ph = kept ? { ...kept } : { ...fresh(d, name), date: Date.now() }, g = pet(), v = card(`<div class="shot"><i></i></div><label class="f" style="text-align:left">Name<input id="ph-name" maxlength="28" placeholder="Give it a delicious name" value="${esc(ph.name)}"></label><div class="chips" data-bg>${scenes().map(([k, n]) => `<button class="opt" data-v="${k}">${n}</button>`).join('')}</div><div class="chips" data-who>${[['', 'Just the bake'], ['me', 'With me'], ...(g ? [['pet', `With ${esc(g.name)}`], ['both', 'All of us']] : [])].map(([k, n]) => `<button class="opt" data-v="${k}">${n}</button>`).join('')}</div><button class="btn sun" data-send>${to()}</button><button class="btn" data-keep>${kept ? 'Save changes' : 'Keep in the album'}</button><button class="btn alt small" data-n>${kept ? 'Back' : 'No photo'}</button>`, { cls: 'photo' });
  let ready = null, wait = 0, saved = false; const show = () => { const cv = picture(ph, me(), 2); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Photo of ' + (ph.name || 'your bake')); v.querySelector('.shot').replaceChildren(cv); for (const k of ['bg', 'who']) v.querySelectorAll(`[data-${k}] button`).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === ph[k])); clearTimeout(wait); ready = null; wait = setTimeout(make, 250); }, make = () => { clearTimeout(wait); return (ready ||= blobOf(picture(ph, me(), 3))); };
  const keep = () => { const e = kept && S.album.find(q => q.id === kept.id); if (e) Object.assign(e, ph); else if (!saved) { if (S.album.length >= FULL) return false; ph.id = 'ph' + Date.now(); S.album.unshift(ph); saved = true; tally('photos'); } else Object.assign(S.album.find(q => q.id === ph.id) || {}, ph); if (!save()) toast('This phone is out of room'); return true; };
  if (!scenes().some(q => q[0] === ph.bg)) ph.bg = 'shop'; if (!g && ph.who) ph.who = ph.who === 'pet' ? '' : 'me'; show(); for (const k of ['bg', 'who']) on(v, `[data-${k}] button`, b => { ph[k] = b.dataset.v; show(); }); v.querySelector('input').oninput = e => { ph.name = e.target.value.trim(); show(); };
  const end = () => { clearTimeout(wait); v.remove(); done(saved || !!kept); }; on(v, '[data-n]', end);
  on(v, '[data-send]', () => send(ph, make())); on(v, '[data-keep]', () => { if (!keep()) return full(); sfx('star', 1); toast(kept ? 'Saved' : 'In the album!'); end(); });
}
function full() { ask('The album is full', `It holds ${FULL} photos. Take one out in the album, under Photos on the home screen, to make room.`, 'All right', () => {}, 'Close'); }
export function album(go) {
  const p = page('Photo album', { onBack: () => go('home'), money: false }); p.b.append(el(`<p class="lead">${S.album.length ? `${S.album.length} of ${FULL} photos. Tap one to text it, or to change the scene.` : 'Nothing here yet. Take a photo at closing time, in the test kitchen or after a contest.'}</p>`)); const g = el('<div class="grid two snaps"></div>'); p.b.append(g);
  for (const a of S.album) { const b = el(`<button aria-label="${esc(a.name || 'Photo')}"></button>`); b.append(picture(a, me(), 1)); g.append(b); b.onclick = () => { sfx('tap'); const v = card(`<div class="shot"><i></i></div><button class="btn sun" data-send>${to()}</button><button class="btn" data-edit>Change it</button><div class="duo"><button class="btn alt" data-del>Take it out</button><button class="btn alt" data-n>Close</button></div>`, { cls: 'photo' }); put(v, 'i', picture(a, me(), 2)); const ready = blobOf(picture(a, me(), 3)); ready.catch(() => {}); on(v, '[data-send]', () => send(a, ready)); on(v, '[data-n]', () => v.remove()); on(v, '[data-edit]', () => { v.remove(); photo(null, '', () => album(go), a); }); on(v, '[data-del]', () => ask('Take this photo out?', 'It cannot be brought back.', 'Take it out', () => { S.album = S.album.filter(q => q !== a); save(); v.remove(); album(go); }, 'Keep it')); }; }
}

// ---- secret recipes
export function secretsTab(p) {
  const n = SECRETS.filter(r => S.secret[r.id]).length, g = el('<div class="grid secrets"></div>'); put(p.b.appendChild(el('<div class="talk"><i></i><p>These are not in any book. Read the riddle, then bake what you think it is in the test kitchen. My nose twitches when you are close!</p></div>')), 'i', pipPic(84)); p.b.append(el(`<p class="lead">${n} of ${SECRETS.length} found. Each one pays coins and goes on the menu for good.</p>`), g);
  for (const r of SECRETS) {
    const got = S.secret[r.id], off = !got && CATS[r.cat].lvl > S.lvl, b = el(`<button class="tile ${got ? '' : 'off'}"><i></i>${got ? esc(r.name) + pips(st.stars(r.id), starSvg, 'stars') : off ? `Level ${CATS[r.cat].lvl}` : `Secret ${CATS[r.cat].one.toLowerCase()}`}</button>`); put(b, 'i', got ? pic(r, 72) : dim(r, 72)); g.append(b); if (off) continue;
    b.onclick = () => { sfx('tap'); const q = S.rec[r.id] || { n: 0, p: 0 }, v = card(got ? `<i></i><h2>${esc(r.name)}</h2><p>“${esc(r.says)}”</p><p>${describe(st0(r)).map(q => esc(q[0].replace(/ ×\d+$/, ''))).join('<br>')}</p><p>Baked ${q.n} ${q.n === 1 ? 'time' : 'times'}, ${q.p} of them superb.</p><button class="btn" data-c>Close</button>` : `<i></i><h2>A secret ${CATS[r.cat].one.toLowerCase()}</h2><p class="letter" style="margin-top:10px">${esc(r.clue)}</p><button class="btn" data-c>I will figure it out</button>`); css(put(v, 'i', got ? pic(r, 124) : dim(r, 110)), 'display:block;margin:0 auto;width:120px;height:120px'); on(v, '[data-c]', () => v.remove()); };
  }
}
const st0 = r => ({ ...r.spec, no: [], chips: [] });
// only the outline, without its toppings, so nothing is given away
function dim(r, z) { const plain = pic({ cat: r.cat, a: { cupcake: 'van', donut: '' }[r.cat] ?? 'van', b: r.cat === 'layer' || r.cat === 'macaron' ? 'cream' : '', t: '', shape: r.shape }, z); return sprite(z, z, 3, c => { c.drawImage(plain, 0, 0, z, z); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#c9a7b4'; c.fillRect(0, 0, z, z); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#fff'; c.font = `${z * 0.46}px "Lilita One", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', z / 2, z * 0.56); }); }
export const secretCoins = r => 80 + CATS[r.cat].lvl * 8;
// the end of a session in the test kitchen: a secret, a near miss, or simply something new. then(true) = leave the kitchen
export function tested(d, then) {
  const r = secretOf(d); if (r && CATS[r.cat].lvl <= S.lvl && !S.secret[r.id]) {
    const n = secretCoins(r), left = SECRETS.length - Object.keys(S.secret).length - 1; S.secret[r.id] = 1; S.coins += n; S.total.coins += n; save(); sfx('level'); setTimeout(() => sfx('cheer'), 300);
    const v = card(`<p class="sub">You found a secret recipe!</p><h2>${esc(r.name)}</h2><i></i><p>“${esc(r.says)}”</p><div class="coins big">${n}</div><p>It is on the menu from now on. ${left ? `${left} more to find.` : 'That was the last one. You found them all!'}</p><button class="btn sun" data-y>To the secret pages</button><button class="btn" data-ph>Take a photo</button><button class="btn alt" data-n>Keep experimenting</button>`); css(put(v, 'i', sprite(150, 150, 3, c => { for (let i = 0; i < 14; i++) star(c, rnd(i) * 150, rnd(i * 3) * 150, 3 + rnd(i * 7) * 7, i % 2 ? '#ffd23e' : '#ffb3c8'); food(c, r, DONE, 75, 79, 1.15); })), 'width:150px;height:150px;display:block;margin:0 auto');
    on(v, '[data-y]', () => { v.remove(); then('secrets'); }); on(v, '[data-n]', () => { v.remove(); then(false); }); on(v, '[data-ph]', b => photo(snap(d), r.name, ok => { if (ok) b.remove(); })); return;
  }
  const q = !r && nearly(d, S.secret); nameIt(d, ok => then(ok ? 'mine' : false), undefined, q && CATS[q.cat].lvl <= S.lvl ? 'Pip’s nose twitches: this is one little thing away from a secret recipe!' : r && S.secret[r.id] ? `This is your ${r.name}. It is on the menu already!` : '');
}
