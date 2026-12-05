/* On deck times for Time as a Public Health Control (Dec 5 2026, Eric: "when my staff clicks on 2 cheese ready, 2 pepperoni
   ready, 4 loaded with cheese in the fridge, I want you to mark the time that they selected it, because health inspector only
   allows me to keep those for TCS"). Kitchen only.
   Each On deck line shows the time it was ticked and who ticked it, taken from the On deck log the board already saves
   (shifts/<date>.ondeck.log), so every iPad shows the same time. The two lines held out of the fridge (2 Cheese ready,
   2 Pepperoni ready) also show "Toss by" four hours later: amber in the last 30 minutes, red with "Past 4 hours, toss" after.
   The line in the fridge shows only its time. Unticking clears the time; ticking again starts a new clock.
   On deck is rolling (Eric, Dec 5 2026: "he needs to be able to mark when he reloads that up so the time starts over"): every
   ticked line has a Reloaded button. One tap logs a fresh tick under the same line, so its time and toss-by start over
   without unticking.
   Undo (Eric, Dec 5 2026: "I need to be able to uncheck if I make a mistake"): for two minutes after a tick, untick or Reloaded
   on this iPad, that line shows Undo. Undo takes the mistaken entry back out of the log, so the line returns to exactly what
   it was before, with its earlier time. Tapping a ticked line still unticks it, as before. */
(function () {
  if (window.VICIO_BOARD !== 'kitchen' || window.__vicioOnDeck) return;
  window.__vicioOnDeck = true;
  var LIMIT = 4 * 3600e3, WARN = 30 * 60e3;
  var TPHC = { cheese: true, pepperoni: true };   /* held out of temperature control; 'loaded' is in the fridge */
  var UNDO_FOR = 2 * 60e3, last = {};   /* last[key] = { at: log time of the entry to take back, prev: ticked before?, until } */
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
    '.x-odre,.x-odun{appearance:none;margin-top:6px;margin-right:6px;border:1px solid currentColor;background:transparent;color:var(--ink,#18181B);border-radius:999px;padding:6px 14px;min-height:40px;font:700 14px var(--f-body,system-ui);cursor:pointer}.odrow.x-odlate .x-odre{background:var(--bad,#B91C1C);color:#fff;border-color:var(--bad,#B91C1C)}' +
    '.x-odt.warn{color:var(--warn,#B45309)}.x-odt.late{color:var(--bad,#B91C1C)}.odrow.x-odlate{border-color:var(--bad,#B91C1C)!important;background:var(--bad-soft,rgba(217,58,58,.12))!important}';
  function paint() {
    try {
      var at = tickedAt(), now = Date.now();
      document.querySelectorAll('.odrow input[data-ondeck]').forEach(function (inp) {
        var key = inp.dataset.ondeck, row = inp.closest('.odrow'), txt = row && row.querySelector('.odtxt'); if (!txt) return;
        var html = line(key, at[key]);
        txt.querySelectorAll('.x-odt,.x-odre').forEach(function (e) { e.remove(); });
        if (html) txt.insertAdjacentHTML('beforeend', html);
        txt.querySelectorAll('.x-odun').forEach(function (e) { e.remove(); });
        if (last[key] && Date.now() < last[key].until) txt.insertAdjacentHTML('beforeend', '<button type="button" class="x-odun" data-odun="' + key + '">↶ ' + t('Undo', 'Deshacer') + '</button>');
        row.classList.toggle('x-odlate', !!(TPHC[key] && at[key] && at[key].at && now - at[key].at >= LIMIT));
      });
    } catch (e) {}
  }
  /* Reloaded: the same save the board makes for a tick, logged as a reload, so the clock starts over on every iPad. */
  function reload(key) {
    try {
      var d = iso(new Date()), at = Date.now(), by = (ui.by || '').trim(), rec = { key: key, ok: true, at: at, by: by, reload: true }, log = {}; log[at] = rec;
      var items = {}; items[key] = true;
      var was = !!(((S.shift || {}).ondeck || {}).items || {})[key];
      save('shifts/' + d, { ondeck: { items: items, at: at, by: by, log: log } });
      last[key] = { at: at, prev: was, until: at + UNDO_FOR };
      if (ui.date === d) {
        var cur = S.shift.ondeck || {};
        S.shift = Object.assign({}, S.shift, { ondeck: Object.assign({}, cur, { items: Object.assign({}, cur.items || {}, items), at: at, by: by, log: Object.assign({}, cur.log || {}, log) }) });
      }
      render();
    } catch (e) {}
  }
  function undo(key) {
    try {
      var x = last[key]; if (!x) return; delete last[key];
      var d = iso(new Date()), items = {}, log = {}; items[key] = x.prev; log[x.at] = null;
      save('shifts/' + d, { ondeck: { items: items, log: log } });
      if (ui.date === d) {
        var cur = S.shift.ondeck || {};
        S.shift = Object.assign({}, S.shift, { ondeck: Object.assign({}, cur, { items: Object.assign({}, cur.items || {}, items), log: Object.assign({}, cur.log || {}, log) }) });
      }
      render();
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var u = e.target.closest && e.target.closest('[data-odun]');
    if (u) { e.preventDefault(); e.stopPropagation(); undo(u.dataset.odun); return; }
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
    document.addEventListener('change', function (e) {
      if (!(e.target && e.target.dataset && e.target.dataset.ondeck)) return;
      var key = e.target.dataset.ondeck, ok = e.target.checked;
      /* the board has just logged this tick or untick; remember its log time so Undo can take it back */
      setTimeout(function () {
        try {
          var log = ((S.shift || {}).ondeck || {}).log || {}, best = 0;
          Object.keys(log).forEach(function (k) { var x = log[k]; if (x && x.key === key && x.ok === ok && x.at > best) best = x.at; });
          if (best) last[key] = { at: best, prev: !ok, until: best + UNDO_FOR };
        } catch (err) {}
        paint();
      }, 50);
    });
    setInterval(function () { var n = Date.now(); Object.keys(last).forEach(function (k) { if (n >= last[k].until) { delete last[k]; paint(); } }); }, 5000);
    setInterval(paint, 30000);
    paint();
  })();
})();
