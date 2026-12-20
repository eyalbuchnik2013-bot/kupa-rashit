// הטרף את האמנון: השחקן הוא כוכבה. בוחרים תשובות שמעצבנות את אמנון עד שהוא מתעלף, לפני שנגמר הזמן.
{
  PEOPLE.kochava = { skin: '#f4c9a8', dark: '#dda57f', top: '#b01c46', top2: '#861334', hair: '#ecc566',
    back: '<path d="M36 184c-16-46-8-142 64-142s80 96 64 142c-10 10-26 8-34-2H70c-8 10-24 12-34 2z"/>',
    front: '<path d="M50 112c-8-44 14-66 46-66 36 0 62 20 54 66-12-10-26-24-34-44-14 20-40 34-66 44z"/>',
    extra: '<path d="M84 150q8-6 16-2 8-4 16 2-8 12-16 12t-16-12z" fill="#b3224e"/><path d="M76 180q24 18 48 0" fill="none" stroke="#dcae3c" stroke-width="5"/><path d="M126 204h34v17h-34z" fill="#fff"/><path d="M131 212h24" stroke="#8b93a0" stroke-width="4"/>' };

  /* ---------- שלבים ---------- */
  // d = [קושי בשלב הראשון של האזור, קושי באחרון]
  const WORLDS = [
    { name: 'הקופה המהירה', band: '#7a3f8f', wall: '#f3d9a4', d: [1, 6] },
    { name: 'מחלקת הירקות', band: '#3b8438', wall: '#d8e6b4', d: [4, 9] },
    { name: 'המקפיא', band: '#2475a6', wall: '#b9e2f3', d: [6, 10.5] },
    { name: 'משמרת לילה', band: '#3f3880', wall: '#b9b6e0', d: [7.5, 11.5] },
    { name: 'ערב חג', band: '#a3234a', wall: '#ffc9bb', d: [9, 12.5] },
  ];
  const PER = 10, STAGES = WORLDS.length * PER;
  const PTS = { s: 100, h: 200, t: 1000 }, HEAT = { s: 12.5, h: 25, t: 50 }, FAINT = 1000;
  // need = כמה עצבים עד שהוא מתעלף, per = שניות לכל תשובה, cool = כמה עצבים יורדים בשנייה
  const base = d => { const need = Math.min(250, Math.round((75 + (d - 1) * 11) / 25) * 25); return { d, need, per: Math.max(8, 21 - d), cool: .4 + .06 * d, swap: false, ice: 0, night: false, gold: .3, wall: WORLDS[0].wall }; };
  const budget = L => L.per * L.need / 34; // 34 = כמה עצבים מוסיפה תשובה ממוצעת
  function stageLevel(k) {
    const w = Math.floor((k - 1) / PER), i = (k - 1) % PER, W = WORLDS[w], L = base(W.d[0] + (W.d[1] - W.d[0]) * i / (PER - 1)), fest = w === 4;
    Object.assign(L, { w, boss: i === PER - 1, wall: W.wall, cool: k >= 5 ? L.cool : 0, gold: k >= 15 ? .3 : 0, swap: w === 1 || fest && i % 2 === 0 || k === STAGES, ice: w === 2 || fest && i % 2 === 1 || k === STAGES ? (L.d > 8 ? 2 : 1) : 0, night: w === 3 || fest && i % 3 === 2 });
    if (L.boss) L.need = Math.round(L.need * 1.5 / 25) * 25;
    return L;
  }
  function endlessLevel(n) { // בלי סוף: כל אמנון שמתעלף מעלה את הקושי, ובכל פעם הפתעה אחת
    const L = base(1 + n / 2), tricks = ['', ...(n >= 4 ? ['swap'] : []), ...(n >= 7 ? ['ice'] : []), ...(n >= 10 ? ['night', 'swap'] : [])], t = pick(tricks);
    return Object.assign(L, { cool: n >= 2 ? L.cool : 0, gold: n >= 5 ? .25 : 0, swap: t === 'swap', ice: t === 'ice' ? (n > 14 ? 2 : 1) : 0, night: t === 'night', wall: WORLDS[n % WORLDS.length].wall });
  }
  const chip = (t, c = '') => `<span class="chip ${c}">${t}</span>`;
  // מה חדש בשלב: [משפט, ציור]
  const NEWS = {
    1: ['לבחור תשובות שמטריפות את אמנון, עד שהוא מתעלף.', amnon('smug') + '<b>←</b>' + amnon('furious')],
    5: ['חדש: אמנון מתקרר! פס העצבים יורד לאט, אז לא כדאי לחשוב יותר מדי.', amnon('furious') + '<b>←</b>' + amnon('smug')],
    10: ['אמנון דורש את המנהל! עכשיו צריך הרבה יותר עצבים.', amnon('annoyed')],
    11: ['חדש: התשובות מתגלגלות! הן מחליפות מקום באמצע.', chip('תשובה') + '<b>⇄</b>' + chip('תשובה')],
    15: ['חדש: תשובת זהב מוסיפה 5 שניות. היא לא נשארת זהב הרבה זמן!', chip('זהב', 'golden')],
    20: ['אמנון פותח גינה באמצע הסופר.', amnon('annoyed')],
    21: ['חדש: תשובות קפואות. לחיצה אחת שוברת את הקרח, והשנייה בוחרת.', chip('קפוא', 'iced') + '<b>←</b>' + chip('תשובה')],
    30: ['אמנון עובר לגור במקפיא.', amnon('annoyed')],
    31: ['החשמל נופל מדי פעם. כדאי לזכור איפה התשובה הנחמדה!', sprite(JUNK.spider)],
    40: ['אמנון מינה את עצמו לשומר הלילה.', amnon('annoyed')],
    41: ['כל העיר קונה לחג. כל מה שלמדת, ביחד.', ['challah', 'honey', 'grape'].map(g => sprite(GOODS[g][1])).join('')],
    50: ['השלב האחרון! אמנון מגיש תלונה על כולם.', amnon('furious')],
  };

  /* ---------- ציורים ---------- */
  // בבלי סוף כל פעם בא אמנון אחר: כובע ואפודה בצבעים אחרים
  const LOOKS = [[], ['#8a3b2e', '#6b2a20', '#5d7f8c', '#46636e'], ['#3d5a8a', '#2c4369', '#b5544a', '#8f3d35'], ['#6b4a7e', '#503660', '#7f9a55', '#637a40'], ['#b5832f', '#8d6420', '#7a5c86', '#5e4568']];
  const PARTS = ['#52685c', '#40534a', '#c09a5e', '#9c7a44'];
  const dress = svg => (LOOKS[S?.look || 0] || []).reduce((s, c, i) => s.replaceAll(PARTS[i], c), svg);
  const near = m => dress(amnon(m)).replace('0 0 200 240', '2 18 196 196'); // מקרוב
  const out = () => dress(amnon('annoyed')).replace(/<circle cx="80" cy="115"[^>]*>\s*<circle cx="120" cy="115"[^>]*>/, '<path d="M72 109l11 11m0-11l-11 11M117 109l11 11m0-11l-11 11" stroke="#2a2320" stroke-width="4" stroke-linecap="round"/>');
  const FLAG = '<svg viewBox="0 0 110 110" aria-hidden="true"><path d="M18 8v102" stroke="#8a5a2c" stroke-width="6"/><path d="M21 10c26-12 48 12 82 0v48c-34 12-56-12-82 0z" fill="#fff" stroke="#cfd6de" stroke-width="2"/><text x="62" y="43" font-size="21" font-family="Secular One,Rubik,sans-serif" text-anchor="middle" fill="#e2342d">הנחה?</text><path d="M6 84c0-8 24-10 26-2v28H6z" fill="#f3bd94"/></svg>';
  const QUEUE = ['savta', 'guy', 'lady', 'teen', 'boss', 'girl', 'chef', 'worker'];
  const NAME = { s: 'צועק!', h: 'דופק את הראש!', t: 'זורק מוצר!' };
  const NOISE = { s: ['אאאאאאא!!!', 'מהההה?!?!', 'לאאאאא!!!', 'די די די די!!!'], h: ['דוק! דוק! דוק!', 'אוי. אוי. אוי.', 'בום! בום! בום!'], t: ['קחי!!!', 'תפסי!!!', 'הופה!!!', 'זה עף!!!'] };

  const { showMap, card, won, mushrooms, endRun, open: begin } = Arcade({
    id: 'amnon', title: 'הטרף את האמנון', endless: 'עוד אמנון ועוד אמנון, עד שמפסידים.', unit: 'התעלפו', worlds: WORLDS, per: PER, start: 'יאללה להטריף!',
    ready: k => ready(k), leave: () => { S = null; },
    rivals: [['כוכבה', 100000, 25, 'kochava'], ['סבתא', 78000, 21, 'savta'], ['האוזניות', 61000, 17, 'girl'], ['השף', 47000, 14, 'chef'], ['המנהל', 36000, 11, 'boss'],
      ["הקפוצ'ון", 27000, 9, 'teen'], ['הגברת', 19000, 7, 'lady'], ['הממהר', 12000, 5, 'guy'], ['הסדרן', 7000, 3, 'worker'], ['הפטרייה', 3000, 1, 'mushroom']],
    rules: [
      ['say', chip('יש לכם מים דיאט?!') + amnon('smug'), 'אמנון בא עם בקשה', 'כל פעם בקשה מטומטמת אחרת. השחקן הוא כוכבה הקופאית, ויש שלוש תשובות לבחור מהן.'],
      ['trio', [['100', 'annoyed'], ['200', 'furious'], ['1,000', 'furious']].map(([p, m]) => `<div>${amnon(m)}${p}</div>`).join(''), 'מטריפים אותו', 'צועק: 100 נקודות. דופק את הראש: 200. זורק מוצר: 1,000! כשפס העצבים מתמלא הוא מתעלף, וכולם מנצחים.'],
      ['kind', chip('המים דיאט. הבקבוק משמין.') + `<span class="chip bad x">בשמחה, הנה, קח!</span>`, 'לא להיות נחמדים', 'תמיד יש תשובה אחת נחמדה שמרגיעה אותו. יש לך רק חיים אחד! בחרת אותה, והפסדת.'],
      ['time', '<div><i></i></div><div><i></i></div>', 'הזמן רץ', 'צריך למלא את פס העצבים לפני שהפס הכחול נגמר. כשאמנון צועק וזורק, השעון עוצר.'],
      ['boom', SPLAT + person('chef', 'annoyed') + MUSHROOM, 'הפסדת? פטריות!', 'התור רצה הצגה! כולם זורקים עליך פטריות, ואתה חוזר למסלול השלבים לנסות שוב.'],
    ],
  });

  /* ---------- מתחילים ---------- */
  let S = null;
  function ready(k) { // k = מספר שלב, או 0 לבלי סוף
    audioOn(); setup(k); $('map').hidden = true; $('play').hidden = false; paint();
    const news = NEWS[k], world = k && WORLDS[S.L.w];
    card(`${k ? `<small class="zone" style="background:${world.band}">${world.name}</small>` : ''}<h1>${k ? 'שלב ' + k : 'בלי סוף'}</h1>${news ? `<div class="art">${news[1]}</div>` : ''}<p>${news ? news[0] : k ? 'להטריף את אמנון עד שהוא מתעלף, לפני שנגמר הזמן.' : 'כל אמנון שמתעלף מוסיף זמן, והבא אחריו קשה יותר.'}</p>`
      + `<div class="ban">התשובה הנחמדה מרגיעה אותו. לא לבחור בה!</div><p>${k ? Math.ceil(S.time) + ' שניות, ' : ''}פסילה אחת ונגמר.</p>`,
      [['לפתוח קופה', () => { audioOn(); $('card').hidden = true; run(); }], ['חזרה למסלול', () => showMap()]]);
  }
  function setup(k) {
    const L = k ? stageLevel(k) : endlessLevel(0), w = L.w, rest = k ? [k - 1, ...shuffle(Array.from({ length: PER }, (_, i) => w * PER + i).filter(i => i !== k - 1))] : shuffle(TALKS.map((_, i) => i));
    S = { k, L, talks: rest, at: 0, score: 0, heat: 0, served: 0, look: 0, phase: 'wait', time: 0, dark: false, opts: [] };
    S.time = S.full = k ? Math.round(budget(L)) : 50;
    $('countName').textContent = k ? 'שלב' : 'התעלפו'; $('lives').className = ''; $('dark').style.opacity = 0; $('event').textContent = ''; $('answers').innerHTML = ''; $('say').textContent = '...';
    document.querySelectorAll('.shot,.throw').forEach(e => e.remove()); $('hit').hidden = $('crack').hidden = true; $('play').className = 'idle'; night(false); act('');
    backdrop(); queue('smug', true); $('am').innerHTML = near('smug'); $('item').innerHTML = ''; $('flag').className = '';
  }
  function backdrop() { const i = S.k || S.served + 1; $('play').style.setProperty('--wall', S.L.wall); $('shelf').innerHTML = shelfRow(110, i + 2) + shelfRow(210, i + 6) + shelfRow(310, i + 1) + shelfRow(410, i + 4); }
  function queue(mood, fresh) { if (fresh) S.queue = shuffle(QUEUE).slice(0, 2); S.queue.forEach((q, i) => { $('q' + (i + 1)).innerHTML = person(q, mood); }); }
  function run() {
    const me = S; let last = performance.now(); talk();
    const loop = now => { if (me !== S || S.phase === 'end') return; tick(Math.min(.05, Math.max(0, (now - last) / 1000))); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  /* ---------- שיחה ---------- */
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function say(t) { const e = $('say'); e.textContent = t; e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  function act(c) { const e = $('scene'); e.className = ''; void e.offsetWidth; if (c) e.className = c; }
  function hold(id) { $('item').innerHTML = sprite(GOODS[id][1]); $('item').classList.remove('gone'); S.item = id; }
  function talk(enter = true) { // הבקשה הבאה של אמנון
    const T = TALKS[S.talks[S.at++ % S.talks.length]];
    $('am').innerHTML = near(S.heat > 0 || S.L.boss ? 'annoyed' : 'smug'); $('flag').className = ''; hold(T.item); act(enter ? 'in' : ''); say(T.ask); snd.scan(); options(T.a);
  }
  function options(list) {
    const L = S.L, b = shuffle(list), rnd = shuffle([0, 1, 2]), iced = rnd.slice(0, L.ice), gold = Math.random() < L.gold ? b.findIndex((x, i) => x[0] !== 'c' && !iced.includes(i)) : -1;
    $('answers').replaceChildren(...b.map((x, i) => {
      const el = document.createElement('button'), t = document.createElement('span'); el.className = 'ans' + (iced.includes(i) ? ' ice' : i === gold ? ' gold' : ''); el.opt = x; t.textContent = x[1];
      if (i === gold) el.insertAdjacentHTML('beforeend', '<em>5 שניות</em>'); el.append(t); return el;
    }));
    if (S.key) $('answers').firstChild.focus();
    Object.assign(S, { phase: 'pick', t: 0, lock: .25, swapAt: rand(3, 4.5), darkAt: rand(2, 3.5) }); $('play').className = ''; $('event').textContent = '';
  }
  function night(on) { if (S) S.dark = on; $('night').className = on ? 'on' : ''; }
  function swap() { // שתי תשובות מחליפות מקום
    const all = [...$('answers').children], [a, b] = shuffle(all), y = all.map(e => e.getBoundingClientRect().top), mark = document.createElement('i');
    a.replaceWith(mark); b.replaceWith(a); mark.replaceWith(b); S.lock = .5; tone(420, .12, 'triangle', .1, 700);
    if (!calm) all.forEach((e, i) => { const d = y[i] - e.getBoundingClientRect().top; if (d) e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 380, easing: 'ease-in-out' }); });
  }
  function tick(dt) {
    if (S.phase === 'pick') {
      const L = S.L; S.time -= dt; S.t += dt; S.lock -= dt; S.heat = Math.max(0, S.heat - L.cool * dt);
      if (L.swap && S.t > S.swapAt) { S.swapAt = S.t + rand(4, 6); swap(); $('event').textContent = 'מתגלגל!'; }
      if (L.night && S.t > S.darkAt) { if (S.dark) { night(false); S.darkAt = S.t + rand(3, 4.5); } else { night(true); S.darkAt = S.t + 1.3; tone(90, .25, 'sawtooth', .08, 40); $('event').textContent = 'נפל החשמל!'; } }
      if (S.t > 4) { const g = $('answers').querySelector('.gold'); if (g) { g.classList.remove('gold'); g.querySelector('em').remove(); } }
      if (S.time <= 0) { S.time = 0; paint(); return lose('time'); }
    }
    paint();
  }
  function paint() {
    const { L } = S, s = Math.ceil(S.time), hurry = S.time < 10;
    $('score').textContent = fmt(S.score); $('count').textContent = S.k || S.served; $('secs').textContent = s;
    $('left').style.transform = `scaleX(${Math.min(1, S.time / S.full)})`; $('clock').className = hurry ? 'hurry' : '';
    $('heat').style.setProperty('--n', L.need / 25); $('bar').style.transform = `scaleX(${Math.min(1, S.heat / L.need)})`;
    if (hurry && S.phase === 'pick' && s !== S.beep && s > 0) { S.beep = s; tone(880, .05, 'square', .05); }
  }

  /* ---------- מה אמנון עושה ---------- */
  const DO = {
    s() { act('yell'); for (let k = 0; k < 5; k++) tone(330 + k * 40, .2, 'sawtooth', .09, 560, k * .17); },
    h() { act('bang'); for (let k = 0; k < 3; k++) tone(120, .16, 'square', .2, 48, .2 + k * .36); },
    t() {
      act('lob'); tone(300, .4, 'triangle', .14, 1500, .1);
      const f = document.createElement('div'), me = S; f.className = 'throw'; f.innerHTML = $('item').innerHTML; $('scene').append(f); $('item').classList.add('gone');
      setTimeout(() => { f.remove(); if (me !== S) return; crack(); [2600, 1900, 3100, 1500].forEach((x, k) => tone(x, .12, 'square', .07, x * .6, k * .04)); }, 550);
      setTimeout(() => { if (me === S) $('crack').hidden = true; }, 1650);
    },
  };
  function crack() {
    const x = rand(140, 260), y = rand(130, 230), L = [];
    for (let k = 0; k < 11; k++) { const a = k * .571 + rand(-.2, .2); let d = `M${x} ${y}`; for (let r = 60; r <= 380; r += 80) d += `L${x + Math.cos(a + rand(-.14, .14)) * r} ${y + Math.sin(a + rand(-.14, .14)) * r}`; L.push(d); }
    for (const r of [34, 78]) L.push(Array.from({ length: 9 }, (_, k) => `${k ? 'L' : 'M'}${x + Math.cos(k * .7) * r * rand(.8, 1.15)} ${y + Math.sin(k * .7) * r * rand(.8, 1.15)}`).join('') + 'z');
    $('crack').innerHTML = `<path d="${L.join('')}" fill="none" stroke="#1d2430" stroke-width="5" opacity=".35"/><path d="${L.join('')}" fill="none" stroke="#fff" stroke-width="2.5"/>`;
    $('crack').hidden = false;
  }
  function label(a, b, cool) { const e = $('hit'); e.hidden = true; void e.offsetWidth; e.className = cool ? 'cool' : ''; e.firstChild.textContent = a; e.lastChild.textContent = b; e.hidden = false; }

  async function choose(el, key) {
    const me = S; if (!me || me.phase !== 'pick' || me.lock > 0) return;
    me.key = key;
    if (el.classList.contains('ice')) { el.classList.remove('ice'); me.lock = .2; [1800, 2500].forEach((f, i) => tone(f, .08, 'square', .06, f * .6, i * .05)); return; }
    const [k, , back, more] = el.opt;
    me.phase = 'act'; night(false); $('event').textContent = ''; snd.scan();
    if (el.classList.contains('gold')) { me.time = Math.min(me.full, me.time + 5); tone(990, .2, 'triangle', .14, 1480); }
    el.classList.add('said');
    await wait(500); if (me !== S) return;
    if (k === 'c') return lose('calm');
    me.heat += HEAT[k]; me.score += PTS[k];
    const faint = me.heat >= me.L.need;
    $('am').innerHTML = near('furious'); queue(k === 't' ? 'happy' : 'smug');
    say(more || faint ? pick(NOISE[k]) : pick(OUTRO[k])); DO[k](); label(NAME[k], fmt(PTS[k]) + ' נקודות'); paint();
    await wait(1650); if (me !== S) return;
    $('hit').hidden = true;
    if (faint) return collapse();
    if (more) {
      $('am').innerHTML = near('annoyed'); act(''); say(back);
      if (k === 't') hold(pick(Object.keys(GOODS).filter(g => g !== me.item)));
      return options(more);
    }
    $('play').className = 'idle'; await wait(350); if (me === S) talk(false);
  }
  async function collapse() { // פס העצבים מלא
    const me = S; me.heat = me.L.need; me.score += FAINT; me.served++; $('play').className = 'idle';
    $('am').innerHTML = out().replace('0 0 200 240', '2 18 196 196'); act('faint'); say('אוי... אני רואה קופונים...'); $('item').classList.add('gone'); queue('happy');
    tone(700, 1, 'triangle', .15, 90); tone(70, .25, 'square', .22, 40, 1);
    await wait(1150); if (me !== S) return;
    $('flag').className = 'up'; snd.level(); paint();
    const L = me.k ? null : endlessLevel(me.served), add = L ? Math.max(4, Math.round(L.need / 34 * 16 * Math.exp(-me.served / 9))) : 0; // התוספת קטנה לאט לאט
    label('כולם מנצחים!', L ? `עוד ${add} שניות` : fmt(FAINT) + ' נקודות');
    await wait(L ? 1500 : 1900); if (me !== S) return;
    if (me.k) return win();
    $('hit').hidden = true; me.time = Math.min(60, me.time + add); me.full = 60; me.L = L; me.heat = 0; me.look = (me.look + 1) % LOOKS.length; backdrop(); queue('smug', true); talk();
  }

  /* ---------- סוף ---------- */
  function win() {
    S.phase = 'end'; const k = S.k, sec = Math.ceil(S.time), bonus = sec * 50; S.score += bonus; paint();
    const part = S.time / S.full, n = part > .45 ? 3 : part > .2 ? 2 : 1, top = saveBest('hatref2', S.score);
    won(k, n); snd.level();
    card(`<div class="art down">${out()}</div><h1>${k === STAGES ? 'גמרת את כל המסלול!' : 'אמנון התעלף!'}</h1><div class="big">${starText(n)}</div><div class="num">${fmt(S.score)}</div><p>${top ? 'שיא חדש! ' : ''}${sec === 1 ? 'נשארה שנייה אחת' : `נשארו ${sec} שניות`}, בונוס של ${fmt(bonus)} נקודות.</p>`,
      k === STAGES ? [['למסלול השלבים', () => showMap()]] : [['לשלב ' + (k + 1), () => ready(k + 1)], ['למסלול השלבים', () => showMap()]]);
  }
  function lose(why) {
    const me = S; S.phase = 'end'; $('lives').className = 'out'; night(false); $('event').textContent = ''; $('play').className = 'idle'; $('hit').hidden = true; snd.over();
    $('am').innerHTML = near('smug'); act('calm'); say(why === 'calm' ? 'איזו קופאית נחמדה! נרגעתי לגמרי.' : 'שעמם לי. נרגעתי, אני הולך הביתה.'); label('אמנון נרגע!', 'בוווו!', true); queue('annoyed');
    const finish = S.k ? null : endRun(S.score, S.served); saveBest('hatref2', S.score);
    const P = $('play').getBoundingClientRect(), from = ['q1', 'q2'].map(id => { const r = $(id).getBoundingClientRect(); return [r.left - P.left + r.width / 2, r.top - P.top + r.height * .5]; });
    mushrooms($('play'), from, Math.min(P.width, 460), () => me === S, () => {
      const reason = why === 'calm' ? 'התשובה הייתה נחמדה מדי, ואמנון נרגע.' : 'הזמן נגמר, ואמנון הלך הביתה רגוע.', n = me.served;
      if (me.k) return showMap([`חטפת פטריות בשלב ${me.k}`, reason], me.k);
      finish(`${reason} ${n === 0 ? 'אף אמנון לא התעלף' : n === 1 ? 'אמנון אחד התעלף' : n + ' אמנונים התעלפו'}`);
    });
  }

  /* ---------- חיבורים ---------- */
  $('answers').addEventListener('click', e => { const b = e.target.closest('.ans'); if (b) choose(b, e.detail === 0); });
  addEventListener('keydown', e => { // 1 2 3 = התשובות לפי הסדר
    const i = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code]; if (i === undefined || e.repeat || !S || $('rules').open || $('board').open || !$('card').hidden) return;
    const b = $('answers').children[i]; if (b) { e.preventDefault(); choose(b, true); }
  });
  $('quit').addEventListener('click', () => showMap());
  $('flag').innerHTML = FLAG; $('kface').innerHTML = person('kochava', 'smug').replace('0 0 200 240', '28 34 144 144');
  begin();
}
