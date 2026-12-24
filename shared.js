// כלים משותפים לכל המשחקים: ציורים, צלילים ושיאים
const $ = id => document.getElementById(id);
const fmt = n => Math.round(n).toLocaleString('he-IL');
const pick = a => a[Math.floor(Math.random() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hearts = n => '♥\uFE0E'.repeat(Math.max(0, n)) + '<i>' + '♥\uFE0E'.repeat(3 - Math.max(0, n)) + '</i>';

/* ---------- שחקנים ושמירה ---------- */
const device = { // מה שמשותף לכל מי שמשחק במכשיר, למשל טבלאות השיאים
  get(k, where = 'localStorage') { try { return window[where].getItem(k); } catch { return null; } },
  set(k, v, where = 'localStorage') { try { window[where].setItem(k, v); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem(k); } catch {} },
  keys() { try { return Object.keys(localStorage); } catch { return []; } },
};
// כל שחקן שומר תחת קידומת משלו (pre). השחקן הראשון שנרשם מקבל קידומת ריקה, ולכן מה ששיחקו לפני ההרשמה נשאר שלו.
// אורח = מי שמשחק בלי כרטיס. כשאין אף כרטיס במכשיר הוא תחת הקידומת הריקה, ואחרת תחת guest_
const Players = (() => {
  const LIST = 'kupa_players', NOW = 'kupa_now', SHARED = /^(kupa_(players|now|later|mute)|\w+_table)$/;
  const read = () => { let l; try { l = JSON.parse(device.get(LIST)); } catch {} return (Array.isArray(l) ? l : []).filter(p => p && /^p\w+$/.test(p.id) && (p.pre === '' || p.pre === p.id + '_')).map(p => ({ id: p.id, pre: p.pre, name: String(p.name || '').slice(0, 12) || 'בלי שם', face: String(p.face) })); };
  const write = l => device.set(LIST, JSON.stringify(l));
  const store = p => ({ get: k => device.get((p?.pre || '') + k), set: (k, v) => device.set((p?.pre || '') + k, v) });
  const wipe = pre => { for (const k of device.keys()) if (pre ? k.startsWith(pre) : !SHARED.test(k) && /^(kupa|kupait|kupait2000|sign|amnon)_/.test(k)) device.del(k); };
  const shift = (from, to) => { for (const k of device.keys()) if (k.startsWith(from) && device.set(to + k.slice(from.length), device.get(k))) device.del(k); };
  const guest = () => ({ id: 'guest', pre: read().length ? 'guest_' : '', name: 'אורח', face: 'guest', guest: true });
  const all = read(), id = device.get(NOW, 'sessionStorage') || device.get(NOW); // כל לשונית זוכרת את השחקן שלה
  return {
    now: id === 'guest' ? guest() : all.find(p => p.id === id) || all[0] || guest(), list: read, store, guest,
    resetGuest() { wipe(guest().pre); },
    choose(p) { device.set(NOW, p.id, 'sessionStorage'); device.set(NOW, p.id); },
    add(name, face, fromGuest) { // fromGuest = מה שהאורח השיג עובר לכרטיס החדש. מחזיר null אם הדפדפן חוסם שמירה
      const l = read(), id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), p = { id, pre: l.length ? id + '_' : '', name, face };
      if (!write([...l, p])) return null;
      if (fromGuest && p.pre) shift('guest_', p.pre);
      return p;
    },
    edit(id, change) { return write(read().map(p => p.id === id ? { ...p, ...change } : p)); },
    remove(p) { // מוחק רק את מה ששייך לשחקן הזה
      const others = read().filter(x => x.id !== p.id);
      wipe(p.pre);
      for (const g of ['kupait', 'sign', 'amnon', 'tokef']) try { const t = JSON.parse(device.get(g + '_table')); if (Array.isArray(t)) device.set(g + '_table', JSON.stringify(t.filter(r => r?.n !== p.name))); } catch {}
      write(others); if (!others.length) shift('guest_', ''); // אין יותר כרטיסים, אז האורח חוזר לקידומת הריקה
      this.choose(others[0] || guest());
    },
  };
})();
const store = Players.store(Players.now); // השמירה של מי שמשחק עכשיו

/* ---------- שיאים ---------- */
function best(id) { return +store.get('kupa_' + id) || 0; }
// מחזיר true אם זה שיא חדש, ומדווח לקופה הראשית
function saveBest(id, score) {
  score = Math.round(score);
  const isNew = score > best(id);
  if (isNew) store.set('kupa_' + id, score);
  try { if (parent !== window) parent.postMessage({ kupa: id, best: Math.max(score, best(id)) }, '*'); } catch {}
  return isNew;
}

/* ---------- צלילים ---------- */
let ac, quiet = device.get('kupa_mute') === '1';
addEventListener('storage', e => { if (e.key === 'kupa_mute') quiet = e.newValue === '1'; }); // הכפתור בקופה הראשית, והמשחק במסגרת משלו
// באייפון הצליל נעצר גם אחרי שיחת טלפון ('interrupted'), לא רק בהתחלה
function audioOn() { if (quiet) return; try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume()?.catch?.(() => {}); } catch {} }
function tone(f, d = .1, type = 'square', vol = .1, to = f, delay = 0) {
  if (!ac || quiet) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const snd = {
  scan: () => tone(1180, .08), good: () => { tone(660, .1, 'triangle', .16); tone(990, .16, 'triangle', .16, 990, .1); },
  bad: () => { tone(170, .3, 'sawtooth', .16, 90); },
  level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .13, 'triangle', .15, f, i * .09)),
  over: () => [400, 300, 200].forEach((f, i) => tone(f, .24, 'sawtooth', .11, f * .9, i * .16)),
};
function muteButton(b) { // כפתור שמשתיק את כל המשחקים במכשיר
  const show = () => { b.setAttribute('aria-label', quiet ? 'להפעיל צלילים' : 'להשתיק צלילים'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3z" fill="currentColor"/>${quiet ? '<path d="M16 9l6 6m0-6l-6 6"' : '<path d="M16 8.5q3 3.5 0 7M18.5 5.5q6 6.5 0 13"'} fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`; };
  b.addEventListener('click', () => { quiet = !quiet; device.set('kupa_mute', quiet ? '1' : '0'); show(); if (!quiet) { audioOn(); snd.good(); } });
  addEventListener('storage', show); show();
}

/* ---------- ציורים ---------- */
// אמנון: smug | annoyed | furious | back
function amnon(mood = 'smug') {
  const skin = { smug: '#f3bd94', annoyed: '#f2a07a', furious: '#ea5f45', back: '#f3bd94' }[mood];
  const dark = { smug: '#dc9a6f', annoyed: '#d98059', furious: '#c63f2b', back: '#dc9a6f' }[mood];
  const body = `<path d="M14 240c0-44 32-66 86-66s86 22 86 66z" fill="#6f9cc4"/><path d="M150 188c22 9 36 27 36 52h-30z" fill="#5580a8"/>
    <path d="M32 240c1-36 18-55 42-62l26 ${mood === 'back' ? 4 : 44} 26-${mood === 'back' ? 4 : 44}c24 7 41 26 42 62z" fill="#c09a5e"/><path d="M126 178c24 7 41 26 42 62h-34z" fill="#9c7a44"/>`;
  const cap = `<path d="M44 82c-2-36 24-56 58-56 33 0 56 19 54 54z" fill="#52685c"/><path d="M122 29c22 7 36 24 34 51h-24c2-22-2-38-10-51z" fill="#40534a"/><circle cx="101" cy="27" r="5" fill="#40534a"/>`;
  if (mood === 'back') return `<svg viewBox="0 0 200 240" aria-hidden="true">${body}
    <path d="M52 212h96" stroke="#9c7a44" stroke-width="5"/><path d="M82 150h36v32c-8 8-28 8-36 0z" fill="${dark}"/>
    <ellipse cx="46" cy="112" rx="11" ry="16" fill="${skin}"/><ellipse cx="154" cy="112" rx="11" ry="16" fill="${dark}"/>
    <path d="M48 78h104v38c0 26-16 42-32 49l-8-7-7 9-6-8-7 8-6-9-8 6c-16-7-30-22-30-48z" fill="#c9c4ba"/><path d="M134 78h18v38c0 26-16 42-32 49 14-20 18-54 14-87z" fill="#a9a398"/><path d="M66 104v28M82 108v34M100 106v38M118 108v32" stroke="#b3ada2" stroke-width="4" stroke-linecap="round"/>
    ${cap}<path d="M44 82q56 12 112-2" fill="none" stroke="#35443c" stroke-width="7" stroke-linecap="round"/></svg>`;
  const brows = { smug: 'M62 97q14-11 30-4M108 98q15-4 30 1', annoyed: 'M62 92l30 9M138 92l-30 9', furious: 'M60 87l34 15M140 87l-34 15' }[mood];
  const mouth = { smug: '<path d="M88 155q16 7 28-4" fill="none" stroke="#6b2d1c" stroke-width="4" stroke-linecap="round"/>',
    annoyed: '<path d="M86 158q14-7 28 0" fill="none" stroke="#6b2d1c" stroke-width="4" stroke-linecap="round"/>',
    furious: '<path d="M76 149c10-3 38-3 48 0 2 13-8 18-24 18s-26-5-24-18z" fill="#4d0f0c"/><path d="M80 150c10-2 30-2 40 0l-2 6H82z" fill="#fff"/>' }[mood];
  const eye = mood === 'furious' ? 3.5 : 5;
  const steam = mood === 'furious' ? '<g fill="#fff"><circle cx="22" cy="92" r="11"/><circle cx="10" cy="76" r="8"/><circle cx="178" cy="92" r="11"/><circle cx="190" cy="76" r="8"/></g>' : '';
  return `<svg viewBox="0 0 200 240" aria-hidden="true">${body}
    <path d="M74 178l26 44 26-44-12-8H86z" fill="#e8eef4"/><path d="M46 218h24v16H46zM130 218h24v16h-24z" fill="#9c7a44" opacity=".75"/>
    <path d="M82 150h36v30c-8 12-28 12-36 0z" fill="${dark}"/>
    <ellipse cx="46" cy="114" rx="11" ry="16" fill="${skin}"/><ellipse cx="154" cy="114" rx="11" ry="16" fill="${dark}"/>
    <path d="M50 88h100v32c0 30-22 50-50 50s-50-20-50-50z" fill="${skin}"/><path d="M134 88h16v32c0 30-22 50-50 50 28-14 36-46 34-82z" fill="${dark}"/>
    <path d="M47 82h10v22l-9 4c-4-9-4-18-1-26zM153 82h-10v22l9 4c4-9 4-18 1-26z" fill="#c9c4ba"/>
    <g fill="#fff" stroke="#2a2320" stroke-width="4"><circle cx="77" cy="114" r="16"/><circle cx="123" cy="114" r="16"/><path d="M93 112q7-5 14 0" fill="none"/></g>
    <circle cx="80" cy="115" r="${eye}" fill="#2a2320"/><circle cx="120" cy="115" r="${eye}" fill="#2a2320"/>
    <path d="${brows}" fill="none" stroke="#a9a398" stroke-width="7" stroke-linecap="round"/>
    ${mouth}<path d="M68 148c5-12 22-14 32-7 10-7 27-5 32 7-9 4-22 5-32 1-10 4-23 3-32-1z" fill="#d6d1c7"/>
    <path d="M100 114c-3 13-14 17-13 25 2 8 24 8 26 0 1-8-10-12-13-25z" fill="${dark}"/><ellipse cx="96" cy="135" rx="4" ry="3" fill="${skin}"/>
    ${cap}<path d="M34 88c8-14 38-18 68-18 28 0 48 4 58 13 4 6-2 9-8 8-32-6-70-6-102 1-10 2-19 1-16-4z" fill="#35443c"/>${steam}</svg>`;
}
// שאר הדמויות בסופר
const PEOPLE = {
    savta: { skin: '#f3c9ab', dark: '#dca988', top: '#8c6bb0', top2: '#6f5191', back: '<circle cx="100" cy="36" r="24"/>', hair: '#eceae6', front: '<path d="M48 104c-4-38 20-56 52-56s56 18 52 56c-8-20-26-30-52-30s-44 10-52 30z"/>', extra: '<g fill="none" stroke="#8a6b2c" stroke-width="3"><circle cx="78" cy="112" r="14"/><circle cx="122" cy="112" r="14"/><path d="M92 110h16"/></g><g fill="#f29a8c" opacity=".7"><circle cx="66" cy="136" r="9"/><circle cx="134" cy="136" r="9"/></g>' },
    worker: { skin: '#b97850', dark: '#985c39', top: '#fff', top2: '#dcdfe3', back: '', hair: '#1f1714', front: '<path d="M48 92c0-34 20-52 52-52s52 18 52 52z" fill="#e2342d"/><path d="M40 92c20-9 100-9 120 0-2 7-10 8-18 6-26-5-58-5-84 0-8 2-16 1-18-6z" fill="#a91f1a"/>', extra: '<path d="M60 240v-40h80v40z" fill="#e2342d"/><path d="M66 202l10-22M134 202l-10-22" stroke="#e2342d" stroke-width="7"/>' },
    lady: { skin: '#f0b792', dark: '#d8946b', top: '#b3326b', top2: '#8f2453', back: '<circle cx="56" cy="78" r="26"/><circle cx="144" cy="78" r="26"/><circle cx="46" cy="112" r="22"/><circle cx="154" cy="112" r="22"/><circle cx="100" cy="52" r="38"/>', hair: '#9c3d1f', front: '<path d="M50 92c4-30 28-40 50-40s46 10 50 40c-16-16-30-22-50-22s-34 6-50 22z"/>', extra: '<path d="M78 186q22 22 44 0" fill="none" stroke="#fff3d0" stroke-width="7" stroke-dasharray="1 10" stroke-linecap="round"/>' },
    guy: { skin: '#d99a6c', dark: '#b97a4e', top: '#2c8a86', top2: '#1f6764', back: '', hair: '#2b211d', front: '<path d="M48 98c-4-40 20-58 52-58s56 18 52 58c-6-16-10-24-16-26-22 6-50 6-72 0-6 2-10 10-16 26z"/><path d="M52 120c0 34 22 52 48 52s48-18 48-52c-5 14-10 19-18 20-6-5-14-7-30-7s-24 2-30 7c-8-1-13-6-18-20z"/>', extra: '<path d="M84 176l16 16 16-16" fill="none" stroke="#fff" stroke-width="6"/>' },
    teen: { skin: '#f3c19b', dark: '#dba075', top: '#2f6fb0', top2: '#235688', back: '<path d="M36 176c-6-60 4-128 64-132 60 4 70 72 64 132z" fill="#2f6fb0"/>', hair: '#6b4423', front: '<path d="M52 104c-6-40 18-56 48-56s56 16 48 50c-14-2-26-10-34-20-12 14-38 24-62 26z"/>', extra: '<path d="M86 184v26M114 184v26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' },
    boss: { skin: '#eeb58c', dark: '#d1926a', top: '#fff', top2: '#d9dde2', back: '', hair: '#4a3a30', front: '<path d="M50 96c-2-18 2-32 12-38 4 10 2 22-4 34zM150 96c2-18-2-32-12-38-4 10-2 22 4 34z"/><path d="M66 56c20-14 48-14 68 0-22-5-46-5-68 0z"/>', extra: '<path d="M92 182h16l-4 12 8 46H88l8-46z" fill="#24406e"/>' },
    girl: { skin: '#c98a5e', dark: '#a86c43', top: '#f2b822', top2: '#cf9510', back: '<path d="M38 190c-8-70-6-150 62-150s70 80 62 150c-12 8-28 6-34-6H72c-6 12-22 14-34 6z"/>', hair: '#231a1c', front: '<path d="M50 102c-2-36 20-56 50-56s52 20 50 56c-8-22-22-34-40-38-14 16-38 26-60 38z"/>', extra: '<path d="M44 104c0-40 24-66 56-66s56 26 56 66" fill="none" stroke="#f4f1e8" stroke-width="8"/><rect x="34" y="98" width="18" height="32" rx="8" fill="#e2342d"/><rect x="148" y="98" width="18" height="32" rx="8" fill="#b4221c"/>' },
    chef: { skin: '#f1b48d', dark: '#d58f66', top: '#fff', top2: '#dde2e8', back: '', hair: '#f7f7f4', front: '<path d="M52 84h96v-18H52z" fill="#e3e6ea"/><path d="M52 68c-22-6-18-38 8-36 6-24 34-28 42-12 14-16 42-6 40 14 24 0 26 30 6 34z"/>', extra: '<path d="M74 180l26 18 26-18v18l-26-10-26 10z" fill="#e2342d"/><path d="M76 146c8-10 18-8 24-2 6-6 16-8 24 2-8 4-18 4-24 0-6 4-16 4-24 0z" fill="#3a2a22"/><g fill="#b9c0c9"><circle cx="90" cy="216" r="4"/><circle cx="110" cy="216" r="4"/></g>' },
};
function person(kind, mood = 'smug') {
  const P = PEOPLE[kind];
  const face = { smug: ['M66 97q12-7 24-2M110 95q12-5 24 2', 'M86 150q14 9 28 0'], annoyed: ['M66 93l24 8M134 93l-24 8', 'M86 154q14-8 28 0'], happy: ['M66 95q12-6 24 0M110 95q12-6 24 0', 'M82 146q18 18 36 0'] }[mood];
  return `<svg viewBox="0 0 200 240" aria-hidden="true"><g fill="${P.hair}">${P.back}</g>
    <path d="M18 240c0-42 32-62 82-62s82 20 82 62z" fill="${P.top}"/><path d="M146 188c22 8 36 26 36 52h-32z" fill="${P.top2}"/>
    <path d="M82 150h36v32c-8 10-28 10-36 0z" fill="${P.dark}"/><ellipse cx="50" cy="114" rx="9" ry="14" fill="${P.skin}"/><ellipse cx="150" cy="114" rx="9" ry="14" fill="${P.dark}"/>
    <path d="M52 92c0-30 20-44 48-44s48 14 48 44v26c0 32-22 52-48 52s-48-20-48-52z" fill="${P.skin}"/><path d="M128 56c14 8 20 20 20 36v26c0 32-22 52-48 52 26-16 34-56 28-114z" fill="${P.dark}"/>
    <g fill="${P.hair}">${P.front}</g><g fill="#2a2320"><circle cx="79" cy="112" r="5.5"/><circle cx="121" cy="112" r="5.5"/></g>
    <path d="${face[0]}" fill="none" stroke="#3b2b24" stroke-width="5" stroke-linecap="round"/><path d="M100 114q-8 16 3 18" fill="none" stroke="#7a4a30" stroke-width="4" stroke-linecap="round"/>
    <path d="${face[1]}" fill="none" stroke="#6b2d1c" stroke-width="5" stroke-linecap="round"/>${P.extra}</svg>`;
}
// מדף סופר לרקע
const shelfRow = (y, seed) => { const c = ['#e2342d', '#ffcb2e', '#3f8fc9', '#f7f3e6', '#ee7f31', '#7a3f8f', '#4ca352']; let s = '', x = 6, i = seed;
  while (x < 780) { const w = 26 + (i * 17) % 30, h = 42 + (i * 23) % 34; s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="4" fill="${c[i % 7]}"/><rect x="${x + 5}" y="${y - h * .62}" width="${w - 10}" height="${h * .28}" rx="2" fill="#fff" opacity=".75"/>`; x += w + 5; i++; }
  return s + `<rect x="0" y="${y}" width="800" height="10" fill="#f4f1e8"/><rect x="0" y="${y + 10}" width="800" height="6" fill="#000" opacity=".16"/>`; };
