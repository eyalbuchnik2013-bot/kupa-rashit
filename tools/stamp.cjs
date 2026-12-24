// מריצים לפני כל העלאה: node tools/stamp.cjs
// מוסיף לכל קובץ מספר גרסה (?v=...), כדי שדפדפן לא יערבב קבצים ישנים עם חדשים
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8'), strip = s => s.replace(/\?v=[0-9a-f]+/g, '');
const put = (f, s, n) => { if (n !== s) fs.writeFileSync(path.join(root, f), n); };
const all = fs.readdirSync(root).sort(), code = all.filter(f => /\.(html|js|css)$/.test(f)), pics = all.filter(f => /\.png$/.test(f));
const h = require('crypto').createHash('sha1').update(code.map(f => f + strip(read(f))).join('\n').replace(/\r/g, ''));
for (const f of pics) h.update(f).update(fs.readFileSync(path.join(root, f)));
const v = h.digest('hex').slice(0, 8);
for (const f of code) {
  const s = read(f);
  if (f.endsWith('.html')) put(f, s, strip(s).replace(/((?:src|href)="[\w-]+\.(?:js|css))"/g, `$1?v=${v}"`));
  if (f === 'hub.js') put(f, s, strip(s).replace(/(file: '[\w-]+\.html)'/g, `$1?v=${v}'`));
}
console.log('version', v);
