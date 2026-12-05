/* On deck times for Time as a Public Health Control (Dec 5 2026, Eric: "when my staff clicks on 2 cheese ready, 2 pepperoni
   ready, 4 loaded with cheese in the fridge, I want you to mark the time that they selected it, because health inspector only
   allows me to keep those for TCS"). Kitchen only.
   Each On deck line shows the time it was ticked and who ticked it, taken from the On deck log the board already saves
   (shifts/<date>.ondeck.log), so every iPad shows the same time. The two lines held out of the fridge (2 Cheese ready,
   2 Pepperoni ready) also show "Toss by" four hours later: amber in the last 30 minutes, red with "Past 4 hours, toss" after.
   The line in the fridge shows only its time. Unticking clears the time; ticking again starts a new clock.
   On deck is rolling (Eric, Dec 5 2026: "he needs to be able to mark when he reloads that up so the time starts over"): every
   ticked line has a Reloaded button. One tap logs a fresh tick under the same line, so its time and toss-by start over
   without unticking. */
(function () {
  if (window.VICIO_BOARD !== 'kitchen' || window.__vicioOnDeck) return;
  window.__vicioOnDeck = true;
  var LIMIT = 4 * 3600e3, WARN = 30 * 60e3;
  var TPHC = { cheese: true, pepperoni: true };   /* held out of temperature control; 'loaded' is in the fridge */
  function es() { try { return typeof lang === 'function' && lang() === 'es'; } catch (e) { return false; } }
  function t(en, sp) { return es() ? sp : en; }
  function h(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clock(ms) { var d = new Date(ms); return d.toLocaleTimeString(es() ? 'es-MX' : 'en-US', { hour: 'numeric', minute: '2-digit' }); }
  /* when each line was last ticked on, from the log; null if it is not ticked now */
  function tickedAt() {
    var o = (typeof S !== 'undefined' && S.shift && S.shift.ondeck) || {}, it = o.items || {}, log = o.log || {}, out = {};
    Object.keys(log).map(function (k) { return log[k]; }).filter(Boolean).sort(function (a, b) { return (a.at || 0) - (b.at || 0); })
      .forEach(function (x) { if (!x.key) return; out[x.key] = x.ok ? { at: x.at, by: x.by } : null; });
    Object.keys(out).forEach(function (k) { if (!it[k]) out[k] = null; });
    Object.keys(it).forEach(function (k) { if (it[k] && !out[k]) out[k] = { at: o.at, by: o.by }; });
    return out;
  }
  function line(key, x) {
    if (!x || !x.at) return '';
    var now = Date.now(), s = t('Ticked ', 'Marcado ') + clock(x.at) + (x.by ? ' · ' + h(x.by) : ''), cls = '';
    if (TPHC[key]) {
      var end = x.at + LIMIT, left = end - now;
      if (left <= 0) { cls = ' late'; s += ' · <b>' + t('Past 4 hours, toss', 'Más de 4 horas, tirar') + '</b>'; }
      else { if (left <= WARN) cls = ' warn'; s += ' · ' + t('Toss by ', 'Tirar a las ') + '<b>' + clock(end) + '</b>'; }
    }
    return '<span class="x-odt' + cls + '" data-odt="' + key + '">' + s + '</span>' +
      '<button type="button" class="x-odre" data-odre="' + key + '">↻ ' + t('Reloaded', 'Recargado') + '</button>';
  }
  var CSS = '.x-odt{display:block;margin-top:3px;font-size:13px;color:var(--muted,#71717A);font-weight:500}.x-odt b{font-weight:700}' +
    '.x-odre{appearance:none;margin-top:6px;border:1px solid currentColor;background:transparent;color:var(--ink,#18181B);border-radius:999px;padding:6px 14px;min-height:40px;font:700 14px var(--f-body,system-ui);cursor:pointer}.odrow.x-odlate .x-odre{background:var(--bad,#B91C1C);color:#fff;border-color:var(--bad,#B91C1C)}' +
    '.x-odt.warn{color:var(--warn,#B45309)}.x-odt.late{color:var(--bad,#B91C1C)}.odrow.x-odlate{border-color:var(--bad,#B91C1C)!important;background:var(--bad-soft,rgba(217,58,58,.12))!important}';
  function paint() {
    try {
      var at = tickedAt(), now = Date.now();
      document.querySelectorAll('.odrow input[data-ondeck]').forEach(function (inp) {
        var key = inp.dataset.ondeck, row = inp.closest('.odrow'), txt = row && row.querySelector('.odtxt'); if (!txt) return;
        var html = line(key, at[key]);
        txt.querySelectorAll('.x-odt,.x-odre').forEach(function (e) { e.remove(); });
        if (html) txt.insertAdjacentHTML('beforeend', html);
        row.classList.toggle('x-odlate', !!(TPHC[key] && at[key] && at[key].at && now - at[key].at >= LIMIT));
      });
    } catch (e) {}
  }
  /* Reloaded: the same save the board makes for a tick, logged as a reload, so the clock starts over on every iPad. */
  function reload(key) {
    try {
      var d = iso(new Date()), at = Date.now(), by = (ui.by || '').trim(), rec = { key: key, ok: true, at: at, by: by, reload: true }, log = {}; log[at] = rec;
      var items = {}; items[key] = true;
      save('shifts/' + d, { ondeck: { items: items, at: at, by: by, log: log } });
      if (ui.date === d) {
        var cur = S.shift.ondeck || {};
        S.shift = Object.assign({}, S.shift, { ondeck: Object.assign({}, cur, { items: Object.assign({}, cur.items || {}, items), at: at, by: by, log: Object.assign({}, cur.log || {}, log) }) });
      }
      render();
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-odre]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); reload(b.dataset.odre);
  }, true);
  (function wrap() {
    if (typeof render !== 'function' || typeof S === 'undefined') return setTimeout(wrap, 200);
    if (render.__xod) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var r0 = render;
    render = function () { var x = r0.apply(this, arguments); paint(); return x; };
    render.__xod = true;
    /* a tick shows its time right away, and the toss-by colors keep up while nobody touches the screen */
    document.addEventListener('change', function (e) { if (e.target && e.target.dataset && e.target.dataset.ondeck) setTimeout(paint, 50); });
    setInterval(paint, 30000);
    paint();
  })();
})();
