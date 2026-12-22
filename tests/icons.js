// Redraws the app icons from the game's own cupcake art. Needs Playwright and a server: npx serve . (or python3 -m http.server 8123)
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto((process.env.URL || 'http://localhost:8123') + '/index.html');
  for (const n of [180, 192, 512]) {
    const d = await p.evaluate(async n => {
      const { food, DONE, topping } = await import('/js/art-food.js'), { RECIPES } = await import('/js/recipes.js'), v = document.createElement('canvas'); v.width = v.height = n; const c = v.getContext('2d'); c.scale(n / 100, n / 100);
      c.fillStyle = '#ffc3cf'; c.fillRect(0, 0, 100, 100); for (let i = 0; i < 5; i++) { c.fillStyle = i % 2 ? '#fff4f2' : '#d8314f'; c.fillRect(i * 20, 0, 20, 12); c.beginPath(); c.arc(i * 20 + 10, 12, 10, 0, 7); c.fill(); }
      food(c, { ...RECIPES[0], b: 'straw' }, { ...DONE, tops: 0 }, 50, 57, 0.78); topping(c, 'cherry', 50, 25, 1.15); return v.toDataURL('image/png');
    }, n);
    require('fs').writeFileSync(path.join(__dirname, '../icons/icon-' + n + '.png'), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
})();
