/* Menu changes from the Bev Director's own page (bev.html, Dec 6 2026). FOH only; runs after specs.js.
   config/specs in the shared sheet holds every menu drink. A drink there that the board does not have yet is added to the
   Drinks page; off:true takes a drink off the page (it comes back when he ticks "On the menu" again); a new name or
   section there renames or moves the drink here. */
(function () {
  if (window.__vicioMenuChange || window.VICIO_BOARD !== 'foh') return;
  window.__vicioMenuChange = true;
  var ALL = {}, BASE = {}, LAST = '';
  var F = ['price', 'menu', 'glass', 'ice', 'method', 'rim', 'garnish', 'build', 'notes'];
  function apply(d) {
    if (typeof DRINKS === 'undefined') return;
    var items = (d && d.items) || {}, sig = JSON.stringify(items); if (sig === LAST) return; LAST = sig;
    DRINKS.forEach(function (x) { if (!ALL[x.id]) { ALL[x.id] = x; BASE[x.id] = 1; } });
    Object.keys(items).forEach(function (id) { var o = items[id]; if (o && o.name && !ALL[id]) ALL[id] = { id: id, name: o.name, group: o.group || 'Cocktails', warn: '', build: [], notes: [] }; });
    Object.keys(ALL).forEach(function (id) {
      var x = ALL[id], o = items[id]; if (!o) return;
      if (o.name) x.name = o.name; if (o.group) x.group = o.group;
      F.forEach(function (k) { if (o[k] != null) x[k] = o[k]; });
      x.spec = (x.build || []).length > 0 && x.build.every(function (r) { return String(r[0]).trim(); });
    });
    function want(id) { var o = items[id]; if (o && o.off) return false; return !!(BASE[id] || (o && o.name)); }
    var keep = [], seen = {};
    DRINKS.forEach(function (x) { if (want(x.id)) { keep.push(x); seen[x.id] = 1; } });
    Object.keys(ALL).forEach(function (id) { if (!seen[id] && want(id)) keep.push(ALL[id]); });
    DRINKS.length = 0; keep.forEach(function (x) { DRINKS.push(x); });
    try { if (typeof DGROUPS !== 'undefined' && Array.isArray(DGROUPS)) keep.forEach(function (x) { if (items[x.id] && items[x.id].group && x.group && DGROUPS.indexOf(x.group) < 0) { var at = DGROUPS.indexOf('Not on the current menu?'); if (at < 0) DGROUPS.push(x.group); else DGROUPS.splice(at, 0, x.group); } }); } catch (e) {}
    try { if (typeof ui !== 'undefined' && ui.dSel && !DRINKS.some(function (x) { return x.id === ui.dSel; })) ui.dSel = DRINKS.length ? DRINKS[0].id : null; } catch (e) {}
    try { render(); } catch (e) {}
  }
  (function start() {
    if (typeof render !== 'function' || typeof watchDoc !== 'function' || typeof DRINKS === 'undefined' || !window.__vicioDrinks27 || !window.__vicioSpecs) return setTimeout(start, 300);
    try { watchDoc('config/specs', function (d) { setTimeout(function () { apply(d); }, 0); }); } catch (e) {}
  })();
})();
