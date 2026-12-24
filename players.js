// כרטיס מועדון: הרשמה, החלפת שחקן והעברת ההתקדמות למכשיר אחר
const Club = (() => {
  const FACES = { amnon: 'אמנון', kochava: 'כוכבה', teen: "הקפוצ'ון", girl: 'האוזניות', guy: 'הממהר', lady: 'הגברת', worker: 'הסדרן', chef: 'השף', savta: 'סבתא', boss: 'המנהל' };
  // id = השם שבו המשחק שומר שלבים, rec = השם של השיא
  const GAMES = [{ id: 'kupait', rec: 'kupait', name: 'קופאית 2000' }, { id: 'sign', rec: 'jaja2', name: "ג'עג'ע את האמנון" }, { id: 'amnon', rec: 'hatref2', name: 'הטרף את האמנון' }, { id: 'tokef', rec: 'tokef', name: 'פג תוקף!' }];
  const STAGES = 50, MAX = GAMES.length * STAGES * 3;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  // האורח: שקית נייר של סופר על הראש
  const GUEST = '<svg viewBox="0 0 200 240" aria-hidden="true"><path d="M18 240c0-42 32-62 82-62s82 20 82 62z" fill="#7b8798"/><path d="M146 188c22 8 36 26 36 52h-32z" fill="#626d7d"/><path d="M46 44l13 11 14-11 13 11 14-11 14 11 13-11 14 11 13-11 6 142H40z" fill="#d3a56d"/><path d="M134 50l7 5 13-11 6 142h-30z" fill="#b08248"/><circle cx="80" cy="110" r="14" fill="#3a2b1c"/><circle cx="120" cy="110" r="14" fill="#3a2b1c"/><circle cx="83" cy="110" r="5" fill="#fff"/><circle cx="123" cy="110" r="5" fill="#fff"/><path d="M78 148q22 18 44 0" fill="none" stroke="#3a2b1c" stroke-width="6" stroke-linecap="round"/></svg>';
  const face = f => f === 'guest' ? GUEST : f === 'amnon' ? amnon('smug') : person(FACES[f] ? f : 'guy', 'happy');
  const json = s => { try { return JSON.parse(s); } catch { return null; } };
  const int = n => Number.isFinite(+n) ? Math.min(1e9, Math.max(0, Math.round(+n))) : 0;

  /* ---------- מה שמור לשחקן ---------- */
  function load(p) { // לכל משחק: כוכבים בכל שלב, שיא, שיא בלי סוף וכמה לקוחות היו בו
    const s = Players.store(p);
    return GAMES.map(g => {
      const a = json(s.get(g.id + '_stages')), stars = Array.from({ length: STAGES }, (_, i) => Math.min(3, int(Array.isArray(a) ? a[i] : 0))), end = int(s.get('kupa_' + g.id + '_endless'));
      const runs = json(device.get(g.id + '_table')), row = Array.isArray(runs) && runs.find(r => r && r.s === end);
      return { stars, best: Math.max(int(s.get('kupa_' + g.rec)), g.id === 'kupait' ? int(s.get('kupait2000_high')) : 0), end, count: row ? int(row.c) : 0 };
    });
  }
  const starSum = data => data.reduce((a, g) => a + g.stars.reduce((x, y) => x + y, 0), 0);
  const played = data => data.some(g => g.best || g.end || g.stars.some(Boolean));
  function merge(p, data) { // תמיד נשאר מה שיותר טוב, אז אי אפשר לאבד התקדמות
    const s = Players.store(p), mine = load(p); let ok = true; const set = (k, v) => { ok = s.set(k, v) && ok; };
    GAMES.forEach((g, i) => {
      const a = mine[i], b = data[i];
      if (b.stars.some((n, j) => n > a.stars[j])) set(g.id + '_stages', JSON.stringify(a.stars.map((n, j) => Math.max(n, b.stars[j]))));
      if (b.best > a.best) set('kupa_' + g.rec, b.best);
      if (b.best || b.end || b.stars.some(Boolean)) set(g.id + '_rules', '1');
      if (b.end > a.end) {
        set('kupa_' + g.id + '_endless', b.end);
        const old = json(device.get(g.id + '_table')), runs = Array.isArray(old) ? old : [];
        device.set(g.id + '_table', JSON.stringify([...runs, { n: p.name, s: b.end, c: b.count }].sort((x, y) => y.s - x.s).slice(0, 10)));
      }
    });
    return ok;
  }

  /* ---------- קוד העברה ---------- */
  function pack(p) { // בלי הנקמות: הן פרטיות
    const body = [1, p.name, p.face, load(p).map(g => [g.stars.join('').replace(/0+$/, ''), g.best, g.end, g.count])];
    return btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(body)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function unpack(text) { // מקבל קישור או קוד, ומחזיר null אם הוא לא תקין
    try {
      const code = (String(text).match(/card=([\w-]+)/) || String(text).trim().match(/^([\w-]+)$/))[1];
      const b = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
      const name = String(b[1]).trim().slice(0, 12); if (b[0] !== 1 || !name || b[3].length < 3 || b[3].length > GAMES.length) return null;
      while (b[3].length < GAMES.length) b[3].push(['', 0, 0, 0]); // קוד מלפני שנוסף משחק
      return { name, face: Object.hasOwn(FACES, b[2]) ? b[2] : 'guy', data: b[3].map(([s, best, end, count]) => { if (!/^[0-3]{0,50}$/.test(s)) throw 0; return { stars: Array.from({ length: STAGES }, (_, i) => +(s[i] || 0)), best: int(best), end: int(end), count: int(count) }; }) };
    } catch { return null; }
  }
  const canLink = /^https?:$/.test(location.protocol) && !window.claude && !window.kupaApp; // בעמוד הפרטי ובאפליקציה לטלפון אין כתובת לשלוח, אז נותנים רק קוד

  /* ---------- מסכים ---------- */
  let box, body, me = Players.now, back = null;
  const starText = n => `<span class="st">★ ${n}</span>`;
  const cardHtml = (name, f, data) => `<div class="mcard"><i>${face(f)}</i><div><small>מועדון הקופה</small><b>${name ? esc(name) : 'הכינוי שלך'}</b>${data ? starText(`${starSum(data)}/${MAX}`) : ''}</div></div>`;
  function view(title, html, on = {}, prev = null) {
    $('clubTitle').textContent = title; body.innerHTML = html; body.scrollTop = 0; back = prev; $('clubBack').hidden = !prev;
    for (const [id, f] of Object.entries(on)) $(id).addEventListener(id === 'cForm' ? 'submit' : 'click', e => { e.preventDefault(); f(e.currentTarget, e); });
    if (!box.open) box.showModal();
  }
  const clean = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } }; // מוחק את הקוד מהכתובת
  const enter = p => { Players.choose(p); clean(); location.reload(); };
  const BLOCKED = 'הדפדפן הזה חוסם שמירה, אולי כי זה חלון פרטי. כדאי לפתוח בחלון רגיל.';

  function form(old, prev) { // הרשמה, או שינוי כרטיס קיים
    let f = old?.face || Object.keys(FACES)[Math.floor(Math.random() * 10)];
    const before = !old && me.guest ? load(me) : null, had = before && played(before);
    view(old ? 'לשנות את הכרטיס' : 'הרשמה למועדון', `<form id="cForm" novalidate><div id="cPrev"></div>
      <label for="cName">איך לקרוא לך?</label><input id="cName" type="text" maxlength="12" autocomplete="off" enterkeyhint="done" placeholder="כינוי" aria-describedby="cErr">
      <p id="cErr" role="alert" hidden></p>
      <fieldset><legend>בוחרים דמות</legend><div class="faces">${Object.entries(FACES).map(([k, n]) => `<label><input type="radio" name="face" value="${k}" ${k === f ? 'checked' : ''}><i>${face(k)}</i><span class="vh">${n}</span></label>`).join('')}</div></fieldset>
      ${had ? `<p class="note">מה שכבר שיחקת במכשיר הזה נשמר בכרטיס${starSum(before) ? `: ${starText(starSum(before))}` : '.'}</p>` : ''}
      <button class="go">${old ? 'לשמור' : 'להירשם'}</button>
      ${old ? '<button type="button" class="soft bad" id="cDel">למחוק את הכרטיס</button>' : '<div class="pair"><button type="button" class="soft" id="cGuest">לשחק כאורח</button><button type="button" class="soft" id="cHave">יש לי כרטיס במכשיר אחר</button></div><p class="note">בלי סיסמה ובלי אימייל. עדיף כינוי ולא שם מלא.</p>'}</form>`,
    { cForm: () => {
      const name = input.value.trim().replace(/\s+/g, ' '), twin = Players.list().some(p => p.id !== old?.id && p.name === name);
      const err = !name ? 'צריך לכתוב כינוי.' : name === 'אורח' ? 'הכינוי הזה שמור לאורחים. צריך כינוי אחר.' : twin ? 'כבר יש כרטיס עם הכינוי הזה. צריך כינוי אחר.' : '';
      if (err) return fail(err);
      const p = old ? Players.edit(old.id, { name, face: f }) && old : Players.add(name, f, me.guest);
      if (!p) return fail(BLOCKED);
      if (!old && before) GAMES.forEach((g, i) => { const t = json(device.get(g.id + '_table')), r = Array.isArray(t) && before[i].end && t.find(r => r?.n === me.name && r.s === before[i].end); if (r) { r.n = name; device.set(g.id + '_table', JSON.stringify(t)); } }); // השיא של האורח מקבל את השם החדש
      Players.store(p).set('kupait_name', name); audioOn(); snd.level();
      try { navigator.storage?.persist?.().catch(() => {}); } catch {} // מבקשים מהדפדפן לא למחוק את השמירה
      enter(old ? me : p);
    }, ...(old ? { cDel: () => del(old) } : { cHave: () => paste(() => form(null, prev)), cGuest: () => me.guest ? box.close() : enter(Players.guest()) }) }, prev);
    const input = $('cName'), fail = t => { $('cErr').textContent = t; $('cErr').hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); };
    const show = () => { $('cPrev').innerHTML = cardHtml(input.value.trim(), f, old ? load(old) : had ? before : null); };
    input.value = old?.name || (before && store.get('kupait_name') || '').slice(0, 12);
    input.addEventListener('input', () => { $('cErr').hidden = true; input.removeAttribute('aria-invalid'); show(); });
    body.querySelector('.faces').addEventListener('change', e => { f = e.target.value; show(); audioOn(); snd.scan(); });
    show();
  }
  function mine() {
    const data = load(me);
    view('הכרטיס שלי', `${cardHtml(me.name, me.face, data)}
      <ul class="sums">${GAMES.map((g, i) => `<li><b>${g.name}</b>${starText(data[i].stars.reduce((a, b) => a + b, 0))}<span>שיא ${fmt(Math.max(data[i].best, data[i].end))}</span></li>`).join('')}</ul>
      <p class="note">ההתקדמות נשמרת לבד במכשיר הזה.</p>
      <button type="button" class="go" id="cMove">להעביר למכשיר אחר</button>
      <div class="pair"><button type="button" class="soft" id="cSwap">להחליף שחקן</button><button type="button" class="soft" id="cEdit">לשנות כינוי או דמות</button></div>`,
    { cMove: move, cSwap: swap, cEdit: () => form(me, mine) });
  }
  function swap() {
    const list = [...Players.list(), Players.guest()], left = played(load(Players.guest()));
    view('מי משחק?', `<div class="who">${list.map((p, i) => `<button type="button" id="cP${i}" ${p.id === me.id ? 'aria-current="true"' : ''}><i>${face(p.face)}</i><b>${esc(p.name)}</b>${starText(starSum(load(p)))}</button>`).join('')}</div>
      <p class="note">אורח משחק בלי כרטיס, ולא משנה כלום בכרטיסים של אחרים.</p>
      <button type="button" class="go" id="cNew">${me.guest ? 'להירשם ולשמור' : 'להוסיף שחקן'}</button>${left ? '<button type="button" class="soft bad" id="cZero">אורח חדש, להתחיל מאפס</button>' : ''}`,
    { ...Object.fromEntries(list.map((p, i) => ['cP' + i, () => p.id === me.id ? box.close() : enter(p)])), cNew: () => form(null, swap), ...(left ? { cZero: zero } : {}) }, me.guest ? null : mine);
  }
  function zero() { // אורח חדש מתחיל נקי
    view('אורח חדש?', `${cardHtml('אורח', 'guest', load(Players.guest()))}<p>הכוכבים, השיאים והנקמות של האורח הקודם יימחקו, ואי אפשר להחזיר אותם. הכרטיסים של השחקנים לא משתנים.</p>
      <button type="button" class="go" id="cKeep">לא, להשאיר</button><button type="button" class="soft bad" id="cYes">כן, להתחיל מאפס</button>`,
    { cKeep: swap, cYes: () => { Players.resetGuest(); enter(Players.guest()); } }, swap);
    $('cKeep').focus();
  }
  function del(p) {
    view('למחוק את הכרטיס?', `${cardHtml(p.name, p.face, load(p))}<p>כל הכוכבים, השיאים והנקמות של <bdi>${esc(p.name)}</bdi> במכשיר הזה יימחקו, ואי אפשר להחזיר אותם.</p>
      <button type="button" class="go" id="cKeep">להשאיר</button><button type="button" class="soft bad" id="cYes">כן, למחוק</button>`,
    { cKeep: mine, cYes: () => { Players.remove(p); location.reload(); } }, () => form(p, mine));
    $('cKeep').focus();
  }
  function move() {
    const text = canLink ? `${location.origin}${location.pathname}#card=${pack(me)}` : pack(me);
    view('למכשיר אחר', `<ol class="steps">${canLink ? '<li>שולחים לעצמך את הקישור.</li><li>פותחים אותו בטלפון או במחשב השני.</li><li>כל הכוכבים והשיאים שם.</li>' : '<li>מעתיקים את הקוד ושולחים לעצמך.</li><li>במכשיר השני לוחצים על "הרשמה", ואז "יש לי כרטיס במכשיר אחר".</li><li>מדביקים את הקוד.</li>'}</ol>
      <textarea id="cCode" readonly dir="ltr" rows="3" aria-label="${canLink ? 'קישור' : 'קוד'} להעברה"></textarea>
      <button type="button" class="go" id="cCopy">להעתיק</button>${canLink && navigator.share ? '<button type="button" class="soft" id="cShare">לשלוח</button>' : ''}
      <p class="note">זה צילום של ההתקדמות עכשיו. שיחקת עוד? שולחים שוב, ותמיד נשאר מה שיותר טוב. הנקמות לא עוברות, כי הן פרטיות.</p>`,
    { cCopy: async b => {
      let ok = true; try { await navigator.clipboard.writeText(text); } catch { $('cCode').select(); try { ok = document.execCommand('copy'); } catch { ok = false; } }
      b.textContent = ok ? 'הועתק!' : 'צריך לסמן ולהעתיק ביד'; if (ok) { audioOn(); snd.good(); }
    }, ...(canLink && navigator.share ? { cShare: () => navigator.share({ title: 'הכרטיס שלי בקופה ראשית', url: text }).catch(() => {}) } : {}) }, mine);
    $('cCode').value = text;
  }
  function paste(prev) {
    view('כרטיס ממכשיר אחר', `<ol class="steps"><li>במכשיר הראשון פותחים את "הכרטיס שלי".</li><li>לוחצים "להעביר למכשיר אחר" ומעתיקים.</li><li>מדביקים כאן:</li></ol>
      <form id="cForm" novalidate><textarea id="cCode" dir="ltr" rows="3" aria-label="הקישור או הקוד" aria-describedby="cErr"></textarea><p id="cErr" role="alert" hidden>הקוד לא שלם. כדאי להעתיק אותו שוב.</p><button class="go">להמשיך</button></form>`,
    { cForm: () => { const got = unpack($('cCode').value); if (got) take(got, () => paste(prev)); else { $('cErr').hidden = false; $('cCode').focus(); } } }, prev);
    $('cCode').focus();
  }
  function take(got, prev = null) { // כרטיס שהגיע ממכשיר אחר
    const twin = Players.list().find(p => p.name === got.name), first = !twin && !Players.list().length && played(load(me));
    view('הגיע כרטיס!', `${cardHtml(got.name, got.face, got.data)}<p>${twin ? 'הכרטיס הזה כבר נמצא כאן. ההתקדמות תתווסף אליו, ובכל שלב יישאר מה שיותר טוב.' : 'לטעון את הכרטיס למכשיר הזה?'}${first ? ' גם מה שכבר שיחקת כאן יישאר.' : ''}</p>
      <p id="cErr" role="alert" hidden>${BLOCKED}</p><button type="button" class="go" id="cTake">כן, זה הכרטיס שלי</button><button type="button" class="soft" id="cNo">לא</button>`,
    { cTake: () => {
      const p = twin || Players.add(got.name, got.face);
      if (!p || !merge(p, got.data)) { $('cErr').hidden = false; return; }
      if (!twin) Players.store(p).set('kupait_name', got.name);
      audioOn(); snd.level(); enter(p);
    }, cNo: () => box.close() }, prev);
  }

  /* ---------- הפס בקופה הראשית ---------- */
  function strip() {
    const data = load(me);
    $('club').innerHTML = !me.guest ? `<i>${face(me.face)}</i><span><b>${esc(me.name)}</b><small>${starText(`${starSum(data)}/${MAX}`)} נשמר</small></span><em>הכרטיס שלי</em>`
      : `<i>${GUEST}</i><span><b>אורח</b><small>${starText(`${starSum(data)}/${MAX}`)} בלי כרטיס</small></span><em>${Players.list().length ? 'להחליף' : 'הרשמה'}</em>`;
  }
  function arrive() { // נכנסו מקישור העברה
    if (!/^#card=/.test(location.hash)) return false;
    const got = unpack(location.hash); clean();
    if (got) take(got); else view('הכרטיס לא נפתח', '<p>הקישור לא שלם. כדאי להעתיק אותו שוב מהמכשיר הראשון.</p><button type="button" class="go" id="cNo">הבנתי</button>', { cNo: () => box.close() });
    return true;
  }
  function start() {
    document.body.insertAdjacentHTML('beforeend', `<dialog id="clubBox" aria-labelledby="clubTitle"><div class="cbar"><button type="button" id="clubBack" hidden>חזרה</button><b id="clubTitle"></b><button type="button" id="clubClose">סגור</button></div><div id="clubBody"></div></dialog>`);
    box = $('clubBox'); body = $('clubBody');
    $('clubClose').addEventListener('click', () => box.close()); $('clubBack').addEventListener('click', () => back?.());
    box.addEventListener('close', () => { if (me.guest) device.set('kupa_later', '1'); });
    $('club').addEventListener('click', () => { audioOn(); snd.scan(); !me.guest ? mine() : Players.list().length ? swap() : form(); });
    addEventListener('hashchange', arrive);
    strip();
    if (!arrive() && me.guest && !Players.list().length && !location.hash && !device.get('kupa_later')) form(); // בפעם הראשונה ההרשמה נפתחת לבד
  }
  return { start, strip, view, move, guest: me.guest, played: () => played(load(me)) };
})();
