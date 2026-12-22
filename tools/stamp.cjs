// מריצים לפני כל העלאה: node tools/stamp.cjs
// מוסיף לכל קובץ מספר גרסה (?v=...), כדי שדפדפן לא יערבב קבצים ישנים עם חדשים, וכותב ל-sw.js מה לשמור במכשיר
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), strip = s => s.replace(/\?v=[0-9a-f]+/g, '');
const fill = (s, v, list) => s.replace(/^const V = .*$/m, () => `const V = '${v}';`).replace(/^const FILES = .*$/m, () => `const FILES = ${JSON.stringify(list)};`);
const put = (f, s, n) => { if (n !== s) fs.writeFileSync(path.join(root, f), n); };
const all = fs.readdirSync(root).sort(), code = all.filter(f => /\.(html|js|css|webmanifest)$/.test(f) && f !== 'sw.js'), pics = all.filter(f => /\.png$/.test(f));
const h = require('crypto').createHash('sha1').update([...code.map(f => f + strip(read(f))), fill(read('sw.js'), '', [])].join('\n').replace(/\r/g, ''));
for (const f of pics) h.update(f).update(fs.readFileSync(path.join(root, f)));
const v = h.digest('hex').slice(0, 8);
for (const f of code) {
  const s = read(f);
  if (f.endsWith('.html')) put(f, s, strip(s).replace(/((?:src|href)="[\w-]+\.(?:js|css))"/g, `$1?v=${v}"`));
  if (f === 'hub.js') put(f, s, strip(s).replace(/(file: '[\w-]+\.html)'/g, `$1?v=${v}'`));
}
put('sw.js', read('sw.js'), fill(read('sw.js'), v, ['./', ...code.filter(f => !/^index\.html$|webmanifest$/.test(f)).map(f => `${f}?v=${v}`), 'app.webmanifest', ...pics]));
console.log('version', v);
