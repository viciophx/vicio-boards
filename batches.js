/* House batch recipes on the FOH Drinks page (Dec 6 2026, Eric: "fix the part where lists live 2 places"). FOH only.
   The batch list and the recipes live in the shared sheet now: config/batchplan (the list: name, kind, par, used in) and
   config/batches (the recipes), changed by the Beverage Director on his own page (bev.html) or on Colette's Board.
   Bartenders see them here, read only, under the drinks. */
(function () {
  if (window.__vicioBatches || window.VICIO_BOARD !== 'foh') return;
  window.__vicioBatches = true;
  var PLAN = null, REC = {}, open = {};
  var ORDER = ['House mixes', 'Syrups', 'Juices', 'Store-bought', 'Shot batches'];
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function card() {
    var old = document.getElementById('x-batches'); if (old) old.remove();
    if (typeof ui === 'undefined' || ui.tab !== 'drinks' || !PLAN || !PLAN.length) return;
    var view = document.getElementById('view'); if (!view || document.querySelector('.pbook.open,.x-phone .pview')) return;
    var groups = ORDER.slice(); PLAN.forEach(function (b) { if (b.group && groups.indexOf(b.group) < 0) groups.push(b.group); });
    var html = groups.map(function (g) {
      var its = PLAN.filter(function (b) { return (b.group || 'House mixes') === g; }); if (!its.length) return '';
      return '<p class="grp" style="margin:14px 0 4px">' + esc(g) + '</p>' + its.map(function (b) {
        var r = REC['v_' + b.id] || {}, ing = r.ing || [];
        var body = b.norec ? '<p class="muted" style="margin:6px 0">Store-bought. Never serve from the original packaging: pour into our own squeeze bottles, label with the name and date.' + (b.uses ? ' ' + esc(b.uses) + '.' : '') + '</p>'
          : (ing.length ? '<ol class="plain build">' + ing.map(function (x) { return '<li><b>' + esc(x[0]) + '</b> <span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ol>' : '<p class="muted">No recipe written yet.</p>') +
            (r.method ? '<p style="margin:6px 0">' + esc(r.method) + '</p>' : '') + ((r.yield || r.shelf) ? '<p class="muted" style="margin:4px 0">' + esc([r.yield ? 'Makes ' + r.yield : '', r.shelf ? 'Keeps ' + r.shelf : ''].filter(Boolean).join(' · ')) + '</p>' : '');
        return '<details class="x-bt" data-xbt="' + esc(b.id) + '"' + (open[b.id] ? ' open' : '') + '><summary><b>' + esc(b.name) + '</b>' + (b.uses && !b.norec ? ' <span class="muted">· ' + esc(b.uses) + '</span>' : '') + '</summary><div style="padding:2px 0 8px">' + body + '</div></details>';
      }).join('');
    }).join('');
    view.insertAdjacentHTML('beforeend', '<section class="card" id="x-batches"><div class="cardhead"><h3>House batches</h3><span class="count">Every batch is measured by weight</span></div>' + html + '</section>');
  }
  var st = document.createElement('style');
  st.textContent = '#x-batches .x-bt{border-top:1px solid var(--line,#2E2E34);padding:2px 0}#x-batches .x-bt>summary{cursor:pointer;padding:10px 0;min-height:44px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}#x-batches .build{margin:4px 0}';
  document.head.appendChild(st);
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.dataset && d.dataset.xbt) open[d.dataset.xbt] = d.open; }, true);
  (function start() {
    if (typeof render !== 'function' || typeof watchDoc !== 'function' || typeof ui === 'undefined') return setTimeout(start, 300);
    try { watchDoc('config/batchplan', function (d) { PLAN = d && Array.isArray(d.items) ? d.items : null; card(); }); } catch (e) {}
    try { watchDoc('config/batches', function (d) { REC = (d && d.items) || {}; card(); }); } catch (e) {}
    var r0 = render; render = function () { var out = r0.apply(this, arguments); try { card(); } catch (e) {} return out; };
  })();
})();
