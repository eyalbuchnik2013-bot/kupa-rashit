// הקופה הראשית: חמש האפליקציות, הסכום הכולל ופתיחת משחק
{
  const ART = {
    revenge: `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M30 112h140l-8 12H38z" fill="#7d0d33"/><path d="M36 92h128l-14 24H50z" fill="#d9974f"/><path d="M136 92h28l-14 24h-22z" fill="#b87636"/><path d="M34 92c-6-18 12-26 22-24 0-18 22-26 34-16 8-18 36-16 40 2 16-6 28 6 22 18 14 0 20 12 14 20z" fill="#fff"/><path d="M130 54c16-6 28 6 22 18 14 0 20 12 14 20h-34c8-12 8-26-2-38z" fill="#eadfe4"/><circle cx="98" cy="34" r="13" fill="#e2342d"/><path d="M98 22q4-14 18-16" stroke="#2c5a2f" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="94" cy="30" r="4" fill="#ffb0a8"/></svg>`,
    kupait: `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M66 44l16-28h44l14 28v80H66z" fill="#fff"/><path d="M116 44h24v80h-24z" fill="#d6dde6"/><path d="M82 16h44l14 28h-24l-8-16H76z" fill="#3f8fc9"/><path d="M66 62h74v22H66z" fill="#3f8fc9"/><text x="93" y="80" text-anchor="middle" font-family="Secular One, sans-serif" font-size="19" fill="#fff">חלב</text><path d="M74 96h30v18H74z" fill="#1d2430"/><path d="M78 96v18M84 96v18M91 96v18M97 96v18" stroke="#fff" stroke-width="2.5"/><path d="M14 105h172" stroke="#e2342d" stroke-width="5" stroke-linecap="round"/><path d="M14 105h172" stroke="#ffd6d2" stroke-width="1.5"/></svg>`,
    jaja: `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M92 104h16v22H92z" fill="#8a5a2c"/><path d="M40 8h120a10 10 0 0 1 10 10v84a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V18A10 10 0 0 1 40 8z" fill="#fff05a"/><path d="M100 64L30 30V18a10 10 0 0 1 10-10h22zM100 64L96 8h34zM100 64l70-40v34zM100 64l70 26v12a6 6 0 0 1-6 6h-22zM100 64l12 44H74zM100 64l-70 30V66z" fill="#f1e02a"/><text x="100" y="44" text-anchor="middle" font-family="Secular One, sans-serif" font-size="26" fill="#173f3b">דוגמיות</text><text x="156" y="88" text-anchor="start" direction="rtl" font-family="Secular One, sans-serif" font-size="42" fill="#173f3b">חינ</text><path d="M62 50l7 9 11-4 1 11 12 2-5 10 9 8-10 5 2 11-12-1-5 10-10-6-10 6-5-10-12 1 2-11-10-5 9-8-5-10 12-2 1-11 11 4z" fill="#e0218a"/><text x="62" y="86" text-anchor="middle" font-family="Secular One, sans-serif" font-size="17" fill="#fff">וואו!</text></svg>`,
    tokef: `<svg viewBox="0 0 200 130" aria-hidden="true"><path d="M20 116h160v9H20z" fill="#f4f1e8"/><g transform="translate(18 28) scale(.9)">${GOODS.cheese[1]}</g><g transform="translate(94 12) scale(1.06)">${GOODS.milk[1]}</g><g transform="rotate(-9 146 84)"><rect x="108" y="66" width="82" height="36" rx="8" fill="#fff" stroke="#e2342d" stroke-width="5"/><text x="149" y="93" text-anchor="middle" font-family="Secular One, sans-serif" font-size="25" fill="#e2342d">2.5</text></g></svg>`,
    hatref: amnon('furious').replace('viewBox="0 0 200 240"', 'viewBox="-10 20 220 160"'),
  };
  const GAMES = [
    { id: 'revenge', name: "ריבנג' פור יו", c: '#b3164b' },
    { id: 'kupait', name: 'קופאית 2000', file: 'kupait-2000.html?v=9fb78dc7', c: '#d9600f' },
    { id: 'jaja', name: "ג'עג'ע את האמנון", file: 'jaja.html?v=9fb78dc7', rec: 'jaja2', c: '#14719e' },
    { id: 'hatref', name: 'הטרף את האמנון', file: 'hatref.html?v=9fb78dc7', rec: 'hatref2', c: '#7a3f8f' },
    { id: 'tokef', name: 'פג תוקף!', file: 'tokef.html?v=9fb78dc7', c: '#1f6b45' },
  ];
  // השיא של קופאית 2000 נשמר במשחק עצמו תחת שם אחר. ל"הטרף" ולג'עג'ע יש שם שיא חדש (rec), כי הניקוד במשחקים הישנים היה אחר
  const record = {};
  const readBest = id => { let v = best(id); if (id === 'kupait') v = Math.max(v, +store.get('kupait2000_high') || 0); return Math.max(v, record[id] || 0); };
  const tag = v => v ? 'שיא ' + fmt(v) : 'חדש על המסוע';
  const card = g => `<a class="game" href="#${g.id}" style="--c:${g.c}">${ART[g.id]}<strong>${g.name}</strong><span id="tag-${g.id}"></span></a>`;
  $('belts').innerHTML = [GAMES.slice(1, 3), GAMES.slice(3), GAMES.slice(0, 1)].map(b => `<div class="belt">${b.map(card).join('')}</div>`).join('');
  $('shelves').innerHTML = shelfRow(110, 2) + shelfRow(210, 5) + shelfRow(310, 1);
  $('who').innerHTML = amnon('smug').replace('<svg ', '<svg x="405" y="150" width="200" height="240" ');
  $('keys').innerHTML = [0, 1, 2].map(r => [0, 1, 2, 3, 4].map(k => `<rect x="${184 + k * 30 - r * 2}" y="${266 + r * 21}" width="22" height="14" rx="3" fill="${k === 4 ? (r ? '#ffcb2e' : '#e2342d') : '#f4f1e8'}"/>`).join('')).join('');

  const refresh = () => { let sum = 0; for (const g of GAMES) if (g.file) { const v = readBest(g.rec || g.id); sum += v; $('tag-' + g.id).textContent = tag(v); } $('total').textContent = fmt(sum); Club.strip(); };
  let open = null;
  const route = () => {
    const h = location.hash.slice(1), rev = /^revenge(-|$)/.test(h); // revenge-<id> פותח נקמה אחת
    const g = GAMES.find(g => g.id === (rev ? 'revenge' : h)) || null;
    if (rev) Revenge.show(h.slice(8));
    if (g === open) return;
    open = g;
    $('player').hidden = !g; $('home').inert = !!g;
    // מסגרת חדשה לכל משחק, כדי שכפתור "אחורה" יחזור ישר לקופה
    $('frame')?.remove();
    $('name').textContent = g ? g.name : '';
    $('rev').hidden = !rev;
    if (!g) refresh();
    if (!g?.file) return;
    const f = document.createElement('iframe');
    f.id = 'frame'; f.title = g.name; f.allow = 'autoplay'; f.src = g.file;
    f.addEventListener('load', () => f.focus());
    $('player').append(f);
  };
  $('belts').addEventListener('click', e => { if (e.target.closest('a')) { audioOn(); snd.scan(); } });
  $('back').addEventListener('click', e => { e.preventDefault(); location.hash = ''; });
  addEventListener('hashchange', route);
  addEventListener('message', e => {
    if (!$('frame') || e.source !== $('frame').contentWindow) return;
    const id = e.data?.kupa, v = e.data?.best;
    if (!GAMES.some(g => g.file && (g.rec || g.id) === id) || !Number.isFinite(v)) return;
    record[id] = Math.max(record[id] || 0, v);
    if (v > best(id)) store.set('kupa_' + id, v);
    refresh();
  });
  muteButton($('mute'));
  Revenge.start(txt => { $('tag-revenge').textContent = txt; });
  refresh(); route(); Club.start();
}
