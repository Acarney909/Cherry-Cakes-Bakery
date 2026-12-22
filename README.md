# Cherry Cakes Bakery

A hands-on bakery game for iPhone. Take orders, pour, swirl, stack and decorate, juggle the ovens through rush hour, and grow the shop.

- 200 recipes in 10 categories, plus an "invent your own recipe" kitchen
- 170 regulars to befriend, plus your own family and pets
- Three speeds (Cozy, Lively, Frenzy), day events, daily goals, and Endless Rush
- 9 kitchen upgrades, 30 decorations, and a baker to dress up
- Works offline. No ads, no accounts, no purchases, nothing sent anywhere

It is plain HTML, CSS and JavaScript with no build step. All art is drawn in code and all sound is synthesised.

## Put it on an iPhone

1. Host the folder on any HTTPS static host, for example GitHub Pages (Settings, Pages, deploy from a branch).
2. Open the address in **Safari** on the phone.
3. Tap Share, then **Add to Home Screen**.

## Personal touches

Settings, Personal touches: the baker's name, love notes, family and pets as customers, and special dates. "Make a gift link" packs all of that into a link (or a code to paste under Settings, Restore from a code). **Personal details live only on the phone and in that link. Do not commit them to this repository.**

## Run and test

```bash
python3 -m http.server 8123
```

```bash
node tests/play.test.js
```

The tests need Playwright. A bot plays the real touch code: it makes every recipe and plays several 40-day careers. Run one part with `node tests/play.test.js every` (or `saves`, `fixes`, `sound`, `rush`, `sharp`, `casual`, `frenzy`).

## Where things are

| File | What it holds |
| --- | --- |
| `js/recipes.js`, `js/people.js` | The menu and the regulars. Add rows at the end |
| `js/steps.js` | The gestures: pour, swirl, stack and so on |
| `js/shift.js` | Rules of a working day: arrivals, patience, ovens, pay |
| `js/play.js`, `js/scene.js`, `js/art-*.js` | Drawing |
| `js/ui.js`, `css/style.css` | Menus |
| `js/store.js` | Saves, levels, shop prices, holidays |
| `js/audio.js` | Plays music and sound |
| `js/synth.js` | Composes the two soundtracks and the impatient noises |

After any change, run `node tests/stamp.js`. It fingerprints the files in `sw.js`, which is how phones notice an update. New files must also be added to the list in `sw.js`.

Fonts: Lilita One and Nunito, both under the SIL Open Font License (see `fonts/`).
