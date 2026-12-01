/* Vicio FOH: drink specs set by the Beverage Director (Eric, Dec 1 2026). Loaded by config.js; FOH only.
   The Beverage Director board (a tab on Colette's Board) is where specs are changed; it saves them to the shared sheet at
   config/specs = { items: { <drink id>: { price, menu, glass, ice, method, rim, garnish, build: [[amount, ingredient]],
   notes: [] } } }. This file lays those over the board's drinks, so bartenders always see the current spec and cannot
   change it here. Clearing a drink there (null) brings back the built-in spec. */
(function () {
  if (window.__vicioSpecs || window.VICIO_BOARD !== 'foh') return;
  window.__vicioSpecs = true;
  var BASE = {}, LAST = '';
  function apply(d) {
    if (typeof DRINKS === 'undefined') return;
    var items = (d && d.items) || {}, sig = JSON.stringify(items); if (sig === LAST) return; LAST = sig;
    DRINKS.forEach(function (x) {
      if (!BASE[x.id]) BASE[x.id] = JSON.parse(JSON.stringify(x));
      var o = items[x.id], b = BASE[x.id];
      ['price', 'menu', 'glass', 'ice', 'method', 'rim', 'garnish', 'build', 'notes'].forEach(function (k) { x[k] = o && o[k] != null ? o[k] : b[k]; });
      x.spec = o ? (x.build || []).length > 0 && x.build.every(function (r) { return String(r[0]).trim(); }) : b.spec;
    });
    try { render(); } catch (e) {}
  }
  (function start() {
    if (typeof render !== 'function' || typeof watchDoc !== 'function' || typeof DRINKS === 'undefined' || !window.__vicioDrinks27 || !DRINKS.some(function (x) { return x.id === 'n27_daiquiri'; })) return setTimeout(start, 300);
    try { watchDoc('config/specs', apply); } catch (e) {}
  })();
})();
