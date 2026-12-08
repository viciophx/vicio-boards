/* Need to get rid of: shot specials (Dec 8 2026, Eric). FOH only, so it shows on the bar count, the Beverage Director's
   count and the staff count link.
   "Everything that I listed up to Bacardi, can you add another section that's called need to get rid of and make that
   collapsible? Now that will have the option for inventory, but I also like to build something on the bottom that gives us
   options for creating shot specials with it to get rid of it."
   - The section is a group in the bottle list (config/barlist) named "Need to get rid of". Its bottles are still counted
     like any other, their par is 0 so they never go on the order, and the section starts folded.
   - Under its bottles: about how many shots are left of each (this week's count x bottle size, 1.5 oz a shot), shot ideas
     that use those bottles, and the specials that are running. Run an idea or make your own; change the price; stop it.
     Specials save to config/shotspecials. */
(function () {
  if (window.__vicioShots || window.VICIO_BOARD !== 'foh') return;
  window.__vicioShots = true;
  var RID = /get rid of/i, POUR = 44.36;
  var IDEAS = [
    { id: 'blue_hawaiian', name: 'Blue Hawaiian shot', uses: ['malibu', 'bacardi', 'de_kuyper_blue_curac_ao'], recipe: '1/2 oz Malibu, 1/2 oz Bacardi, 1/4 oz blue curaçao, splash of pineapple. Shake, strain.', price: 6 },
    { id: 'crown_peach', name: 'Crown Peach shot', uses: ['crown_royal'], recipe: '1 oz Crown Royal, 1/2 oz De Kuyper Peachtree, 1/2 oz sour mix, splash of Sprite.', price: 7 },
    { id: 'pickleback', name: 'Pickleback', uses: ['wild_turkey_101_rye'], recipe: '1 1/2 oz Wild Turkey 101 Rye, with a pickle brine shot back.', price: 6 },
    { id: 'makers_sour', name: 'Whiskey Sour shot', uses: ['maker_s_mark'], recipe: '1 oz Maker’s Mark, 1/2 oz sour mix, sugar rim.', price: 7 },
    { id: 'gimlet', name: 'Gimlet shot', uses: ['the_botanist_gin', 'nolet_s_silver'], recipe: '1 oz Botanist or Nolet’s, 1/2 oz lime, 1/4 oz simple. Shake, strain.', price: 7 },
    { id: 'oax_daiq', name: 'Oaxacan Daiquiri shot', uses: ['camazotz_oaxacan_rum'], recipe: '1 oz Camazotz, 1/2 oz lime, 1/4 oz piloncillo or simple syrup. Shake, strain.', price: 7 },
    { id: 'spiced_pina', name: 'Spiced Piña shot', uses: ['riablo_sotol_spiced_pineapple'], recipe: '1 1/2 oz Riablo Spiced Pineapple, Tajín rim, lime wedge.', price: 6 },
    { id: 'candy_swap', name: 'Mexican Candy shot (use these tequilas)', uses: ['jose_cuervo_silver', '1800_blanco'], recipe: 'The house Mexican Candy, made with Cuervo Silver or 1800 Blanco instead of the rail tequila.', price: 5 },
    { id: 'mex_flag', name: 'Mexican Flag', uses: ['jose_cuervo_silver', 'de_kuyper_blue_curac_ao'], recipe: 'Layer 1/3 grenadine, 1/3 Cuervo Silver, 1/3 blue curaçao.', price: 6 },
    { id: 'gold_classic', name: 'Cuervo Gold with salt and lime', uses: ['jose_cuervo_gold'], recipe: '1 1/2 oz Cuervo Gold, salt rim, lime.', price: 5 },
    { id: 'mezcal_naranja', name: 'Mezcal and orange', uses: ['rayu_joven'], recipe: '1 1/2 oz Rayu Joven, orange slice with Tajín on the side.', price: 7 }
  ];
  var DOC = { items: {} }, panel = null, mine = false;
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function grp() { var d = (typeof S !== 'undefined' && S.barlist) || null; var g = window.__vicioBarlist || (d && d.groups); return Array.isArray(g) ? g.find(function (x) { return RID.test(x.name); }) : null; }
  function ml(it) { var s = String(it.size || '').toLowerCase(); return /1\.75/.test(s) ? 1750 : /375/.test(s) ? 375 : /1 ?l/.test(s) ? 1000 : 750; }
  function cnt(id) { var c = (typeof S !== 'undefined' && S.inv && S.inv.c) || {}; var v = c[id]; return v == null || v === '' || isNaN(+v) ? null : +v; }
  function specials() { var o = DOC.items || {}; return Object.keys(o).filter(function (k) { return o[k] && o[k].name; }).map(function (k) { return Object.assign({ id: k }, o[k]); }).sort(function (a, b) { return (a.at || 0) - (b.at || 0); }); }
  function put(id, v) { var all = {}; Object.keys(DOC.items || {}).forEach(function (k) { all[k] = DOC.items[k]; }); all[id] = v; DOC.items = all; save('config/shotspecials', { items: all, at: Date.now() }); draw(true); }
  function html(g) {
    var ids = g.items.map(function (i) { return i.id; }), nm = {}; g.items.forEach(function (i) { nm[i.id] = i.name; });
    var run = specials(), on = {}; run.forEach(function (s) { on[s.id] = 1; });
    var h = '<div class="x-sh-h"><b>Shot specials to move these bottles</b><span class="sub">Run one, set the price, stop it when the bottle is gone.</span></div>';
    h += '<div class="x-sh-left">' + g.items.map(function (i) { var v = cnt(i.id); return '<span class="x-sh-chip"><b>' + e(i.name) + '</b> ' + (v == null ? 'not counted yet' : v + ' btl · about ' + Math.floor(v * ml(i) / POUR) + ' shots') + '</span>'; }).join('') + '</div>';
    h += '<h4 class="x-sh-t">Running now</h4>' + (run.length ? run.map(function (s) {
      return '<div class="x-sh-row"><div style="flex:1;min-width:0"><b>' + e(s.name) + '</b><div class="x-sh-r">' + e(s.recipe || '') + '</div>' + ((s.uses || []).length ? '<div class="x-sh-u">Uses ' + s.uses.map(function (u) { return e(nm[u] || u); }).join(', ') + '</div>' : '') + '</div>' +
        '<label class="x-sh-p">$<input type="number" min="0" step="0.5" inputmode="decimal" value="' + (s.price == null ? '' : e(s.price)) + '" data-xshp="' + e(s.id) + '" aria-label="Price of ' + e(s.name) + '"></label><button type="button" class="btn small" data-xshstop="' + e(s.id) + '">Stop</button></div>'; }).join('') : '<p class="sub">No shot specials running.</p>');
    var ideas = IDEAS.filter(function (i) { return !on[i.id] && i.uses.some(function (u) { return ids.indexOf(u) >= 0; }); });
    h += '<h4 class="x-sh-t">Ideas</h4>' + (ideas.length ? ideas.map(function (i) {
      return '<div class="x-sh-row"><div style="flex:1;min-width:0"><b>' + e(i.name) + '</b> <span class="sub">$' + i.price + '</span><div class="x-sh-r">' + e(i.recipe) + '</div></div><button type="button" class="btn small primary" data-xshrun="' + i.id + '">Run it</button></div>'; }).join('') : '<p class="sub">Every idea is running or its bottles are gone.</p>');
    h += '<details class="x-sh-own"' + (mine ? ' open' : '') + '><summary><b>+ Make your own</b></summary><form data-xshform><label class="f">Name<input name="name" placeholder="e.g. Malibu Splash"></label><label class="f">Recipe<textarea name="recipe" rows="2" placeholder="Pours and build"></textarea></label><label class="f">Price<input name="price" type="number" min="0" step="0.5" inputmode="decimal"></label><div class="x-sh-pick">' +
      g.items.map(function (i) { return '<label><input type="checkbox" name="uses" value="' + e(i.id) + '"> ' + e(i.name) + '</label>'; }).join('') + '</div><button class="btn primary">Start this special</button></form></details>';
    return h;
  }
  function busy() { var a = document.activeElement; return panel && a && panel.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  function draw(force) {
    var g = grp(), sec = Array.prototype.find.call(document.querySelectorAll('details[data-fold^="inv_"]'), function (d) { return /get_rid/.test(d.dataset.fold); });
    if (!g || !sec) return;
    if (!panel) { panel = document.createElement('div'); panel.className = 'x-shots'; }
    if (panel.parentNode !== sec || sec.lastElementChild !== panel) sec.appendChild(panel);
    if (busy() && !force) return;
    var h = html(g); if (panel._h !== h) { panel._h = h; panel.innerHTML = h; }
  }
  /* starts folded, once; after that the fold remembers what they did */
  function shut() { try { var k = 'inv_need_to_get_rid_of'; if (typeof ui !== 'undefined' && ui.fold && ui.fold[k] == null && !localStorage.getItem('vicio_rid_shut1')) { ui.fold[k] = false; localStorage.setItem('vicio_foh_fold', JSON.stringify(ui.fold)); localStorage.setItem('vicio_rid_shut1', '1'); try { render(); } catch (x) {} } } catch (x) {} }
  (function start() {
    if (typeof save !== 'function' || typeof watchDoc !== 'function' || typeof S === 'undefined') return setTimeout(start, 300);
    shut();
    try { watchDoc('config/barlist', function (d) { if (d && Array.isArray(d.groups)) { window.__vicioBarlist = d.groups; draw(); } }); } catch (x) {}
    try { watchDoc('config/shotspecials', function (d) { DOC = d && d.items ? d : { items: {} }; draw(); }); } catch (x) {}
    new MutationObserver(function () { if (!panel || !document.body.contains(panel) || (panel.parentNode && panel.parentNode.lastElementChild !== panel)) setTimeout(draw, 0); }).observe(document.body, { childList: true, subtree: true });
    setInterval(function () { if (!document.hidden) draw(); }, 5000);
    draw();
  })();
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest && ev.target.closest('[data-xshrun],[data-xshstop]'); if (!t || !panel || !panel.contains(t)) return; ev.preventDefault();
    if (t.dataset.xshrun) { var i = IDEAS.find(function (x) { return x.id === t.dataset.xshrun; }); if (i) put(i.id, { name: i.name, recipe: i.recipe, uses: i.uses, price: i.price, at: Date.now() }); return; }
    if (t.dataset.xshstop) { if (t.dataset.arm !== '1') { t.dataset.arm = '1'; t.textContent = 'Tap again'; setTimeout(function () { t.dataset.arm = ''; t.textContent = 'Stop'; }, 3000); return; } put(t.dataset.xshstop, null); }
  });
  document.addEventListener('toggle', function (ev) { var d = ev.target; if (d && d.classList && d.classList.contains('x-sh-own')) mine = d.open; }, true);
  document.addEventListener('change', function (ev) {
    var el = ev.target; if (!el.dataset || !el.dataset.xshp) return; var s = (DOC.items || {})[el.dataset.xshp]; if (!s) return;
    put(el.dataset.xshp, Object.assign({}, s, { price: el.value === '' ? null : +el.value }));
  });
  document.addEventListener('submit', function (ev) {
    var f = ev.target; if (!f.dataset || f.dataset.xshform == null) return; ev.preventDefault();
    var n = f.elements.name.value.trim(); if (!n) { f.elements.name.focus(); return; }
    var uses = Array.prototype.filter.call(f.querySelectorAll('input[name="uses"]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
    mine = false; put('own_' + Date.now().toString(36), { name: n, recipe: f.elements.recipe.value.trim(), uses: uses, price: f.elements.price.value === '' ? null : +f.elements.price.value, at: Date.now() });
  });
  var st = document.createElement('style');
  st.textContent = '.x-shots{margin-top:14px;padding-top:12px;border-top:1px solid var(--line,#2E2E34)}.x-sh-h{display:flex;flex-direction:column;gap:2px;margin-bottom:8px}.x-sh-left{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.x-sh-chip{font-size:12px;padding:4px 8px;border:1px solid var(--line,#2E2E34);border-radius:999px}' +
    '.x-sh-t{margin:12px 0 4px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted,#A1A1AA)}.x-sh-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--line,#2E2E34)}.x-sh-r{font-size:13px;color:var(--muted,#A1A1AA);margin-top:2px}.x-sh-u{font-size:12px;margin-top:2px}' +
    '.x-sh-p{display:flex;align-items:center;gap:2px;font-weight:700}.x-sh-p input{width:72px!important;flex:none!important;min-width:0}.x-sh-own{margin-top:10px}.x-sh-own summary{cursor:pointer;min-height:40px;display:flex;align-items:center}.x-sh-own form{display:flex;flex-direction:column;gap:8px}.x-sh-pick{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px}.x-sh-pick label{display:flex;align-items:center;gap:6px;min-height:36px}';
  document.head.appendChild(st);
})();
