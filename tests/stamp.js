// Writes a fingerprint of the game's files into sw.js, so installed copies pick up the change. With --check it only reports.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), sw = path.join(root, 'sw.js');
const src = fs.readFileSync(sw, 'utf8'), list = new Function('self', src.match(/const FILES[\s\S]*?;\n/)[0] + 'return FILES;')().filter(f => f !== './');
const h = require('crypto').createHash('sha1'); for (const f of list) h.update(fs.readFileSync(path.join(root, f)));
for (const f of fs.readdirSync(path.join(root, 'js'), { recursive: true }).map(f => f.split(path.sep).join('/'))) if (f.endsWith('.js') && !list.includes('js/' + f)) throw new Error('missing from sw.js: js/' + f);
// players read about every update once, so changed files need a new version on top of js/news.js. The version stands next to the fingerprint
const ver = fs.readFileSync(path.join(root, 'js/news.js'), 'utf8').match(/v: '([\d.]+)'/)[1], print = h.digest('hex').slice(0, 8), was = src.match(/'cherry-cakes-(\w+?)(?:-v([\d.]+))?'/);
if (was[1] !== print && was[2] === ver && !process.argv.includes('--draft')) { console.error(`the files changed but js/news.js still starts with version ${ver}. Add an entry for this update (or use --draft if ${ver} is not out yet)`); process.exit(1); }
const next = src.replace(/'cherry-cakes-[\w.-]+'/, `'cherry-cakes-${print}-v${ver}'`);
if (process.argv.includes('--check')) { if (next !== src) { console.error('sw.js is out of date: run node tests/stamp.js'); process.exit(1); } console.log('stamp ok'); } else { fs.writeFileSync(sw, next); console.log('stamped'); }
