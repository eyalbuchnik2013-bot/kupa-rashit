// פג תוקף!: על המדף עומדים מוצרים עם תאריכים. זורקים את מה שעבר זמנו, לפני שהלקוח קונה אותו.
{
  /* ---------- שלבים ---------- */
  // d = [קושי בשלב הראשון של האזור, קושי באחרון]
  const WORLDS = [
    { name: 'מקרר החלב', band: '#14719e', wall: '#cfe6f0', d: [1, 6], goods: ['milk', 'cheese', 'eggs', 'grape', 'icecream', 'cola'] },
    { name: 'מדף השימורים', band: '#a8540c', wall: '#f3dcb8', d: [4, 8.5], goods: ['tuna', 'cereal', 'cola', 'six', 'grape', 'eggs'] },
    { name: 'המאפייה', band: '#7a4a1e', wall: '#f8e6c4', d: [5.5, 9.5], goods: ['bread', 'challah', 'pizza'] },
    { name: 'המקפיא', band: '#3f3880', wall: '#d3e4f4', d: [7, 11], goods: ['icecream', 'popsicle', 'pizza', 'tuna', 'cheese'] },
    { name: 'סוף העונה', band: '#a3234a', wall: '#ffc9bb', d: [8.5, 12.5], goods: ['milk', 'cheese', 'bread', 'tuna', 'popsicle', 'cereal', 'eggs', 'pizza', 'cola'] },
  ];
  const PER = 10, STAGES = WORLDS.length * PER;
  const NAMES = { milk: 'חלב', cheese: 'גבינה', eggs: 'ביצים', grape: 'מיץ ענבים', icecream: 'גלידה', cola: 'קולה', tuna: 'טונה', cereal: 'דגנים', six: 'מים', bread: 'לחם', challah: 'חלה', pizza: 'פיצה', popsicle: 'ארטיק', honey: 'דבש', soap: 'סבון', paper: 'נייר' };
  // items = כמה מוצרים, bad = כמה מהם פג תוקפם, sec = שניות למדף
  // today = יש מוצר שהתאריך שלו הוא היום, years = תאריך עם שנה, ever = מוצרים בלי תאריך, baked = "נאפה ב... טוב ל...", frost = כפור, swap = מוצרים מחליפים מקום
  const base = d => ({ d, items: 4 + Math.floor(d * .58), bad: d < 3 ? 1 : d < 7 ? 2 : 3, today: false, years: false, ever: false, baked: 0, frost: 0, swap: 0, wall: WORLDS[0].wall, goods: WORLDS[0].goods });
  const seconds = L => 4 + L.items * (2.1 - .085 * Math.min(13, L.d)) * (1 + L.baked * .35) + L.items * L.frost * .55 + (L.swap ? 1.5 : 0);
  function stageLevel(k) {
    const w = Math.floor((k - 1) / PER), i = (k - 1) % PER, W = WORLDS[w], L = base(W.d[0] + (W.d[1] - W.d[0]) * i / (PER - 1)), end = w === 4;
    Object.assign(L, { w, boss: i === PER - 1, wall: W.wall, goods: W.goods, n: 3 + Math.floor(L.d / 5), today: k >= 5, years: w === 1 || end && i % 3 === 0, ever: w === 1 || end && i % 3 === 0, baked: w === 2 ? (i < 2 ? .5 : .75) : end && i % 3 === 1 ? .4 : 0, frost: w === 3 ? .6 : end && i % 3 === 2 ? .5 : 0, swap: end ? 2.6 - i * .08 : 0 });
    if (L.boss) L.n++;
    L.sec = Math.round(seconds(L)); return L;
  }
  function endlessLevel(n) { // בלי סוף: כל מדף קצר יותר מהקודם, ובכל פעם הפתעה אחת
    const L = base(Math.min(13, 1 + n / 3)), t = pick(['', '', ...(n >= 4 ? ['years'] : []), ...(n >= 8 ? ['baked'] : []), ...(n >= 12 ? ['frost'] : []), ...(n >= 16 ? ['swap', 'swap'] : [])]), W = WORLDS[{ years: 1, baked: 2, frost: 3, swap: 4 }[t] || Math.floor(n / 4) % 2 * 4];
    Object.assign(L, { today: n >= 3, years: t === 'years', ever: t === 'years', baked: t === 'baked' ? .6 : 0, frost: t === 'frost' ? .6 : 0, swap: t === 'swap' ? 2.2 : 0, wall: W.wall, goods: W.goods });
    L.sec = Math.round(seconds(L) * (.28 + .72 * Math.exp(-n / 24)) * 10) / 10; return L;
  }
  const tag = (t, c = '') => `<span class="lab ${c}">${t}</span>`;
  const leaf = (t, s = '') => `<span class="leaf"><i>היום</i><b>${t}</b>${s}</span>`;
  // מה חדש בשלב: [משפט, ציור]
  const NEWS = {
    1: ['ללחוץ על כל מוצר שהתאריך שלו כבר עבר. התאריך של היום כתוב בלוח.', leaf('14.5') + tag('עד 2.5', 'x')],
    5: ['חדש: מוצר עם התאריך של היום. הוא עוד טוב! לא לזרוק אותו.', leaf('14.5') + tag('עד 14.5')],
    10: ['אמנון בא לעשות קנייה גדולה. הוא קורא כל תאריך.', amnon('smug')],
    11: ['חדש: תאריכים עם שנה. ומה שאין עליו תאריך, לא מתקלקל אף פעם!', sprite(GOODS.honey[1]) + tag('בלי תאריך')],
    20: ['אמנון מצא קופונים לשימורים.', amnon('smug')],
    21: ['חדש: כתוב מתי אפו, ולכמה ימים זה טוב. נאפה ב־10 וטוב 3 ימים? טוב עד ה־13, כולל.', tag('<small>נאפה 10.5</small>טוב 3 ימים')],
    30: ['אמנון רוצה חלה. טרייה!', amnon('annoyed')],
    31: ['חדש: כפור! לחיצה ראשונה מנקה אותו, ולחיצה שנייה זורקת.', `<span class="chill">${sprite(GOODS.popsicle[1])}</span><b>←</b>${sprite(GOODS.popsicle[1])}`],
    40: ['אמנון רוצה גלידה באמצע החורף.', amnon('smug')],
    41: ['חדש: מישהו מסדר מחדש את המדף! המוצרים מחליפים מקום.', sprite(GOODS.milk[1]) + '<b>⇄</b>' + sprite(GOODS.bread[1])],
    50: ['השלב האחרון! אמנון קונה את כל הסופר.', amnon('furious')],
  };
  const FRESH = ['הכול טרי!', 'איזה מדף!', 'וואו, מצוחצח!', 'סוף סוף מדף נורמלי.', 'את זה אני קונה!', 'טרי טרי טרי!'], WAIT = ['מה יש היום?', 'אני רק רגע בוחר.', 'יש פה משהו טרי?', 'אני ממהר!', 'מה טוב כאן?', 'אני לוקח הכול!'];

  let S = null; // המשחק הנוכחי

  const { showMap, card, won, mushrooms, endRun, open: begin, gift, giftText } = Arcade({
    id: 'tokef', title: 'פג תוקף!', endless: 'עוד מדף ועוד מדף, עד שמפסידים.', unit: 'מדפים', worlds: WORLDS, per: PER, start: 'יאללה, למדף!',
    ready: k => ready(k), leave: () => { S = null; },
    rivals: [['כוכבה', 88000, 58, 'kochava'], ['סבתא', 71000, 46, 'savta'], ['השף', 57000, 36, 'chef'], ['הסדרן', 45000, 28, 'worker'], ['הגברת', 35000, 21, 'lady'], ['האוזניות', 26000, 15, 'girl'],
      ['המנהל', 18000, 10, 'boss'], ["הקפוצ'ון", 12000, 7, 'teen'], ['הממהר', 7000, 4, 'guy'], ['הפטרייה', 3000, 2, 'mushroom']],
    rules: [
      ['day', leaf('14.5'), 'איזה יום היום?', 'הלוח מראה את התאריך של היום. בכל מדף התאריך אחר, אז תמיד מתחילים ממנו.'],
      ['date', `<div>${sprite(GOODS.milk[1])}${tag('עד 2.5', 'x')}</div><div>${sprite(GOODS.cheese[1])}${tag('עד 20.5')}</div>`, 'עבר התאריך? לזרוק!', 'לוחצים על כל מוצר שהתאריך שלו כבר עבר, והוא עף מהמדף.'],
      ['date', `${leaf('14.5')}<div>${sprite(GOODS.eggs[1])}${tag('עד 14.5')}</div>`, 'עד היום? עוד טוב!', 'אם כתוב בדיוק התאריך של היום, המוצר עוד טוב. לא לזרוק אותו.'],
      ['queue', person('lady', 'smug') + person('guy', 'annoyed') + amnon('annoyed'), 'הלקוח מחכה', 'צריך לנקות את המדף לפני שהזמן נגמר. ככל שמהירים יותר, מקבלים יותר נקודות.'],
      ['boom', SPLAT + person('chef', 'annoyed') + MUSHROOM, 'טעית? פטריות!', 'יש רק חיים אחד. אם זרקת מוצר טוב, או שהלקוח קנה משהו מקולקל, התור זורק עליך פטריות.'],
    ],
  });

  /* ---------- מתחילים ---------- */
  function ready(k) { // k = מספר שלב, או 0 לבלי סוף
    audioOn(); setup(k); $('map').hidden = true; $('play').hidden = false; shelf(); paint();
    const news = NEWS[k], L = S.L, world = k && WORLDS[L.w];
    card(`${k ? `<small class="zone" style="background:${world.band}">${world.name}</small>` : ''}<h1>${k ? 'שלב ' + k : 'בלי סוף'}</h1>${news ? `<div class="art">${news[1]}</div>` : ''}<p>${news ? news[0] : k ? 'לזרוק את כל מה שפג תוקפו, לפני שנגמר הזמן.' : 'כל מדף מהיר יותר מהקודם. כמה מדפים אפשר לנקות?'}</p>`
      + `<div class="ban">${k ? `${L.n} מדפים, ${L.sec} שניות לכל מדף` : 'טעות אחת ונגמר'}</div>${k ? '<p>טעות אחת ונגמר.</p>' : ''}${giftText(k, L.extra).replace('שניות', 'שניות למדף')}`,
      [['לפתוח את הסופר', () => { audioOn(); $('card').hidden = true; run(); }], ['חזרה למסלול', () => showMap()]]);
  }
  function setup(k) {
    const L = k ? stageLevel(k) : endlessLevel(0), sec = L.sec;
    if (k) L.sec = Math.round(sec * gift(k)); L.extra = Math.round(L.sec - sec);
    S = { k, L, n: 0, score: 0, parts: 0, time: L.sec, phase: 'wait', all: [], who: 'guy', last: '' };
    $('countName').textContent = k ? 'מדף' : 'מדפים'; $('lives').className = ''; $('dark').style.opacity = 0; document.querySelectorAll('.shot').forEach(e => e.remove());
    $('kface').innerHTML = person('kochava', 'smug').replace('0 0 200 240', '28 34 144 144'); $('ask').textContent = ''; $('event').textContent = '';
    $('play').className = 'idle';
  }
  function run() {
    const me = S; let last = performance.now(); next();
    const loop = now => { if (me !== S || S.phase === 'end') return; tick(Math.min(.05, Math.max(0, (now - last) / 1000))); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  /* ---------- תאריכים ---------- */
  const DAY = 864e5, at = (y, m, d) => Date.UTC(y, m - 1, d), show = (t, year) => { const x = new Date(t); return `${x.getUTCDate()}.${x.getUTCMonth() + 1}${year ? '.' + String(x.getUTCFullYear()).slice(2) : ''}`; };
  const whole = (a, b) => Math.floor(rand(a, b + 1));
  function label(today, isBad, L, kind) { // kind = date | baked | ever. מחזיר [מה כתוב, עד מתי זה טוב]
    if (kind === 'ever') return ['בלי תאריך', Infinity];
    const near = L.d < 3 ? [9, 45] : L.d < 6 ? [3, 30] : L.d < 9 ? [1, 14] : [1, 7], gap = whole(...near);
    if (kind === 'baked') { // הכול באותו חודש, כדי שהחשבון יהיה פשוט
      const life = whole(2, L.d < 8 ? 5 : 7), slack = isBad ? -whole(1, 3) : whole(0, Math.min(3, life - 1)), end = today + slack * DAY;
      return [`<small>נאפה ${show(end - life * DAY)}</small>טוב ${life} ימים`, end];
    }
    let end = today + (isBad ? -gap : gap) * DAY;
    if (L.years && Math.random() < .5) { const x = new Date(end); end = at(x.getUTCFullYear() + (isBad ? -1 : 1), x.getUTCMonth() + 1, Math.min(28, x.getUTCDate())) + (isBad ? 1 : -1) * whole(0, 2) * 30 * DAY; } // השנה מבלבלת: יום וחודש מאוחרים, אבל משנה שעברה
    return ['עד ' + show(end, L.years), end];
  }
  function deal(L) {
    const today = at(2027, whole(3, 10), L.baked ? whole(12, 28) : whole(1, 28)), list = [], nBad = Math.max(1, Math.min(L.items - 2, whole(Math.max(1, L.bad - 1), L.bad + (L.d > 5)))), goods = shuffle(L.goods);
    for (let i = 0; i < L.items; i++) {
      const isBad = i < nBad, kind = !isBad && L.ever && i === nBad ? 'ever' : Math.random() < L.baked ? 'baked' : 'date';
      let [text, end] = !isBad && L.today && i === nBad + 1 && kind === 'date' ? ['עד ' + show(today, L.years), today] : label(today, isBad, L, kind);
      list.push({ id: kind === 'ever' ? pick(['honey', 'soap', 'paper']) : kind === 'baked' ? pick(['bread', 'challah', 'pizza']) : goods[i % goods.length], text, end, bad: end < today, frost: Math.random() < L.frost });
    }
    return { today, list: shuffle(list) };
  }

  /* ---------- המדף ---------- */
  const say = (t, c = '') => { const e = $('say'); e.textContent = t; e.className = ''; void e.offsetWidth; e.className = 'pop ' + c; };
  const face = mood => { $('am').innerHTML = S.who === 'amnon' ? outfit(amnon({ smug: 'smug', happy: 'smug', annoyed: 'annoyed', sick: 'furious' }[mood]), S.n) : person(S.who, { smug: 'smug', happy: 'happy', annoyed: 'annoyed', sick: 'annoyed' }[mood]); };
  const what = p => p.text.replace(/<\/small>/, ', ').replace(/<[^>]+>/g, '');
  function shelf() { // מצייר מדף חדש
    const L = S.L, { today, list } = deal(L); S.today = today; S.all = list; S.left = list.filter(p => p.bad).length; S.swapAt = L.swap;
    const x = new Date(today); $('today').innerHTML = `<i>היום</i><b>${show(today, L.years)}</b>`; $('today').setAttribute('aria-label', 'היום ' + x.getUTCDate() + '.' + (x.getUTCMonth() + 1) + '.' + x.getUTCFullYear());
    S.who = L.boss && S.n === L.n - 1 || !S.k && S.n % 5 === 4 ? 'amnon' : pick(Object.keys(PEOPLE).filter(p => p !== 'kochava' && p !== S.who)); face('smug'); say(pick(WAIT.filter(t => t !== S.last))); S.last = $('say').textContent;
    $('play').style.setProperty('--wall', L.wall); $('goods').replaceChildren(...list.map((p, i) => {
      const b = document.createElement('button'); b.className = 'prod' + (p.frost ? ' frost' : ''); b.p = p; p.el = b; p.slot = i;
      b.innerHTML = sprite(GOODS[p.id][1]) + `<span class="lab">${p.text}</span>`; name(p); return b;
    })); place(true);
  }
  function name(p) { p.el.setAttribute('aria-label', `${NAMES[p.id]}, ${p.frost ? 'מכוסה בכפור' : what(p)}`); }
  function place(fresh) { // מחלק את המקום לשורות, כך שכל מוצר יהיה הכי גדול שאפשר
    const box = $('goods'), W = box.clientWidth, H = box.clientHeight, n = S.all.length; if (!W || !H || !n) return;
    let best = null; for (let c = 2; c <= 8; c++) { const r = Math.ceil(n / c), size = Math.min(W / c, (H / r) * .92, 190), v = size - (c * r - n) * 1.5; if (W / c >= 84 && (!best || v > best.v)) best = { v, c, r }; }
    best ||= { c: 3, r: Math.ceil(n / 3) }; const { c, r } = best, cw = Math.min(W / c, 210), ch = Math.min(H / r, 230), y0 = (H - ch * r) / 2;
    if (fresh || S.rows !== r || S.ch !== ch) { S.rows = r; S.ch = ch; $('boards').innerHTML = Array.from({ length: r }, (_, i) => `<i style="top:${y0 + ch * (i + 1) - 9}px"></i>`).join(''); }
    for (const p of S.all) {
      const row = Math.floor(p.slot / c), inRow = Math.min(c, n - row * c), x = (W - cw * inRow) / 2 + cw * (p.slot % c);
      Object.assign(p.el.style, { left: x + 'px', top: y0 + ch * row + 'px', width: cw + 'px', height: ch - 9 + 'px' }); p.el.style.setProperty('--art', Math.max(30, Math.min(cw - 12, ch - 9 - (S.L.baked ? 40 : 27), 130)) + 'px');
    }
  }
  function next() { // מדף חדש, והשעון מתחיל
    if (S.n) shelf(); S.time = S.L.sec; S.beep = 0; S.phase = 'play'; $('play').className = ''; $('ask').textContent = S.n < 2 && S.k && S.k < 4 ? 'מה התאריך שלו כבר עבר?' : 'לזרוק מה שפג תוקפו'; left(); snd.scan(); paint();
  }
  const left = () => { $('event').textContent = S.left === 1 ? 'נשאר 1' : `נשארו ${S.left}`; };
  function hit(p) {
    const me = S; if (!me || me.phase !== 'play' || p.gone) return;
    if (p.frost) { p.frost = false; p.el.classList.remove('frost'); name(p); tone(2400, .08, 'triangle', .09, 3200); return; }
    if (!p.bad) return lose('good', p);
    p.gone = true; p.el.classList.add('gone'); p.el.tabIndex = -1; me.left--; left(); tone(420, .16, 'sine', .14, 1300); setTimeout(() => { if (me === S) tone(150, .1, 'square', .12, 70); }, 260);
    const e = document.createElement('div'); e.className = 'fly'; e.textContent = 'לפח!'; e.style.left = p.el.offsetLeft + p.el.offsetWidth / 2 - 24 + 'px'; e.style.top = p.el.offsetTop + p.el.offsetHeight / 3 + 'px'; $('goods').append(e); setTimeout(() => e.remove(), 900);
    if (!me.left) clean();
  }
  function clean() { // המדף נקי
    const me = S, part = me.time / me.L.sec, pts = Math.round((1000 + 1000 * part) / 10) * 10;
    me.phase = 'done'; me.score += pts; me.parts += part; me.n++; $('play').className = 'idle'; $('event').textContent = fmt(pts) + ' נקודות'; $('ask').textContent = 'המדף נקי!'; face('happy'); say(pick(FRESH), 'good'); snd.good(); paint();
    setTimeout(() => { if (me !== S) return; if (me.k && me.n >= me.L.n) return win(); if (!me.k) me.L = endlessLevel(me.n); next(); }, 1150);
  }
  function swap() { // שני מוצרים שעל המדף מחליפים מקום
    const on = shuffle(S.all.filter(p => !p.gone)); if (on.length < 2) return;
    [on[0].slot, on[1].slot] = [on[1].slot, on[0].slot]; tone(500, .07, 'sine', .06, 760); place();
  }

  /* ---------- השעון ---------- */
  function tick(dt) {
    if (S.phase !== 'play') return;
    S.time -= dt;
    if (S.L.swap && (S.swapAt -= dt) <= 0) { S.swapAt = S.L.swap; swap(); }
    if (S.time <= 0) { S.time = 0; paint(); return lose('time', S.all.find(p => p.bad && !p.gone)); }
    paint();
  }
  function paint() {
    const s = Math.ceil(S.time), hurry = S.time < 5;
    $('score').textContent = fmt(S.score); $('count').textContent = S.k ? `${Math.min(S.n + (S.phase !== 'done'), S.L.n)}/${S.L.n}` : S.n; $('secs').textContent = s;
    $('left').style.transform = `scaleX(${Math.min(1, S.time / S.L.sec)})`; $('clock').className = hurry ? 'hurry' : '';
    if (hurry && S.phase === 'play' && s !== S.beep && s > 0) { if (!S.beep) face('annoyed'); S.beep = s; tone(880, .05, 'square', .05); }
  }

  /* ---------- סוף ---------- */
  function win() {
    S.phase = 'end'; const k = S.k, part = S.parts / S.L.n, n = part > .6 ? 3 : part > .32 ? 2 : 1, top = saveBest('tokef', S.score);
    won(k, n); snd.level();
    card(`<h1>${k === STAGES ? 'גמרת את כל המסלול!' : 'הכול טרי!'}</h1><div class="big">${starText(n)}</div><div class="num">${fmt(S.score)}</div><p>${top ? 'שיא חדש! ' : ''}${S.L.n} מדפים נקיים, ואף בטן לא כואבת.</p>`,
      k === STAGES ? [['למסלול השלבים', () => showMap()]] : [['לשלב ' + (k + 1), () => ready(k + 1)], ['למסלול השלבים', () => showMap()]]);
  }
  function lose(why, p) {
    const me = S, day = show(me.today, me.L.years), it = `${NAMES[p.id]} (${what(p)})`;
    const [text, reason] = why === 'good' ? ['היי! זה היה טוב!', p.end === me.today ? `זרקת ${it}, אבל זה בדיוק היום, אז הוא עוד היה טוב.` : p.end === Infinity ? `זרקת ${NAMES[p.id]} בלי תאריך, וזה לא מתקלקל אף פעם.` : `זרקת ${it}, והיום רק ${day}.`]
      : ['אוי, הבטן שלי!', `הזמן נגמר, והלקוח קנה ${it}. היום כבר ${day}.`];
    S.phase = 'end'; $('lives').className = 'out'; $('play').className = 'idle'; $('event').textContent = ''; $('ask').textContent = 'אוי לא...'; snd.over(); face('sick'); say(text, 'bad');
    for (const x of me.all) if (x.bad && !x.gone) { x.el.classList.remove('frost'); x.el.classList.add('miss'); } p.el.classList.remove('frost'); p.el.classList.add(why === 'good' ? 'oops' : 'miss');
    const finish = S.k ? null : endRun(S.score, S.n); saveBest('tokef', S.score);
    const P = $('play').getBoundingClientRect(), f = $('am').getBoundingClientRect(), from = [[f.left - P.left + f.width / 2, f.top - P.top + f.height / 2], [P.width / 2, P.height]];
    setTimeout(() => { if (me === S) mushrooms($('play'), from, Math.min(P.width, 460), () => me === S, () => {
      if (me.k) return showMap([`חטפת פטריות בשלב ${me.k}`, reason], me.k);
      finish(`${reason} ${me.n === 0 ? 'אף מדף לא נוקה' : me.n === 1 ? 'מדף אחד נוקה' : me.n + ' מדפים נוקו'}`);
    }); }, 1300);
  }

  /* ---------- חיבורים ---------- */
  // הלחיצה נספרת כבר כשהאצבע נוגעת, כי המוצרים זזים. מקלדת שולחת click בלי מגע (detail = 0)
  $('goods').addEventListener('pointerdown', e => { const b = e.target.closest('.prod'); if (b && !e.button) { e.preventDefault(); hit(b.p); } });
  $('goods').addEventListener('click', e => { const b = e.target.closest('.prod'); if (b && e.detail === 0) hit(b.p); });
  addEventListener('resize', () => { if (S && !$('play').hidden) place(true); });
  $('quit').addEventListener('click', () => showMap());
  begin();
}
