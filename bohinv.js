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
  /* PREVIEW (Dec 9 2026): the Céntrico order form, the birria and deli container removals and the job-first layout only
     run where the new BOH has been switched on (kitchen.html?new=1 once on that device). */
  var NEW = false; try { NEW = localStorage.getItem('vicio_boh_new') === '1' || /[?&]new=1/.test(location.search); if (/[?&]new=0/.test(location.search)) NEW = false; } catch (e) {}
  function bhJob() { return NEW ? (window.__bhJob || '') : ''; }
  function picFor(id, name) {
    var k = MAP[id]; if (!k) { var hit = NAMES.filter(function (x) { return x[0].test(name || ''); })[0]; k = hit && hit[1]; }
    return k && PICS[k] ? PICS[k] : null;
  }
  function tabs() {
    var t = ui.kinvTab === 'whole' || ui.kinvTab === 'centrico' ? ui.kinvTab : 'prep';
    if (bhJob() === 'prep') return '';
    var list = [['prep', 'Prepped', 'Preparado'], ['whole', 'Whole product', 'Producto entero'], NEW ? ['centrico', 'Céntrico order', 'Pedido a Céntrico'] : ['centrico', 'From Céntrico', 'De Céntrico']];
    if (bhJob() === 'inventory') list = list.slice(1);
    return '<div class="x-ktabs" role="tablist">' + list.map(function (b) {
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
    '.x-cotot{font-size:22px;margin:0 0 10px}.x-cogrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:0 28px}.x-corow{display:flex;align-items:center;gap:8px;padding:8px 6px;border-top:1px solid var(--line,#D8D2CA);border-radius:8px}.x-corow.on{background:rgba(46,160,67,.12)}.x-coname{flex:1;min-width:0;font-weight:700;font-size:17px}.x-cob{flex:none;width:52px;height:52px;border-radius:12px;border:1px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,inherit);font-size:26px;font-weight:700;cursor:pointer}.x-corow input{flex:none!important;width:84px!important;min-width:0;height:52px;text-align:center;font-size:20px;font-weight:700;border-radius:12px;border:1px solid var(--line,#D8D2CA);background:var(--bg,#fff);color:var(--ink,inherit)}.x-cou{width:38px;font-size:14px;opacity:.7}.x-khide{display:none!important}td.x-kcell{display:flex;align-items:center;gap:12px;min-height:64px}.x-kpic{flex:none;width:56px;height:56px;border-radius:50%;object-fit:cover;box-shadow:0 1px 3px rgba(0,0,0,.4)}' +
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
    var top = '<section class="card x-lowtop' + (outs.length ? ' edge' : '') + '"><div class="cardhead"><h3>To prep</h3><span class="count">' + (outs.length + lows.length ? outs.length + ' out · ' + lows.length + ' low' : 'Nothing marked') + '</span></div>' +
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
    return '<h2>What’s low?</h2><p class="status">One tap: low. Two taps: out. Three taps: back to fine.</p>' + nav + top + cards +
      (isMgr() ? '<p class="nav"><button type="button" class="btn" data-kedit="1">Edit pars and items</button></p>' : '');
  }
  /* ---- Stocked / Low / Out (Eric, Dec 11 2026: "something you tap that's stocked, or it's low", plus Out) ----
     Each item gets three buttons. Stocked is saved as prep/<date>.ok = { id: true } and clears low; Low and Out are saved
     in prep/<date>.low as before (and fill the old on-hand number the same way), so the Today card, the prep list and
     Colette's Board read them unchanged. Not tapped yet = not checked. PREVIEW: on only where kitchen.html?inv=new was
     opened once on that device (?inv=old turns it back off), until Eric says to turn it on for every iPad. */
  var INVNEW = false; try { var qm = /[?&]inv=(new|old)/.exec(location.search); if (qm) localStorage.setItem('vicio_inv_new', qm[1] === 'new' ? '1' : '0'); INVNEW = localStorage.getItem('vicio_inv_new') === '1'; } catch (e) {}
  function es() { try { return typeof lang === 'function' ? lang() === 'es' : ui.lang === 'es'; } catch (e) { return false; } }
  function L(en, sp) { return es() ? sp : en; }
  function stOf(day, id) { var lo = (day.low || {})[id]; if (lo === 'low' || lo === 'out') return lo; return (day.ok || {})[id] ? 'ok' : ''; }
  function lowView2() {
    var d = pDay(), day = pDoc(), groups = kGroups(), outs = [], lows = [], all = 0, done = 0;
    groups.forEach(function (g) { g[1].forEach(function (x) { var s = stOf(day, x[0]); all++; if (s) done++; if (s === 'out') outs.push(x[1]); else if (s === 'low') lows.push(x[1]); }); });
    var chk = day.check && day.check.at ? day.check : null;
    var top = '<section class="card x-lowtop' + (outs.length ? ' edge' : '') + '"><div class="cardhead"><h3>' + L('To prep', 'Para preparar') + '</h3><span class="count">' + done + ' ' + L('of', 'de') + ' ' + all + ' ' + L('checked', 'revisados') + '</span></div>' +
      (outs.length ? '<p class="x-lowline"><b class="x-out">' + L('Out', 'Agotado') + '</b> ' + outs.map(esc).join(', ') + '</p>' : '') + (lows.length ? '<p class="x-lowline"><b class="x-lw">' + L('Low', 'Bajo') + '</b> ' + lows.map(esc).join(', ') + '</p>' : '') +
      (!outs.length && !lows.length ? '<p class="status">' + L('Walk each station and tap Stocked, Low or Out for every item.', 'Recorre cada estación y toca Surtido, Bajo o Agotado en cada artículo.') + '</p>' : '') +
      '<div class="nav">' + (done < all ? '<button type="button" class="btn" data-krest="all">' + L('Mark the rest Stocked', 'Marcar el resto surtido') + '</button>' : '') +
      '<button type="button" class="btn primary" data-klowdone>' + (chk ? L('Checked again', 'Revisado otra vez') : L('Done checking', 'Terminé de revisar')) + '</button>' + (chk ? '<span class="status">' + L('Checked by ', 'Revisó ') + esc(chk.by || '') + ' ' + new Date(chk.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '</span>' : '') + '</div></section>';
    var cards = groups.map(function (g, gi) {
      var n = g[1].filter(function (x) { return stOf(day, x[0]); }).length;
      return '<section class="card"><div class="cardhead"><h3>' + esc(g[0]) + '</h3><span class="count">' + n + ' ' + L('of', 'de') + ' ' + g[1].length + '</span>' + (n < g[1].length ? '<button type="button" class="btn small" data-krest="' + gi + '">' + L('Rest stocked', 'Resto surtido') + '</button>' : '') + '</div><div class="x-sgrid">' + g[1].map(function (x) {
        var s = stOf(day, x[0]), src = picFor(x[0], x[1]);
        var b = function (v, en, sp) { return '<button type="button" class="x-sb ' + v + (s === v ? ' on' : '') + '" data-kset="' + esc(x[0]) + '|' + v + '" aria-pressed="' + (s === v) + '">' + L(en, sp) + '</button>'; };
        return '<div class="x-srow' + (s ? ' ' + s : '') + '">' + (src ? '<img src="' + src + '" alt="">' : '<span class="x-nopic"></span>') + '<b>' + esc(x[1]) + '</b><div class="x-sbs">' + b('ok', 'Stocked', 'Surtido') + b('low', 'Low', 'Bajo') + b('out', 'Out', 'Agotado') + '</div></div>';
      }).join('') + '</div></section>';
    }).join('');
    var nav = typeof prepNav === 'function' ? prepNav() : '';
    return '<h2>' + L('Prep check', 'Revisión de prep') + '</h2><p class="status">' + L('Tap Stocked, Low or Out. What is Low or Out goes on the prep list.', 'Toca Surtido, Bajo o Agotado. Lo bajo o agotado va a la lista de prep.') + '</p>' + nav + top + cards +
      (isMgr() ? '<p class="nav"><button type="button" class="btn" data-kedit="1">Edit pars and items</button></p>' : '');
  }
  function setSt(day, d, ids, v) {
    var lo = {}, o = {}, ok = {};
    ids.forEach(function (id) {
      var par = null; try { par = parOf(id); } catch (x) {} par = par == null || par === '' || isNaN(+par) ? null : +par;
      lo[id] = v === 'ok' ? null : v; ok[id] = v === 'ok' ? true : null;
      o[id] = v === 'out' ? 0 : v === 'low' ? (par != null ? Math.round(par * 5) / 10 : 0.5) : (par != null ? par : null);
    });
    day.low = Object.assign({}, day.low, lo); day.oh = Object.assign({}, day.oh, o); day.ok = Object.assign({}, day.ok, ok);
    save('prep/' + d, { low: lo, oh: o, ok: ok }); render();
  }
  document.addEventListener('click', function (e) {
    if (!INVNEW) return;
    var t = e.target.closest && e.target.closest('[data-kset],[data-krest]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    var d = pDay(); S.prep = S.prep || {}; var day = S.prep[d] = Object.assign({}, S.prep[d]);
    if (t.dataset.kset) {
      var now0 = Date.now(); if (lastTap.id === t.dataset.kset && now0 - lastTap.t < 700) return; lastTap = { id: t.dataset.kset, t: now0 };
      var pr = t.dataset.kset.split('|'), id = pr[0], v = pr[1];
      if (stOf(day, id) === v) v = '';   /* tapping the lit button again clears it */
      if (!v) { var lo = {}, ok = {}; lo[id] = null; ok[id] = null; day.low = Object.assign({}, day.low, lo); day.ok = Object.assign({}, day.ok, ok); save('prep/' + d, { low: lo, ok: ok }); render(); return; }
      setSt(day, d, [id], v); return;
    }
    var gs = kGroups(), list = t.dataset.krest === 'all' ? gs : [gs[+t.dataset.krest]].filter(Boolean), ids = [];
    list.forEach(function (g) { g[1].forEach(function (x) { if (!stOf(day, x[0])) ids.push(x[0]); }); });
    if (ids.length) setSt(day, d, ids, 'ok');
  }, true);
  var st2 = document.createElement('style');
  st2.textContent = '.x-sgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:8px 18px}' +
    '.x-srow{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;border:2px solid var(--line,#D8D2CA);background:var(--surface,#fff)}' +
    '.x-srow img,.x-srow .x-nopic{flex:none;width:52px;height:52px;border-radius:50%;object-fit:cover;background:rgba(127,127,127,.15)}.x-srow>b{flex:1;min-width:0;font-size:16px;line-height:1.2}' +
    '.x-srow.ok{border-color:#2EA043}.x-srow.low{border-color:#F5A524;background:rgba(245,165,36,.12)}.x-srow.out{border-color:#E5484D;background:rgba(229,72,77,.14)}' +
    '.x-sbs{flex:none;display:flex;gap:6px}.x-sb{min-width:76px;min-height:52px;padding:0 10px;border-radius:12px;border:2px solid var(--line,#D8D2CA);background:var(--bg,#fff);color:var(--ink,inherit);font:700 15px system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '.x-sb.ok.on{background:#2EA043;border-color:#2EA043;color:#fff}.x-sb.low.on{background:#F5A524;border-color:#F5A524;color:#1a1a1a}.x-sb.out.on{background:#E5484D;border-color:#E5484D;color:#fff}' +
    '.x-lowtop .nav{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.card .cardhead .btn.small{margin-left:8px}' +
    '@media(max-width:520px){.x-srow{flex-wrap:wrap}.x-sbs{width:100%}.x-sb{flex:1;min-width:0}}';
  document.head.appendChild(st2);
  var lastTap = { id: '', t: 0 };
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
    /* Dec 10 2026, Eric: a tap on pizza sauce went to low, off, then back on, and the sheet ended at fine. One tap can
       arrive twice on an iPad; a second tap on the same tile within 0.7 s is ignored. */
    var now0 = Date.now(); if (lastTap.id === t.dataset.klow && now0 - lastTap.t < 700) return; lastTap = { id: t.dataset.klow, t: now0 };
    var id = t.dataset.klow, cur = (day.low || {})[id] || '', nx = cur === '' ? 'low' : cur === 'low' ? 'out' : null;
    var par = null; try { par = parOf(id); } catch (x) {} par = par == null || par === '' || isNaN(+par) ? null : +par;
    var oh = nx === 'out' ? 0 : nx === 'low' ? (par != null ? Math.round(par * 5) / 10 : 0.5) : (par != null ? par : null);
    var lo = {}; lo[id] = nx; var o = {}; o[id] = oh;
    day.low = Object.assign({}, day.low, lo); day.oh = Object.assign({}, day.oh, o);
    save('prep/' + d, { low: lo, oh: o }); render();
  }, true);
  function view() { if (bhJob() === 'inventory' && ui.kinvTab !== 'whole' && ui.kinvTab !== 'centrico') ui.kinvTab = 'whole'; if (NEW && ui.kinvTab === 'centrico') return tabs() + orderView(); var w = ui.kinvTab === 'whole' || (!NEW && ui.kinvTab === 'centrico'); return tabs() + (w ? (BASE ? (ui.kinvTab === 'whole' ? withFreezer(BASE()) : BASE()) : '') : (ui.kprepEdit && isMgr() ? '<p class="nav"><button type="button" class="btn" data-kedit="0">Back to What’s low</button></p>' + prepCount() : (INVNEW ? lowView2() : lowView()))); }
  /* Whole product and From Céntrico share the Saturday count; each shows only its own areas. */
  function split() {
    if (ui.tab !== 'inventory' || (ui.kinvTab !== 'whole' && (NEW || ui.kinvTab !== 'centrico'))) { Array.prototype.forEach.call(document.querySelectorAll('.x-khide'), function (x) { x.classList.remove('x-khide'); }); return; }
    var cen = ui.kinvTab === 'centrico';
    Array.prototype.forEach.call(document.querySelectorAll('#view .grid > .card'), function (sec) {
      var h = sec.querySelector('.cardhead h3, h3'); if (!h) return;
      var isC = /c[eé]ntrico/i.test(h.textContent);
      sec.classList.toggle('x-khide', !(cen ? isC : !isC));
      if (isC && cen && !sec.dataset.x27) { sec.dataset.x27 = '1'; h.textContent = 'From Céntrico'; }
    });
  }

  /* ---- Céntrico order (Dec 9 2026) ----
     Eric: "The from Céntrico should be an easy way to be able to fill out what we need. Remove the par for now, but I want
     to know how many pounds of everything we're getting." The third Inventory tab is now an order form, not a count: one
     row per item with minus, plus and a box, in pounds (supplies in each), no par. The top shows how many pounds are on
     the order. Saved per day as corder/<date> = { q: { id: amount }, sent: { at, by } }. Managers can add or remove items
     (config/corder = { add: [{id,name,g,u}], off: { id: true } }).
     Produce list from Eric, Dec 9: yellow, red and white onion, cilantro, chile güero, serranos, oranges, limes, lemons,
     tomatoes; white towels, yellow towels and fryer filters. The earlier items stay. */
  var OG = [['Produce', [['yonion', 'Yellow onion'], ['ronion', 'Red onion'], ['cen_whiteonion', 'White onion'], ['cen_cilantro', 'Cilantro'], ['cen_guero', 'Chile güero'], ['cen_serrano', 'Serranos'], ['cen_greenchile', 'Anaheim chile (green chile)'], ['tomato', 'Tomatoes'], ['cen_mushrooms', 'Mushrooms'], ['orange', 'Oranges'], ['lime', 'Limes'], ['lemon', 'Lemons']], 'lb'],
    ['Meat and cheese', [['cen_carnitas', 'Carnitas'], ['cen_bacon', 'Bacon'], ['cen_patties', 'Burger patties'], ['cen_queso', 'Queso fresco']], 'lb'],
    ['Pantry', [['cen_pickledonion', 'Pickled red onions'], ['cen_salt', 'Salt'], ['cen_sugar', 'Sugar'], ['cen_ketchup', 'Ketchup']], 'lb'],
    ['Supplies', [['towel_w', 'White towels'], ['towel_y', 'Yellow towels'], ['fryfilter', 'Fryer filters']], 'each']];
  var CO = {}, CCFG = {}, coWatch = false, coEdit = false;
  function coDay() { if (!ui.coDate) ui.coDate = iso(new Date()); return ui.coDate; }
  function coItems() {
    var off = CCFG.off || {}, out = OG.map(function (g) { return { name: g[0], items: g[1].filter(function (x) { return !off[x[0]]; }).map(function (x) { return { id: x[0], name: x[1], u: g[2] }; }) }; });
    (CCFG.add || []).forEach(function (a) { if (!a || !a.id || off[a.id]) return; var g = out.filter(function (x) { return x.name === a.g; })[0]; if (!g) { g = { name: a.g || 'Other', items: [] }; out.push(g); } g.items.push({ id: a.id, name: a.name, u: a.u || 'lb', own: true }); });
    return out.filter(function (g) { return g.items.length; });
  }
  function coNum(v) { return v === '' || v == null || isNaN(+v) ? null : +v; }
  function coTotals(q) { var lb = 0, n = 0, ea = 0; coItems().forEach(function (g) { g.items.forEach(function (i) { var v = coNum(q[i.id]); if (!v) return; n++; if (i.u === 'lb') lb += v; else ea += v; }); }); return { lb: Math.round(lb * 100) / 100, n: n, ea: ea }; }
  function coSum(q) { var t = coTotals(q); return t.n ? '<b>' + t.lb + ' lb</b> of food' + (t.ea ? ' · <b>' + t.ea + '</b> supplies' : '') + ' · ' + t.n + ' item' + (t.n === 1 ? '' : 's') : 'Nothing on the order yet'; }
  function coText(d, q) { var L = ['Vicio order from Céntrico, ' + longDate(d)]; coItems().forEach(function (g) { g.items.forEach(function (i) { var v = coNum(q[i.id]); if (v) L.push(v + (i.u === 'lb' ? ' lb ' : ' ') + i.name); }); }); var t = coTotals(q); L.push('Total: ' + t.lb + ' lb' + (t.ea ? ', ' + t.ea + ' supplies' : '')); return L.join('\n'); }
  function orderView() {
    if (!coWatch) { coWatch = true; try { watchCol('corder', function (o) { CO = o || {}; if (ui.tab === 'inventory' && ui.kinvTab === 'centrico' && !(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.coq)) render(); }); watchDoc('config/corder', function (d) { CCFG = d || {}; if (ui.tab === 'inventory' && ui.kinvTab === 'centrico' && !coEdit) render(); }); } catch (e) {} }
    var d = coDay(), doc = CO[d] || {}, q = doc.q || {}, cur = d === iso(new Date()), sent = doc.sent && doc.sent.at ? doc.sent : null;
    var h = '<h2>Order from Céntrico</h2><p class="status">Type or tap how much we need. Food is in pounds. It saves as you go.</p>' +
      '<div class="bar"><div class="nav"><button type="button" class="btn" data-coday="-1" aria-label="Previous day">Back</button><div class="date">' + esc(longDate(d)) + (cur ? ' <span class="pill good">Today</span>' : '') + '</div><button type="button" class="btn" data-coday="1" aria-label="Next day">Next</button>' + (cur ? '' : '<button type="button" class="btn" data-coday="0">Today</button>') + '</div></div>' +
      '<section class="card edge x-cosum"><p class="x-cotot" data-cotot>' + coSum(q) + '</p>' + (sent ? '<p class="status">Sent by ' + esc(sent.by || 'someone') + ' at ' + new Date(sent.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) + '. Change a number and send again if something was missed.</p>' : '') +
      '<div class="nav"><button type="button" class="btn primary" data-cosent>' + (sent ? 'Send again' : 'Order sent') + '</button><button type="button" class="btn" data-cocopy>Copy the order</button><button type="button" class="btn" data-coclear>Clear</button></div></section>';
    h += coItems().map(function (g) {
      var n = g.items.filter(function (i) { return coNum(q[i.id]); }).length;
      return '<section class="card"><div class="cardhead"><h3>' + esc(g.name) + '</h3><span class="count">' + (n ? n + ' on the order' : '') + '</span></div><div class="x-cogrid">' + g.items.map(function (i) {
        var v = coNum(q[i.id]);
        return '<div class="x-corow' + (v ? ' on' : '') + '"><span class="x-coname">' + esc(i.name) + '</span>' + (coEdit ? '<button type="button" class="btn" data-codel="' + esc(i.id) + '">Remove</button>' :
          '<button type="button" class="x-cob" data-costep="-1" data-id="' + esc(i.id) + '" aria-label="Less ' + esc(i.name) + '">−</button><input type="number" min="0" step="any" inputmode="decimal" data-coq="' + esc(i.id) + '" value="' + (v == null ? '' : v) + '" placeholder="0" aria-label="' + esc(i.name) + ', ' + i.u + '"><button type="button" class="x-cob" data-costep="1" data-id="' + esc(i.id) + '" aria-label="More ' + esc(i.name) + '">+</button><span class="x-cou">' + i.u + '</span>') + '</div>';
      }).join('') + '</div></section>';
    }).join('');
    if (isMgr()) h += coEdit ? '<section class="card"><h3>Add an item</h3><div class="nav"><input id="co-name" placeholder="Item name" style="flex:1;min-width:160px"><select id="co-g">' + OG.map(function (g) { return '<option>' + g[0] + '</option>'; }).join('') + '</select><select id="co-u"><option>lb</option><option>each</option></select><button type="button" class="btn primary" data-coadd>Add</button><button type="button" class="btn" data-coedit="0">Done</button></div></section>'
      : '<p class="nav"><button type="button" class="btn" data-coedit="1">Add or remove items</button></p>';
    return h;
  }
  function coWho() { var who = ''; try { who = (typeof whoName === 'function' && whoName()) || (ui.who && ui.who.name) || ''; } catch (x) {} return who; }
  function coSet(id, v) { var d = coDay(), doc = CO[d] = Object.assign({}, CO[d]); doc.q = Object.assign({}, doc.q); doc.q[id] = v; var p = { q: {}, at: Date.now() }; p.q[id] = v; save('corder/' + d, p); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-coday],[data-costep],[data-cosent],[data-cocopy],[data-coclear],[data-coedit],[data-codel],[data-coadd]'); if (!t) return;
    e.preventDefault(); e.stopPropagation(); var ds = t.dataset, d = coDay(), q = (CO[d] || {}).q || {};
    if (ds.coday != null) { var n = +ds.coday; if (!n) ui.coDate = iso(new Date()); else { var x = parse(d); x.setDate(x.getDate() + n); ui.coDate = iso(x); } render(); return; }
    if (ds.costep) { var cur = coNum(q[ds.id]) || 0, nv = Math.max(0, Math.round((cur + (+ds.costep)) * 100) / 100); coSet(ds.id, nv || null); render(); return; }
    if (ds.coedit != null) { coEdit = ds.coedit === '1'; render(); return; }
    if (ds.codel) { var off = {}; off[ds.codel] = true; CCFG.off = Object.assign({}, CCFG.off, off); save('config/corder', { off: off }); render(); return; }
    if (t.hasAttribute('data-coadd')) { var nm = (document.getElementById('co-name').value || '').trim(); if (!nm) return; var add = (CCFG.add || []).concat([{ id: 'c' + Date.now().toString(36), name: nm, g: document.getElementById('co-g').value, u: document.getElementById('co-u').value }]); CCFG.add = add; save('config/corder', { add: add }); render(); return; }
    if (t.hasAttribute('data-cocopy')) { var txt = coText(d, q); try { navigator.clipboard.writeText(txt).then(function () { t.textContent = 'Copied'; }, function () { prompt('Copy the order', txt); }); } catch (x) { prompt('Copy the order', txt); } return; }
    if (t.hasAttribute('data-coclear')) { if (!coTotals(q).n || !confirm('Clear every number on this order?')) return; var z = {}; Object.keys(q).forEach(function (k) { z[k] = null; }); CO[d] = Object.assign({}, CO[d], { q: {}, sent: null }); save('corder/' + d, { q: z, sent: null }); render(); return; }
    if (t.hasAttribute('data-cosent')) { if (!coTotals(q).n) { alert('Nothing is on the order yet.'); return; } var who = coWho(); if (!who) { who = (prompt('Your first name') || '').trim(); if (!who) return; } var s = { at: Date.now(), by: who }; CO[d] = Object.assign({}, CO[d], { sent: s }); save('corder/' + d, { sent: s }); render(); }
  }, true);
  document.addEventListener('input', function (e) { var el = e.target; if (!el.dataset || !el.dataset.coq) return; var d = coDay(), q = Object.assign({}, (CO[d] || {}).q); q[el.dataset.coq] = coNum(el.value); var tt = document.querySelector('[data-cotot]'); if (tt) tt.innerHTML = coSum(q); var r = el.closest('.x-corow'); if (r) r.classList.toggle('on', !!coNum(el.value)); });
  document.addEventListener('change', function (e) { var el = e.target; if (!el.dataset || !el.dataset.coq) return; coSet(el.dataset.coq, coNum(el.value) || null); });
  var CEN = [['cen_carnitas', 'Carnitas'], ['cen_pickledonion', 'Pickled red onions'], ['cen_whiteonion', 'White onions'], ['cen_cilantro', 'Cilantro'], ['cen_towels', 'Towels'],
    ['cen_salt', 'Salt'], ['cen_sugar', 'Sugar'], ['cen_patties', 'Burger patties'], ['cen_queso', 'Queso fresco'], ['cen_mushrooms', 'Mushrooms'], ['cen_greenchile', 'Anaheim chile (green chile)'],
    ['cen_ketchup', 'Ketchup'], ['cen_bacon', 'Bacon'], ['cen_guero', 'Chile güero'], ['cen_serrano', 'Serrano chiles']].map(function (x) { return { id: x[0], name: x[1], unit: '', par: null, vendor: 'Centrico' }; });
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
  /* Dec 9 2026, Eric: "remove birria"; "we have our own deli containers" (they do not come from Céntrico). */
  var DROP = [[/pizza/i, 'p_friedchx', /crispy fried chicken/i], [/^proteins$/i, '*', /./]];
  if (NEW) DROP.push([/./, 'p_birria', /^birria$/i], [/c[eé]ntrico/i, 'p_delicont', /^deli containers$/i]);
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
