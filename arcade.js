// מה שמשותף לקופאית 2000 ולהטרף את האמנון: מסלול השלבים, כרטיסים, טבלת השיאים, דפי החוקים ומטר הפטריות.
// C = { id, title, endless, unit, worlds, per, ready(k), leave(), rivals, rules, start }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const starText = n => '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i>';
function Arcade(C) {
  const { worlds: WORLDS, per: PER } = C, STAGES = WORLDS.length * PER;
  document.body.insertAdjacentHTML('afterbegin', `<div id="map">
  <header><div>
    <div id="top"><h1>${C.title}</h1><button id="howto">חוקים</button></div>
    <div id="news" role="status" hidden></div>
    <div id="modes">
      <button id="endless"><b>בלי סוף</b><span>${C.endless}</span></button>
      <button id="openBoard"><svg viewBox="0 0 48 44" aria-hidden="true"><path d="M8 8h32v5c8 0 6 14-5 14-3 5-6 6-8 7v4h7v6H14v-6h7v-4c-2-1-5-2-8-7C2 27 0 13 8 13z" fill="#e2342d"/><path d="M30 8h10v5c8 0 6 14-5 14-3 5-6 6-8 7v4h7v6h-8V34c4-6 5-16 4-26z" fill="#ad1f19"/><path d="M14 8h6v14z" fill="#ff9a8f"/></svg><span>טבלת שיאים</span><strong id="record" aria-label="השיא שלך">0</strong></button>
    </div>
    <h2>מסלול השלבים<span id="total"></span></h2>
  </div></header>
  <div id="road"><div id="track"></div></div>
</div>`);
  document.body.insertAdjacentHTML('beforeend', `<div class="over" id="card" hidden></div>
<dialog id="rules" aria-label="חוקי המשחק">
  <div class="bar"><b>חוקי הקופה</b><button id="skip">דלג</button></div>
  <div id="pages" tabindex="-1"></div>
  <div id="dots" aria-hidden="true"></div>
  <div id="rulesNav"><button id="back">הקודם</button><button id="next" class="go">הבא</button></div>
</dialog>
<dialog id="board" aria-labelledby="boardTitle">
  <div class="bar"><b id="boardTitle">שיאי בלי סוף</b><button id="boardClose">סגור</button></div>
  <div id="boardBody">
    <p id="boardHead" hidden></p>
    <table id="boardTable"><thead><tr><th>מקום</th><th>שם</th><th>${C.unit}</th><th>נקודות</th></tr></thead><tbody id="boardRows"></tbody></table>
  </div>
  <button id="boardGo" class="go">לשחק בלי סוף</button>
</dialog>`);

  /* ---------- שמירה ---------- */
  const put = store.set;
  const readStars = () => { try { return (JSON.parse(store.get(C.id + '_stages')) || []).slice(0, STAGES).map(n => Math.min(3, Math.max(0, +n || 0))); } catch { return []; } };
  let stars = readStars();
  // מי שמפסיד שוב ושוב באותו שלב מקבל קצת יותר זמן: מההפסד השני, 15% על כל הפסד, ולא יותר מ-75%
  let falls = {}; try { const f = JSON.parse(store.get(C.id + '_falls')); if (f && f.constructor === Object) falls = f; } catch {}
  const fell = (k, n) => { if (n) falls[k] = Math.min(9, (+falls[k] || 0) + 1); else delete falls[k]; put(C.id + '_falls', JSON.stringify(falls)); };
  const gift = k => 1 + (k ? Math.min(5, Math.max(0, (+falls[k] || 0) - 1)) * .15 : 0);
  const giftText = (k, sec) => gift(k) > 1 && sec >= 1 ? `<p class="gift">מתנה מהקופה: עוד ${sec} שניות</p>` : '';
  const won = (k, n) => { fell(k, false); readStars().forEach((s, i) => { stars[i] = Math.max(s, stars[i] || 0); }); stars[k - 1] = Math.max(n, stars[k - 1] || 0); put(C.id + '_stages', JSON.stringify(stars)); };

  /* ---------- מסלול השלבים ---------- */
  const ROW = 112, GAP = 96, BOTTOM = 150; // GAP = מקום לשלט של כל אזור
  function showMap(news, at = 0) {
    if (news && at) fell(at, true);
    C.leave(); $('play').hidden = true; $('card').hidden = true; $('map').hidden = false;
    $('news').hidden = !news; if (news) { $('news').innerHTML = `<span><b>${news[0]}</b>${news[1]}</span><button id="again">לנסות שוב</button>`; $('again').addEventListener('click', () => C.ready(at)); }
    $('record').textContent = fmt(best(C.id + '_endless'));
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
  $('track').addEventListener('click', e => { const b = e.target.closest('.stop'); if (b) C.ready(+b.dataset.k); });
  $('endless').addEventListener('click', () => C.ready(0));

  /* ---------- פטריות! ---------- */
  // host = על מה זורקים, from = נקודות שמהן זורקים, size = גודל פטרייה, alive = האם המשחק הזה עוד פתוח
  function mushrooms(host, from, size, alive, done) {
    const N = 16, W = host.clientWidth, H = host.clientHeight;
    for (let i = 0; i < N; i++) setTimeout(() => {
      if (!alive()) return;
      const [x, y] = from[i % from.length], w = size * rand(.3, .46), tx = rand(.08, .92) * W, ty = rand(.12, .9) * H, e = document.createElement('div'), p = (a, b, k, r) => `translate(${a}px,${b}px) translate(-50%,-50%) scale(${k}) rotate(${r}deg)`, turn = rand(300, 700);
      e.className = 'shot'; e.style.width = w + 'px'; e.innerHTML = MUSHROOM; e.style.transform = p(tx, ty, 1, turn); host.append(e);
      tone(300, .16, 'sine', .07, 900);
      e.animate([{ transform: p(x, y, .16, 0) }, { transform: p((x + tx) / 2, (y + ty) / 2 - H * .1, .5, turn / 2) }, { transform: p(tx, ty, 1.15, turn) }], { duration: 380, easing: 'ease-in' });
      setTimeout(() => { if (!alive()) return; e.innerHTML = SPLAT; splat(); if (!calm) host.animate([{ translate: '0 0' }, { translate: `${rand(-9, 9)}px ${rand(4, 11)}px` }, { translate: '0 0' }], 130); }, 380);
    }, 350 + i * 130);
    setTimeout(() => { if (alive()) $('dark').style.opacity = 1; }, 350 + N * 130 + 700);
    setTimeout(() => { if (alive()) done(); }, 350 + N * 130 + 1500);
  }
  function splat() {
    if (!ac || quiet) return;
    const n = Math.floor(ac.sampleRate * .15), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    s.buffer = b; f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = .5; s.connect(f).connect(g).connect(ac.destination); s.start();
  }

  /* ---------- טבלת השיאים של בלי סוף ---------- */
  const TOP = 10; // n = שם, s = נקודות, c = כמה לקוחות, p = פרצוף של דמות מהמשחק
  // עשר דמויות פיקטיביות שממלאות את הטבלה עד שעוקפים אותן. הן לא נשמרות, רק מוצגות
  const RIVALS = C.rivals.map(([n, s, c, p]) => ({ n, s, c, p }));
  const rank = runs => [...runs, ...RIVALS].sort((a, b) => b.s - a.s || !!a.p - !!b.p).slice(0, TOP);
  const saveRuns = runs => device.set(C.id + '_table', JSON.stringify(runs)); // טבלה אחת לכל השחקנים במכשיר
  function readRuns() { // המשחקים האמיתיים ששוחקו במכשיר הזה
    let t = []; try { t = JSON.parse(device.get(C.id + '_table')) || []; } catch {}
    t = (Array.isArray(t) ? t : []).filter(x => x && x.s > 0).map(x => ({ n: String(x.n || '').slice(0, 12), s: +x.s, c: +x.c || 0 }));
    const old = best(C.id + '_endless'); if (!t.length && old > 0) t.push({ n: '', s: old, c: 0 }); // שיא מלפני שהייתה טבלה
    return t.sort((a, b) => b.s - a.s).slice(0, TOP);
  }
  function addRun(runs, s, c) { // מחזיר את השורה החדשה, או null אם לא נשמרה
    const name = (store.get('kupait_name') || Players.now.name).slice(0, 12); // אותו שם בכל המשחקים
    const row = { n: name, s, c }, i = runs.findIndex(x => s > x.s);
    if (s > 0) runs.splice(i < 0 ? runs.length : i, 0, row); runs.length = Math.min(TOP, runs.length);
    if (!runs.includes(row)) return null;
    saveRuns(runs); return row;
  }
  function board(runs = readRuns(), mine = null, head = null) {
    const table = rank(runs);
    $('boardHead').hidden = !head; if (head) $('boardHead').innerHTML = `<b>${head[0]}</b>${head[1]}`;
    $('boardRows').replaceChildren(...table.map((x, i) => {
      const tr = document.createElement('tr'), name = document.createElement(x === mine ? 'input' : 'span'); tr.className = x === mine ? 'mine' : '';
      tr.innerHTML = `<td><b class="rank r${i + 1}">${i + 1}</b></td><td></td><td>${x.c || '–'}</td><td>${fmt(x.s)}</td>`; tr.children[1].append(name);
      if (x !== mine) {
        name.textContent = x.n || 'בלי שם';
        if (x.p) name.insertAdjacentHTML('beforebegin', `<i aria-hidden="true">${x.p === 'amnon' ? amnon('smug') : x.p === 'skull' ? sprite(JUNK.skull) : x.p === 'mushroom' ? MUSHROOM : person(x.p, 'smug')}</i>`);
        return tr;
      }
      Object.assign(name, { id: 'myName', value: x.n, placeholder: 'השם שלך', maxLength: 12, autocomplete: 'off', enterKeyHint: 'done' }); name.setAttribute('aria-label', 'השם שלך בטבלה');
      name.addEventListener('input', () => { x.n = name.value.trim(); put('kupait_name', x.n); saveRuns(runs); });
      name.addEventListener('keydown', e => { if (e.key === 'Enter') name.blur(); });
      return tr;
    }));
    $('board').showModal(); $('boardBody').scrollTop = 0; $('boardGo').focus(); $('boardRows').querySelector('.mine')?.scrollIntoView({ block: 'nearest' });
  }
  // נגמר משחק בלי סוף: השיא נשמר מיד, והטבלה נפתחת כשקוראים לפונקציה שחוזרת
  function endRun(score, count) {
    const runs = readRuns(), before = best(C.id + '_endless'); saveBest(C.id + '_endless', score); // קוראים את הטבלה לפני ששיא חדש נשמר
    return text => {
      const row = addRun(runs, score, count), table = rank(runs), place = table.indexOf(row) + 1, passed = place && table[place]?.p ? table[place].n : '';
      showMap();
      board(runs, row, [place === 1 ? 'מקום ראשון!' : place ? `${score > before ? 'שיא אישי! ' : ''}מקום ${place}` : 'חטפת פטריות!', `${passed ? `עקפת את ${passed}! ` : ''}${text}, ${fmt(score)} נקודות.`]);
    };
  }
  $('openBoard').addEventListener('click', () => board());
  $('boardClose').addEventListener('click', () => $('board').close());
  $('boardGo').addEventListener('click', () => { $('board').close(); C.ready(0); });

  /* ---------- דפדפן החוקים ---------- */
  const RULES = C.rules; // [סוג ציור, ציור, כותרת, משפט]
  const book = $('pages'), page = () => Math.min(RULES.length - 1, Math.round(Math.abs(book.scrollLeft) / (book.clientWidth || 1)));
  let cur = 0, idle;
  const turn = n => { cur = Math.max(0, Math.min(RULES.length - 1, n)); book.scrollTo({ left: -cur * book.clientWidth, behavior: calm ? 'auto' : 'smooth' }); mark(); }; // בעברית גוללים שמאלה
  const mark = () => { const n = cur; [...$('dots').children].forEach((e, i) => e.classList.toggle('on', i === n)); $('back').style.visibility = n ? '' : 'hidden'; $('next').textContent = n === RULES.length - 1 ? C.start : 'הבא'; };
  function rules() { $('rules').showModal(); cur = 0; book.scrollTo({ left: 0, behavior: 'instant' }); mark(); $('next').focus(); }
  book.innerHTML = RULES.map(([c, art, h, p], i) => `<section aria-label="חוק ${i + 1} מתוך ${RULES.length}"><div class="pic ${c}" aria-hidden="true">${art}</div><h2>${h}</h2><p>${p}</p></section>`).join('');
  $('dots').innerHTML = '<i></i>'.repeat(RULES.length);
  book.addEventListener('scroll', () => { clearTimeout(idle); idle = setTimeout(() => { if ($('rules').open) { cur = page(); mark(); } }, 130); }, { passive: true }); // גם החלקה באצבע
  $('next').addEventListener('click', () => cur === RULES.length - 1 ? $('rules').close() : turn(cur + 1));
  $('back').addEventListener('click', () => turn(cur - 1));
  $('skip').addEventListener('click', () => $('rules').close());
  $('rules').addEventListener('keydown', e => { const n = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (n) { e.preventDefault(); turn(cur + n); } });
  $('rules').addEventListener('close', () => put(C.id + '_rules', '1'));
  $('howto').addEventListener('click', rules);

  function open() {
    showMap();
    if (!store.get(C.id + '_rules')) rules(); // בפעם הראשונה החוקים נפתחים לבד
  }
  return { STAGES, showMap, card, won, mushrooms, endRun, open, gift, giftText };
}
