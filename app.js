// התקנה כאפליקציה: אייקון במסך הבית ומשחק גם בלי אינטרנט
{
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  let ask = null; // החלון של הדפדפן שמתקין (אנדרואיד ומחשב)
  const show = on => { $('getApp').hidden = !on || !!device.get('kupa_noapp'); $('getApp2').hidden = !on; };
  // בעמוד הפרטי ב-Claude אין התקנה
  if (!window.claude && !installed) {
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; show(true); });
    addEventListener('appinstalled', () => { ask = null; show(false); });
    if (iphone) show(true);
  }
  async function install() {
    if (ask) {
      const a = ask; let yes = false; ask = null;
      try { await a.prompt(); yes = (await a.userChoice).outcome === 'accepted'; } catch {}
      if (yes) return show(false);
      $('getApp').hidden = $('getApp2').hidden = true; return; // הדפדפן נותן חלון חדש כשאפשר לשאול שוב
    }
    const had = Club.played(); // באייפון לאפליקציה יש שמירה נפרדת מהדפדפן
    Club.view('להתקין באייפון', `<ol class="steps"><li>לוחצים על כפתור השיתוף של הדפדפן: ריבוע עם חץ למעלה.</li><li>גוללים ובוחרים "הוספה למסך הבית".</li><li>לוחצים "הוספה", והאייקון מופיע במסך הבית.</li></ol>
      ${had ? `<p class="note">באייפון האפליקציה שומרת בנפרד מהדפדפן. כדי לקחת את ההתקדמות איתך, ${Club.guest ? 'קודם נרשמים, ואז מעתיקים קישור מהכרטיס' : 'מעתיקים את הקישור שלך'}. באפליקציה לוחצים "יש לי כרטיס במכשיר אחר" ומדביקים.</p>` : ''}
      ${had && !Club.guest ? '<button type="button" class="soft" id="cTakeIt">לקחת את ההתקדמות שלי</button>' : ''}<button type="button" class="go" id="cOk">הבנתי</button>`,
    { cOk: () => $('clubBox').close(), ...(had && !Club.guest ? { cTakeIt: Club.move } : {}) });
  }
  document.querySelectorAll('.yes').forEach(b => b.addEventListener('click', install));
  $('notNow').addEventListener('click', () => { device.set('kupa_noapp', '1'); $('getApp').hidden = true; }); // הכפתור שלמטה נשאר
  if ('serviceWorker' in navigator && !window.claude && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
