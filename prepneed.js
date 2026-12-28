/* Vicio BOH: "Prep needed from inventory" (Eric, Dec 27 2026: the kitchen prep list from the counts should reach the kitchen).
   Loaded by config.js; kitchen only.
   Colette's Board compares the last inventory count with the pars. The made-in-house items that are below par (chicken
   brine, focaccia shells, green chile mozzarella sticks, coleslaw...) are saved to the shared sheet at invprep/current =
   { items: [{ item, have, par, make, unit, form }], date, at }. This file shows that list as one card at the top of the
   kitchen's Today, Prep and Inventory pages. Read only: nothing here writes to the sheet. No list, or an empty one, shows
   nothing. The card is put back only when the page was redrawn without it, so it cannot loop. */
(function () {
  if (window.__vicioPrepNeed || window.VICIO_BOARD !== 'kitchen') return;
  window.__vicioPrepNeed = true;
  var data = null, sig = '';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function es() { try { return typeof lang === 'function' ? lang() === 'es' : (typeof ui !== 'undefined' && ui.lang === 'es'); } catch (e) { return false; } }
  function L(en, sp) { return es() ? sp : en; }
  function tabNow() { try { return typeof ui !== 'undefined' ? ui.tab : ''; } catch (e) { return ''; } }
  function fmtDay(d) { try { var p = String(d).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString(es() ? 'es-MX' : 'en-US', { weekday: 'short', month: 'short', day: 'numeric' }); } catch (e) { return d || ''; } }
  function html() {
    var items = data && Array.isArray(data.items) ? data.items.filter(function (r) { return r && r.item && +r.make > 0; }) : [];
    if (!items.length) return '';
    return '<div class="cardhead"><h3>' + L('Prep needed from inventory', 'Preparar según el inventario') + '</h3><span class="count">' + items.length + ' ' + L(items.length === 1 ? 'item' : 'items', items.length === 1 ? 'artículo' : 'artículos') + '</span></div>' +
      '<p class="status" style="margin:0 0 8px">' + L('Below par on the count from ', 'Bajo el par en el conteo del ') + esc(fmtDay(data.date)) + '.</p>' +
      '<div class="x-pn-list">' + items.map(function (r) {
        var u = r.unit ? ' ' + esc(r.unit) : '';
        return '<div class="x-pn-row"><b>' + esc(r.item) + '</b><span class="x-pn-make">' + L('Make ', 'Hacer ') + esc(r.make) + u + '</span><span class="x-pn-sub">' + L('have ', 'hay ') + esc(r.have) + ' · ' + L('par ', 'par ') + esc(r.par) + '</span></div>';
      }).join('') + '</div>';
  }
  function place() {
    var v = document.getElementById('view'); if (!v) return;
    var t = tabNow(), on = t === 'today' || t === 'prep' || t === 'inventory', h = on ? html() : '', old = document.getElementById('x-prepneed');
    var want = h ? (es() ? 'es' : 'en') + sig : '';
    if (!want) { if (old) old.remove(); return; }
    if (old && old.dataset.sig === want && old.parentNode === v) return;
    if (old) old.remove();
    var el = document.createElement('section'); el.id = 'x-prepneed'; el.className = 'card edge x-prepneed'; el.dataset.sig = want; el.innerHTML = h;
    v.insertBefore(el, v.firstChild);
  }
  var st = document.createElement('style');
  st.textContent = '.x-prepneed{margin-bottom:14px}.x-pn-list{display:grid;gap:6px}.x-pn-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;align-items:baseline;padding:8px 0;border-top:1px solid rgba(128,128,128,.25)}' +
    '.x-pn-row b{font-size:17px;min-width:0;overflow-wrap:anywhere}.x-pn-make{font-weight:700;font-size:17px;white-space:nowrap}.x-pn-sub{grid-column:1/-1;font-size:13px;opacity:.7}';
  (document.head || document.documentElement).appendChild(st);
  function watch() {
    var v = document.getElementById('view'); if (!v) return setTimeout(watch, 400);
    new MutationObserver(function () { if (!document.getElementById('x-prepneed') || tabNow() !== place.tab) { place.tab = tabNow(); place(); } }).observe(v, { childList: true });
    place();
  }
  function sub() {
    var st = window.VicioStore; if (!st || !st.db) return setTimeout(sub, 500);
    try {
      st.db.doc('~invprep/current').onSnapshot(function (s) {
        var d = s && s.exists ? s.data() : null; data = d && d.items ? d : null; sig = data ? JSON.stringify([data.date, data.items]) : ''; place();
      });
    } catch (e) {}
  }
  watch(); sub();
})();
