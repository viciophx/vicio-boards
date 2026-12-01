/* Vicio BOH: the kitchen Inventory page in two tabs, Prepped and Whole product (Eric, Nov 22 2026). Loaded by config.js;
   kitchen only.
   - Prepped: the prep count (the quick count by station of what we make and fill), with a photo of each item in a
     stainless ramekin next to its name. The photos are Eric's set of 34 (01 pizza sauce ... 34 bacon). They live in the
     shared sheet (prepics/<01-34> = { src }), put there by Colette's Board, which also carries them built in. Items Eric
     added himself get a photo when their name matches one.
   - Whole product: the Saturday count of unopened product by area (Basement, Storage, Restaurant, Centrico order count,
     Beer cooler) that was already on this page, unchanged.
   - From Céntrico (Eric, Nov 28): the "Centrico order count" area gets its own tab, the third one, and leaves the Whole
     product tab. Same items, same counts and the same Count done button; only where it shows changed.
   - Crispy fried chicken is off the Pizza Station prep count (Eric, Nov 28). It stays in the list file; this just drops it
     from that station, and from a custom list if one is saved later. The Proteins station is off the Prepped count too
     (Eric, Nov 28): all proteins are counted in the freezer.
   - The From Céntrico list (Eric, Nov 28): carnitas, pickled red onions, white onions, cilantro, towels, salt, sugar, burger
     patties, queso fresco, mushrooms, Anaheim (green) chile, ketchup, bacon, chile güero, serrano chiles. Used whenever the
     shared sheet has no saved list for that area; once a manager edits it (Edit items), the saved list takes over and
     keeps these as its starting point. Units are blank until Eric gives them.
   - Freezers (Eric, Nov 28): a Freezers area on the Whole product tab, right after Basement. It is drawn by the same code
     as the other areas (counts, Count done, Edit items all work), saved as inv/<week>_freezer and invitems areas.freezer.
     Starting list (Eric, Nov 28): wings, chicken thighs, chicken tenders, green chile mozz sticks and cookie dough for Dulce
     Vicio by the gallon bag; waffle fries and pepperoni in their original bags; sweet buns (unit not set yet). Same rule as From Céntrico: used
     until a manager saves an edited list.
   - What's low (Eric, Nov 30): Prepped is no longer a count. Each station shows its items as big tiles with their photo;
     the cook taps only what is Low (one tap) or Out (two taps; a third tap goes back to fine). Anything not tapped is
     assumed fine. The top of the page lists what to prep, Out first. "Done checking" records who checked and when
     (prep/<date>.check). Saved as prep/<date>.low = { id: 'low' | 'out' }, and it also fills the old on-hand number
     (Out = 0, Low = half of par, fine = par) so the Prep List on Today keeps working where pars are set. Managers get an
     "Edit pars and items" switch that shows the old table of on hand, par and unit.
   The page opens on Prepped. extras.js draws the Whole product view; this file wraps whatever view is in place, so it
   keeps working if that view changes. */
(function () {
  if (window.__vicioBohInv || window.VICIO_BOARD !== 'kitchen') return;
  window.__vicioBohInv = true;
  var MAP = { p_sauce: '01', p_cheese: '02', p_parm: '03', p_ricotta: '04', p_bleu: '05', p_queso: '06', p_pep: '07', p_sausage: '08', p_friedchx: '09', p_pineapple: '10',
    p_jalapeno: '11', p_jal_s: '11', p_onion: '12', p_redonion: '13', p_onions: '14', p_greenchile: '15', p_olives: '16', p_mushrooms: '17', p_cilantro: '18', p_basil: '19',
    p_oliveoil: '20', p_hothoney: '21', p_scorpion: '22', p_scorpion_s: '22', p_bmranch: '23', p_ranch: '23', p_buff: '24', p_buff_s: '24', p_gp: '25', p_gpbutter: '26',
    p_rub: '27', p_serrano: '28', p_matcha: '29', p_slaw: '30', p_pickles: '31', p_carnitas: '32', p_birria: '33', p_bacon: '34' };
  var NAMES = [[/pizza sauce/i, '01'], [/^(?!.*stick).*mozz/i, '02'], [/shaved parm/i, '03'], [/ricotta/i, '04'], [/bleu|blue cheese/i, '05'], [/queso/i, '06'], [/pepperoni/i, '07'], [/sausage/i, '08'],
    [/fried chicken/i, '09'], [/pineapple/i, '10'], [/^(?!.*popper).*jalape/i, '11'], [/pickled red onion/i, '12'], [/red onion/i, '13'], [/^onion/i, '14'], [/^(?!.*(stick|mozz)).*green chile/i, '15'], [/olive oil/i, '20'],
    [/olive/i, '16'], [/mushroom/i, '17'], [/cilantro/i, '18'], [/basil/i, '19'], [/scorpion/i, '22'], [/hot honey/i, '21'], [/ranch/i, '23'], [/buffalo/i, '24'],
    [/garlic parm.*butter/i, '26'], [/garlic parm/i, '25'], [/rub/i, '27'], [/serrano/i, '28'], [/macha/i, '29'], [/slaw/i, '30'], [/^(?!.*(spear|fried)).*pickle/i, '31'], [/carnitas/i, '32'], [/birria/i, '33'], [/bacon/i, '34']];
  var PICS = {}; if (window.__VICIO_PREPICS) Object.keys(window.__VICIO_PREPICS).forEach(function (k) { PICS[k] = window.__VICIO_PREPICS[k]; });
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function picFor(id, name) {
    var k = MAP[id]; if (!k) { var hit = NAMES.filter(function (x) { return x[0].test(name || ''); })[0]; k = hit && hit[1]; }
    return k && PICS[k] ? PICS[k] : null;
  }
  function tabs() {
    var t = ui.kinvTab === 'whole' || ui.kinvTab === 'centrico' ? ui.kinvTab : 'prep';
    return '<div class="x-ktabs" role="tablist">' + [['prep', 'Prepped', 'Preparado'], ['whole', 'Whole product', 'Producto entero'], ['centrico', 'From C\u00e9ntrico', 'De C\u00e9ntrico']].map(function (b) {
      var es = false; try { es = typeof lang === 'function' ? lang() === 'es' : ui.lang === 'es'; } catch (e) {}
      return '<button type="button" role="tab" aria-selected="' + (t === b[0]) + '" class="' + (t === b[0] ? 'on' : '') + '" data-ktab="' + b[0] + '">' + (es ? b[2] : b[1]) + '</button>';
    }).join('') + '</div>';
  }
  function photos() {
    Array.prototype.forEach.call(document.querySelectorAll('input[data-poh]'), function (inp) {
      var row = inp.closest('tr'), cell = row && row.cells[0]; if (!cell || cell.querySelector('.x-kpic')) return;
      var src = picFor(inp.dataset.poh, cell.textContent.trim()); if (!src) return;
      cell.classList.add('x-kcell'); cell.insertAdjacentHTML('afterbegin', '<img class="x-kpic" src="' + src + '" alt="">');
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-ktab]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); ui.kinvTab = b.dataset.ktab; window.scrollTo(0, 0); render();
  }, true);
  var st = document.createElement('style');
  st.textContent = '.x-ktabs{display:inline-flex;gap:4px;padding:4px;border-radius:14px;background:var(--bg,#000);border:1px solid var(--line,#2E2E34);margin:0 0 14px}' +
    '.x-ktabs button{min-height:48px;padding:0 22px;border-radius:10px;border:0;background:none;color:var(--muted,#A1A1AA);font:700 16px system-ui,-apple-system,sans-serif;cursor:pointer}.x-ktabs button.on{background:var(--cherry,#8B1E1E);color:#fff}' +
    '.x-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:10px}.x-tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:132px;padding:12px 8px;border-radius:14px;border:2px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,inherit);font:inherit;cursor:pointer;text-align:center}' +
    '.x-tile img,.x-tile .x-nopic{width:64px;height:64px;border-radius:50%;object-fit:cover;background:rgba(127,127,127,.15)}.x-tile b{font-size:14px;line-height:1.2}.x-tile i{font-style:normal;font-weight:800;font-size:13px;letter-spacing:.06em;min-height:16px}' +
    '.x-tile.low{border-color:#F5A524;background:rgba(245,165,36,.16)}.x-tile.low i{color:#B45309}.x-tile.out{border-color:#E5484D;background:rgba(229,72,77,.18)}.x-tile.out i{color:#C62828}' +
    '.x-lowline{margin:6px 0;font-size:16px}.x-lowline b{display:inline-block;min-width:44px;font-size:12px;letter-spacing:.06em;text-transform:uppercase}.x-out{color:#C62828}.x-lw{color:#B45309}' +
    '.x-khide{display:none!important}td.x-kcell{display:flex;align-items:center;gap:12px;min-height:64px}.x-kpic{flex:none;width:56px;height:56px;border-radius:50%;object-fit:cover;box-shadow:0 1px 3px rgba(0,0,0,.4)}' +
    '';
  document.head.appendChild(st);
  var BASE = null;
  /* Draw the area code once more with the freezer's items and counts in Basement's place, then rename that card. */
  function withFreezer(html) {
    try {
      var wk = ui.week, ai = (S.invitems = S.invitems || {}), areas = ai.areas || {}, inv = (S.inv = S.inv || {});
      var bi = areas.basement, bd = inv[wk + '_basement'];
      ai.areas = Object.assign({}, areas); ai.areas.basement = areas.freezer || { name: 'freezer', items: [] }; inv[wk + '_basement'] = inv[wk + '_freezer'];
      var h2; try { h2 = BASE(); } finally { ai.areas = areas; ai.areas.basement = bi; if (bd === undefined) delete inv[wk + '_basement']; else inv[wk + '_basement'] = bd; }
      var grab = function (h) { var i = h.indexOf('>Basement</h3>'); if (i < 0) return null; var a = h.lastIndexOf('<section', i), b = h.indexOf('</section>', i); return a < 0 || b < 0 ? null : [a, b + 10]; };
      var r2 = grab(h2), r1 = grab(html); if (!r2 || !r1) return html;
      var card = h2.slice(r2[0], r2[1]).split('>Basement</h3>').join('>Freezers</h3>').split('"basement|').join('"freezer|').split('="basement"').join('="freezer"');
      return html.slice(0, r1[1]) + card + html.slice(r1[1]);
    } catch (e) { return html; }
  }
  /* ---- Prepped as "what's low" ---- */
  function pDay() { if (!ui.prepDate) ui.prepDate = iso(new Date()); return ui.prepDate; }
  function pDoc() { return (S.prep && S.prep[pDay()]) || {}; }
  function isMgr() { var m = false; try { m = typeof MGR !== 'undefined' && !!MGR; } catch (e) {} var inC = false; try { inC = !!(window.parent && window.parent !== window); } catch (e) { inC = true; } return m || inC; }
  function lowView() {
    var d = pDay(), day = pDoc(), low = day.low || {}, groups = kGroups(), outs = [], lows = [];
    groups.forEach(function (g) { g[1].forEach(function (x) { if (low[x[0]] === 'out') outs.push(x[1]); else if (low[x[0]] === 'low') lows.push(x[1]); }); });
    var chk = day.check && day.check.at ? day.check : null;
    var top = '<section class="card x-lowtop' + (outs.length ? ' edge' : '') + '"><div class="cardhead"><h3>To prep</h3><span class="count">' + (outs.length + lows.length ? outs.length + ' out \u00b7 ' + lows.length + ' low' : 'Nothing marked') + '</span></div>' +
      (outs.length ? '<p class="x-lowline"><b class="x-out">Out</b> ' + outs.map(esc).join(', ') + '</p>' : '') + (lows.length ? '<p class="x-lowline"><b class="x-lw">Low</b> ' + lows.map(esc).join(', ') + '</p>' : '') +
      (!outs.length && !lows.length ? '<p class="status">Walk each station. Tap what is low. Tap twice if it is out. Leave the rest alone.</p>' : '') +
      '<div class="nav"><button type="button" class="btn primary" data-klowdone>' + (chk ? 'Checked again' : 'Done checking') + '</button>' + (chk ? '<span class="status">Checked by ' + esc(chk.by || 'someone') + ' at ' + new Date(chk.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '</span>' : '<span class="status">Tap when you have walked every station.</span>') + '</div></section>';
    var cards = groups.map(function (g) {
      var n = g[1].filter(function (x) { return low[x[0]]; }).length;
      return '<section class="card"><div class="cardhead"><h3>' + esc(g[0]) + '</h3><span class="count">' + (n ? n + ' marked' : 'All fine') + '</span></div><div class="x-tiles">' + g[1].map(function (x) {
        var st = low[x[0]] || '', src = picFor(x[0], x[1]);
        return '<button type="button" class="x-tile' + (st ? ' ' + st : '') + '" data-klow="' + esc(x[0]) + '" aria-label="' + esc(x[1]) + (st ? ', ' + st : ', fine') + '">' + (src ? '<img src="' + src + '" alt="">' : '<span class="x-nopic"></span>') + '<b>' + esc(x[1]) + '</b><i>' + (st === 'out' ? 'OUT' : st === 'low' ? 'LOW' : '') + '</i></button>';
      }).join('') + '</div></section>';
    }).join('');
    var nav = typeof prepNav === 'function' ? prepNav() : '';
    return '<h2>What\u2019s low?</h2><p class="status">One tap: low. Two taps: out. Three taps: back to fine.</p>' + nav + top + cards +
      (isMgr() ? '<p class="nav"><button type="button" class="btn" data-kedit="1">Edit pars and items</button></p>' : '');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-klow],[data-klowdone],[data-kedit]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.dataset.kedit != null) { ui.kprepEdit = t.dataset.kedit === '1'; render(); window.scrollTo(0, 0); return; }
    var d = pDay(); S.prep = S.prep || {}; var day = S.prep[d] = Object.assign({}, S.prep[d]);
    if (t.hasAttribute('data-klowdone')) {
      var who = ''; try { who = (typeof whoName === 'function' && whoName()) || (ui.who && ui.who.name) || ''; } catch (x) {}
      if (!who) { who = (prompt('Your first name') || '').trim(); if (!who) return; }
      day.check = { at: Date.now(), by: who }; save('prep/' + d, { check: day.check }); render(); return;
    }
    var id = t.dataset.klow, cur = (day.low || {})[id] || '', nx = cur === '' ? 'low' : cur === 'low' ? 'out' : null;
    var par = null; try { par = parOf(id); } catch (x) {} par = par == null || par === '' || isNaN(+par) ? null : +par;
    var oh = nx === 'out' ? 0 : nx === 'low' ? (par != null ? Math.round(par * 5) / 10 : 0.5) : (par != null ? par : null);
    var lo = {}; lo[id] = nx; var o = {}; o[id] = oh;
    day.low = Object.assign({}, day.low, lo); day.oh = Object.assign({}, day.oh, o);
    save('prep/' + d, { low: lo, oh: o }); render();
  }, true);
  function view() { var w = ui.kinvTab === 'whole' || ui.kinvTab === 'centrico'; return tabs() + (w ? (BASE ? (ui.kinvTab === 'whole' ? withFreezer(BASE()) : BASE()) : '') : (ui.kprepEdit && isMgr() ? '<p class="nav"><button type="button" class="btn" data-kedit="0">Back to What\u2019s low</button></p>' + prepCount() : lowView())); }
  /* Whole product and From Céntrico share the Saturday count; each shows only its own areas. */
  function split() {
    if (ui.tab !== 'inventory' || (ui.kinvTab !== 'whole' && ui.kinvTab !== 'centrico')) { Array.prototype.forEach.call(document.querySelectorAll('.x-khide'), function (x) { x.classList.remove('x-khide'); }); return; }
    var cen = ui.kinvTab === 'centrico';
    Array.prototype.forEach.call(document.querySelectorAll('#view .grid > .card'), function (sec) {
      var h = sec.querySelector('.cardhead h3, h3'); if (!h) return;
      var isC = /c[e\u00e9]ntrico/i.test(h.textContent);
      sec.classList.toggle('x-khide', !(cen ? isC : !isC));
      if (isC && cen && !sec.dataset.x27) { sec.dataset.x27 = '1'; h.textContent = 'From C\u00e9ntrico'; }
    });
  }
  var CEN = [['cen_carnitas', 'Carnitas'], ['cen_pickledonion', 'Pickled red onions'], ['cen_whiteonion', 'White onions'], ['cen_cilantro', 'Cilantro'], ['cen_towels', 'Towels'],
    ['cen_salt', 'Salt'], ['cen_sugar', 'Sugar'], ['cen_patties', 'Burger patties'], ['cen_queso', 'Queso fresco'], ['cen_mushrooms', 'Mushrooms'], ['cen_greenchile', 'Anaheim chile (green chile)'],
    ['cen_ketchup', 'Ketchup'], ['cen_bacon', 'Bacon'], ['cen_guero', 'Chile g\u00fcero'], ['cen_serrano', 'Serrano chiles']].map(function (x) { return { id: x[0], name: x[1], unit: '', par: null, vendor: 'Centrico' }; });
  var FRZ = [['frz_wings', 'Wings', 'gallon bags'], ['frz_thighs', 'Chicken thighs', 'gallon bags'], ['frz_tenders', 'Chicken tenders', 'gallon bags'], ['frz_fries', 'Waffle fries', 'original bags'],
    ['frz_mozz', 'Green chile mozz sticks', 'gallon bags'], ['frz_cookie', 'Cookie dough for Dulce Vicio', 'gallon bags'], ['frz_pep', 'Pepperoni', 'original bags'], ['frz_buns', 'Sweet buns', '']].map(function (x) { return { id: x[0], name: x[1], unit: x[2], par: null, vendor: '' }; });
  function cenList() {
    S.invitems = S.invitems || {}; var a = S.invitems.areas && S.invitems.areas.centrico;
    if (a && Array.isArray(a.items) && a.items.length) return;
    S.invitems.areas = Object.assign({}, S.invitems.areas); S.invitems.areas.centrico = { name: 'centrico', items: CEN.slice() };
  }
  function frzList() {
    S.invitems = S.invitems || {}; var a = S.invitems.areas && S.invitems.areas.freezer;
    if (a && Array.isArray(a.items) && a.items.length) return;
    S.invitems.areas = Object.assign({}, S.invitems.areas); S.invitems.areas.freezer = { name: 'freezer', items: FRZ.slice() };
  }
  var DROP = [[/pizza/i, 'p_friedchx', /crispy fried chicken/i], [/^proteins$/i, '*', /./]];
  function drop() {
    if (typeof PREP !== 'undefined') PREP.forEach(function (g) { DROP.forEach(function (d) { if (d[0].test(g[0])) g[1] = d[1] === '*' ? [] : g[1].filter(function (x) { return x[0] !== d[1] && !d[2].test(x[1]); }); }); });
    if (S.kinv && Array.isArray(S.kinv.items)) S.kinv.items = S.kinv.items.filter(function (x) { return !DROP.some(function (d) { return d[0].test(x.section || '') && (d[1] === '*' || x.id === d[1] || d[2].test(x.name || '')); }); });
  }
  function hook() { if (VIEWS.inventory !== view) { BASE = VIEWS.inventory; VIEWS.inventory = view; if (ui.tab === 'inventory') render(); } }
  (function start() {
    if (typeof render !== 'function' || typeof VIEWS === 'undefined' || !VIEWS.inventory || typeof prepCount !== 'function') return setTimeout(start, 200);
    hook(); var n = 0, t = setInterval(function () { hook(); if (++n > 60) clearInterval(t); }, 500);
    try { watchCol('prepics', function (o) { var k = 0; Object.keys(o || {}).forEach(function (id) { var src = o[id] && o[id].src; if (src && /^data:image\//.test(src) && PICS[id] !== src) { PICS[id] = src; k++; } }); if (k) render(); }); } catch (e) {}
    var r0 = render; render = function () { try { hook(); } catch (e) {} try { drop(); } catch (e) {} try { cenList(); } catch (e) {} try { frzList(); } catch (e) {} var out = r0.apply(this, arguments); try { photos(); } catch (e) {} try { split(); } catch (e) {} return out; };
    render();
  })();
})();
