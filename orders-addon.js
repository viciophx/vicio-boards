/* Vicio online pickup orders on the BOH and FOH boards. Inlined into Colette's Board after the board add-ons;
   the GitHub boards can load it the same way (sheetdb.js), with ord and osettings added to their shared collections.
   Reads ord/<id> (written by the Apps Script when a guest sends an order from viciophx.com/order) and osettings/web.

   BOH (kitchen screen): every new order with a sound and a waiting timer; Accept with a ready time, or Decline with the problem.
     Also the wait estimate the guest page shows and a Pause switch for online orders.
   FOH (confirmation): every order the moment it lands (dashed, waiting for the kitchen), yellow once the kitchen accepts
     until the guest is reached, with how the guest wants to hear back.
     Text opens the phone's own messages with the ready time typed in, sent from the shop phone; Texted logs it.
     Call shows the number large with Called / No answer. No guest reply: the card stays open and turns yellow after about 10 minutes.
     An order the kitchen has not accepted after 5 minutes escalates here: the card blinks red, with a sound every 20 seconds.
   Sound (fixed Dec 3 2026, Eric: "when we get an online order, it doesn't make a sound"):
     - The alert is a real audio file (built here as a WAV) played through one <audio> element. iPads let that element play
       later once it has played from any tap, and it is not silenced by the mute setting the way Web Audio is. Web Audio is the
       backup, with the audio session set to playback so it ignores mute where Safari allows.
     - Any tap anywhere on the board turns the sound on, every time the page loads (the boards reload themselves after each
       update), not only on iPads that had it on before.
     - Until it is on, the kitchen board shows a red bar at the top: "Order sound is OFF. Tap anywhere to turn it on."
     - The sound is checked again when the screen wakes up, and a sleeping audio context is woken before each alert.
     - Louder and longer: four notes, twice. "Test sound" buttons on the red bar and at the top of the Online orders screen.
   Sound choices (Dec 3 2026, Eric: "not a fan of the one we're using"): six alerts to pick from on the Online orders screen,
   each played when tapped. The choice is shared by every iPad on that board: osettings/web.soundK for the kitchen and
   .soundF for FOH. FOH's "kitchen is late" alarm stays the urgent two-tone so it never sounds like a normal order.
   Tighter for the iPad (Dec 5 2026, Eric: "uses way too much space"): one toolbar row (wait, pause, sound pull-down, test)
   instead of three stacked boxes; the kitchen cards are smaller with add-ons on one line; empty sections are one line;
   earlier orders are a row of small tags.
   Close button (Dec 5 2026, Eric: "when I click test sound in boh board it doesn't go away"): the sound bar at the top and the
   Test message on the Online orders screen each have a Close button. Closed, the bar stays away until Test sound is tapped again
   or the board reloads.
   Scheduled pickup (Dec 28 2026, Eric: "people can schedule what time they want their order ready"): on viciophx.com/order the
   guest picks ASAP or a time later today, every 15 minutes. The time comes as o.pickupAt once the Apps Script stores it, and
   until then from the first line of the order note, "SCHEDULED PICKUP: 7:15 PM". Kitchen cards show it in an amber tag and the
   Accept button accepts for that time (Other time still gives the minutes). About 30 minutes before pickup an accepted scheduled
   order rings the kitchen again until someone taps Started. */
(function () {
  if (window.__vicioOrders) return;
  window.__vicioOrders = true;
  var BOARD = window.VICIO_BOARD || (/foh/i.test(location.pathname) ? 'foh' : 'kitchen');
  var KITCHEN = BOARD !== 'foh';
  var SET = { wait: 25, paused: false, pausedMsg: '', escalate: 5, yellow: 10 };
  var orders = {}, open = false, soundOn = false, ctx = null, heard = {}, lastBeep = 0, sub = null, subSet = null, wake = null;
  var pend = {};   /* the Accept or Decline picker that is open on a card */

  function es() { try { if (typeof lang === 'function') return lang() === 'es'; } catch (e) {} try { return typeof ui !== 'undefined' && ui.lang === 'es'; } catch (e) { return false; } }
  function t(en, sp) { return es() && sp ? sp : en; }
  function h(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function store() { if (window.VicioStore && window.VicioStore.db) return window.VicioStore.db; try { if (typeof db !== 'undefined' && db) return db; } catch (e) {} return null; }
  function who() { try { if (typeof whoName === 'function') return whoName() || ''; } catch (e) {} return ''; }
  function hm(ms) { var d = new Date(ms - 7 * 3600e3), H = d.getUTCHours(), M = d.getUTCMinutes(); return ((H + 11) % 12 + 1) + ':' + (M < 10 ? '0' : '') + M + ' ' + (H < 12 ? 'AM' : 'PM'); }   /* Phoenix, no DST */
  function ago(ms) { var s = Math.max(0, Math.floor((Date.now() - ms) / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function mins(ms) { return (Date.now() - ms) / 60e3; }
  /* The guest's scheduled pickup time in ms, or 0 for ASAP. */
  function sched(o) {
    if (!o) return 0;
    if (o.pickupAt && +o.pickupAt > 0) return +o.pickupAt;
    var m = /SCHEDULED PICKUP:?\s*(\d{1,2}):(\d{2})\s*([AP])\.?M/i.exec(String(o.note || ''));
    if (!m || !o.created) return 0;
    var H = (+m[1] % 12) + (/p/i.test(m[3]) ? 12 : 0), M = +m[2];
    var d = new Date(o.created - 7 * 3600e3);   /* Phoenix wall clock when it was ordered, no DST */
    var at = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), H, M) + 7 * 3600e3;
    if (at < o.created - 5 * 60e3) at += 24 * 3600e3;   /* ordered before midnight for a time after it */
    return at;
  }
  /* Order ahead (Dec 28 2026): guests can send a scheduled order from 10 AM, before the doors open. The 5 minute "not accepted"
     clock for those starts at opening time, not when the guest sent it. Opening: Thu, Sun, Mon 5 PM; Fri, Sat noon (Phoenix). */
  var OPEN_MIN = { 0: 1020, 1: 1020, 4: 1020, 5: 720, 6: 720 }, OPEN_DAY = { '2027-01-01': 1020 };
  function since(o) {
    if (!o || !o.created || !sched(o)) return o ? o.created : 0;
    var d = new Date(o.created - 7 * 3600e3), key = d.toISOString().slice(0, 10);
    var m = OPEN_DAY[key] != null ? OPEN_DAY[key] : OPEN_MIN[d.getUTCDay()];
    if (m == null) return o.created;
    var openAt = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, m) + 7 * 3600e3;
    return Math.max(o.created, openAt);
  }
  function schedTag(o) { var at = sched(o); return at ? '<div class="vo-sch">' + t('Scheduled · ready at ', 'Programado · listo a las ') + h(hm(at)) + '</div>' : ''; }
  /* An accepted scheduled order within 30 minutes of pickup that nobody has started yet. */
  function startSoon(o) { var at = sched(o); return !!(at && o.st === 'accepted' && !o.startedAt && (o.readyAt || at) - Date.now() <= 30 * 60e3); }

  /* ---------- data ---------- */
  function list() {
    var cut = Date.now() - 14 * 3600e3;
    return Object.keys(orders).map(function (id) { return Object.assign({ id: id }, orders[id]); })
      .filter(function (o) { return o && o.created > cut; }).sort(function (a, b) { return a.created - b.created; });
  }
  function save(id, patch) {
    var d = store(); if (!d) return Promise.reject(new Error('no store'));
    orders[id] = Object.assign({}, orders[id], patch); draw();
    return d.doc('ord/' + id).update(patch).catch(function () { flash(t('Not saved. Check the connection and tap again.', 'No se guardó. Revisa la conexión y vuelve a tocar.')); });
  }
  function saveSet(patch) {
    var d = store(); if (!d) return;
    SET = Object.assign({}, SET, patch); draw();
    d.doc('osettings/web').update(patch).catch(function () { flash(t('Not saved.', 'No se guardó.')); });
  }
  function watch() {
    var d = store();
    if (!d) return setTimeout(watch, 500);
    sub = d.collection('ord').onSnapshot(function (snap) {
      var next = {}; (snap.docs || []).forEach(function (x) { next[x.id] = x.data(); });
      orders = next; draw(); alertCheck();
    }, function () {});
    subSet = d.doc('osettings/web').onSnapshot(function (s) { if (s && s.exists) SET = Object.assign(SET, s.data()); draw(); }, function () {});
  }

  /* ---------- sound ---------- */
  var snd = null, unlocked = false, tested = '', barClosed = false;
  /* The alerts, built as WAV files in memory. Each style is a list of strikes: [start s, freq Hz, length s, voice]. */
  var STYLES = [
    ['bell', 'Kitchen bell', 'Campana de cocina'], ['door', 'Doorbell', 'Timbre'], ['marimba', 'Marimba', 'Marimba'],
    ['chime', 'Soft chime', 'Campanita suave'], ['beeps', 'Beeps (old)', 'Pitidos (antes)'], ['urgent', 'Urgent', 'Urgente']];
  function strikes(style) {
    var out = [], add = function (t0, list) { list.forEach(function (x) { out.push([t0 + x[0], x[1], x[2], x[3]]); }); };
    var once;
    if (style === 'bell') once = [[0, 2093, 1.1, 'bell'], [0.55, 2093, 1.1, 'bell']];
    else if (style === 'door') once = [[0, 659, 0.9, 'soft'], [0.45, 523, 1.2, 'soft']];
    else if (style === 'marimba') once = [[0, 523, 0.45, 'mar'], [0.13, 659, 0.45, 'mar'], [0.26, 784, 0.45, 'mar'], [0.39, 1047, 0.7, 'mar']];
    else if (style === 'chime') once = [[0, 784, 1.3, 'soft'], [0.2, 988, 1.3, 'soft'], [0.4, 1175, 1.6, 'soft']];
    else if (style === 'urgent') once = [[0, 880, 0.2, 'sq'], [0.22, 660, 0.2, 'sq'], [0.44, 880, 0.2, 'sq'], [0.66, 660, 0.2, 'sq']];
    else if (style === 'foh') once = [[0, 740, 0.17, 'sq'], [0.22, 988, 0.17, 'sq'], [0.44, 740, 0.17, 'sq'], [0.66, 988, 0.17, 'sq']];
    else once = [[0, 988, 0.17, 'sq'], [0.22, 1319, 0.17, 'sq'], [0.44, 988, 0.17, 'sq'], [0.66, 1319, 0.17, 'sq']];
    var len = once.reduce(function (a, x) { return Math.max(a, x[0] + x[2]); }, 0);
    add(0, once); add(len + 0.25, once);
    return out;
  }
  function voice(v, f, tt, L) {
    var TAU = 2 * Math.PI, att = Math.min(1, tt / 0.004);
    if (v === 'sq') { var w = Math.sin(TAU * f * tt); return att * Math.min(1, (L - tt) / 0.02) * (0.55 * (w > 0 ? 1 : -1) + 0.45 * w); }
    if (v === 'bell') return att * (Math.sin(TAU * f * tt) * Math.exp(-tt * 3.2) + 0.5 * Math.sin(TAU * f * 2.76 * tt) * Math.exp(-tt * 6) + 0.25 * Math.sin(TAU * f * 5.4 * tt) * Math.exp(-tt * 11));
    if (v === 'mar') return att * (Math.sin(TAU * f * tt) * Math.exp(-tt * 7) + 0.35 * Math.sin(TAU * f * 4 * tt) * Math.exp(-tt * 22));
    return att * (Math.sin(TAU * f * tt) + 0.3 * Math.sin(TAU * f * 2 * tt) * Math.exp(-tt * 3)) * Math.exp(-tt * 2.6);
  }
  var WAV = {};
  function wavUrl(style) {
    if (WAV[style]) return WAV[style];
    var rate = 22050, ss = strikes(style), total = Math.ceil((ss.reduce(function (a, x) { return Math.max(a, x[0] + x[2]); }, 0) + 0.1) * rate);
    var mix = new Float32Array(total), peak = 0;
    ss.forEach(function (x) { var s0 = Math.round(x[0] * rate), n = Math.round(x[2] * rate); for (var k = 0; k < n && s0 + k < total; k++) mix[s0 + k] += voice(x[3], x[1], k / rate, x[2]); });
    for (var i = 0; i < total; i++) peak = Math.max(peak, Math.abs(mix[i]));
    var data = new Int16Array(total), g = peak ? 0.92 / peak : 0;
    for (var j = 0; j < total; j++) data[j] = Math.round(32767 * mix[j] * g);
    WAV[style] = makeWav(data, rate); return WAV[style];
  }
  /* Which style an alert plays: the board's choice, except FOH's late-kitchen alarm. */
  function styleFor(kind) {
    if (kind === 'esc') return 'urgent';
    var pick = KITCHEN ? SET.soundK : SET.soundF;
    return STYLES.some(function (x) { return x[0] === pick; }) ? pick : (KITCHEN ? 'bell' : 'chime');
  }
  function makeWav(data, rate) {
    var buf = new ArrayBuffer(44 + data.length * 2), v = new DataView(buf), w = function (o, str) { for (var j = 0; j < str.length; j++) v.setUint8(o + j, str.charCodeAt(j)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + data.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, data.length * 2, true);
    for (var j = 0; j < data.length; j++) v.setInt16(44 + j * 2, data[j], true);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  function silentUrl() { if (!WAV.silent) WAV.silent = makeWav(new Int16Array(2205), 22050); return WAV.silent; }
  function audioEl() { if (!snd) { snd = document.createElement('audio'); snd.setAttribute('playsinline', ''); snd.preload = 'auto'; snd.style.display = 'none'; document.body.appendChild(snd); } return snd; }
  function webCtx() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume(); } catch (e) { ctx = null; }
    return ctx;
  }
  /* Must run inside a tap: wakes both the audio element and Web Audio so later alerts can play without a tap. */
  function unlock(withSound) {
    webCtx();
    var a = audioEl();
    try {
      a.src = withSound ? wavUrl(styleFor('new')) : silentUrl(); a.currentTime = 0;
      var pr = a.play();
      if (pr && pr.then) pr.then(function () { unlocked = true; soundOn = true; draw(); banner(); }, function () { unlocked = false; draw(); banner(); });
      else { unlocked = true; soundOn = true; }
    } catch (e) { unlocked = false; }
    try { localStorage.setItem('vicio_ord_sound', '1'); } catch (e) {}
    keepAwake();
  }
  function webBeep(kind) {
    var c = webCtx(); if (!c) return;
    var notes = kind === 'esc' ? [880, 660, 880, 660] : kind === 'foh' ? [740, 988, 740, 988] : [988, 1319, 988, 1319];
    notes.concat(notes).forEach(function (f, i) {
      var o = c.createOscillator(), g = c.createGain(), at = c.currentTime + 0.05 + i * 0.22 + (i >= notes.length ? 0.3 : 0);
      o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.6, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);
      o.connect(g); g.connect(c.destination); o.start(at); o.stop(at + 0.2);
    });
  }
  function beep(kind) {
    lastBeep = Date.now();
    var a = audioEl();
    try {
      a.src = wavUrl(styleFor(kind)); a.currentTime = 0;
      var pr = a.play();
      if (pr && pr.then) pr.then(function () { if (!unlocked) { unlocked = true; soundOn = true; banner(); draw(); } }, function () { unlocked = false; soundOn = false; banner(); draw(); webBeep(kind); });
    } catch (e) { webBeep(kind); }
  }
  /* The Test sound button: plays the real alert from a tap, so it also turns the sound on. */
  function testSound(style) {
    barClosed = false;
    webCtx();
    var a = audioEl(), kind = KITCHEN ? 'new' : 'foh';
    try {
      a.src = wavUrl(style || styleFor(kind)); a.currentTime = 0;
      var pr = a.play();
      var ok = function () { unlocked = true; soundOn = true; tested = t('Playing now. Can’t hear it? Turn the volume up and check the iPad isn’t on mute.', 'Sonando. ¿No se oye? Sube el volumen y revisa que el iPad no esté en silencio.'); draw(); banner(); };
      var bad = function () { unlocked = false; tested = t('The iPad blocked the sound. Tap Test sound once more.', 'El iPad bloqueó el sonido. Toca Probar sonido otra vez.'); webBeep(kind); draw(); banner(); };
      if (pr && pr.then) pr.then(ok, bad); else ok();
    } catch (e) { webBeep(kind); }
    try { localStorage.setItem('vicio_ord_sound', '1'); } catch (e) {}
    keepAwake();
    clearTimeout(testSound.tm); testSound.tm = setTimeout(function () { tested = ''; draw(); banner(); }, 15000);
  }
  function enableSound() { unlock(true); draw(); }
  /* The red bar on the kitchen board while the sound is off, with the same Test sound button. */
  function banner() {
    var b = document.getElementById('vo-sbar');
    var show = KITCHEN && !unlocked;
    if ((!show && !tested) || barClosed) { if (b) b.remove(); document.body.classList.remove('vo-sbar-on'); document.body.style.paddingTop = ''; return; }
    if (!b) { b = document.createElement('div'); b.id = 'vo-sbar'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
    b.className = unlocked ? 'ok' : '';
    b.innerHTML = '<span>' + (unlocked ? (tested || t('Order sound is on.', 'El sonido de pedidos está activado.')) : t('Order sound is OFF. Tap anywhere to turn it on.', 'El sonido de pedidos está APAGADO. Toca la pantalla para activarlo.')) + '</span>' +
      '<button type="button" data-vo-test>' + t('Test sound', 'Probar sonido') + '</button>' +
      '<button type="button" class="vo-sbx" data-vo-sbx aria-label="' + t('Close', 'Cerrar') + '">× ' + t('Close', 'Cerrar') + '</button>';
    document.body.classList.toggle('vo-sbar-on', true);
    /* push the board down by the bar's real height, which grows when the message wraps on a narrow screen */
    document.body.style.paddingTop = b.offsetHeight + 'px';
  }
  /* Any tap anywhere turns the sound on, after every reload. */
  document.addEventListener('pointerdown', function (e) { if (!unlocked && !(e.target.closest && e.target.closest('[data-vo-test]'))) unlock(false); }, true);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { try { if (ctx && ctx.state !== 'running') ctx.resume(); } catch (e) {} } });
  function keepAwake() { try { if (navigator.wakeLock && !wake) navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }, function () {}); } catch (e) {} }
  document.addEventListener('visibilitychange', function () { if (!document.hidden && soundOn) keepAwake(); });

  /* What needs someone on this screen: BOH, any order not accepted yet. FOH, an escalated order, or an accepted one nobody reached yet. */
  function needs(o) {
    if (KITCHEN) return o.st === 'new' || startSoon(o);
    if (o.st === 'new') return mins(since(o)) >= SET.escalate;
    if (o.st === 'accepted' || o.st === 'ready') return !o.reach;
    if (o.st === 'declined') return !o.reach;
    return false;
  }
  function alertCheck() {
    var fresh = list().filter(function (o) { return needs(o) && !heard[o.id + o.st]; });
    fresh.forEach(function (o) { heard[o.id + o.st] = 1; });
    if (fresh.length) { beep(!KITCHEN && fresh.some(function (o) { return o.st === 'new'; }) ? 'esc' : KITCHEN ? 'new' : 'foh'); if (!open) setOpen(true); }
    /* FOH also sees a brand-new order right away, quietly: the screen opens, no sound until the kitchen accepts or the order escalates. */
    if (!KITCHEN) { var seen = list().filter(function (o) { return o.st === 'new' && !heard['n' + o.id]; }); seen.forEach(function (o) { heard['n' + o.id] = 1; }); if (seen.length && !open) setOpen(true); }
  }
  /* Keep ringing every 20 seconds while something waits, so a busy line still hears it. */
  setInterval(function () {
    var waiting = list().filter(needs);
    if (waiting.length && Date.now() - lastBeep > 20000) { lastBeep = Date.now(); beep(!KITCHEN && waiting.some(function (o) { return o.st === 'new'; }) ? 'esc' : KITCHEN ? 'new' : 'foh'); }
    alertCheck(); if (open) tick(); else fab();
  }, 1000);

  /* ---------- view ---------- */
  var CSS = '#vo-fab{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:2147483000;appearance:none;border:0;border-radius:999px;padding:12px 18px;min-height:52px;font:700 15px var(--f-display,system-ui);letter-spacing:.06em;text-transform:uppercase;background:var(--surface,#1B1B1F);color:var(--ink,#EDEDF0);box-shadow:0 6px 24px rgba(0,0,0,.35);border:1px solid var(--line,#2E2E34);cursor:pointer;display:flex;gap:8px;align-items:center}' +
    '#vo-fab.hot{background:var(--cherry,#C4161C);color:#fff;border-color:transparent;animation:vo-p 1.2s infinite}#vo-fab b{background:rgba(0,0,0,.25);border-radius:999px;padding:1px 9px}' +
    '@keyframes vo-p{50%{transform:scale(1.06)}}@media (prefers-reduced-motion:reduce){#vo-fab.hot{animation:none}}' +
    /* Not accepted after 5 minutes: the card and the Orders button blink until the kitchen accepts. */
    '#vo .vo-c.blink{animation:vo-bl 1s steps(1,end) infinite}@keyframes vo-bl{50%{background:var(--bad,#D93A3A);border-color:#fff}}' +
    '#vo-fab.blink{animation:vo-bl2 1s steps(1,end) infinite}@keyframes vo-bl2{50%{background:#fff;color:var(--cherry,#C4161C)}}' +
    '#vo{position:fixed;inset:0;z-index:2147483001;background:var(--bg,#111113);color:var(--ink,#EDEDF0);overflow:auto;font-family:var(--f-body,system-ui);-webkit-overflow-scrolling:touch}' +
    '#vo .vo-w{max-width:1100px;margin:0 auto;padding:calc(12px + env(safe-area-inset-top,0px)) max(14px,env(safe-area-inset-right,0px)) 90px max(14px,env(safe-area-inset-left,0px));display:grid;gap:14px}' +
    '#vo .vo-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;position:sticky;top:0;background:var(--bg,#111113);padding:8px 0;z-index:2;border-bottom:1px solid var(--line,#2E2E34)}' +
    '#vo h2{font:700 24px var(--f-display,system-ui);text-transform:uppercase;letter-spacing:.03em;margin:0}' +
    '#vo h3{font:700 13px var(--f-mono,ui-monospace,monospace);letter-spacing:.1em;text-transform:uppercase;color:var(--muted,#A1A1AA);margin:6px 0 0}' +
    '#vo .vo-b{appearance:none;border:1px solid var(--line,#2E2E34);background:var(--surface,#1B1B1F);color:var(--ink,#EDEDF0);border-radius:999px;padding:9px 16px;min-height:46px;font:700 15px var(--f-body,system-ui);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px}' +
    '#vo .vo-b.go{background:var(--good,#4CC38A);border-color:var(--good,#4CC38A);color:#000}#vo .vo-b.no{color:var(--bad,#FF6B6B);border-color:var(--bad,#FF6B6B)}#vo .vo-b.red{background:var(--cherry,#C4161C);border-color:var(--cherry,#C4161C);color:#fff}#vo .vo-b.on{background:var(--ink,#EDEDF0);color:var(--bg,#111)}#vo .vo-b.big{min-height:60px;font-size:18px;padding:12px 22px}' +
    '#vo .vo-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '#vo .vo-cards{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));align-items:start}' +
    '#vo .vo-c{background:var(--surface,#1B1B1F);border:2px solid var(--line,#2E2E34);border-radius:14px;padding:14px;display:grid;gap:10px}' +
    '#vo .vo-c.new{border-color:var(--cherry,#E0575A)}#vo .vo-c.esc{border-color:var(--bad,#FF6B6B);background:var(--bad-soft,#3C1B18)}#vo .vo-c.yel{border-color:var(--warn,#F0A43A);background:var(--warn-soft,#33240F)}.vo-c.wait{border-style:dashed;opacity:.85}#vo .vo-c.ok{border-color:var(--good,#4CC38A)}' +
    '#vo .vo-h{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}#vo .vo-h b{font:700 22px var(--f-display,system-ui);text-transform:uppercase;letter-spacing:.02em}' +
    '#vo .vo-tm{font:700 22px var(--f-mono,ui-monospace,monospace);font-variant-numeric:tabular-nums;white-space:nowrap}#vo .vo-tm.late{color:var(--bad,#FF6B6B)}' +
    '#vo .vo-st{font:700 12px var(--f-mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#A1A1AA)}' +
    '#vo ul.vo-it{margin:0;padding:0;list-style:none;display:grid;gap:8px}#vo ul.vo-it>li{font-size:17px;line-height:1.35}#vo ul.vo-it>li b{font-size:19px}#vo ul.vo-it ul{margin:2px 0 0 22px;padding:0;color:var(--muted,#A1A1AA);font-size:15.5px}#vo ul.vo-it ul li.n{color:var(--warn,#F0A43A)}' +
    '#vo .vo-note{border-left:3px solid var(--warn,#F0A43A);padding:4px 10px;font-size:15.5px}' +
    '#vo .vo-ph{font:700 34px var(--f-mono,ui-monospace,monospace);letter-spacing:.02em;text-decoration:none;color:var(--ink,#EDEDF0);display:block}' +
    '#vo .vo-how{font:700 14px var(--f-body,system-ui);text-transform:uppercase;letter-spacing:.08em;border-radius:8px;padding:6px 10px;background:var(--bg,#111);display:inline-block}' +
    '#vo .vo-mute{color:var(--muted,#A1A1AA);font-size:14px;margin:0}#vo .vo-empty{color:var(--muted,#A1A1AA);border:1px dashed var(--line,#2E2E34);border-radius:12px;padding:14px;text-align:center}' +
    '#vo .vo-set{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;background:var(--surface,#1B1B1F);border:1px solid var(--line,#2E2E34);border-radius:14px;padding:12px 14px}' +
    '#vo .vo-set b{font:700 26px var(--f-mono,ui-monospace,monospace)}#vo input.vo-in{font:500 16px var(--f-body,system-ui);background:var(--bg,#111);color:var(--ink,#EDEDF0);border:1px solid var(--line,#2E2E34);border-radius:9px;padding:9px 11px;min-height:46px;flex:1 1 200px}' +
    '#vo-sbar{position:fixed;left:0;right:0;top:0;z-index:2147482999;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:8px 14px;padding:calc(8px + env(safe-area-inset-top,0px)) 14px 8px;background:var(--cherry,#C4161C);color:#fff;font:700 16px var(--f-body,system-ui);text-align:center;animation:vo-sb 1.4s ease-in-out infinite}#vo-sbar.ok{background:#166534;animation:none}#vo-sbar.ok button{background:#22C55E;color:#04230F}#vo-sbar button{appearance:none;border:2px solid #fff;background:#16A34A;color:#fff;border-radius:999px;padding:8px 16px;min-height:44px;font:700 15px var(--f-body,system-ui);cursor:pointer}@keyframes vo-sb{50%{filter:brightness(1.25)}}@media (prefers-reduced-motion:reduce){#vo-sbar{animation:none}}body.vo-sbar-on{padding-top:60px}#vo-sbar button.vo-sbx{background:transparent;border-color:rgba(255,255,255,.7)}#vo .vo-tested{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#vo .vo-tested .vo-b{min-height:36px;padding:4px 12px;font-size:13px}' +
    '#vo select.vo-sel{appearance:auto;font:700 15px var(--f-body,system-ui);background:var(--surface,#1B1B1F);color:var(--ink,#EDEDF0);border:1px solid var(--line,#2E2E34);border-radius:999px;padding:0 12px;min-height:44px;max-width:178px;cursor:pointer}' +
    '#vo .vo-top{gap:4px 8px;padding:6px 0}#vo .vo-top h2{font-size:18px;white-space:nowrap}#vo .vo-top .vo-row{gap:5px;flex-wrap:nowrap}@media (max-width:700px){#vo .vo-top .vo-row{flex-wrap:wrap}}#vo .vo-top .vo-b{min-height:44px;padding:6px 14px}#vo .vo-on{white-space:nowrap}#vo .vo-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}#vo .vo-on:before{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--good,#4CC38A);margin-right:5px}' +
    '#vo .vo-wait{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--line,#2E2E34);border-radius:999px;padding:0 2px;background:var(--surface,#1B1B1F)}#vo .vo-wait .vo-b{border:0;background:none;min-width:44px;padding:0;font-size:22px}#vo .vo-wait b{font:700 18px var(--f-mono,ui-monospace,monospace);white-space:nowrap}#vo .vo-wait small{font:700 11px var(--f-mono,ui-monospace,monospace);letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#A1A1AA)}' +
    '#vo .vo-w{gap:8px}#vo h3{margin:4px 0 0}#vo h3 span{font-weight:500;letter-spacing:.04em;text-transform:none}#vo .vo-pz{gap:6px}' +
    '#vo .vo-past{display:flex;flex-wrap:wrap;gap:6px}#vo .vo-past span{border:1px solid var(--line,#2E2E34);border-radius:999px;padding:4px 10px;font-size:13px;color:var(--muted,#A1A1AA)}' +
    '#vo.vo-k .vo-cards{gap:8px;grid-template-columns:repeat(auto-fill,minmax(min(100%,250px),1fr))}#vo.vo-k .vo-c{padding:10px;gap:6px;border-radius:12px}#vo.vo-k .vo-h b{font-size:18px;line-height:1.1}#vo.vo-k .vo-tm{font-size:19px}' +
    '#vo.vo-k ul.vo-it{gap:4px}#vo.vo-k ul.vo-it>li{font-size:15px;line-height:1.25}#vo.vo-k ul.vo-it>li b{font-size:16.5px}#vo.vo-k ul.vo-it ul{margin:0 0 0 14px;display:flex;flex-wrap:wrap;gap:0 10px;list-style:none;font-size:14.5px}#vo.vo-k ul.vo-it ul li.n{flex-basis:100%;font-weight:700}#vo.vo-k .vo-note{font-size:14.5px;font-weight:700;padding:2px 8px}' +
    '#vo.vo-k .vo-c .vo-row{gap:6px}#vo.vo-k .vo-c .vo-b{min-height:44px;padding:6px 12px;font-size:15px}#vo.vo-k .vo-c .vo-b.big{min-height:48px;font-size:17px;flex:1 1 0}#vo.vo-k .vo-c .vo-mute{font-size:13px}#vo.vo-k .vo-c h3{margin:0}#vo.vo-k .vo-c [data-vo="ready"]{flex:1 1 22%;padding:6px 2px;font-size:14px;white-space:nowrap}' +
    '#vo .vo-sch{margin-top:5px;display:inline-block;background:var(--warn,#F0A43A);color:#111;font:700 13px var(--f-mono,ui-monospace,monospace);letter-spacing:.06em;text-transform:uppercase;border-radius:6px;padding:3px 8px}' +
    '#vo .vo-sch-now{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0;color:var(--warn,#F0A43A);font-size:16px}' +
    '#vo .vo-flash{position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:var(--cherry,#C4161C);color:#fff;padding:10px 18px;border-radius:999px;font-weight:700;z-index:3}';
  function mount() {
    if (document.getElementById('vo-fab')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var b = document.createElement('button'); b.id = 'vo-fab'; b.type = 'button'; document.body.appendChild(b);
    var p = document.createElement('div'); p.id = 'vo'; p.className = KITCHEN ? 'vo-k' : 'vo-f'; p.hidden = true; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Online orders'); document.body.appendChild(p);
    banner();
    fab();
  }
  function fab() {
    var b = document.getElementById('vo-fab'); if (!b) return;
    var act = list().filter(function (o) { return KITCHEN ? o.st === 'new' || o.st === 'accepted' : !/done|canceled/.test(o.st) && !(o.st === 'declined' && o.reach); });
    var hot = list().some(needs);
    var late = list().some(function (o) { return o.st === 'new' && mins(since(o)) >= SET.escalate; });
    b.className = (hot ? 'hot' : '') + (late ? ' blink' : ''); b.hidden = open;
    b.innerHTML = t('Online orders', 'Pedidos en línea') + (act.length ? ' <b>' + act.length + '</b>' : '');
  }
  function setOpen(v) { open = v; var p = document.getElementById('vo'); if (p) p.hidden = !v; if (v) keepAwake(); draw(); }
  function flash(m) { var p = document.getElementById('vo'); if (!p) return; var f = document.createElement('div'); f.className = 'vo-flash'; f.textContent = m; p.appendChild(f); setTimeout(function () { f.remove(); }, 2600); }

  function items(o) {
    var out = (o.items || []).map(function (l) {
      var sub = [];
      if (l.size) sub.push(l.size + ' ' + t('pan', 'pan'));
      if (l.flavor) sub.push(l.flavor);
      (l.adds || []).forEach(function (a) { sub.push('+ ' + a); });
      (l.pack || []).forEach(function (c) { sub.push(c.label + ': ' + c.name); });
      var notes = l.note ? '<li class="n">' + t('Note', 'Nota') + ': ' + h(l.note) + '</li>' : '';
      return '<li><b>' + h(l.qty) + ' × ' + h(l.name) + '</b>' + (sub.length || notes ? '<ul>' + sub.map(function (s) { return '<li>' + h(s) + '</li>'; }).join('') + notes + '</ul>' : '') + '</li>';
    }).join('');
    return '<ul class="vo-it">' + out + '</ul>' + (o.note ? '<div class="vo-note">' + h(o.note) + '</div>' : '');
  }
  function smsBody(o) {
    var first = String(o.name || '').split(' ')[0];
    if (o.st === 'declined') return 'Hi ' + first + ', this is Vicio. Sorry, we can’t take your pickup order #' + o.code + ' right now' + (o.problem ? ' (' + o.problem + ')' : '') + '. Call or text us at this number with any questions.';
    return 'Hi ' + first + ', this is Vicio. Your pickup order #' + o.code + ' is accepted and will be ready at ' + (o.readyHM || 'soon') + '. Total $' + o.total + ' plus tax, pay at pickup. We are inside Hotel San Carlos, 202 N Central Ave. Reply here with any questions.';
  }
  /* iPhone wants sms:NUMBER&body=, Android wants sms:NUMBER?body=; "?&body=" works on both. */
  function smsHref(o) { return 'sms:+1' + o.digits + '?&body=' + encodeURIComponent(smsBody(o)); }

  function kitchenCard(o) {
    var late = mins(since(o)) >= SET.escalate, p = pend[o.id];
    var head = '<div class="vo-h"><div><b>#' + h(o.code) + ' · ' + h(o.name) + '</b><div class="vo-st">' + t('Pickup', 'Para llevar') + ' · $' + h(o.total) + '</div>' + schedTag(o) + '</div>';
    if (o.st === 'new') {
      var acts;
      if (p === 'acc') {
        acts = '<h3>' + t('Ready in', 'Listo en') + '</h3><div class="vo-row">' + [10, 15, 20, 25, 30, 40, 50, 60].map(function (m) {
          return '<button type="button" class="vo-b' + (m === SET.wait ? ' go' : '') + '" data-vo="ready" data-id="' + o.id + '" data-m="' + m + '">' + m + ' min</button>'; }).join('') +
          '<button type="button" class="vo-b" data-vo="cancelpick" data-id="' + o.id + '">' + t('Back', 'Atrás') + '</button></div>';
      } else if (p === 'dec') {
        acts = '<h3>' + t('What is the problem?', '¿Cuál es el problema?') + '</h3><div class="vo-row">' +
          [['Too busy right now', 'Demasiado ocupados'], ['Out of an item', 'Se acabó algo'], ['Kitchen closing', 'Cocina cerrando']].map(function (r) {
            return '<button type="button" class="vo-b no" data-vo="decline" data-id="' + o.id + '" data-r="' + h(r[0]) + '">' + t(r[0], r[1]) + '</button>'; }).join('') + '</div>' +
          '<div class="vo-row"><input class="vo-in" id="vo-why-' + o.id + '" placeholder="' + t('Other problem', 'Otro problema') + '"><button type="button" class="vo-b no" data-vo="decline" data-id="' + o.id + '">' + t('Decline', 'Rechazar') + '</button>' +
          '<button type="button" class="vo-b" data-vo="cancelpick" data-id="' + o.id + '">' + t('Back', 'Atrás') + '</button></div>';
      } else {
        var sa = sched(o);
        acts = sa ? '<div class="vo-row"><button type="button" class="vo-b go big" data-vo="readyat" data-id="' + o.id + '" data-at="' + sa + '">' + t('Accept for ', 'Aceptar para ') + h(hm(sa)) + '</button>' +
          '<button type="button" class="vo-b" data-vo="acc" data-id="' + o.id + '">' + t('Other time', 'Otra hora') + '</button>' +
          '<button type="button" class="vo-b no" data-vo="dec" data-id="' + o.id + '">' + t('Decline', 'Rechazar') + '</button></div>' :
          '<div class="vo-row"><button type="button" class="vo-b go big" data-vo="acc" data-id="' + o.id + '">' + t('Accept', 'Aceptar') + '</button>' +
          '<button type="button" class="vo-b no big" data-vo="dec" data-id="' + o.id + '">' + t('Decline', 'Rechazar') + '</button></div>';
      }
      return '<div class="vo-c ' + (late ? 'esc blink' : 'new') + '">' + head + '<div class="vo-tm' + (late ? ' late' : '') + '" data-ago="' + since(o) + '">' + ago(since(o)) + '</div></div>' +
        (late ? '<p class="vo-mute">' + t('Waiting too long. FOH has been told.', 'Lleva mucho esperando. FOH ya fue avisado.') + '</p>' : '') + items(o) + acts + '</div>';
    }
    if (o.st === 'accepted') {
      var left = Math.round((o.readyAt - Date.now()) / 60e3);
      return '<div class="vo-c ' + (startSoon(o) ? 'esc' : 'ok') + '">' + head + '<div style="text-align:right"><div class="vo-tm' + (left < 0 ? ' late' : '') + '">' + h(o.readyHM) + '</div><div class="vo-st">' + (left >= 0 ? left + ' min' : t('late ', 'tarde ') + (-left) + ' min') + '</div></div></div>' +
        (sched(o) && !o.startedAt ? (startSoon(o) ? '<p class="vo-sch-now"><b>' + t('Start this order now.', 'Empieza esta orden ya.') + '</b> <button type="button" class="vo-b go" data-vo="started" data-id="' + o.id + '">' + t('Started', 'Empezada') + '</button></p>' :
          '<p class="vo-mute">' + t('Scheduled. The kitchen gets a reminder 30 minutes before pickup.', 'Programada. Cocina recibe un aviso 30 minutos antes.') + '</p>') : '') +
        items(o) + '<div class="vo-row"><button type="button" class="vo-b go big" data-vo="isready" data-id="' + o.id + '">' + t('Ready', 'Listo') + '</button></div></div>';
    }
    return '<div class="vo-c">' + head + '<div class="vo-st">' + h(stName(o)) + '</div></div></div>';
  }
  function stName(o) {
    return { new: t('Waiting for the kitchen', 'Esperando a cocina'), accepted: t('Accepted, awaiting payment', 'Aceptado, falta pagar'), ready: t('Ready, awaiting payment', 'Listo, falta pagar'),
      declined: t('Declined', 'Rechazado'), done: t('Paid and picked up', 'Pagado y recogido'), canceled: t('Canceled', 'Cancelado') }[o.st] || o.st;
  }
  function fohCard(o) {
    var head = '<div class="vo-h"><div><b>#' + h(o.code) + ' · ' + h(o.name) + '</b><div class="vo-st">' + h(stName(o)) + (o.readyHM && o.st !== 'declined' ? ' · ' + t('ready ', 'listo ') + h(o.readyHM) : '') + ' · $' + h(o.total) + '</div>' + schedTag(o) + '</div>';
    if (o.st === 'new' && mins(since(o)) < SET.escalate) {
      return '<div class="vo-c wait">' + head + '<div class="vo-tm">' + ago(since(o)) + '</div></div><p class="vo-mute">' + t('Waiting for the kitchen to accept. It turns yellow when they do.', 'Esperando que cocina acepte. Se pone amarillo cuando acepten.') + '</p>' + items(o) + '</div>';
    }
    if (o.st === 'new') {
      return '<div class="vo-c esc blink">' + head + '<div class="vo-tm late">' + ago(since(o)) + '</div></div><p><b>' + t('The kitchen has not accepted this yet. Go tell them.', 'La cocina no lo ha aceptado. Avísales.') + '</b></p>' + items(o) + '</div>';
    }
    var call = o.contact === 'call', reached = o.reach, waitedMin = reached ? mins(reached.at) : 0;
    var yel = o.st !== 'declined' && ((o.st === 'accepted' && !reached) || (reached && !o.confirmed && waitedMin >= SET.yellow));
    var how = '<span class="vo-how">' + (call ? t('Wants a CALL', 'Quiere LLAMADA') + (o.callTime ? ' · ' + h(o.callTime) : '') : t('Wants a TEXT', 'Quiere MENSAJE')) + '</span>';
    var ph = '<a target="_blank" rel="noopener" class="vo-ph" href="tel:+1' + h(o.digits) + '">' + h(o.phone) + '</a>';
    var acts = '';
    if (!reached) {
      acts = call
        ? '<div class="vo-row"><a target="_blank" rel="noopener" class="vo-b red big" href="tel:+1' + h(o.digits) + '">' + t('Call', 'Llamar') + '</a><button type="button" class="vo-b go big" data-vo="reach" data-how="called" data-id="' + o.id + '">' + t('Called', 'Ya llamé') + '</button>' +
          '<button type="button" class="vo-b" data-vo="reach" data-how="no answer" data-id="' + o.id + '">' + t('No answer', 'No contestó') + '</button><a target="_blank" rel="noopener" class="vo-b" href="' + h(smsHref(o)) + '">' + t('Text instead', 'Mejor mensaje') + '</a></div>'
        : '<div class="vo-row"><a target="_blank" rel="noopener" class="vo-b red big" href="' + h(smsHref(o)) + '" data-vo="smsopen" data-id="' + o.id + '">' + t('Text', 'Mensaje') + '</a><button type="button" class="vo-b go big" data-vo="reach" data-how="texted" data-id="' + o.id + '">' + t('Texted', 'Ya envié') + '</button>' +
          '<a target="_blank" rel="noopener" class="vo-b" href="tel:+1' + h(o.digits) + '">' + t('Call instead', 'Mejor llamar') + '</a></div>' +
          '<p class="vo-mute">' + t('Text opens this phone’s messages with the ready time typed in. Send it, then tap Texted. Replies come back to this phone.', 'Mensaje abre los mensajes de este teléfono con la hora lista. Envíalo y toca Ya envié. Las respuestas llegan a este teléfono.') + '</p>';
    } else {
      acts = '<p class="vo-mute">' + h(reached.how) + ' ' + hm(reached.at) + (reached.by ? ' · ' + h(reached.by) : '') +
        (o.st !== 'declined' ? (o.confirmed ? ' · ' + t('guest confirmed', 'cliente confirmó') : ' · ' + t('no reply yet', 'sin respuesta aún') + ' (' + Math.floor(waitedMin) + ' min)') : '') + '</p>' +
        '<div class="vo-row">' + (o.st !== 'declined' && !o.confirmed ? '<button type="button" class="vo-b" data-vo="confirm" data-id="' + o.id + '">' + t('Guest replied', 'Cliente respondió') + '</button>' : '') +
        '<button type="button" class="vo-b" data-vo="unreach" data-id="' + o.id + '">' + t('Reach again', 'Contactar otra vez') + '</button></div>';
    }
    var close = o.st === 'declined' ? '' : '<div class="vo-row"><button type="button" class="vo-b go big" data-vo="done" data-id="' + o.id + '">' + t('Paid and picked up', 'Pagado y recogido') + '</button>' +
      (pend[o.id] === 'cancel' ? '<button type="button" class="vo-b no" data-vo="nosure" data-id="' + o.id + '">' + t('Yes, no show', 'Sí, no vino') + '</button><button type="button" class="vo-b" data-vo="keep" data-id="' + o.id + '">' + t('Keep it', 'Dejarlo') + '</button>'
        : '<button type="button" class="vo-b no" data-vo="cancel" data-id="' + o.id + '">' + t('No show', 'No vino') + '</button>') + '</div>';
    var decl = o.st === 'declined' ? '<p><b>' + t('Kitchen declined', 'Cocina rechazó') + ': ' + h(o.problem || '') + '.</b> ' + t('Let the guest know.', 'Avísale al cliente.') + '</p>' : '';
    return '<div class="vo-c ' + (o.st === 'declined' && !reached ? 'esc' : yel ? 'yel' : o.st === 'ready' ? 'ok' : '') + '">' + head + '</div>' + decl + how + ph + acts + items(o) + close + '</div>';
  }

  /* A redraw between a finger going down and the click landing would swallow the tap, so redraws wait for the finger. */
  var pressing = false, lastUp = 0, later = null;
  document.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('#vo')) pressing = true; }, true);
  document.addEventListener('pointerup', function () { if (pressing) { pressing = false; lastUp = Date.now(); } }, true);
  document.addEventListener('pointercancel', function () { pressing = false; }, true);
  function draw() {
    fab();
    var p = document.getElementById('vo'); if (!p || !open) return;
    var ae = document.activeElement;
    if (pressing || Date.now() - lastUp < 400 || (ae && ae.tagName === 'SELECT' && p.contains(ae))) { clearTimeout(later); later = setTimeout(draw, 450); return; }
    var L = list(), y = p.scrollTop, inputs = {};
    p.querySelectorAll('input.vo-in').forEach(function (i) { if (i.id && i.value) inputs[i.id] = i.value; });
    var cur = styleFor('new');
    var sel = '<select class="vo-sel" data-vo-sndsel aria-label="' + t('Order sound', 'Sonido de pedidos') + '">' + STYLES.map(function (x) {
      return '<option value="' + x[0] + '"' + (x[0] === cur ? ' selected' : '') + '>' + '♪ ' + t(x[1], x[2]) + '</option>'; }).join('') + '</select>';
    var waitCtl = KITCHEN ? '<span class="vo-wait" title="' + t('Wait the guest sees', 'Espera que ve el cliente') + '"><button type="button" class="vo-b" data-vo="wait" data-d="-5" aria-label="' + t('5 minutes less', '5 minutos menos') + '">−</button><b>' + SET.wait + '<small> min ' + t('wait', 'espera') + '</small></b><button type="button" class="vo-b" data-vo="wait" data-d="5" aria-label="' + t('5 minutes more', '5 minutos más') + '">+</button></span>' +
      (SET.paused ? '<button type="button" class="vo-b red" data-vo="resume">' + t('PAUSED · tap to resume', 'EN PAUSA · toca para reanudar') + '</button>'
        : pend.pause ? '' : '<button type="button" class="vo-b" data-vo="pause">' + t('Pause', 'Pausar') + '</button>') : '';
    var top = '<div class="vo-top"><h2>' + t('Online orders', 'Pedidos en línea') + '</h2><div class="vo-row">' + waitCtl + sel +
      '<button type="button" class="vo-b go" data-vo-test>' + t('Test', 'Probar') + '</button>' +
      (unlocked ? '<span class="vo-st vo-on" title="' + t('Sound on', 'Sonido activado') + '">' + t('On', 'Sí') + '<span class="vo-sr"> ' + t('(order sound is on)', '(sonido activado)') + '</span></span>' : '<button type="button" class="vo-b red" data-vo="sound">' + t('Turn sound on', 'Activar sonido') + '</button>') +
      '<button type="button" class="vo-b" data-vo="close">' + t('Back', 'Volver') + '</button></div></div>' +
      (KITCHEN && pend.pause && !SET.paused ? '<div class="vo-row vo-pz"><input class="vo-in" id="vo-pmsg" placeholder="' + t('Message guests see (optional)', 'Mensaje para clientes (opcional)') + '"><button type="button" class="vo-b red" data-vo="dopause">' + t('Pause now', 'Pausar ya') + '</button><button type="button" class="vo-b" data-vo="nopause">' + t('Back', 'Atrás') + '</button></div>' : '');
    var body = '';
    if (!store()) body = '<p class="vo-empty">' + t('Connecting to the shared board…', 'Conectando al tablero…') + '</p>';
    else if (KITCHEN) {
      var nw = L.filter(function (o) { return o.st === 'new'; }), acc = L.filter(function (o) { return o.st === 'accepted'; });
      var rest = L.filter(function (o) { return o.st !== 'new' && o.st !== 'accepted'; }).reverse().slice(0, 8);
      var sec = function (en, sp, arr, none) { return '<h3>' + t(en, sp) + ' (' + arr.length + ')' + (arr.length ? '' : ' <span>· ' + none + '</span>') + '</h3>' + (arr.length ? '<div class="vo-cards">' + arr.map(kitchenCard).join('') + '</div>' : ''); };
      body = sec('New', 'Nuevos', nw, t('none waiting', 'ninguno esperando')) + sec('Cooking', 'En preparación', acc, t('nothing cooking', 'nada en preparación')) +
        (rest.length ? '<h3>' + t('Earlier tonight', 'Más temprano') + '</h3><div class="vo-past">' + rest.map(function (o) { return '<span>#' + h(o.code) + ' ' + h(o.name) + ' · ' + h(stName(o)) + '</span>'; }).join('') + '</div>' : '');
    } else {
      var esc = L.filter(function (o) { return o.st === 'new' && mins(since(o)) >= SET.escalate; });
      var live = L.filter(function (o) { return o.st === 'accepted' || o.st === 'ready' || (o.st === 'declined' && !o.reach); });
      var waitK = L.filter(function (o) { return o.st === 'new' && mins(since(o)) < SET.escalate; });
      var past = L.filter(function (o) { return /done|canceled/.test(o.st) || (o.st === 'declined' && o.reach); }).reverse().slice(0, 10);
      body = (esc.length ? '<h3>' + t('Kitchen has not accepted', 'Cocina no ha aceptado') + '</h3><div class="vo-cards">' + esc.map(fohCard).join('') + '</div>' : '') +
        (waitK.length ? '<h3>' + t('Just in, waiting for the kitchen', 'Recién llegados, esperando a cocina') + ' (' + waitK.length + ')</h3><div class="vo-cards">' + waitK.map(fohCard).join('') + '</div>' : '') +
        '<h3>' + t('Accepted, awaiting payment', 'Aceptados, falta pagar') + ' (' + live.length + ')</h3>' + (live.length ? '<div class="vo-cards">' + live.map(fohCard).join('') + '</div>' : '<p class="vo-empty">' + t('Nothing to confirm.', 'Nada que confirmar.') + '</p>') +
        (past.length ? '<h3>' + t('Closed tonight', 'Cerrados esta noche') + '</h3><div class="vo-cards">' + past.map(function (o) { return '<div class="vo-c"><div class="vo-h"><div><b>#' + h(o.code) + ' · ' + h(o.name) + '</b><div class="vo-st">' + h(stName(o)) + ' · $' + h(o.total) + '</div></div></div></div>'; }).join('') + '</div>' : '');
    }
    p.innerHTML = '<div class="vo-w">' + top + (tested ? '<p class="vo-mute vo-tested" role="status">' + h(tested) + ' <button type="button" class="vo-b" data-vo-sbx>× ' + t('Close', 'Cerrar') + '</button></p>' : '') + body + '</div>';
    Object.keys(inputs).forEach(function (k) { var i = document.getElementById(k); if (i) i.value = inputs[k]; });
    p.scrollTop = y;
  }
  /* Timers tick in place; the cards redraw only when something on them changes (late, yellow, minutes left). */
  var lastSig = '';
  function tick() {
    document.querySelectorAll('#vo [data-ago]').forEach(function (e) { e.textContent = ago(+e.dataset.ago); });
    var sig = list().map(function (o) { return o.id + o.st + (mins(since(o)) >= SET.escalate) + Math.floor(o.reach ? mins(o.reach.at) : 0) + (o.readyAt ? Math.round((o.readyAt - Date.now()) / 60e3) : ''); }).join('|');
    if (sig !== lastSig) { lastSig = sig; draw(); }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-vo-sbx]')) { e.preventDefault(); barClosed = true; tested = ''; clearTimeout(testSound.tm); banner(); draw(); return; }
    if (e.target.closest && e.target.closest('[data-vo-test]')) { e.preventDefault(); testSound(); return; }
    if (e.target.closest('#vo-fab')) { if (!unlocked) unlock(false); setOpen(true); return; }
    var b = e.target.closest('#vo [data-vo]'); if (!b) return;
    var a = b.dataset.vo, id = b.dataset.id, o = id && orders[id], by = who();
    if (a === 'sound') return enableSound();
    if (a === 'close') return setOpen(false);
    if (a === 'acc' || a === 'dec') { pend[id] = a; return draw(); }
    if (a === 'cancelpick') { delete pend[id]; return draw(); }
    if (a === 'readyat') { var at2 = +b.dataset.at; delete pend[id]; return save(id, { st: 'accepted', acceptedAt: Date.now(), readyAt: at2, readyHM: hm(at2), acceptedBy: by, scheduled: true }); }
    if (a === 'started') return save(id, { startedAt: Date.now(), startedBy: by });
    if (a === 'ready') { var m = +b.dataset.m, at = Date.now() + m * 60e3; delete pend[id]; return save(id, { st: 'accepted', acceptedAt: Date.now(), readyAt: at, readyHM: hm(at), acceptedBy: by }); }
    if (a === 'decline') { var inp = document.getElementById('vo-why-' + id), why = b.dataset.r || (inp && inp.value.trim()); if (!why) { if (inp) inp.focus(); return; } delete pend[id]; return save(id, { st: 'declined', problem: why, declinedAt: Date.now(), declinedBy: by }); }
    if (a === 'isready') return save(id, { st: 'ready', readyDone: Date.now() });
    if (a === 'wait') return saveSet({ wait: Math.max(5, Math.min(120, (SET.wait || 25) + Number(b.dataset.d))) });
    if (a === 'pause') { pend.pause = 1; return draw(); }
    if (a === 'nopause') { delete pend.pause; return draw(); }
    if (a === 'dopause') { var pm = document.getElementById('vo-pmsg'); delete pend.pause; return saveSet({ paused: true, pausedMsg: (pm && pm.value.trim() || 'The kitchen is slammed. Back soon.').slice(0, 200) }); }
    if (a === 'resume') return saveSet({ paused: false, pausedMsg: '' });
    if (a === 'reach') return save(id, { reach: { how: b.dataset.how, at: Date.now(), by: by } });
    if (a === 'unreach') return save(id, { reach: null, confirmed: false });
    if (a === 'confirm') return save(id, { confirmed: Date.now() });
    if (a === 'done') return save(id, { st: 'done', doneAt: Date.now(), doneBy: by });
    if (a === 'cancel') { pend[id] = 'cancel'; return draw(); }
    if (a === 'keep') { delete pend[id]; return draw(); }
    if (a === 'nosure') { delete pend[id]; return save(id, { st: 'canceled', canceledAt: Date.now(), canceledBy: by }); }
  });
  document.addEventListener('change', function (e) {
    var sp = e.target && e.target.matches && e.target.matches('[data-vo-sndsel]') ? e.target : null; if (!sp) return;
    var st = sp.value, patch = {}; patch[KITCHEN ? 'soundK' : 'soundF'] = st; SET = Object.assign({}, SET, patch); sp.blur(); testSound(st); saveSet(patch);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && open) setOpen(false); });

  function start() { if (!document.body) return setTimeout(start, 100); mount(); watch(); }
  start();
})();
