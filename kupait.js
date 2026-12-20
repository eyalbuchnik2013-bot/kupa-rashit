// קופאית 2000: מבט מתוך העיניים של הקופאי.
// עומק z: 0 = קצה המסוע ליד הלקוח, 1 = ליד הסורק.
{
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, KINDS = ['savta', 'guy', 'lady', 'teen', 'boss', 'girl', 'chef'];
  const SAY = {
    savta: ['יש לי קופון. איפה הוא...', 'פעם זה עלה לירה.'], guy: ['אני ממש ממהר!', 'יש פה קופה מהירה?'], lady: ['זה במבצע, נכון?', 'רק רגע, שכחתי חלב.'], teen: ['רק מסטיק. וזה. וזה.', 'אמא שלי משלמת.'],
    boss: ['יש לי ישיבה עוד דקה.', 'צריך חשבונית.'], girl: ['אפשר שקית?', 'מה? לא שמעתי, אוזניות.'], chef: ['זה למתכון סודי.', 'טרי? זה טרי?'], amnon: ['זה מהבית!', 'את החטיף הבאתי מהבית!'],
  };
  /* ---------- שמירה ---------- */
  let stars = [];
  try { stars = (JSON.parse(localStorage.getItem('kupait_stages')) || []).slice(0, STAGES).map(n => Math.min(3, Math.max(0, +n || 0))); } catch {}
  const keep = () => { try { localStorage.setItem('kupait_stages', JSON.stringify(stars)); } catch {} };
  const starText = n => '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>';

  /* ---------- מסלול השלבים ---------- */
  const ROW = 112, GAP = 96, BOTTOM = 150; // GAP = מקום לשלט של כל אזור
  function showMap(news, at = 0) {
    S = null; $('play').hidden = true; $('card').hidden = true; $('map').hidden = false;
    $('news').hidden = !news; if (news) { $('news').innerHTML = `<span><b>${news[0]}</b>${news[1]}</span><button id="again">לנסות שוב</button>`; $('again').addEventListener('click', () => ready(at)); }
    $('record').textContent = fmt(readRuns()[0]?.s || 0);
    const next = stars.findIndex(n => !n) < 0 ? stars.length : stars.findIndex(n => !n), x = i => 50 + Math.sin(i * 1.05) * 32, y = i => h - BOTTOM - i * ROW - Math.floor(i / PER) * GAP, // שלב 1 למטה, ומטפסים למעלה
      h = STAGES * ROW + (WORLDS.length - 1) * GAP + BOTTOM - 30;
    let d = `M${x(0)} ${y(0)}`;
    for (let i = 1; i < STAGES; i++) d += `C${x(i - 1)} ${y(i - 1) - ROW / 2} ${x(i)} ${y(i) + ROW / 2} ${x(i)} ${y(i)}`;
    const got = stars.reduce((a, b) => a + b, 0); $('total').textContent = `★ ${got}/${STAGES * 3}`;
    let signs = '';
    const bands = WORLDS.map((W, w) => { const top = w === WORLDS.length - 1 ? 0 : y((w + 1) * PER - 1) - ROW / 2 - 10, end = w ? y(w * PER - 1) - ROW / 2 - 10 : h; signs += `<h3 style="top:${end - 78}px"><span>אזור ${w + 1}</span>${W.name}</h3>`; return `<div class="band" style="top:${top}px;height:${end - top}px;background:${W.band}"></div>`; }).join('');
    const stop = i => {
      const boss = (i + 1) % PER === 0, pos = `style="left:${x(i)}%;top:${y(i)}px;--band:${WORLDS[Math.floor(i / PER)].band}"`, label = `שלב ${i + 1}${boss ? ', אמנון' : ''}${i > next ? ', נעול' : stars[i] ? `, ${stars[i]} כוכבים` : ''}`;
      return `<button class="stop${i === next ? ' next' : ''}${boss ? ' boss' : ''}" id="stop${i + 1}" data-k="${i + 1}" ${pos} ${i > next ? 'disabled' : ''} aria-label="${label}">${boss ? `<span>${amnon(i < next ? 'annoyed' : 'smug')}</span><b>${i + 1}</b>` : i + 1}</button>` + (stars[i] ? `<div class="stars" ${pos}>${starText(stars[i])}</div>` : '');
    };
    $('track').style.height = h + 'px';
    $('track').innerHTML = `${bands}<div id="path"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="${d}" stroke="#14181f" stroke-opacity=".3" stroke-width="40" vector-effect="non-scaling-stroke"/><path d="${d}" stroke="#fff6dc" stroke-width="28" vector-effect="non-scaling-stroke"/><path d="${d}" stroke="#b79f76" stroke-width="4" stroke-dasharray="2 14" vector-effect="non-scaling-stroke"/></g></svg>${signs}${Array.from({ length: STAGES }, (_, i) => stop(i)).join('')}</div>`;
    const focus = news && at ? at - 1 : Math.min(next, STAGES - 1);
    $('road').scrollTop = $('track').offsetTop + y(Math.max(0, focus)) - $('road').clientHeight * .6;
  }
  function card(html, buttons) {
    $('card').innerHTML = html + buttons.map((b, i) => `<button class="${i ? 'alt' : 'go'}" id="cardBtn${i}">${b[0]}</button>`).join('');
    buttons.forEach((b, i) => $('cardBtn' + i).addEventListener('click', b[1]));
    $('card').hidden = false; $('cardBtn0').focus();
  }
  function ready(k) { // k = מספר שלב, או 0 לבלי סוף
    audioOn(); setup(k); $('map').hidden = true; $('play').hidden = false; size(); paint();
    const L = S.L, news = NEWS[k], world = k && WORLDS[L.w], pic = n => n === '>' ? '<b>←</b>' : n === 'amnon' ? amnon('smug') : n === 'bagged' ? sprite(BAGGED) : n[0] === '^' ? `<span class="upside">${sprite(GOODS[n.slice(1)][1])}</span>` : n[0] === '*' ? `<span class="gold">${sprite(GOODS[n.slice(1)][1])}</span>` : sprite(JUNK[n] || GOODS[n][1]);
    const ban = ['skull', ...L.bad, ...(!k || L.amnon ? ['snack'] : [])], things = k && L.boss ? S.left() : S.total;
    card(`${k ? `<small class="zone" style="background:${world.band}">${world.name}</small>` : ''}<h1>${k ? 'שלב ' + k : 'בלי סוף'}</h1>${news ? `<div class="art">${news[1].map(pic).join('')}</div>` : ''}<p>${k ? news ? news[0] : 'לסיים את כל התור לפני שנגמר הזמן.' : 'כל לקוח שמסיימים מוסיף זמן, והקצב עולה לאט לאט.'}</p>`
      + `<div class="ban"><span>לא סורקים:</span>${ban.map(p => sprite(JUNK[p])).join('')}</div><p>${k ? `${things} ${L.boss ? 'מוצרים' : 'לקוחות'}, ${Math.ceil(S.time)} שניות, ` : ''}פסילה אחת ונגמר.</p>`,
      [['לפתוח קופה', () => { audioOn(); $('card').hidden = true; run(); }], ['חזרה למסלול', () => showMap()]]);
  }

  /* ---------- לקוחות ---------- */
  let S = null, V = null;
  function customer(L, kind) {
    const n = Math.round(rand(L.min, L.max)), list = [], plain = () => ({ id: pick(L.pool), junk: false });
    for (let i = 0; i < n; i++) {
      const junk = Math.random() < L.junk, it = junk ? { id: pick(['skull', 'skull', 'skull', ...L.bad]), junk } : plain(); let p = Math.random();
      if (!junk) { // לכל היותר הפתעה אחת למוצר
        if ((p -= L.flip) < 0) it.flip = true; else if ((p -= L.fake) < 0) it.fake = true; else if ((p -= L.six || 0) < 0) { it.id = 'six'; it.taps = 3; } else if ((p -= L.gold || 0) < 0) it.gold = true;
        else if (ROUND.includes(it.id) && Math.random() < L.roll) it.roll = rand(.3, .55);
      }
      if (!it.fake && !it.gold && !it.roll && Math.random() < L.bag) it.bag = true;
      list.push(it);
    }
    for (let i = 0; i < 2; i++) if (list.filter(x => !x.junk && !x.fake && !x.gold).length < 2) list[i] = plain();
    if (kind === 'amnon') for (let i = 0; i < L.snacks; i++) list.splice(1 + Math.floor(Math.random() * (list.length - 1)), 0, { id: 'snack', junk: true });
    return { kind, list, cost: 1.9 + list.length * L.gap + list.reduce((s, x) => s + (x.junk ? .1 : x.flip ? .8 : x.taps ? 1.2 : .5) + (x.bag && !x.junk ? .3 : 0), 0) };
  }
  const nextKind = (L, last) => last !== 'amnon' && Math.random() < L.amnon ? 'amnon' : pick(KINDS.filter(k => k !== last));
  function setup(k) {
    const L = k ? stageLevel(k) : endlessLevel(0), queue = [];
    S = { k, L, queue, score: 0, lives: 1, combo: 0, bad: '', served: 0, items: [], phase: 'idle', t: 0, belt: 0, flash: 0, bill: 0, bagged: 0, since: 0, cur: null, done: false, total: k ? L.customers : 0, clock: 0, speed: 1, night: false };
    S.left = () => [...(S.cur ? [S.cur] : []), ...S.queue].reduce((n, c) => n + c.list.slice(c.out || 0).filter(x => !x.junk).length, 0) + S.items.filter(x => !x.junk).length;
    $('play').style.setProperty('--wall', L.wall); $('night').className = ''; $('event').textContent = ''; $('countName').textContent = L.boss ? 'מוצרים' : 'לקוחות';
    for (let i = 0; i < (k ? L.customers : 3); i++) queue.push(customer(L, L.boss || k === 5 && i % 2 || k > 5 && i === 1 && queue[0].kind !== 'amnon' ? 'amnon' : nextKind(L, queue.at(-1)?.kind)));
    if (k && !queue.some(c => c.list.some(x => x.junk))) queue.at(-1).list.push({ id: 'skull', junk: true });
    S.time = S.full = k ? queue.reduce((s, c) => s + c.cost, 0) * L.slack : 30;
    $('items').innerHTML = ''; $('say').textContent = ''; $('combo').textContent = ''; $('stamp').hidden = true; $('dark').style.opacity = 0;
    document.querySelectorAll('.shot').forEach(e => e.remove());
    ['cust', 'palm1', 'palm2'].forEach(id => $(id).getAnimations().forEach(a => a.cancel()));
  }
  const colors = kind => kind === 'amnon' ? ['#6f9cc4', '#f3bd94', '#dc9a6f'] : [PEOPLE[kind].top, PEOPLE[kind].skin, PEOPLE[kind].dark];
  const face = (c, mood) => { if (c.mood !== mood) { c.mood = mood; $('cust').innerHTML = c.kind === 'amnon' ? amnon(mood === 'happy' ? 'smug' : mood) : person(c.kind, mood === 'furious' ? 'annoyed' : mood); } };
  function enter() {
    if (!S.k) { S.L = endlessLevel(S.served); while (S.queue.length < 3) S.queue.push(customer(S.L, nextKind(S.L, S.queue.at(-1)?.kind))); }
    S.gone?.forEach(a => a.cancel()); S.gone = null;
    const c = S.cur = S.queue.shift();
    c.out = 0; c.wait = 0; S.phase = 'enter'; S.t = .5; S.bill = 0; S.bagged = 0;
    face(c, 'smug'); const [a, b, d] = colors(c.kind);
    $('palm1').innerHTML = $('palm2').innerHTML = palm(a, b, d);
    $('say').textContent = S.L.boss ? pick(['קניתי את כל הסופר!', 'זה רק לשבת.', 'יש לי עוד עגלה בחוץ.']) : pick(SAY[c.kind]);
    ['wait1', 'wait2'].forEach((id, i) => { const q = S.queue[i] || S.L.boss && { kind: KINDS[(S.k / PER + i * 3) % KINDS.length] }; $(id).innerHTML = q ? q.kind === 'amnon' ? amnon('smug') : person(q.kind, 'smug') : ''; });
    for (const id of ['cust', 'palm1', 'palm2']) $(id).animate([{ translate: V.W * .6 + 'px 0' }, { translate: '0 0' }], { duration: 450, easing: 'ease-out' });
  }
  function leave() {
    S.phase = 'leave'; S.t = .55; S.served++; face(S.cur, 'happy');
    for (const it of [...S.items]) toss(it);
    tone(1320, .1, 'triangle', .14); tone(1760, .2, 'triangle', .14, 1760, .09);
    $('say').textContent = S.L.boss ? 'טוב, ניצחת. הפעם.' : S.cur.kind === 'amnon' ? 'יקר! אבל בסדר.' : 'תודה!';
    if (!S.k) { const more = S.cur.cost * Math.max(.3, S.L.slack * .85 - S.served * .008); S.time = Math.min(60, S.time + more); fly(`\u200E+${Math.round(more)} שניות`, V.cx, V.farY - 30); }
    S.gone = ['cust', 'palm1', 'palm2'].map(id => $(id).animate([{ translate: '0 0' }, { translate: -V.W * .75 + 'px 0' }], { duration: 330, delay: 200, easing: 'ease-in', fill: 'forwards' }));
  }

  /* ---------- מוצרים ---------- */
  function show(it) { // מצייר את המוצר לפי המצב שלו
    it.el.className = 'item' + (it.bag ? '' : it.junk ? ' junk' : it.flip ? ' upside' : it.gold ? ' gold' : '');
    it.el.innerHTML = it.bag ? sprite(BAGGED) : sprite(it.junk ? JUNK[it.id] : GOODS[it.id][1]) + (it.flip ? '<i></i>' : it.taps > 1 ? `<i class="n">${it.taps}</i>` : it.gold ? '<i class="n">‎+3</i>' : '');
  }
  function open(it) { it.bag = false; it.safe = it.age + .45; show(it); it.el.firstChild.animate([{ scale: '1.35' }, { scale: '1' }], 200); tone(360, .09, 'triangle', .12, 620); }
  function spawn() {
    const c = S.cur, lanes = [-1, 0, 1].filter(l => !S.items.some(o => o.lane === l && o.z < .3));
    if (!lanes.length) return false;
    const it = { ...c.list[c.out++], lane: pick(lanes), z: 0, age: 0, el: document.createElement('div') };
    it.lx = it.lane; show(it); it.el.item = it; $('items').append(it.el); S.items.push(it); place(it);
    $(it.lane < 0 ? 'palm1' : 'palm2').animate([{ translate: '0 0' }, { translate: `0 ${V.s * .35}px` }, { translate: '0 0' }], { duration: 260 });
    return true;
  }
  const depth = z => V.farY + (V.nearY - V.farY) * (z * .62 + z * z * .38);
  function place(it) {
    const y = depth(it.z), f = (y - V.farY) / (V.nearY - V.farY), w = V.farW + (V.nearW - V.farW) * f, a = Math.min(1, it.age / .22);
    it.x = V.cx + it.lx * w * .64; it.y = y + V.s * .12 - Math.sin(a * Math.PI) * V.s * .5 - (1 - a) * V.s * .5; it.size = .56 + .5 * f;
    it.el.style.transform = at(it.x, it.y, it.size); it.el.style.zIndex = 10 + Math.round(it.z * 50);
  }
  const at = (x, y, k, r = 0) => `translate(${x}px,${y}px) translate(-50%,-100%) scale(${k}) rotate(${r}deg)`;
  function drop(it, frames, ms) { // מוציא מהמסוע עם תנועה
    S.items.splice(S.items.indexOf(it), 1); it.el.classList.add('gone'); it.el.style.zIndex = 90;
    it.el.animate(frames, { duration: ms, easing: 'ease-in-out', fill: 'forwards' }); setTimeout(() => it.el.remove(), ms);
  }
  const toss = it => drop(it, [{ transform: at(it.x, it.y, it.size) }, { transform: at(it.x + (it.lane < 0 ? -1 : 1) * V.u * .6, it.y + V.s, it.size * .8, 80), opacity: 0 }], 380);

  function reach(it) { // היד נשלחת למוצר ומעבירה אותו על הסורק
    const el = $(it.x < V.cx ? 'hand1' : 'hand2'), rest = el.rest, up = (x, y) => `translate(${x}px,${y}px) translate(-50%,-24%)`;
    el.animate([{ transform: rest }, { transform: up(it.x, it.y - V.s * .2), offset: .25 }, { transform: up(V.cx, V.scanY + V.s * .35), offset: .6 }, { transform: rest }], { duration: 380, easing: 'ease-out' });
  }
  function hit(it) {
    if (!S || S.phase === 'end' || S.phase === 'idle' || !S.items.includes(it)) return;
    if (it.bag) return open(it);
    if (it.junk) return it.age > (it.safe || .25) && foul(it);
    if (it.flip) { it.flip = false; it.el.querySelector('i')?.remove(); it.el.classList.remove('upside'); it.el.firstChild.animate([{ rotate: '180deg' }, { rotate: '0deg' }], { duration: 170, easing: 'ease-out' }); tone(520, .05, 'triangle', .12); return; }
    reach(it);
    if (it.taps > 1) { it.taps--; show(it); it.el.firstChild.animate([{ translate: '0 -14%' }, { translate: '0 0' }], 140); tone(420 + it.taps * -60, .07, 'square', .1); return; }
    if (it.gold) { S.time = Math.min(S.full, S.time + 3); tone(1568, .2, 'triangle', .14, 2093); }
    const s = it.size, x = it.x, y = it.y;
    drop(it, [{ transform: at(x, y, s) }, { transform: at(V.cx, V.scanY + V.s * .4, 1, -8), offset: .45 }, { transform: at(V.bagX, V.H - V.s * .4, .55, 25) }], 380);
    S.combo++; S.since = 0; S.bagged++; S.bill += GOODS[it.id][0]; S.flash = .16;
    const m = Math.min(4, 1 + Math.floor(S.combo / 6)), pts = 1000 * m;
    S.score += pts; fly(it.gold ? '\u200E+3 שניות' : '\u200E+' + fmt(pts), x, y - V.s * .7);
    tone(1080 + Math.min(S.combo, 24) * 14, .08, 'square', .11);
  }
  function foul(it) {
    S.lives = 0; S.bad = it.id; S.combo = 0; snd.bad(); toss(it); face(S.cur, 'happy');
    $('stamp').textContent = it.id === 'snack' ? 'זה מהבית!' : 'פסילה!'; $('stamp').hidden = false; clearTimeout(foul.t); foul.t = setTimeout(() => { $('stamp').hidden = true; }, 750);
    $('flash').animate([{ opacity: calm ? .25 : .55 }, { opacity: 0 }], 400);
    $('scene').classList.remove('shake'); void $('scene').offsetWidth; $('scene').classList.add('shake');
    lose('foul');
  }
  function fly(txt, x, y) { const f = document.createElement('div'); f.className = 'fly'; f.textContent = txt; f.style.left = Math.min(V.W - 110, Math.max(6, x - 34)) + 'px'; f.style.top = y + 'px'; $('scene').append(f); setTimeout(() => f.remove(), 900); }

  /* ---------- לולאה ---------- */
  function tick(dt) {
    if (S.phase === 'end') return;
    S.time -= dt; S.t -= dt; S.flash -= dt; S.belt = (S.belt + dt * S.speed / S.L.travel) % 1;
    if ((S.since += dt) > 3.5) S.combo = 0;
    const c = S.cur;
    if (S.phase === 'enter' && S.t <= 0) { S.phase = 'serve'; S.t = 0; }
    else if (S.phase === 'serve') {
      c.wait += dt; if (c.wait > 2.2) $('say').textContent = '';
      if (c.out < c.list.length && S.t <= 0 && spawn()) S.t = S.L.gap;
      if (c.out === c.list.length && !S.items.some(it => !it.junk)) leave();
      else if (S.time < S.full * .25 || S.time < 6) face(c, 'annoyed');
    } else if (S.phase === 'leave' && S.t <= 0) { if (S.k && !S.queue.length) return win(); enter(); }
    S.clock += dt; const on = S.phase === 'serve';
    const fast = on && S.L.surge && S.clock % 5.5 > 4, dark = on && S.L.night && S.clock % 6.5 > 4.9;
    if (fast !== S.speed > 1) { S.speed = fast ? 2.4 : 1; $('event').textContent = fast ? 'המסוע מחליק!' : ''; if (fast) tone(300, .4, 'sawtooth', .05, 900); }
    if (dark !== S.night) { S.night = dark; $('night').className = dark ? 'on' : ''; $('event').textContent = dark ? 'הפסקת חשמל!' : ''; tone(dark ? 200 : 500, .12, 'square', .06, dark ? 70 : 700); }
    for (const it of S.items) if (it.roll && it.z > it.roll) { // מתגלגל לנתיב פנוי
      const free = [it.lane - 1, it.lane + 1].filter(l => Math.abs(l) < 2 && !S.items.some(o => o.lane === l && Math.abs(o.z - it.z) < .33));
      if (free.length) { it.lane = pick(free); it.roll = 0; it.spin = 0; } else if (it.z > .8) it.roll = 0;
    }
    for (const l of [-1, 0, 1]) { // בכל נתיב המוצר הקדמי עוצר ליד הסורק, והאחרים מאחוריו
      let stop = 1;
      for (const it of S.items.filter(o => o.lane === l).sort((a, b) => b.z - a.z)) {
        it.age += dt; if (it.age > .2) it.z = Math.min(Math.max(stop, it.z), it.z + dt * S.speed / S.L.travel);
        if (it.lx !== it.lane) { const go = it.lane - it.lx, step = Math.min(Math.abs(go), dt * 3.4) * Math.sign(go); it.lx = Math.abs(go) < .01 ? it.lane : it.lx + step; it.spin += step * 360; it.el.firstChild.style.rotate = it.lx === it.lane ? '' : it.spin + 'deg'; }
        if (it.bag && it.z > .55) open(it);
        if (it.gold && it.z >= 1 && (it.wait = (it.wait || 0) + dt) > .8) { toss(it); continue; }
        if (it.fake && it.z > .42) { it.fake = it.flip = false; it.junk = true; it.safe = it.age + .45; it.id = 'skull'; show(it); it.el.firstChild.animate([{ scale: '1.5' }, { scale: '1' }], 220); tone(240, .12, 'sawtooth', .07, 150); }
        if (it.junk && it.z >= 1) { toss(it); continue; }
        stop = it.z - .31; place(it);
      }
    }
    paint();
    if (S.time <= 0) lose('time');
  }
  function paint() {
    const n = Math.max(0, Math.ceil(S.time));
    $('score').textContent = fmt(S.score); $('lives').className = S.lives ? '' : 'out'; $('count').textContent = S.L.boss ? S.left() : S.k ? `${Math.min(S.total, S.served + 1)}/${S.total}` : S.served;
    $('secs').textContent = n + ' שניות'; $('left').style.transform = `scaleX(${Math.max(0, Math.min(1, S.time / (S.k ? S.full : 60)))})`; $('clock').className = S.time < Math.max(6, S.k ? S.full * .2 : 0) ? 'hurry' : '';
    $('combo').textContent = S.combo >= 3 ? `קומבו ${S.combo}${S.combo >= 6 ? ' ×' + Math.min(4, 1 + Math.floor(S.combo / 6)) : ''}` : '';
    $('bill').textContent = '₪' + S.bill.toFixed(2); $('bagged').textContent = S.bagged || '';
    draw();
  }
  function size() {
    const el = $('scene'), W = el.clientWidth, H = el.clientHeight, u = Math.min(W, H * .92), cx = W / 2, cv = $('counter'), r = Math.min(2, devicePixelRatio || 1);
    V = { W, H, u, cx, farY: H * .47, nearY: H * .79, farW: u * .27, nearW: u * .46, s: u * .215, scanY: H * .86, bagX: cx - u * .37, r };
    cv.width = W * r; cv.height = H * r;
    const put = (id, w, x, y, h) => Object.assign($(id).style, { width: w + 'px', left: x + 'px', top: y + 'px', height: h ? h + 'px' : '' });
    const ch = Math.min(V.farY * .94, u * .78), cw = ch / 1.2;
    $('back1').style.height = V.farY + 4 + 'px';
    put('cust', cw, cx - cw / 2, V.farY + 8 - ch, ch); put('wait1', cw * .68, cx - u * .5 - cw * .3, V.farY + 6 - ch * .68, ch * .68); put('wait2', cw * .54, cx + u * .52 - cw * .2, V.farY + 6 - ch * .54, ch * .54);
    put('palm1', u * .12, cx - cw * .42, V.farY - u * .05); put('palm2', u * .12, cx + cw * .42 - u * .12, V.farY - u * .05);
    put('bag', u * .23, V.bagX - u * .115, H - u * .2); put('till', u * .27, cx + u * .23, H - u * .165, u * .17);
    $('items').style.setProperty('--s', V.s + 'px');
    for (const [id, side] of [['hand1', -1], ['hand2', 1]]) { const h = $(id); h.style.width = u * .25 + 'px'; h.rest = `translate(${cx + side * u * .17}px,${H - u * .17}px) translate(-50%,-4%) rotate(${side * -8}deg)`; h.style.transform = h.rest; h.firstChild.style.transform = side < 0 ? 'scaleX(-1)' : ''; }
  }
  function draw() {
    const g = $('counter').getContext('2d'), { W, H, cx, farY, nearY, farW, nearW, u, r } = V;
    const quad = (y1, w1, y2, w2, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - w1, y1); g.lineTo(cx + w1, y1); g.lineTo(cx + w2, y2); g.lineTo(cx - w2, y2); g.fill(); };
    const wide = y => farW + (nearW - farW) * (y - farY) / (nearY - farY);
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, W, H);
    g.fillStyle = '#dfe4ea'; g.fillRect(0, farY, W, H - farY); g.fillStyle = '#f9fbfd'; g.fillRect(0, farY, W, 7); g.fillStyle = '#c3cbd6'; g.fillRect(0, nearY + u * .02, W, H);
    const y0 = farY + 12;
    quad(y0 - 4, wide(y0) + 9, nearY + 6, nearW + 15, '#8e99a8'); quad(y0, wide(y0), nearY, nearW, '#363d4a');
    for (let i = 0; i < 11; i++) { const z = (i + S.belt * 11 % 1) / 11, y = Math.max(y0, depth(z)), y2 = Math.max(y0, Math.min(nearY, depth(z + .045))); quad(y, wide(y), y2, wide(y2), '#464f5f'); }
    const a = nearY + u * .025, b = Math.min(H - 4, nearY + u * .2), on = S.flash > 0;
    quad(a, u * .155, b, u * .18, '#303846'); quad(a + 6, u * .14, b - 6, u * .163, on ? '#3d1418' : '#0f2b2e');
    const m = (a + b) / 2; g.strokeStyle = on ? '#ff8a80' : '#e2342d'; g.lineWidth = on ? 7 : 3.5; g.beginPath(); g.moveTo(cx - u * .13, m); g.lineTo(cx + u * .13, m); g.moveTo(cx - u * .09, a + 12); g.lineTo(cx + u * .09, b - 12); g.moveTo(cx + u * .09, a + 12); g.lineTo(cx - u * .09, b - 12); g.stroke();
  }
  function run() {
    enter();
    const me = S; let last = performance.now();
    const loop = now => { if (me !== S || S.phase === 'end') return; tick(Math.min(.05, Math.max(0, (now - last) / 1000))); last = now; requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  /* ---------- סוף ---------- */
  function win() {
    S.phase = 'end'; const k = S.k, sec = Math.ceil(S.time), bonus = sec * 500; S.score += bonus; paint();
    const part = S.time / S.full, n = part > .28 ? 3 : part > .12 ? 2 : 1, top = saveBest('kupait', S.score);
    stars[k - 1] = Math.max(n, stars[k - 1] || 0); keep(); snd.level();
    card(`<h1>${k === STAGES ? 'גמרת את כל המסלול!' : S.L.boss ? 'עברת את אמנון!' : 'התור נגמר!'}</h1><div class="big">${starText(n)}</div><div class="num">${fmt(S.score)}</div><p>${top ? 'שיא חדש! ' : ''}נשארו ${sec} שניות, בונוס של ${fmt(bonus)} נקודות.</p>`,
      k === STAGES ? [['למסלול השלבים', () => showMap()]] : [['לשלב ' + (k + 1), () => ready(k + 1)], ['למסלול השלבים', () => showMap()]]);
  }
  function lose(why) {
    const me = S, rest = S.left(); S.phase = 'end'; $('lives').className = 'out'; $('night').className = ''; $('event').textContent = ''; snd.over(); $('say').textContent = why === 'time' ? 'נמאס לנו לחכות!' : 'זה לא מהסופר!'; $('combo').textContent = '';
    face(S.cur, 'furious'); for (const it of [...S.items]) toss(it);
    ['wait1', 'wait2'].forEach((id, i) => { const q = S.queue[i] || { kind: KINDS[i] }; $(id).innerHTML = q.kind === 'amnon' ? amnon('furious') : person(q.kind, 'annoyed'); });
    const runs = S.k ? null : readRuns(); if (!S.k) saveBest('kupait_endless', S.score); // קוראים את הטבלה לפני ששיא חדש נשמר
    saveBest('kupait', S.score);
    const N = 16, from = ['cust', 'wait1', 'wait2'].map(id => { const e = $(id); return [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight * .6]; });
    for (let i = 0; i < N; i++) setTimeout(() => { // פטריות!
      if (me !== S) return;
      const [x, y] = from[i % 3], w = V.u * rand(.3, .46), tx = rand(.08, .92) * V.W, ty = rand(.12, .9) * V.H, e = document.createElement('div'), p = (a, b, k, r) => `translate(${a}px,${b}px) translate(-50%,-50%) scale(${k}) rotate(${r}deg)`, turn = rand(300, 700);
      e.className = 'shot'; e.style.width = w + 'px'; e.innerHTML = MUSHROOM; e.style.transform = p(tx, ty, 1, turn); $('scene').append(e);
      tone(300, .16, 'sine', .07, 900);
      e.animate([{ transform: p(x, y, .16, 0) }, { transform: p((x + tx) / 2, (y + ty) / 2 - V.H * .1, .5, turn / 2) }, { transform: p(tx, ty, 1.15, turn) }], { duration: 380, easing: 'ease-in' });
      setTimeout(() => { if (me !== S) return; e.innerHTML = SPLAT; splat(); if (!calm) $('scene').animate([{ translate: '0 0' }, { translate: `${rand(-9, 9)}px ${rand(4, 11)}px` }, { translate: '0 0' }], 130); }, 380);
    }, 350 + i * 130);
    setTimeout(() => { if (me === S) $('dark').style.opacity = 1; }, 350 + N * 130 + 700);
    setTimeout(() => {
      if (me !== S) return;
      const left = S.total - S.served, reason = why === 'foul' ? { skull: 'סרקת גולגולת.', shoe: 'סרקת נעל.', wrench: 'סרקת מפתח ברגים.', snack: 'סרקת את החטיף מהבית.', sock: 'סרקת גרב.', bone: 'סרקת שלד של דג.', spider: 'סרקת עכביש.' }[S.bad] : S.L.boss ? `הזמן נגמר, ו${rest === 1 ? 'נשאר מוצר אחד' : `נשארו ${rest} מוצרים`}.` : S.k ? `הזמן נגמר, ו${left === 1 ? 'נשאר לקוח אחד' : `נשארו ${left} לקוחות`} בתור.` : 'הזמן נגמר.';
      if (S.k) return showMap([`חטפת פטריות בשלב ${S.k}`, reason], S.k);
      const { score, served } = S, before = runs[0]?.s || 0, row = addRun(runs, score, served), table = rank(runs), place = table.indexOf(row) + 1, passed = place && table[place]?.p ? table[place].n : '';
      showMap();
      board(runs, row, [place === 1 ? 'מקום ראשון!' : place ? `${score > before ? 'שיא אישי! ' : ''}מקום ${place}` : 'חטפת פטריות!', `${passed ? `עקפת את ${passed}! ` : ''}${reason} ${served === 1 ? 'לקוח אחד' : served + ' לקוחות'}, ${fmt(score)} נקודות.`]);
    }, 350 + N * 130 + 1500);
  }
  function splat() {
    if (!ac) return;
    const n = Math.floor(ac.sampleRate * .15), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = .5; s.connect(f).connect(g).connect(ac.destination); s.start();
  }

  /* ---------- טבלת השיאים של בלי סוף ---------- */
  const TOP = 10; // n = שם, s = נקודות, c = לקוחות, p = פרצוף של דמות מהמשחק
  // עשר דמויות פיקטיביות שממלאות את הטבלה עד שעוקפים אותן. הן לא נשמרות, רק מוצגות
  const RIVALS = [['אמנון', 1100000, 58, 'amnon'], ['השף', 850000, 46, 'chef'], ['סבתא', 640000, 37, 'savta'], ['האוזניות', 470000, 28, 'girl'], ['המנהל', 340000, 21, 'boss'],
    ["הקפוצ'ון", 240000, 16, 'teen'], ['הגברת', 160000, 11, 'lady'], ['הממהר', 100000, 8, 'guy'], ['הסדרן', 55000, 5, 'worker'], ['הגולגולת', 20000, 2, 'skull']].map(([n, s, c, p]) => ({ n, s, c, p }));
  const rank = runs => [...runs, ...RIVALS].sort((a, b) => b.s - a.s || !!a.p - !!b.p).slice(0, TOP);
  function readRuns() { // המשחקים האמיתיים ששוחקו במכשיר הזה
    let t = []; try { t = JSON.parse(localStorage.getItem('kupait_table')) || []; } catch {}
    t = (Array.isArray(t) ? t : []).filter(x => x && x.s > 0).map(x => ({ n: String(x.n || '').slice(0, 12), s: +x.s, c: +x.c || 0 }));
    const old = best('kupait_endless'); if (!t.length && old > 0) t.push({ n: '', s: old, c: 0 }); // שיא מלפני שהייתה טבלה
    return t.sort((a, b) => b.s - a.s).slice(0, TOP);
  }
  const put = (key, v) => { try { localStorage.setItem(key, v); } catch {} };
  function addRun(runs, s, c) { // מחזיר את השורה החדשה, או null אם לא נשמרה
    let name = ''; try { name = (localStorage.getItem('kupait_name') || '').slice(0, 12); } catch {}
    const row = { n: name, s, c }, i = runs.findIndex(x => s > x.s);
    if (s > 0) runs.splice(i < 0 ? runs.length : i, 0, row); runs.length = Math.min(TOP, runs.length);
    if (!runs.includes(row)) return null;
    put('kupait_table', JSON.stringify(runs)); return row;
  }
  function board(runs = readRuns(), mine = null, head = null) {
    const table = rank(runs);
    $('boardHead').hidden = !head; if (head) $('boardHead').innerHTML = `<b>${head[0]}</b>${head[1]}`;
    $('boardRows').replaceChildren(...table.map((x, i) => {
      const tr = document.createElement('tr'), name = document.createElement(x === mine ? 'input' : 'span'); tr.className = x === mine ? 'mine' : '';
      tr.innerHTML = `<td><b class="rank r${i + 1}">${i + 1}</b></td><td></td><td>${x.c || '–'}</td><td>${fmt(x.s)}</td>`; tr.children[1].append(name);
      if (x !== mine) {
        name.textContent = x.n || 'בלי שם';
        if (x.p) name.insertAdjacentHTML('beforebegin', `<i aria-hidden="true">${x.p === 'amnon' ? amnon('smug') : x.p === 'skull' ? sprite(JUNK.skull) : person(x.p, 'smug')}</i>`);
        return tr;
      }
      Object.assign(name, { id: 'myName', value: x.n, placeholder: 'השם שלך', maxLength: 12, autocomplete: 'off', enterKeyHint: 'done' }); name.setAttribute('aria-label', 'השם שלך בטבלה');
      name.addEventListener('input', () => { x.n = name.value.trim(); put('kupait_name', x.n); put('kupait_table', JSON.stringify(runs)); });
      name.addEventListener('keydown', e => { if (e.key === 'Enter') name.blur(); });
      return tr;
    }));
    $('board').showModal(); $('boardBody').scrollTop = 0; $('boardGo').focus(); $('boardRows').querySelector('.mine')?.scrollIntoView({ block: 'nearest' });
  }
  $('openBoard').addEventListener('click', () => board());
  $('boardClose').addEventListener('click', () => $('board').close());
  $('boardGo').addEventListener('click', () => { $('board').close(); ready(0); });

  /* ---------- דפדפן החוקים ---------- */
  const good = id => sprite(GOODS[id][1]), bad = id => sprite(JUNK[id]);
  const RULES = [
    ['belt', good('milk') + good('bread') + good('tomato'), 'סורקים מוצרים', 'כל לקוח מניח מוצרים על המסוע. לוחצים על מוצר, והוא נסרק ונכנס לשקית.'],
    ['no', ['skull', 'shoe', 'wrench', 'snack'].map(k => `<span>${bad(k)}</span>`).join(''), 'את אלה לא סורקים', 'יש לך רק חיים אחד! סרקת אחד מאלה, והפסדת. פשוט נותנים להם לעבור.'],
    ['queue', person('savta', 'annoyed') + person('chef', 'annoyed') + person('teen', 'annoyed'), 'הזמן רץ', 'צריך לסיים את כל התור לפני שהפס הכחול למעלה נגמר. ככל שנשאר יותר זמן, מקבלים יותר כוכבים.'],
    ['swap', `<span class="upside">${good('cola')}</span><b>←</b>${good('cola')}<hr>${good('cheese')}<b>←</b>${bad('skull')}`, 'מוצרים עם הפתעה', 'מוצר הפוך? לחיצה אחת הופכת אותו, והשנייה סורקת. ויש מוצרים שהופכים לגולגולת באמצע הדרך!'],
    ['boom', SPLAT + amnon('furious') + MUSHROOM, 'הפסדת? פטריות!', 'הלקוחות זורקים עליך פטריות, ואתה חוזר למסלול השלבים לנסות שוב.'],
  ];
  const book = $('pages'), page = () => Math.min(RULES.length - 1, Math.round(Math.abs(book.scrollLeft) / (book.clientWidth || 1)));
  let cur = 0, idle;
  const turn = n => { cur = Math.max(0, Math.min(RULES.length - 1, n)); book.scrollTo({ left: -cur * book.clientWidth, behavior: calm ? 'auto' : 'smooth' }); mark(); }; // בעברית גוללים שמאלה
  const mark = () => { const n = cur; [...$('dots').children].forEach((e, i) => e.classList.toggle('on', i === n)); $('back').style.visibility = n ? '' : 'hidden'; $('next').textContent = n === RULES.length - 1 ? 'יאללה, לקופה!' : 'הבא'; };
  function rules() { $('rules').showModal(); cur = 0; book.scrollTo({ left: 0, behavior: 'instant' }); mark(); $('next').focus(); }
  book.innerHTML = RULES.map(([c, art, h, p], i) => `<section aria-label="חוק ${i + 1} מתוך ${RULES.length}"><div class="pic ${c}" aria-hidden="true">${art}</div><h2>${h}</h2><p>${p}</p></section>`).join('');
  $('dots').innerHTML = '<i></i>'.repeat(RULES.length);
  book.addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(() => { if ($('rules').open) { cur = page(); mark(); } }, 130); }, { passive: true }); // גם החלקה באצבע
  $('next').addEventListener('click', () => cur === RULES.length - 1 ? $('rules').close() : turn(cur + 1));
  $('back').addEventListener('click', () => turn(cur - 1));
  $('skip').addEventListener('click', () => $('rules').close());
  $('rules').addEventListener('keydown', e => { const n = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (n) { e.preventDefault(); turn(cur + n); } });
  $('rules').addEventListener('close', () => { try { localStorage.setItem('kupait_rules', '1'); } catch {} });
  $('howto').addEventListener('click', rules);

  /* ---------- חיבורים ---------- */
  $('back1').innerHTML = `<rect width="800" height="420" style="fill:var(--wall)"/><g opacity=".5">${shelfRow(150, 4)}${shelfRow(250, 1)}${shelfRow(350, 6)}</g><path d="M0 0h800v34H0z" fill="#fff" opacity=".6"/><g fill="#fff"><path d="M90 34h150l-14 16H104zM325 34h150l-14 16H339zM560 34h150l-14 16H574z"/></g>`;
  $('hand1').innerHTML = $('hand2').innerHTML = HAND; $('bag').insertAdjacentHTML('afterbegin', BAG);
  $('items').addEventListener('pointerdown', e => { const el = e.target.closest('.item'); if (el) { e.preventDefault(); hit(el.item); } });
  addEventListener('keydown', e => { // רווח = המוצר הקדמי, 1 2 3 = לפי נתיב
    if (!S || $('rules').open || $('board').open || !$('card').hidden || S.phase === 'idle') return;
    const lane = { Digit1: -1, Digit2: 0, Digit3: 1 }[e.code]; if (e.code !== 'Space' && lane === undefined) return;
    e.preventDefault(); const it = S.items.filter(o => lane === undefined || o.lane === lane).sort((a, b) => b.z - a.z)[0]; if (it && !e.repeat) hit(it);
  });
  $('track').addEventListener('click', e => { const b = e.target.closest('.stop'); if (b) ready(+b.dataset.k); });
  $('endless').addEventListener('click', () => ready(0));
  $('quit').addEventListener('click', () => showMap());
  new ResizeObserver(() => { if (S && $('scene').clientWidth) { size(); if (S.phase !== 'end') draw(); } }).observe($('scene'));
  showMap();
  let seen = false; try { seen = localStorage.getItem('kupait_rules'); } catch {}
  if (!seen) rules(); // בפעם הראשונה החוקים נפתחים לבד
}
