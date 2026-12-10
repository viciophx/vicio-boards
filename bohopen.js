/* Vicio BOH: the opening list by category, one category at a time (Eric, Dec 10 2026: "I would like to simplify BOH
   opening lists. Categories for turning things on, refilling, setting up dish pit etc."). Kitchen only, and part of the
   new BOH preview (kitchen.html?new=1): it draws the Open job of the pick-your-job home screen (bohhome.js).
   The same opening items and the same ticks as before (shifts/<date>.done.ol_<n>); only how they are grouped and shown
   changes. Six categories across the top, each with how many are done: Turn on, Dish pit, Refill, Pizza station,
   Chicken, Check. Tap one to see only its items. When a category is finished, a button moves to the next one.
   An item added to the opening list later lands in the category its words match, or in Check. */
(function () {
  if (window.__bohOpen || window.VICIO_BOARD !== 'kitchen') return;
  window.__bohOpen = true;
  var NEW = false; try { NEW = localStorage.getItem('vicio_boh_new') === '1' || /[?&]new=1/.test(location.search); if (/[?&]new=0/.test(location.search)) NEW = false; } catch (e) {}
  if (!NEW) return;
  function es() { try { return typeof lang === 'function' ? lang() === 'es' : ui.lang === 'es'; } catch (e) { return false; } }
  function tt(a, b) { return es() ? b : a; }
  var CATS = [
    ['on', 'Turn on', 'Encender', /^turn on|warmer/i],
    ['dish', 'Dish pit', 'Lavado', /saniti|dish pit|dish machine/i],
    ['fill', 'Refill', 'Rellenar', /^(fill|stock) /i],
    ['pizza', 'Pizza station', 'Estación de pizza', /pizza|parchment|backup pans/i],
    ['chx', 'Chicken', 'Pollo', /chicken|egg wash|tenders|brine/i],
    ['chk', 'Check', 'Revisar', /./]];
  function groups() {
    var all = LISTS.ol_[1]().map(function (t, i) { return ['ol_' + i, t]; }), g = CATS.map(function (c) { return { c: c, items: [] }; });
    all.forEach(function (it) { for (var k = 0; k < g.length; k++) { if (k === 0 && /dish/i.test(it[1])) continue; if (g[k].c[3].test(it[1])) { g[k].items.push(it); return; } } });
    return g.filter(function (x) { return x.items.length; });
  }
  function view() {
    var d = ui.date || iso(new Date()), done = (S.shift && S.shift.done) || {}, g = groups(), path = 'shifts/' + d;
    var nd = function (x) { return x.items.filter(function (i) { return done[i[0]]; }).length; };
    var total = 0, dn = 0; g.forEach(function (x) { total += x.items.length; dn += nd(x); });
    var cur = g.filter(function (x) { return x.c[0] === ui.bhCat; })[0] || g.filter(function (x) { return nd(x) < x.items.length; })[0] || g[0];
    if (!cur) return '';
    ui.bhCat = cur.c[0];
    var next = g.filter(function (x) { return x !== cur && nd(x) < x.items.length; })[0], full = nd(cur) === cur.items.length;
    return '<section class="card edge bo"><div class="cardhead"><h3>' + tt('Opening', 'Apertura') + '</h3><span class="count">' + dn + tt(' of ', ' de ') + total + '</span></div>' + progress(total ? Math.round(100 * dn / total) : 0) +
      '<div class="bo-cats" role="tablist">' + g.map(function (x) { var n = nd(x), ok = n === x.items.length; return '<button type="button" role="tab" aria-selected="' + (x === cur) + '" class="' + (ok ? 'ok' : '') + '" data-bocat="' + x.c[0] + '"><b>' + tt(x.c[1], x.c[2]) + '</b><span>' + (ok ? '✓ ' : '') + n + '/' + x.items.length + '</span></button>'; }).join('') + '</div>' +
      '<h3 class="bo-h">' + tt(cur.c[1], cur.c[2]) + '</h3>' + checklist(path, cur.items, done) +
      '<div class="nav">' + (dn === total ? '<b class="bo-done">' + tt('Opening is done.', 'Apertura terminada.') + '</b><button type="button" class="btn primary" data-bhhome>' + tt('Back to Home', 'Volver al inicio') + '</button>' : full && next ? '<button type="button" class="btn primary" data-bocat="' + next.c[0] + '">' + tt('Next: ', 'Sigue: ') + tt(next.c[1], next.c[2]) + '</button>' : '') +
      '<button type="button" class="btn" data-bhgo="logs">' + tt('Log temps at open', 'Registrar temperaturas al abrir') + '</button></div></section>';
  }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-bocat]'); if (!t) return; e.preventDefault(); e.stopPropagation(); ui.bhCat = t.dataset.bocat; render(); }, true);
  var st = document.createElement('style');
  st.textContent = '.bo-cats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0 16px}.bo-cats button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:84px;border-radius:16px;border:2px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,#111);cursor:pointer;font:inherit}' +
    '.bo-cats b{font:800 18px system-ui,-apple-system,sans-serif}.bo-cats span{font:600 14px system-ui,-apple-system,sans-serif;color:var(--muted,#6B6B6B)}.bo-cats button.ok{border-color:#2EA043;background:rgba(46,160,67,.10)}.bo-cats button.ok span{color:#1E7A46}' +
    '.bo-cats button[aria-selected=true]{border-color:var(--cherry,#8B1E1E);box-shadow:inset 0 0 0 2px var(--cherry,#8B1E1E)}.bo-h{margin:0 0 6px}.bo-done{font-size:18px;color:#1E7A46;margin-right:6px}';
  document.head.appendChild(st);
  (function start() {
    if (typeof MODES === 'undefined' || !MODES.__open || typeof VIEWS === 'undefined' || typeof LISTS === 'undefined' || !LISTS.ol_ || typeof checklist !== 'function') return setTimeout(start, 200);
    var t0 = VIEWS.today; VIEWS.today = function () { return ui.mode === 'open' && window.__bhJob === 'open' ? view() : t0.apply(this, arguments); };
    render();
  })();
})();
