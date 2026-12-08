/* Vicio FOH: bar orders in whole bottles (Eric, Nov 22 2026). Loaded by config.js; FOH only.
   You can't order half a bottle, so the Order column on the bar and N/A counts and the Tuesday order list round up to the
   next whole bottle or unit: par 2 with 1.3 on the shelf orders 1, par 1 with 0.2 left orders 1. House batches are made,
   not ordered, so they never go on the order. Bottles reorder only under the reorder point (see rp below). */
(function () {
  if (window.__vicioOrderWhole || window.VICIO_BOARD !== 'foh') return;
  window.__vicioOrderWhole = true;
  /* Reorder point (Dec 8 2026, Eric: "I want 2 bottles as my par for everything in the back bar. But because I'm running a
     tighter inventory, I want to only get alerted that I need to reorder when I'm under 0.75."). A bottle on the bar count
     goes on the order only when the count is under the reorder point (config/bar.reorder, 0.75 unless the Beverage
     Director changes it); then it orders back up to par. N/A items keep ordering up to par. */
  function rp() { var r = typeof S !== 'undefined' && S.barcfg ? +S.barcfg.reorder : NaN; return isNaN(r) || S.barcfg.reorder == null || S.barcfg.reorder === '' ? 0.75 : r; }
  function whole(id, c, bottle) {
    if (typeof parOf !== 'function') return null;
    var p = parOf(id), v = c[id] == null || c[id] === '' || isNaN(+c[id]) ? null : +c[id];
    if (p == null || v == null) return null;
    if (bottle && v >= rp()) return 0;
    return Math.max(0, Math.ceil(p - v - 1e-9));
  }
  function isNA(id) { return (typeof NABEV !== 'undefined' ? NABEV : []).some(function (g) { return g[1].some(function (n) { return slug(n) === id; }); }); }
  function isRid(id) { return (typeof INVITEMS !== 'undefined' ? INVITEMS : []).some(function (i) { return i[0] === id && /get rid of|phasing out/i.test(i[2] || ''); }); }
  function isBatch(id) { return (typeof INVITEMS !== 'undefined' ? INVITEMS : []).some(function (i) { return i[0] === id && /\(batch\)/i.test(i[1]); }); }
  (function start() {
    if (typeof needCell !== 'function' || typeof orderLines !== 'function' || typeof render !== 'function') return setTimeout(start, 200);
    needCell = function (id, c) {
      if (isBatch(id) || isRid(id)) return '–';
      var nd = whole(id, c, !isNA(id)); return nd == null ? '–' : nd ? '<span class="pill warn">' + nd + '</span>' : '<span class="pill good">0</span>';
    };
    orderLines = function (c) {
      var out = [], beer = COUNTFORMS.find(function (f) { return f.id === 'inv_beer'; });
      if (beer) beer.groups.forEach(function (g) { g[1].forEach(function (it) { var p = it[4], v = c[it[0]] == null || c[it[0]] === '' ? null : +c[it[0]]; if (p != null && v != null && p - v > 0) out.push(['Beer cooler', it[1], Math.ceil(p - v - 1e-9), it[2]]); }); });
      /* Dec 8 2026: the cooler groups (beers, mixers) are on the cooler count above, not again as bar bottles; bottles in
         "Need to get rid of" are never reordered; an N/A item already on the cooler count is not listed twice. */
      var seen = {}; if (beer) beer.groups.forEach(function (g) { g[1].forEach(function (it) { seen[it[0]] = 1; }); });
      BARINV.forEach(function (g) { if (/beer|cooler|get rid of|phasing out/i.test(g[0])) return; g[1].forEach(function (n) { var id = slug(n); if (/\(batch\)/i.test(n) || seen[id]) return; var nd = whole(id, c, true); if (nd) { seen[id] = 1; out.push([g[0], n, nd, 'bottles']); } }); });
      NABEV.forEach(function (g) { g[1].forEach(function (n) { var id = slug(n); if (seen[id]) return; var nd = whole(id, c); if (nd) out.push([g[0], n, nd, 'units']); }); });
      return out;
    };
    render();
  })();
})();
