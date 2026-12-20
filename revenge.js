// ריבנג' פור יו: ניהול נקמות. כל נקמה היא "חשבון פתוח" עם מי, מתי, על מה ורעיונות.
const Revenge = (() => {
  const KEY = 'kupa_revenges', DRAFT = (Players.now?.pre || '') + 'kupa_revenge_draft';
  const FUNNY = ['לשלוח חשבונית על עוגמת נפש', 'לספור בקול כל ביס, עד 47', 'לתת תג "עובד מצטיין" ורשימת מטלות', 'לזמזם מוזיקת המתנה אחרי כל שאלה', 'לענות על הכול: "זה לא במבצע"', 'להשאיר דוח חניה על הכיסא',
    'לכרוז את השם ברמקול: "נא לגשת לקופה"', 'להחליף את הענבים בזיתים', 'להחביא את השלט ולהשאיר מפת אוצר', 'לארוז מסטיק אחד בעשרים שקיות', 'לבקש קבלה על כל דבר', 'להדביק פתק "פג תוקף" על הכרית',
    'לדבר יום שלם רק בחרוזים', 'לשבור את השיא בקופאית 2000 ולהזכיר את זה כל היום', 'לסלוח, אבל בקול מאוד דרמטי'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clean = (id, d) => ({ id, who: String(d.who || ''), when: /^\d{4}-\d\d-\d\d$/.test(d.when) ? d.when : '', why: String(d.why || ''), done: !!d.done, made: +d.made || 0, at: +d.at || 0,
    ideas: (Array.isArray(d.ideas) ? d.ideas : []).map(x => ({ t: String(x?.t || ''), done: !!x?.done })) });

  /* ---------- שמירה ---------- */
  // remote = מה ששמור בחשבון, local = מה ששמור רק במכשיר, pending = שינויים בדרך לחשבון (null = מחיקה)
  let remote = new Map(), col = null, mode = 'wait', refused = false;
  const local = new Map(), pending = new Map(), chain = {};
  try { for (const d of JSON.parse(store.get(KEY)) || []) local.set(d.id, clean(d.id, d)); } catch {}
  const persist = () => store.set(KEY, JSON.stringify([...local.values()]));
  const items = () => { const m = new Map([...remote, ...local]); for (const [id, it] of pending) it ? m.set(id, it) : m.delete(id); return [...m.values()].sort((a, b) => b.made - a.made); };
  const find = id => items().find(x => x.id === id);

  // כתיבה אחת בכל פעם לכל נקמה, תמיד של הגרסה האחרונה
  const push = id => chain[id] = (chain[id] || Promise.resolve()).then(async () => {
    const it = pending.get(id);
    if (it === undefined) return;
    try {
      if (!col) throw 0;
      if (it) { const { id: _, ...body } = it; await col.doc(id).set(body); remote.set(id, it); } else { await col.doc(id).delete(); remote.delete(id); }
      local.delete(id); persist();
    } catch { // אין הרשאה או חיבור: ממשיכים לשמור במכשיר עד הכניסה הבאה
      if (it) { local.set(id, it); persist(); } else if (remote.has(id)) toast('המחיקה לא נשמרה. כדאי לנסות שוב.');
      if (it && col) { col = null; refused = true; mode = 'local'; toast('לא הצלחתי לשמור בחשבון. מעכשיו שומרים רק במכשיר הזה.'); }
    }
    if (pending.get(id) === it) pending.delete(id);
    render();
  });
  function save(it) {
    it = { ...it, at: Date.now() };
    if (col) { pending.set(it.id, it); push(it.id); } else { local.set(it.id, it); if (!persist()) toast('הדפדפן חוסם שמירה. הרשימה תימחק כשיוצאים.'); }
    render();
  }
  function remove(id) {
    if (!col && remote.has(id)) { toast('אין חיבור כרגע. אפשר למחוק כשהוא יחזור.'); return false; }
    local.delete(id); persist();
    if (remote.has(id) || pending.has(id)) { pending.set(id, null); push(id); }
    render(); return true;
  }
  async function connect() {
    const timer = setTimeout(() => settle('local'), 10000);
    const fail = () => { clearTimeout(timer); col = null; settle('local'); };
    if (!window.claude?.use || Players.now?.pre) return fail(); // הרשימה שבחשבון שייכת לשחקן הראשון
    try {
      const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
      const uid = db && user && await user.id();
      if (!uid || await user.can('data.write') === false) return fail(); // אורח: שומרים במכשיר שלו
      const c = db.collection('data/users/' + uid);
      c.onSnapshot(s => {
        remote = new Map(s.docs.map(d => [d.id, clean(d.id, d.data())]));
        if (s.metadata.fromCache) return render();
        clearTimeout(timer);
        if (!col && !refused) { // מה שנשמר במכשיר לפני החיבור עובר לחשבון
          col = c;
          for (const [id, it] of local) if (!remote.has(id) || it.at > remote.get(id).at) { pending.set(id, it); push(id); } else { local.delete(id); persist(); }
        }
        if (col) mode = 'db';
        render();
      }, fail);
    } catch { fail(); }
  }
  const settle = m => { mode = m; render(); };

  /* ---------- מסך ---------- */
  let open = '', tab = 'open', editing = null, onCount = () => {}, undo = null, toastT;
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = s => { if (!s) return 'לא ידוע'; const t = new Date(), y = new Date(); y.setDate(y.getDate() - 1); if (s === iso(t)) return 'היום'; if (s === iso(y)) return 'אתמול'; const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const count = n => n === 0 ? 'אין חשבון פתוח' : n === 1 ? 'חשבון פתוח אחד' : n + ' חשבונות פתוחים';
  const ideas = n => n === 0 ? 'עוד אין רעיון' : n === 1 ? 'רעיון אחד' : n + ' רעיונות';
  const facts = it => `<dl><dt>מתי</dt><dd>${day(it.when)}</dd><dt>על מה</dt><dd>${esc(it.why)}</dd></dl>`;

  // מצייר מחדש רק כשמשהו השתנה, ומחזיר את הפוקוס למקום
  const put = (el, html) => { if (el.now === html) return; const f = el.contains(document.activeElement) && document.activeElement.id; el.innerHTML = el.now = html; if (f) $(f)?.focus(); };

  function render() {
    const all = items(), n = all.filter(x => !x.done).length;
    onCount(mode === 'wait' && !all.length ? 'טוען...' : count(n));
    $('revCount').textContent = mode === 'wait' && !all.length ? 'טוען...' : count(n);
    $('revNote').textContent = { wait: 'מביא את הנקמות שלך', db: 'פרטי. רק מהחשבון שלך רואים את הרשימה.', local: 'הרשימה שמורה רק במכשיר הזה.' }[mode];
    $('revOpen').textContent = `פתוחים (${n})`; $('revDone').textContent = `סגורים (${all.length - n})`;
    $('revOpen').setAttribute('aria-pressed', tab === 'open'); $('revDone').setAttribute('aria-pressed', tab === 'done');
    $('revFind').hidden = all.length < 6 && !$('revFind').value;
    const q = $('revFind').value.trim();
    const list = all.filter(x => x.done === (tab === 'done') && (!q || (x.who + ' ' + x.why + ' ' + x.ideas.map(i => i.t).join(' ')).includes(q)));
    put($('bills'), list.map(it => `<a class="bill" href="#revenge-${esc(it.id)}"><h3>${esc(it.who)}</h3>${facts(it)}<p>${ideas(it.ideas.length)}</p>${it.done ? '<i class="stamp">נסגר</i>' : ''}</a>`).join('')
      || (mode === 'wait' ? '' : `<p class="none">${q ? 'לא נמצאה נקמה כזאת.' : tab === 'done' ? 'עוד לא סגרת אף חשבון.' : 'אף אחד לא עצבן אותך. בינתיים.'}</p>`));

    const it = open && find(open);
    $('revList').hidden = !!open; $('revOne').hidden = !open;
    if (!open) return;
    $('oneGone').hidden = !!it || mode === 'wait'; $('oneBill').hidden = !it;
    if (!it) return;
    $('oneWho').textContent = it.who; $('oneFacts').innerHTML = facts(it);
    $('oneStamp').hidden = !it.done; $('oneClose').textContent = it.done ? 'לפתוח מחדש' : 'לסגור חשבון';
    put($('oneIdeas'), it.ideas.map((x, i) => `<li><label><input type="checkbox" id="idea${i}" data-i="${i}" ${x.done ? 'checked' : ''}><span>${esc(x.t)}</span></label><button type="button" data-del="${i}" aria-label="למחוק את הרעיון ${esc(x.t)}">מחיקה</button></li>`).join('') || '<li class="none">עוד אין רעיון.</li>');
  }
  function toast(txt, back) {
    undo = back || null; $('toastText').textContent = txt; $('toastUndo').hidden = !back; $('toast').hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { $('toast').hidden = true; undo = null; }, back ? 7000 : 4500);
  }
  const draft = { get() { try { return JSON.parse(sessionStorage.getItem(DRAFT)); } catch { return null; } }, set(v) { try { v ? sessionStorage.setItem(DRAFT, JSON.stringify(v)) : sessionStorage.removeItem(DRAFT); } catch {} } };
  function form(it) {
    editing = it || null;
    const d = draft.get(), v = d && d.id === (it?.id || '') ? d : it || { who: '', when: iso(new Date()), why: '' };
    $('formTitle').textContent = it ? 'לערוך נקמה' : 'נקמה חדשה';
    $('fWho').value = v.who; $('fWhen').value = v.when; $('fWhy').value = v.why;
    $('revForm').showModal(); $('fWho').focus();
  }
  function show(id) { // '' = הרשימה
    if (id !== open) { open = id; $('newIdea').value = ''; $('rev').scrollTop = 0; }
    render();
  }

  function start(cb) {
    onCount = cb;
    $('revMan').innerHTML = amnon('furious').replace('viewBox="0 0 200 240"', 'viewBox="0 10 200 200"');
    $('revAdd').addEventListener('click', () => form());
    $('revOpen').addEventListener('click', () => { tab = 'open'; render(); });
    $('revDone').addEventListener('click', () => { tab = 'done'; render(); });
    $('revFind').addEventListener('input', render);
    $('revForm').addEventListener('input', () => draft.set({ id: editing?.id || '', who: $('fWho').value, when: $('fWhen').value, why: $('fWhy').value }));
    $('fCancel').addEventListener('click', () => { draft.set(null); $('revForm').close(); });
    $('revForm').addEventListener('submit', e => {
      e.preventDefault();
      const who = $('fWho').value.trim(), why = $('fWhy').value.trim(), when = $('fWhen').value;
      if (!who || !why) { (who ? $('fWhy') : $('fWho')).focus(); return; }
      const now = Date.now(), old = editing && find(editing.id);
      draft.set(null); $('revForm').close();
      if (!old) tab = 'open';
      save(old ? { ...old, who, why, when } : { id: now.toString(36) + Math.random().toString(36).slice(2, 7), who, why, when, done: false, made: now, ideas: [] });
      audioOn(); snd.good();
    });
    $('ideaForm').addEventListener('submit', e => {
      e.preventDefault();
      const t = $('newIdea').value.trim(), it = find(open);
      if (!t || !it) return $('newIdea').focus();
      $('newIdea').value = ''; save({ ...it, ideas: [...it.ideas, { t, done: false }] }); audioOn(); snd.scan(); $('newIdea').focus();
    });
    $('ideaHelp').addEventListener('click', () => { let t; do t = pick(FUNNY); while (t === $('newIdea').value); $('newIdea').value = t; });
    $('oneIdeas').addEventListener('change', e => { const i = e.target.dataset.i, it = find(open); if (i === undefined || !it) return; save({ ...it, ideas: it.ideas.map((x, k) => k === +i ? { ...x, done: e.target.checked } : x) }); });
    $('oneIdeas').addEventListener('click', e => {
      const i = e.target.dataset.del, it = find(open); if (i === undefined || !it) return;
      const gone = it.ideas[i], id = it.id;
      save({ ...it, ideas: it.ideas.filter((_, k) => k !== +i) });
      toast('הרעיון נמחק.', () => { const now = find(id); if (now) save({ ...now, ideas: [...now.ideas.slice(0, +i), gone, ...now.ideas.slice(+i)] }); });
    });
    $('oneClose').addEventListener('click', () => { const it = find(open); if (!it) return; save({ ...it, done: !it.done }); audioOn(); it.done ? snd.scan() : snd.level(); });
    $('oneEdit').addEventListener('click', () => { const it = find(open); if (it) form(it); });
    $('oneDelete').addEventListener('click', () => { const it = find(open); if (it && remove(it.id)) { location.hash = 'revenge'; toast('הנקמה נמחקה.', () => save(it)); } });
    $('toastUndo').addEventListener('click', () => { const f = undo; $('toast').hidden = true; undo = null; f?.(); });
    render(); connect();
  }
  return { start, show };
})();
