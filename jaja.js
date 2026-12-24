// ג'עג'ע את האמנון: טוש, בריסטול וקמצן. כותבים מילה שמתחילה כמו מה שהקמצן מחפש, ומסתירים את הסוף במדבקה.
{
  /* ---------- שלבים ---------- */
  // d = [קושי בשלב הראשון של האזור, קושי באחרון]
  const WORLDS = [
    { name: 'הכניסה לסופר', band: '#14719e', wall: '#cfe6f0', d: [1, 6] },
    { name: 'מדף הממתקים', band: '#b5367a', wall: '#ffd9e8', d: [4, 9] },
    { name: 'מחלקת הבית', band: '#3b8438', wall: '#d8e6b4', d: [6, 10.5] },
    { name: 'בגדים וחופשות', band: '#3f3880', wall: '#c9c6ea', d: [7.5, 11.5] },
    { name: 'ערב חג', band: '#a3234a', wall: '#ffc9bb', d: [9, 12.5] },
  ];
  const PER = 10, STAGES = WORLDS.length * PER;
  // sec = שניות לכל שלט, near = כמה מילים דומות, truth = סיכוי שאחת המילים היא האמת, slide = כמה מהר המדבקה זזה (אלפיות)
  const base = d => ({ d, sec: 21 - d, n: 3 + Math.floor(d / 4), near: d < 3 ? 0 : d < 7 ? 1 : 2, truth: 0, slide: 0, peek: false, night: false, mix: false, wall: WORLDS[0].wall });
  const slideStep = d => Math.max(330, 640 - 24 * d);
  function stageLevel(k) {
    const w = Math.floor((k - 1) / PER), i = (k - 1) % PER, W = WORLDS[w], L = base(W.d[0] + (W.d[1] - W.d[0]) * i / (PER - 1)), fest = w === 4;
    Object.assign(L, { w, boss: i === PER - 1, wall: W.wall, truth: k >= 5 ? .35 : 0, slide: w === 1 || fest && i % 2 === 0 || k === STAGES ? slideStep(L.d) : 0, peek: w === 2 || fest && i % 2 === 1, night: w === 3 || fest && i % 3 === 2, mix: fest });
    if (L.boss) L.n += 2;
    if (L.slide) L.sec += 2;
    L.sec = Math.round(L.sec); return L;
  }
  function endlessLevel(n) { // בלי סוף: כל שלט קצר יותר מהקודם, ובכל פעם הפתעה אחת
    const L = base(1 + n / 3), t = pick(['', '', ...(n >= 4 ? ['slide'] : []), ...(n >= 8 ? ['peek'] : []), ...(n >= 12 ? ['night', 'slide'] : [])]);
    return Object.assign(L, { sec: Math.round((3 + 16 * Math.exp(-n / 18)) * 10) / 10 + (t === 'slide' ? 1.5 : 0), truth: n >= 3 ? .35 : 0, slide: t === 'slide' ? slideStep(Math.min(13, L.d)) : 0, peek: t === 'peek', night: t === 'night', mix: n >= 6, wall: WORLDS[Math.floor(n / 4) % WORLDS.length].wall });
  }
  const mini = (a, b = 'רק היום!') => `<span class="mini">${a}<em>${b}</em></span>`;
  // מה חדש בשלב: [משפט, ציור]
  const NEWS = {
    1: ['לכתוב על השלט מילה שמתחילה כמו מה שאמנון מחפש, ולהסתיר את הסוף במדבקה.', mini('חינ')],
    5: ['חדש: לפעמים אחת המילים היא האמת! לא לכתוב אותה, אחרת אמנון באמת יקבל.', '<span class="mini">חינם</span><b>✕</b>'],
    10: ['אמנון מביא עגלה ענקית. הפעם צריך יותר שלטים.', amnon('smug')],
    11: ['חדש: המדבקה זזה לבד! לוחצים בדיוק כשהיא במקום.', mini('פיצ', '⇄')],
    20: ['אמנון בא לסוף שבוע של טעימות.', amnon('smug')],
    21: ['חדש: אמנון מציץ! כשהוא מסתכל, לא נוגעים בכלום.', amnon('annoyed')],
    30: ['אמנון מחפש סלון שלם בחינם.', amnon('smug')],
    31: ['החשמל נופל מדי פעם. כדאי לזכור איפה המילה הנכונה!', sprite(JUNK.spider)],
    40: ['אמנון יוצא לחופשה, על חשבון הסופר.', amnon('smug')],
    41: ['חדש: זה יכול להיות כל קמצן! גם השף, המנהל והסדרן רוצים מתנות.', ['chef', 'boss', 'worker'].map(p => person(p, 'happy')).join('')],
    50: ['השלב האחרון! כל הסופר בא לראות את הפרצוף של אמנון.', amnon('furious')],
  };

  let S = null; // המשחק הנוכחי

  /* ---------- ציורים ---------- */
  const MISERS = { amnon: 'אמנון', guy: 'הממהר', boss: 'המנהל', chef: 'השף', worker: 'הסדרן' };
  const STEAM = '<g fill="#fff"><circle cx="22" cy="92" r="11"/><circle cx="10" cy="76" r="8"/><circle cx="178" cy="92" r="11"/><circle cx="190" cy="76" r="8"/></g>';
  const LEGS = '<path d="M38 225h124l-8 152h-42l-12-112-12 112H46z" fill="#5c5546"/><path d="M110 225h52l-8 152h-42l-8-78z" fill="#474136"/><path d="M42 372h48v22H34c-5-12 0-18 8-22zM110 372h48c8 4 13 10 8 22h-56z" fill="#2a2320"/>';
  const grin = s => s.replace(/<path d="M88 155q16 7 28-4"[^>]*>/, '<path d="M76 148q24 32 48 0z" fill="#6b2d1c"/><path d="M80 150h40l-4 6H84z" fill="#fff"/>');
  function face(who, mood) { // mood: calm | joy | look | rage
    let s = who === 'amnon' ? outfit(amnon({ calm: 'smug', joy: 'smug', look: 'annoyed', rage: 'furious' }[mood]), S?.n || 0) : person(who, { calm: 'smug', joy: 'happy', look: 'annoyed', rage: 'annoyed' }[mood]);
    if (who === 'amnon' && mood === 'joy') s = grin(s); else if (who !== 'amnon' && mood === 'rage') s = s.replace('</svg>', STEAM + '</svg>');
    return s.replace('0 0 200 240', '0 0 200 400').replace('aria-hidden="true">', 'aria-hidden="true">' + LEGS);
  }
  const laughing = person('kochava', 'happy').replace(/<path d="M84 150q8-6[^>]*>/, '<path d="M76 142q24-8 48 0 0 30-24 30t-24-30z" fill="#b3224e"/><path d="M82 146q18-5 36 0l-2 8H84z" fill="#fff"/><path d="M88 163q12-8 24 0-4 6-12 6t-12-6z" fill="#e0607f"/>');
  const STICKERS = ['רק היום!', 'וואו!', 'שווה!', 'כדאי!', 'חדש!', 'איזה כיף!'];

  const { showMap, card, won, mushrooms, endRun, open: begin, gift, giftText } = Arcade({
    id: 'sign', title: 'ג\'עג\'ע את האמנון', endless: 'עוד שלט ועוד שלט, עד שמפסידים.', unit: 'שלטים', worlds: WORLDS, per: PER, start: 'יאללה לג\'עג\'ע!',
    ready: k => ready(k), leave: () => { S = null; },
    rivals: [['כוכבה', 92000, 62, 'kochava'], ['השף', 75000, 49, 'chef'], ['סבתא', 60000, 38, 'savta'], ['האוזניות', 48000, 29, 'girl'], ["הקפוצ'ון", 37000, 22, 'teen'], ['המנהל', 28000, 16, 'boss'],
      ['הגברת', 20000, 11, 'lady'], ['הסדרן', 13000, 7, 'worker'], ['הממהר', 7500, 4, 'guy'], ['הפטרייה', 3500, 2, 'mushroom']],
    rules: [
      ['want', '<span>חינם</span>' + amnon('smug'), 'הקמצן', 'אמנון חולם על דברים בחינם. בבועה כתוב מה הוא מחפש, והוא כבר בדרך לשלט!'],
      ['words', '<div><b>חולצה</b><b class="ok">חינה</b><b>גבס</b></div>', 'טוש ובריסטול', 'בוחרים מילה שמתחילה באותן אותיות. אמנון מחפש חינם? כותבים חינה!'],
      ['cover', `<span class="mini">חינ<i>ה</i></span>${mini('חינ')}`, 'מדבקה', 'לוחצים על האות הראשונה שלא מתאימה, והמדבקה מסתירה אותה ואת כל מה שאחריה.'],
      ['walk', ['calm', 'calm', 'joy'].map(m => face('amnon', m)).join(''), 'הוא מתקרב', 'השלט צריך להיות מוכן לפני שהזמן נגמר. ככל שמהירים יותר, מקבלים יותר נקודות.'],
      ['boom', SPLAT + person('chef', 'annoyed') + MUSHROOM, 'טעית? פטריות!', 'יש רק חיים אחד. אם אמנון לא נפל בפח, התור זורק עליך פטריות ואתה חוזר למסלול השלבים.'],
    ],
  });

  /* ---------- מתחילים ---------- */
  function ready(k) { // k = מספר שלב, או 0 לבלי סוף
    audioOn(); setup(k); $('map').hidden = true; $('play').hidden = false; paint();
    const news = NEWS[k], L = S.L, world = k && WORLDS[L.w];
    card(`${k ? `<small class="zone" style="background:${world.band}">${world.name}</small>` : ''}<h1>${k ? 'שלב ' + k : 'בלי סוף'}</h1>${news ? `<div class="art">${news[1]}</div>` : ''}<p>${news ? news[0] : k ? 'לעבוד על אמנון עם כל השלטים, לפני שנגמר הזמן.' : 'כל שלט מהיר יותר מהקודם. כמה פעמים אמנון ייפול בפח?'}</p>`
      + `<div class="ban">${k ? `${L.n} שלטים, ${L.sec} שניות לכל שלט` : 'טעות אחת ונגמר'}</div>${k ? '<p>טעות אחת ונגמר.</p>' : ''}${giftText(k, L.extra).replace('שניות', 'שניות לשלט')}`,
      [['להוציא את הטוש', () => { audioOn(); $('card').hidden = true; run(); }], ['חזרה למסלול', () => showMap()]]);
  }
  // איזה שלטים כבר ראית, מהישן לחדש. קודם באים שלטים שלא ראית הרבה זמן
  const FINAL = SIGNS[4][SIGNS[4].length - 1]; // השלט האחרון במשחק
  let seen = []; try { seen = (JSON.parse(store.get('sign_seen')) || []).map(String).slice(-200); } catch {}
  const age = s => seen.indexOf(real(s)), twin = (a, b) => a[0] === b[0] || a[1] === b[1]; // twin = אותו חלום או אותה שורה ראשונה
  function saw(s) { seen = [...seen.filter(w => w !== real(s)), real(s)]; store.set('sign_seen', JSON.stringify(seen)); }
  function dealStage(k, L) { // אין שני שלטים דומים באותו שלב
    const zone = SIGNS[L.w], i = (k - 1) % PER, list = [zone[i]], last = k === STAGES ? FINAL : null;
    const soon = s => { const j = zone.indexOf(s); return j > i && j < PER; }; // השלט הראשון של שלב שעוד לא הגיע
    const rest = shuffle(zone.filter(s => s !== zone[i] && s !== FINAL)).sort((a, b) => soon(a) - soon(b) || age(a) - age(b));
    for (const s of rest) if (list.length < L.n - !!last && ![...list, last].some(o => o && twin(o, s))) list.push(s);
    return [list[0], ...shuffle(list.slice(1)), ...(last ? [last] : [])];
  }
  function dealEndless() { // כל השלטים, ושלטים דומים רחוקים זה מזה
    const fresh = s => age(s) >= 0 && age(s) >= seen.length - 40, left = shuffle(SIGNS.flat()).sort((a, b) => fresh(a) - fresh(b)), list = [];
    while (left.length) { const near = list.slice(-12), i = left.findIndex(s => !near.some(o => twin(o, s))); list.push(...left.splice(Math.max(0, i), 1)); }
    return list;
  }
  function setup(k) {
    const L = k ? stageLevel(k) : endlessLevel(0), list = k ? dealStage(k, L) : dealEndless(), sec = L.sec;
    if (k) L.sec = Math.round(sec * gift(k)); L.extra = L.sec - sec;
    S = { k, L, list, shown: k ? list.map(real) : [], n: 0, score: 0, parts: 0, time: L.sec, who: 'amnon', sign: list[0], phase: 'wait', t: 0 };
    $('countName').textContent = k ? 'שלט' : 'שלטים'; $('lives').className = ''; $('dark').style.opacity = 0; $('reply').className = '';
    document.querySelectorAll('.shot').forEach(e => e.remove()); $('play').className = 'idle'; night(false); scene('');
    $('kface').innerHTML = person('kochava', 'smug').replace('0 0 200 240', '28 34 144 144'); $('ask').textContent = ''; $('event').textContent = ''; $('choices').innerHTML = '';
    $('say').className = 'dream'; $('say').textContent = '...'; poster(); backdrop(); $('am').innerHTML = face('amnon', 'calm'); place(0);
  }
  function backdrop() { const i = S.k || Math.floor(S.n / 4) + 1; $('play').style.setProperty('--wall', S.L.wall); $('shelf').innerHTML = shelfRow(110, i + 2) + shelfRow(210, i + 6) + shelfRow(310, i + 1) + shelfRow(410, i + 4); }
  function run() {
    const me = S; let last = performance.now(); next();
    const loop = now => { if (me !== S || S.phase === 'end') return; tick(Math.min(.05, Math.max(0, (now - last) / 1000))); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  /* ---------- הסצנה ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function restart(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
  function say(html, dream) { const e = $('say'); e.className = dream ? 'dream' : ''; e.innerHTML = `<span>${html}</span>`; restart(e, 'pop'); }
  function scene(c) { const e = $('scene'); e.className = ''; void e.offsetWidth; if (c) e.className = c; }
  function night(on) { if (S) S.dark = on; $('night').className = on ? 'on' : ''; }
  // p: 0 = רחוק בסוף המעבר, 1 = ממש ליד השלט
  function place(p) {
    const W0 = $('scene').clientWidth, W = Math.min(W0, 680), H = $('scene').clientHeight, wide = Math.min(W * .47, H * .62, 300), s = .26 + .74 * p * p, x = (W0 - W) / 2 + W * (.27 - .03 * p), feet = H * (.86 + .14 * p) + wide * .8 * p * p;
    $('fig').style.width = wide + 'px'; $('fig').style.transform = `translate(${x - wide / 2}px,${feet - wide * 2}px) scale(${s})`;
    S.p = p; S.wide = wide;
  }
  // המילה מחולקת לאריחים: כל אות בנפרד, ומילה שנייה ביחד
  const tiles = w => { const [a, ...b] = w.split(' '); return [...a, ...(b.length ? [' ' + b.join(' ')] : [])]; };
  const ltr = w => /^\d/.test(w);
  function poster(word = '', write = false) {
    $('sticker').hidden = true; $('sticker').className = ''; $('arm').hidden = true;
    $('line').textContent = S.sign[1]; const e = $('word'); e.className = word ? (write ? 'write' : '') : 'blank'; e.dir = ltr(word) ? 'ltr' : 'rtl'; e.style.fontSize = '';
    e.replaceChildren(...(word ? tiles(word) : []).map((c, i) => { const s = document.createElement('span'); s.textContent = c; s.style.animationDelay = i * 55 + 'ms'; return s; }));
    for (const [p, max] of [['line', 0], ['word', 64]]) { // מקטינים עד שזה נכנס בשורה אחת
      const el = $(p); el.style.fontSize = ''; const room = $('poster').clientWidth - 22, size = max ? Math.min(max, $('poster').clientHeight * .3) : parseFloat(getComputedStyle(el).fontSize); el.style.fontSize = size + 'px';
      if (el.scrollWidth > room || el.offsetWidth > room) el.style.fontSize = size * room / Math.max(el.scrollWidth, el.offsetWidth) + 'px';
    }
  }
  function stick(i) { // המדבקה מסתירה מהאריח i ועד הסוף
    const all = [...$('word').children], a = all[i], b = all[all.length - 1], left = Math.min(a.offsetLeft, b.offsetLeft), right = Math.max(a.offsetLeft + a.offsetWidth, b.offsetLeft + b.offsetWidth), e = $('sticker'), W = Math.max(74, (right - left) * 1.16 + 14), H = Math.max(62, $('word').offsetHeight * 1.18);
    const x = ltr(S.word) ? left : right - W, text = S.tag = pick(STICKERS.filter(t => t !== S.tag));
    Object.assign(e.style, { width: W + 'px', height: H + 'px', left: x + 'px', top: $('word').offsetTop + $('word').offsetHeight / 2 - H / 2 + 'px', fontSize: Math.min(25, W / 4.4) + 'px' });
    e.innerHTML = text.replace(' ', W > 130 ? ' ' : '<br>'); e.className = 'slap'; e.hidden = false; tone(150, .12, 'square', .2, 60);
  }
  function grab() { // היד של הקמצן על המדבקה
    const R = $('scene').getBoundingClientRect(), s = $('sticker').getBoundingClientRect(), f = $('fig').getBoundingClientRect(), x0 = f.left - R.left + f.width * .78, y0 = R.height * .93, x1 = s.left - R.left + s.width * .45, y1 = s.top - R.top + s.height * .6, P = PEOPLE[S.who], e = $('arm');
    e.style.cssText = `left:${x0}px;top:${y0}px;width:${Math.max(30, Math.hypot(x1 - x0, y1 - y0))}px;transform:rotate(${Math.atan2(y1 - y0, x1 - x0)}rad);--sleeve:${P ? P.top2 : '#5580a8'};--skin:${P ? P.skin : '#f3bd94'}`;
    e.hidden = false; restart(e, 'grab');
  }

  /* ---------- שלט חדש ---------- */
  const shared = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++; return i; };
  const real = s => s[2].replace('|', '');
  function words(sign, L) { // המילה הנכונה ועוד שתיים
    const [bait] = sign, good = real(sign), pool = ltr(bait) ? ['500', '2+3=5', '99', '7000', '12'] : shuffle([...(L.w === undefined ? [] : SIGNS[L.w]), ...SIGNS.flat()].map(real)).filter(w => !ltr(w)), no = new Set([good]);
    const old = new Set(S.k ? S.shown : S.shown.slice(-30)), fresh = shuffle(pool).sort((a, b) => old.has(a) - old.has(b)); // קודם מילים שעוד לא היו בשלב
    const take = (ok, isNew) => { const w = fresh.find(w => !no.has(w) && !(isNew && old.has(w)) && ok(shared(w, bait))); if (w) no.add(w); return w; };
    const bad = [];
    if (Math.random() < L.truth) { bad.push(bait); no.add(bait); }
    while (bad.length < 2) bad.push((bad.length < L.near && take(n => n === 1, true)) || take(n => n === 0) || take(n => n < 2));
    S.shown.push(good, ...bad); return shuffle([good, ...bad]);
  }
  function next() {
    const L = S.L; S.sign = S.list[S.n % S.list.length]; saw(S.sign); S.who = L.mix && S.n !== L.n - 1 && Math.random() < .5 ? pick(['guy', 'boss', 'chef', 'worker']) : 'amnon';
    S.time = L.sec; S.beep = 0; S.hint = S.k > 0 && S.k < 3; S.word = ''; poster(); $('fig').className = ''; $('am').innerHTML = face(S.who, 'calm'); place(0); scene('walk');
    say(`<small>${MISERS[S.who]} חולם על:</small><big dir="${ltr(S.sign[0]) ? 'ltr' : 'rtl'}">${S.sign[0]}${/^\d+$/.test(S.sign[0]) ? ' ₪' : ''}</big>`, true); snd.scan();
    $('reply').className = ''; $('ask').textContent = 'איזו מילה מתחילה אותו דבר?';
    $('choices').replaceChildren(...words(S.sign, L).map(w => {
      const b = document.createElement('button'); b.className = 'pick' + (w.length > 7 ? ' long' : ''); b.textContent = w; b.word = w; b.good = w === real(S.sign); if (ltr(w)) b.dir = 'ltr'; return b;
    }));
    phase('pick');
  }
  function phase(name) { // pick = בוחרים מילה, stick = מדביקים
    Object.assign(S, { phase: name, t: 0, lock: .25, darkAt: rand(1.6, 2.8), lookAt: S.lookAt > 1 && name === 'stick' ? S.lookAt : rand(1.8, 3.6), eye: '' });
    $('play').className = ''; $('event').textContent = ''; if (S.key) $('choices').querySelector('button')?.focus();
  }
  async function choose(el, key) {
    const me = S; if (!me || me.lock > 0 || me.eye === 'grace') return; me.key = key;
    if (me.eye === 'look') return lose('peek');
    if (me.phase === 'pick') {
      me.phase = 'write'; me.word = el.word; night(false); el.classList.add('said'); $('play').className = 'idle'; poster(el.word, true);
      for (let i = 0; i < tiles(el.word).length; i++) tone(rand(1500, 2300), .05, 'triangle', .07, 1200, i * .055);
      await wait(330 + 55 * tiles(el.word).length); if (me !== S) return;
      if (!el.good) return lose(el.word === me.sign[0] ? 'truth' : 'word');
      return cover();
    }
    if (me.phase === 'stick') {
      const i = me.L.slide ? (me.was === me.fit && me.since < .13 ? me.was : me.pos) : el.i;
      me.phase = 'act'; night(false); $('play').className = 'idle'; $('event').textContent = ''; paintCover(i); stick(i);
      await wait(380); if (me !== S) return;
      return i === me.fit ? prank() : lose(i > me.fit ? 'few' : 'many', i);
    }
  }
  function cover() { // בוחרים מה להסתיר
    const me = S, T = tiles(me.word), bait = me.sign[0]; me.fit = me.sign[2].split('|')[0].length; me.tiles = T.length; me.pos = T.length - 1; me.was = -1; me.since = 9;
    $('ask').textContent = me.L.slide ? 'ללחוץ כשהמדבקה במקום!' : 'מאיזו אות להסתיר?';
    const box = document.createElement(me.L.slide ? 'button' : 'div'); box.className = (me.L.slide ? 'slapper ' : '') + 'tiles'; if (ltr(me.word)) box.dir = 'ltr';
    if (me.L.slide) box.setAttribute('aria-label', 'להדביק');
    box.append(...T.map((c, i) => { const b = document.createElement(me.L.slide ? 'span' : 'button'); b.className = 'tile' + (c[0] === ' ' ? ' word' : '') + (me.hint && i < me.fit ? ' same' : ''); b.textContent = c.trim(); b.i = i; b.good = i === me.fit; return b; }));
    $('choices').replaceChildren(box); phase('stick'); if (me.L.slide) paintCover(me.pos);
  }
  function paintCover(i) { $('choices').querySelectorAll('.tile').forEach((e, j) => e.classList.toggle('cov', j >= i)); }

  /* ---------- השעון ---------- */
  function tick(dt) {
    const L = S.L;
    if (S.phase === 'pick' || S.phase === 'stick') {
      S.lock -= dt;
      if (L.peek) { // אמנון מציץ: קודם סימן, ואז אסור לגעת
        S.lookAt -= dt;
        if (S.lookAt <= 0) {
          if (S.eye === '') { S.eye = 'warn'; S.lookAt = .75; $('event').textContent = 'הא?'; scene('warn'); tone(700, .07, 'sine', .09); }
          else if (S.eye === 'warn') { S.eye = 'grace'; S.lookAt = .25; $('event').textContent = ''; $('reply').className = 'freeze'; scene('look'); $('am').innerHTML = face(S.who, 'look'); tone(240, .2, 'sawtooth', .1, 200); }
          else if (S.eye === 'grace') { S.eye = 'look'; S.lookAt = rand(.9, 1.5); }
          else { S.eye = ''; S.lookAt = rand(2.4, 4); $('reply').className = ''; scene('walk'); $('am').innerHTML = face(S.who, 'calm'); }
        }
      }
      if (S.eye === 'grace' || S.eye === 'look') return paint(); // כשהוא מסתכל השעון עומד
      S.time -= dt; S.t += dt; S.since += dt;
      if (L.night && S.t > S.darkAt) { if (S.dark) { night(false); S.darkAt = S.t + rand(2.6, 4); } else { night(true); S.darkAt = S.t + 1.2; tone(90, .25, 'sawtooth', .08, 40); $('event').textContent = 'נפל החשמל!'; } }
      if (L.slide && S.phase === 'stick') { // הלוך וחזור על האותיות
        const span = S.tiles - 1, c = Math.floor(S.t * 1000 / L.slide) % Math.max(1, 2 * (span - 1)), pos = span - (c < span ? c : 2 * (span - 1) - c);
        if (pos !== S.pos) { S.was = S.pos; S.since = 0; S.pos = pos; paintCover(pos); tone(520, .03, 'square', .03); }
      }
      if (S.time <= 0) { S.time = 0; paint(); return lose('time'); }
      place(.82 * (1 - S.time / L.sec));
    }
    paint();
  }
  function paint() {
    const s = Math.ceil(S.time), hurry = S.time < 5;
    $('score').textContent = fmt(S.score); $('count').textContent = S.k ? `${Math.min(S.n + (S.phase !== 'laugh'), S.L.n)}/${S.L.n}` : S.n; $('secs').textContent = s;
    $('left').style.transform = `scaleX(${Math.min(1, S.time / S.L.sec)})`; $('clock').className = hurry ? 'hurry' : '';
    if (hurry && (S.phase === 'pick' || S.phase === 'stick') && s !== S.beep && s > 0) { S.beep = s; tone(880, .05, 'square', .05); }
  }

  /* ---------- הוא נפל בפח! ---------- */
  const ha = () => { for (let k = 0; k < 7; k++) tone(620 - (k % 2) * 110 - k * 14, .1, 'triangle', .13, 430, k * .13); };
  function crowd(mood, text) {
    const c = S.crowd ||= shuffle(['savta', 'lady', 'teen', 'girl']).slice(0, 2);
    $('choices').innerHTML = `<div class="crowd ${mood === 'happy' ? 'ha' : ''}"><i id="q1">${person(c[0], mood)}</i><i class="star">${mood === 'happy' ? laughing : person('kochava', 'annoyed')}</i><div>${text}</div><i id="q2">${person(c[1], mood)}</i></div>`;
  }
  async function prank() {
    const me = S, [bait, line] = me.sign, left = me.time / me.L.sec, pts = Math.round((1000 + 1000 * left) / 10) * 10;
    $('reply').className = ''; $('fig').className = 'near'; $('am').innerHTML = face(me.who, 'joy'); place(1); scene('joy'); say(`${line} <bdi>${bait}</bdi>?! בשבילי?!`); $('ask').textContent = 'הוא בא... לא לצחוק...';
    [523, 659, 784].forEach((f, i) => tone(f, .1, 'triangle', .12, f, i * .08));
    await wait(1050); if (me !== S) return;
    grab(); await wait(330); if (me !== S) return;
    $('sticker').className = 'off'; tone(900, .22, 'sawtooth', .1, 2600); [...$('word').children].forEach((e, i) => { if (i >= me.fit) e.classList.add('told'); });
    await wait(380); if (me !== S) return;
    $('arm').hidden = true; $('am').innerHTML = face(me.who, 'rage'); scene('rage'); say(`<bdi>${real(me.sign)}</bdi>?! ${me.sign[3]}`);
    me.score += pts; me.parts += left; me.n++; S.crowd = null; crowd('happy', 'חחחחח!'); $('ask').textContent = 'ג\'עג\'עת אותו!'; $('event').textContent = fmt(pts) + ' נקודות'; ha();
    $('score').textContent = fmt(me.score);
    me.phase = 'laugh'; await new Promise(r => { me.skip = r; setTimeout(r, 2500); setTimeout(() => { me.canSkip = true; }, 700); }); if (me !== S) return;
    me.canSkip = false; me.phase = 'wait';
    if (me.k && me.n >= me.L.n) return win();
    if (!me.k) { me.L = endlessLevel(me.n); if (me.n % 4 === 0) backdrop(); if (me.n % me.list.length === 0) me.list = dealEndless(); }
    next();
  }

  /* ---------- סוף ---------- */
  function win() {
    S.phase = 'end'; const k = S.k, part = S.parts / S.L.n, n = part > .5 ? 3 : part > .25 ? 2 : 1, top = saveBest('jaja2', S.score);
    won(k, n); snd.level();
    card(`<div class="art who">${amnon('furious')}</div><h1>${k === STAGES ? 'גמרת את כל המסלול!' : 'איזה ג\'עג\'ע!'}</h1><div class="big">${starText(n)}</div><div class="num">${fmt(S.score)}</div><p>${top ? 'שיא חדש! ' : ''}${S.L.n} שלטים, ואמנון נפל בכולם.</p>`,
      k === STAGES ? [['למסלול השלבים', () => showMap()]] : [['לשלב ' + (k + 1), () => ready(k + 1)], ['למסלול השלבים', () => showMap()]]);
  }
  function lose(why, i = 0) {
    const me = S, [bait] = me.sign, hid = me.sign[2].split('|')[1].trim(), seen = tiles(me.word).slice(0, i).join('').trim(), name = MISERS[me.who], q = t => `"<bdi>${t}</bdi>"`;
    const [text, reason] = {
      word: [`<bdi>${me.word}</bdi>?! לא צריך, תודה.`, `המילה ${q(me.word)} לא מתחילה כמו ${q(bait)}.`],
      truth: [`<bdi>${bait}</bdi>! באמת! תודה רבה!`, `כתבת את האמת, ו${name} באמת קיבל.`],
      few: [`${q(seen + '...')} זה לא <bdi>${bait}</bdi>!`, `המדבקה לא הסתירה מספיק. היה צריך להסתיר ${q(hid)}.`],
      many: [seen ? `${q(seen + '...')} מה זה?! לא הבנתי.` : 'מדבקה בלי שלט? מוזר.', `המדבקה הסתירה יותר מדי. היה צריך להסתיר רק ${q(hid)}.`],
      time: ['אין פה כלום? אז הלכתי.', 'הזמן נגמר, והשלט לא היה מוכן.'],
      peek: ['תפסתי אותך עם הטוש!', `נגעת בשלט בזמן ש${name} הציץ.`],
    }[why];
    S.phase = 'end'; S.eye = ''; $('lives').className = 'out'; night(false); $('event').textContent = ''; $('play').className = 'idle'; $('reply').className = ''; snd.over();
    $('fig').className = 'near'; $('am').innerHTML = face(me.who, why === 'truth' ? 'joy' : 'look'); place(1); scene(why === 'truth' ? 'joy' : ''); say(text); $('ask').textContent = 'אוי לא...'; S.crowd = null; crowd('annoyed', 'בוווו!');
    const finish = S.k ? null : endRun(S.score, S.n); saveBest('jaja2', S.score);
    const P = $('play').getBoundingClientRect(), from = ['q1', 'q2'].map(id => { const r = $(id).getBoundingClientRect(); return [r.left - P.left + r.width / 2, r.top - P.top + r.height * .4]; });
    setTimeout(() => { if (me === S) mushrooms($('play'), from, Math.min(P.width, 460), () => me === S, () => {
      if (me.k) return showMap([`חטפת פטריות בשלב ${me.k}`, reason], me.k);
      finish(`${reason} ${me.n === 0 ? 'אף שלט לא עבד' : me.n === 1 ? 'שלט אחד עבד' : me.n + ' שלטים עבדו'}`);
    }); }, 900);
  }

  /* ---------- חיבורים ---------- */
  const skip = () => { if (S?.phase === 'laugh' && S.canSkip) S.skip(); };
  $('choices').addEventListener('click', e => { const b = e.target.closest('button'); if (b) choose(b, e.detail === 0); });
  $('play').addEventListener('click', e => { if (!e.target.closest('#quit')) skip(); });
  addEventListener('keydown', e => { // המספרים = המילים או האותיות לפי הסדר, רווח = להדביק
    const n = /^Digit([1-9])$/.exec(e.code)?.[1]; if (!n && e.code !== 'Space' || e.repeat || !S || $('rules').open || $('board').open || !$('card').hidden) return;
    if (S.phase === 'laugh') return skip();
    const all = [...$('choices').querySelectorAll('button')], b = S.phase === 'stick' && S.L.slide ? all[0] : n ? all[n - 1] : null;
    if (b) { e.preventDefault(); choose(b, true); }
  });
  addEventListener('resize', () => { if (S && !$('play').hidden) place(S.p); });
  $('quit').addEventListener('click', () => showMap());
  begin();
}
