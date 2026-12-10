/* Later additions to the Beverage Director's page (loaded by bevplus.js). Dec 6 2026, Eric: "Fix everything."
   - Menu tab: delete a drink recipe; costing (bottle prices and what each drink costs).
   - Count tab: batches on hand, bottle sizes and distributors, the order by distributor, deliveries received, glass icons.
   - His week list: the old "Saturday close inventory" task comes off (inventory is counted on Tuesday).
   Everything saves to the same sheet as Colette's Board. */
!function () {
  var A = window.__bevplusApi, B = window.__vbev; if (!A || !B || window.__bevextra) return; window.__bevextra = true;
  var esc = A.esc, num = A.num, get = A.get;
  var IMG = {"coupe": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAsCAYAAAAATWqyAAAE1ElEQVR42s2Y24uVZRTGf2vvbxxHc6Y8hHlIJUnKKCtPhBKBhFFeFAndhdSFgSBdFHRjV3lTXQl1E9I/UGEDkTcR2sHKyTBtVARJzRMddCZrmsN+uuh56/Vj79lbm3H8YLG/vff63vd51/e8az3vCkmViKjhS9I04HZgie02YBowxdZuq3DlJSCAEWAQGLD1284BR4FjwMmI6M/mrIRvbgKeBB4GpgNV4DTwI3AB+AX4GfgN6AMuA0NAzQBkYFVgkgF3AjOAmR5zFjAfmGv/i8CnwAcR0R+S1gCveOLdwDcRcYpxvCQtAJYDjzr620PSSeC9iHix5BxA4ZWGf65lr0F15ojSfSXzrwHDEaHSPG8CTxd2mimpGzgAHAK+8zv9PSKGxigKVaBT0hzgPuBuYBlwCaiFpG8dpnuAR4A7gHl+z5dsf5gX6fOyiTjolYatzUSeaoJPzawT6PCzZ4AT5shhYH+KyNyIOAgcLO2eOd41s4AuD9jh+/bSqxsxgf8yyD7grEl5wZOfj4jLdfhSK+y0QtIZr2gYGPH2OmobS6Km3VU18NXAuQLoBjZGxPsm6Ej2AFnY030jojYibZnc8mIVESOSNgK7kDRV0teS1hpAISlGsxZWnfJTozEK/79O0peSJqcHH5d0WFJnMzCNJiz/3gKI6ZKOSFqXbyskbZO0R9Ikf29rFplWAJasLWVySfskvZxjyMFst8OCxBNJ1at9RfWikM2xWFKPpFevAFFKOEjaLKlX0nOlgdsMqtICkLSAttwvG3tTXRB1wCyV9JFtfR2/ogQsWVFvcEkbJO2W9KGkJfVARD0wEZG28FPAs66oe4CPgd6IGGiyazqApcBjwFrLgHcjors8R0MgWQ5RKlCSVgEbgAecB846NX9veYDL/VKXitlO/T1Ad0QcyHNTrn9GBVJ6VbW8Ykpa5GK11ZE64jQ/z6n/NaAnlxLmSaUchZaBlCIU+UCS7gTeAM579fOBbRGxP5s8LaTWbI6iFSAlKRnApIg4JmkvsNAK7mJE7HceGnIUh1utQcXVFq2IkKRhAzptmXARuMWRq5XFz7gA+Q9PSJLMC0zuWkqAVwvmWoGo9JlzQNcSkcr/lBdJnVVLepaJAKIWNcq4Amk5BVwPIMoiM2FAomQTHpG4ETgyJpwZK7LeUBGpTCSQindMrU7WvS61Ju8WyJk16dgYNyDZBCkCqQq3G8gQMC0VQlfh5NtS7ak0A2B9qYioRcSwtUk6KK0AvgI+AVZbi1RzX4OrNjshFqOB8EpGvPLlwCp3eLqAxcD9XvUAsB74HOiV1Getsg/Yl8T2aPIgRgPhM+kW4CEL5kPAD8CfwE7gGeBWtyiOALusZQesa+9yz+wLYEdEDDYCE40UPLAAeNuhfyciTmc+U4AdBnDK/vMc4S0R8WvmOxvY7Oi94AXRlDdJ8kva6ZbBv4reB6gi++1BSU/4ALWyie8mSW+VWh6jciQh7QJ+Ku0af/3nlBYRPfVOig2u85msbPnogKSVkvZKet5trEa7qkhtjAY+N0va6k7DvY0i0oysC4GXvEOOu9t40O2uS+46DhpEu1fc5ZPeMp/6Fprkr0fE2ZbJekVb2ucZSTOANd4Fi9wxnOzJq85HQ+46DrpDfQLoBT6LiL7ymOXrbw+93iO6UX7iAAAAAElFTkSuQmCC", "shot": "data:image/png;base64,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", "faceted": "data:image/png;base64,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"};
  var INVPRICE = {"jack_daniel_s": {"cost": 29.2, "ml": 1000, "src": "Breakthru invoice 128410644, 2026-08-14"}, "johnnie_walker_black": {"cost": 47.25, "ml": 1000, "src": "Breakthru invoice 126934595, 2026-05-08"}, "crown_royal": {"cost": 33.2, "ml": 1000, "src": "Breakthru invoice 127041199, 2026-05-15"}, "aperol": {"cost": 37.83, "ml": 1000, "src": "Southern Glazer's invoice 3260011, 2026-10-16"}, "belvedere": {"cost": 47.44, "ml": 1000, "src": "Breakthru invoice 127888410, 2026-07-10"}, "the_botanist_gin": {"cost": 35.01, "ml": 1000, "src": "RNDC invoice 3323495, 2026-06-05"}, "g4_blanco": {"cost": 36.01, "ml": 750, "src": "RNDC invoice 3345273, 2026-08-14"}, "g4_reposado": {"cost": 43.01, "ml": 750, "src": "RNDC invoice 3345273, 2026-08-14"}, "bulleit_95_rye": {"cost": 39.7, "ml": 1000, "src": "Breakthru invoice 127683864, 2026-06-26"}, "bulleit_bourbon": {"cost": 32.7, "ml": 1000, "src": "Breakthru invoice 128410644, 2026-08-14"}, "hennessy": {"cost": 56.35, "ml": 1000, "src": "Breakthru invoice 126934595, 2026-05-08"}, "captain_morgan": {"cost": 20.7, "ml": 1000, "src": "Breakthru invoice 127041199, 2026-05-15"}, "tanqueray": {"cost": 32.95, "ml": 1000, "src": "Breakthru invoice 127041199, 2026-05-15"}, "lost_lore_blanco": {"cost": 45.0, "ml": 750, "src": "Maverick (Johnson Bros) invoice INV1940329, 2026-03-06"}, "casamigos_reposado": {"cost": 53.24, "ml": 1000, "src": "Breakthru invoice 127041199, 2026-05-15"}, "nolet_s_silver": {"cost": 39.45, "ml": 750, "src": "Breakthru invoice 126510097, 2026-04-10"}, "tito_s": {"cost": 24.0, "ml": 1000, "src": "Southern Glazer's invoice 3256244, 2026-10-09"}, "real_del_valle_blanco": {"cost": 13.0, "ml": 1000, "src": "Southern Glazer's invoice 3260011, 2026-10-16"}, "la_vieja_taberna": {"cost": 11.5, "ml": 1000, "src": "Silesia Brands invoice 74883, 2026-10-08"}, "de_kuyper_watermelon": {"cost": 14.89, "ml": 1000, "src": "Southern Glazer's invoice 3260011, 2026-10-16"}, "agavales_spicy_tamarindo": {"cost": 12.73, "ml": 750, "src": "Silesia Brands invoice 74557, 2026-09-17"}, "potter_s_triple_sec": {"cost": 6.0, "ml": 1000, "src": "Breakthru invoice 128517232, 2026-08-21"}, "bacardi": {"cost": 20.99, "ml": 1000, "src": "Southern Glazer's invoice 3260011, 2026-10-16"}, "altos_cabernet_sauvignon": {"cost": 7.69, "ml": 750, "src": "Breakthru invoice 126834498, 2026-05-01"}, "altos_chardonnay": {"cost": 7.69, "ml": 750, "src": "Breakthru invoice 128410644, 2026-08-14"}, "terra_madi_malbec": {"cost": 15.5, "ml": 750, "src": "Manuel Bros (Chacewater) invoice 76724, 2026-05-07"}, "wycliff_brut": {"cost": 4.7, "ml": 750, "src": "Breakthru invoice 128410644, 2026-08-14"}, "dos_equis": {"cost": 1.45, "ml": 355, "src": "Crescent Crown invoice 14364869, 2026-11-06"}, "corona": {"cost": 1.45, "ml": 355, "src": "Crescent Crown invoice 14364869, 2026-11-06"}, "pacifico": {"cost": 1.37, "ml": 355, "src": "Crescent Crown invoice 14364869, 2026-11-06"}, "modelo_especial": {"cost": 1.37, "ml": 355, "src": "Crescent Crown invoice 14364869, 2026-11-06"}, "carta_blanca": {"cost": 1.02, "ml": 355, "src": "Crescent Crown invoice 14364869, 2026-11-06"}};
  var SIZES = ['', '375 ml', '750 ml', '1 L', '1.75 L', 'Can', 'Bottle'];
  function today() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  function dt(s) { return new Date(s + 'T12:00:00'); }
  function add(s, n) { var d = dt(s); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function cwk() { var t = today(); return add(t, -dt(t).getDay()); }
  function fmt(s) { var d = dt(s); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getDate(); }
  function money(v) { return v == null ? '–' : '$' + v.toFixed(2); }
  function groups() { var d = get('foh_config/barlist'); return d && Array.isArray(d.groups) ? JSON.parse(JSON.stringify(d.groups)) : []; }
  function items() { var out = []; groups().forEach(function (g) { g.items.forEach(function (i) { out.push(Object.assign({ group: g.name }, i)); }); }); return out; }
  function isBatch(i) { return /\(batch\)/i.test(i.name); }
  function isBeer(i) { return /beer|cooler/i.test(i.group); }
  function isRid(i) { return /get rid of|phasing out/i.test(i.group); }
  function val(doc, i) { var c = (doc && doc.c) || {}, v = c[i.id]; if (v == null) (i.was || []).some(function (o) { if (c[o] != null) { v = c[o]; return true; } return false; }); return num(v); }
  function par(i) { var p = ((get('foh_config/bar') || {}).par) || {}, v = p[i.id]; if (v == null) (i.was || []).some(function (o) { if (p[o] != null) { v = p[o]; return true; } return false; }); return num(v); }
  /* Reorder point (Dec 8 2026): bottles go on the order only under it (0.75 unless changed), then back up to par. Beers keep ordering up to par. */
  function rp() { var b = get('foh_config/bar') || {}, r = num(b.reorder); return r == null ? 0.75 : r; }
  function saveList(g) { var o = get('foh_config/barlist') || {}; return A.save('set', 'foh_config/barlist', { groups: g, at: Date.now(), by: A.who(), beers1: o.beers1 || undefined }); }
  function armed(id, b, t) { return A.armed(id, b, t); }
  /* Who each bottle is ordered from (Dec 9 2026, Eric: "where do I order what product from, which distributor ... categorize
     that onto that what we need to order page"). A distributor typed under Sizes and distributors wins; otherwise it is
     the distributor on the bottle's latest invoice (the Beverage Invoices 2026 prices above). */
  function vendorOf(i) {
    if (i.vendor) return i.vendor;
    var ids = [i.id].concat(i.was || []), src = ''; ids.some(function (k) { if (INVPRICE[k]) { src = INVPRICE[k].src; return true; } return false; });
    var v = String(src).split(/ invoice/i)[0].trim(); if (/^breakthru/i.test(v)) v = 'Breakthru Beverage';
    return v || 'No distributor set';
  }

  /* ---------- delete a drink recipe ---------- */
  function specItem(id) { var d = get('foh_config/specs'); return d && d.items && d.items[id]; }
  function dressDrinkForm() {
    var f = document.querySelector('.sheet form[data-form="drink"]'); if (!f || !f.dataset.id || f.querySelector('[data-xddel]')) return;
    var r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '14px';
    r.innerHTML = '<button type="button" class="btn danger" data-xddel="' + esc(f.dataset.id) + '">Delete this drink</button>'; f.appendChild(r);
  }
  function hideDeleted() { document.querySelectorAll('#app .drink[data-id]').forEach(function (b) { var it = specItem(b.dataset.id), gone = !!(it && it.deleted); if (b.hidden !== gone) b.hidden = gone; }); }

  /* ---------- glass icons on the glassware list ---------- */
  function glassIcon(name) {
    var n = String(name || '').toLowerCase(), sv = function (d) { return '<svg viewBox="0 0 48 64" class="xg-ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    if (/coupe/.test(n)) return '<img class="xg-ic" src="' + IMG.coupe + '" alt="">';
    if (/shot/.test(n)) return '<img class="xg-ic" src="' + IMG.shot + '" alt="">';
    if (/facet/.test(n)) return '<img class="xg-ic" src="' + IMG.faceted + '" alt="">';
    if (/flut/.test(n)) return sv('<path d="M10 22h28l-2 32H12z"/><path d="M16 23l1 30M21 23l.5 31M27 23l-.5 31M32 23l-1 30"/>');
    if (/nick|nora/.test(n)) return sv('<path d="M11 10h26c0 12-6 19-13 19S11 22 11 10z"/><path d="M24 29v22M15 55h18"/>');
    if (/pint|beer/.test(n)) return sv('<path d="M12 8h24l-3 48H15z"/><path d="M13 16h22"/>');
    if (/water|highball|collins/.test(n)) return sv('<path d="M14 8h20l-2 48H16z"/><path d="M15 20h18"/>');
    if (/rocks|old fash/.test(n)) return sv('<path d="M10 22h28l-2 32H12z"/><path d="M11 32h26"/>');
    return sv('<path d="M13 14h22l-2 40H15z"/>');
  }
  function iconGlass() {
    document.querySelectorAll('.xp-gl input[data-xgname]').forEach(function (inp) {
      var row = inp.parentNode, ic = row.querySelector('.xg-wrap');
      var html = glassIcon(inp.value); if (ic && ic.dataset.n === inp.value) return;
      if (!ic) { ic = document.createElement('span'); ic.className = 'xg-wrap'; row.insertBefore(ic, inp); }
      ic.dataset.n = inp.value; ic.innerHTML = html;
    });
  }

  /* ---------- Count tab: batches on hand ---------- */
  function batchesHtml() {
    var bl = ((get('foh_config/batchplan') || {}).items || []).filter(function (b) { return !b.norec; }), on = (get('foh_batchlog/' + cwk()) || {}).on || {};
    if (!bl.length) return '';
    return '<h3 class="xp-h">Batch count</h3><p class="sub">Full bottles of each house batch, fridge and bar together (half a bottle = 0.5). Under par says Make on the batch plan. Saves as you go.</p>' +
      bl.map(function (b) { var id = 'v_' + b.id, v = num(on[id]), p = num(b.par), need = p != null && v != null ? Math.max(0, Math.round((p - v) * 100) / 100) : null;
        return '<div class="xp-row"><span style="flex:1"><b>' + esc(b.name) + '</b><br><span class="sub">' + (p != null ? 'Par ' + p : 'No par') + (need > 0 ? ' · <b style="color:var(--warn)">Make ' + need + '</b>' : need === 0 ? ' · <b style="color:var(--good)">At par</b>' : '') + '</span></span><input type="number" min="0" step="0.5" inputmode="decimal" style="width:84px;flex:none" value="' + (v == null ? '' : v) + '" data-xbon="' + esc(id) + '" aria-label="Bottles of ' + esc(b.name) + '"></div>'; }).join('');
  }

  /* ---------- Count tab: sizes and distributors ---------- */
  var openSz = false;
  function sizesHtml() {
    var g = groups(); if (!g.length) return '';
    var vendors = Array.from(new Set(items().map(function (i) { return i.vendor; }).filter(Boolean))).sort();
    return '<details class="xp-g" data-xszfold' + (openSz ? ' open' : '') + '><summary><b>Sizes and distributors</b><span class="sub">for ordering</span></summary><datalist id="xvendors">' + vendors.map(function (v) { return '<option value="' + esc(v) + '">'; }).join('') + '</datalist>' +
      g.map(function (gr, gi) { return '<p class="sub" style="margin:10px 0 2px;font-weight:700">' + esc(gr.name) + '</p>' + gr.items.map(function (it, n) {
        return '<div class="xp-row xp-sz"><span>' + esc(it.name) + '</span><select data-xsz="' + gi + ':' + n + '" aria-label="Size of ' + esc(it.name) + '">' + SIZES.map(function (s) { return '<option value="' + esc(s) + '"' + ((it.size || '') === s ? ' selected' : '') + '>' + (s || 'Size') + '</option>'; }).join('') + '</select><input list="xvendors" value="' + esc(it.vendor || '') + '" placeholder="' + esc(vendorOf(Object.assign({}, it, { vendor: '' })) === 'No distributor set' ? 'Distributor' : vendorOf(Object.assign({}, it, { vendor: '' }))) + '" data-xven="' + gi + ':' + n + '" aria-label="Distributor for ' + esc(it.name) + '"></div>'; }).join(''); }).join('') + '</details>';
  }

  /* ---------- Count tab: the order, by distributor ---------- */
  var oq = {};
  function recvs() { return Object.keys(B.cache).filter(function (k) { return k.indexOf('foh_barrecv/') === 0 && B.cache[k] && B.cache[k].date; }).map(function (k) { return Object.assign({ id: k.slice(12) }, B.cache[k]); }).sort(function (a, b) { return (b.date + (b.at || 0)) > (a.date + (a.at || 0)) ? 1 : -1; }); }
  function orderHtml() {
    var w = cwk(), inv = get('foh_barinv/' + w) || {}, ord = get('foh_barorder/' + w) || {}, byV = {};
    items().forEach(function (i) { if (isBatch(i) || isRid(i)) return; var cur = val(inv, i), p = par(i); if (p == null || cur == null) return; if (!isBeer(i) && cur >= rp()) return; var need = Math.max(0, Math.ceil(p - cur - 1e-9)); if (!need) return; var v = vendorOf(i); (byV[v] = byV[v] || []).push({ i: i, cur: cur, par: p, need: need }); });
    var vs = Object.keys(byV).sort(function (a, b) { return (a === 'No distributor set') - (b === 'No distributor set') || a.localeCompare(b); });
    var h = '<h3 class="xp-h">Order</h3><p class="sub">From this week’s count (' + fmt(add(w, 2)) + '): every bottle under the reorder point, ordered back up to par, by distributor. Reorder when a bottle is under <input type="number" min="0" step="0.25" inputmode="decimal" style="width:70px" value="' + rp() + '" data-xrp aria-label="Reorder point">. Change a quantity, copy the order to text or email the rep, then mark it ordered.</p>';
    if (!vs.length) return h + '<p class="sub">Nothing to order yet. It fills in as the count is done.</p>';
    return h + vs.map(function (v) { var o = (ord.vendors || {})[v], lines = byV[v];
      var text = 'Vicio bar order, ' + v + ', week of ' + fmt(w) + '\n' + lines.map(function (r) { var q = oq[w + '|' + r.i.id] != null ? oq[w + '|' + r.i.id] : r.need; return q > 0 ? q + ' x ' + r.i.name + (r.i.size ? ' (' + r.i.size + ')' : '') : ''; }).filter(Boolean).join('\n');
      return '<div class="card"><div class="row" style="justify-content:space-between"><b>' + esc(v) + '</b>' + (o ? '<span class="pill good">Ordered ' + esc(new Date(o.at).toLocaleDateString('en-US', { timeZone: 'America/Phoenix', month: 'short', day: 'numeric' })) + '</span>' : '') + '</div>' +
        lines.map(function (r) { var q = oq[w + '|' + r.i.id]; return '<div class="xp-row"><span style="flex:1">' + esc(r.i.name) + '<br><span class="sub">has ' + r.cur + ', par ' + r.par + '</span></span><input type="number" min="0" inputmode="numeric" style="width:72px;flex:none" value="' + (q != null ? q : r.need) + '" data-xoq="' + esc(w + '|' + r.i.id) + '" aria-label="Order ' + esc(r.i.name) + '"></div>'; }).join('') +
        '<div class="row" style="margin-top:8px"><button type="button" class="btn small" data-xocopy="' + esc(text) + '">Copy order</button><button type="button" class="btn small primary" data-xomark="' + esc(v) + '">' + (o ? 'Mark ordered again' : 'Mark ordered') + '</button></div></div>'; }).join('');
  }

  /* Bottles with no distributor (Dec 9 2026): pick one right on the Order tab; it saves to the bottle and the order sorts
     under that distributor from then on. */
  var openNv = false;
  function vendList() { var o = {}; items().forEach(function (i) { var v = vendorOf(i); if (v !== 'No distributor set') o[v] = 1; }); Object.keys(INVPRICE).forEach(function (k) { var v = vendorOf({ id: k }); if (v !== 'No distributor set') o[v] = 1; }); return Object.keys(o).sort(); }
  function noVendHtml() {
    var miss = items().filter(function (i) { return !isBatch(i) && !isRid(i) && vendorOf(i) === 'No distributor set'; }); if (!miss.length) return '';
    var vl = vendList();
    return '<details class="xp-g" data-xnvfold' + (openNv ? ' open' : '') + '><summary><b>' + miss.length + ' bottle' + (miss.length > 1 ? 's have' : ' has') + ' no distributor</b><span class="sub">tap to set</span></summary><p class="sub">Pick who each one is ordered from, or type a new distributor. It saves right away.</p>' +
      miss.map(function (i) { return '<div class="xv-row"><span>' + esc(i.name) + '</span><select data-xvset="' + esc(i.id) + '" aria-label="Distributor for ' + esc(i.name) + '"><option value="">Pick</option>' + vl.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select><input data-xvset="' + esc(i.id) + '" placeholder="or type" style="width:86px;flex:none" aria-label="Type a distributor for ' + esc(i.name) + '"></div>'; }).join('') + '</details>';
  }
  /* Order tab (Dec 9 2026, Eric: "a tab that shows what we need to order, so he has a clear view to verify ... that the
     count was correct, and he can submit the order"). On top: which count it comes from (week, who submitted it, how many
     lines) with the whole count one tap away. Then the order by distributor; each has Email the order and Submit order. */
  var ORDER_TO = 'donedson@centricophx.com';
  function orderTabHtml() {
    var w = cwk(), inv = get('foh_barinv/' + w) || {}, n = Object.keys(inv.c || {}).filter(function (k) { return inv.c[k] != null && inv.c[k] !== ''; }).length, dn = inv.done && inv.done.at ? inv.done : null;
    var h = '<div class="card"><b>From the count for the week of ' + esc(fmt(add(w, 1))) + '</b><br><span class="sub">' + (n ? n + ' lines counted' : 'Not counted yet') + (dn ? ' · submitted by ' + esc(dn.by || 'someone') + ', ' + esc(new Date(dn.at).toLocaleString('en-US', { timeZone: 'America/Phoenix', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) : (n ? ' · not submitted yet' : '')) + '</span>' +
      (n ? '<div class="row" style="margin-top:8px"><button type="button" class="btn small" data-xsubview="o' + w + '">' + (subOpen['o' + w] ? 'Hide the count' : 'Check the count') + '</button></div>' + (subOpen['o' + w] ? countTable(inv.c, null, w) : '') : '') + '</div>';
    return h + noVendHtml() + orderHtml().replace(/data-xomark="([^"]*)">(Mark ordered again|Mark ordered)<\/button>/g, function (m, v, t) {
      var vd = v.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>'), txt = orderText(vd);
      return 'data-xomark="' + v + '">' + (t === 'Mark ordered' ? 'Submit order' : 'Submit again') + '</button><a class="btn small" href="mailto:' + ORDER_TO + '?subject=' + encodeURIComponent('Vicio bar order, ' + vd + ', week of ' + fmt(add(w, 1))) + '&body=' + encodeURIComponent(txt) + '">Email the order</a>';
    });
  }
  function orderText(vend) {
    var w = cwk(), inv = get('foh_barinv/' + w) || {}, out = [];
    items().forEach(function (i) { if (isBatch(i) || isRid(i) || (vendorOf(i)) !== vend) return; var cur = val(inv, i), p = par(i); if (p == null || cur == null) return; if (!isBeer(i) && cur >= rp()) return; var need = Math.max(0, Math.ceil(p - cur - 1e-9)), q = oq[w + '|' + i.id]; var n = q != null ? q : need; if (n > 0) out.push(n + ' x ' + i.name + (i.size ? ' (' + i.size + ')' : '')); });
    return 'Vicio bar order, ' + vend + ', week of ' + fmt(add(w, 1)) + '\n' + out.join('\n');
  }

  /* ---------- Count tab: deliveries received ---------- */
  var rv = null;
  function recvHtml() {
    var all = items().filter(function (i) { return !isBatch(i); }), list = recvs().slice(0, 8);
    var h = '<h3 class="xp-h">Deliveries received</h3><p class="sub">Log what came in, with the invoice number. It goes into Used and stops the count from flagging bottles that went up.</p>';
    if (!rv) h += '<div class="row"><button type="button" class="btn small primary" data-xrnew>+ Log a delivery</button></div>';
    else h += '<form class="card" data-xrform><div class="two"><label class="f">Date<input type="date" name="date" value="' + esc(rv.date) + '"></label><label class="f">Distributor<input name="vendor" list="xvendors" value="' + esc(rv.vendor) + '"></label></div><label class="f">Invoice number<input name="invoice" value="' + esc(rv.invoice) + '"></label>' +
      rv.lines.map(function (l, n) { return '<div class="xp-row"><select data-xrid="' + n + '" style="flex:1" aria-label="Bottle"><option value="">Pick a bottle</option>' + all.map(function (i) { return '<option value="' + esc(i.id) + '"' + (l.id === i.id ? ' selected' : '') + '>' + esc(i.name) + '</option>'; }).join('') + '</select><input type="number" min="0" inputmode="decimal" style="width:72px;flex:none" data-xrq="' + n + '" value="' + esc(l.qty) + '" placeholder="Qty" aria-label="How many"></div>'; }).join('') +
      '<div class="row"><button type="button" class="btn small" data-xrline>+ Line</button></div><div class="row" style="margin-top:8px"><button class="btn primary" style="flex:1">Save delivery</button><button type="button" class="btn" data-xrcancel>Cancel</button></div></form>';
    var nm = {}; all.forEach(function (i) { nm[i.id] = i.name; });
    return h + list.map(function (r) { var ls = Object.keys(r.lines || {}); return '<div class="xp-row"><span style="flex:1"><b>' + esc(fmt(r.date)) + '</b> · ' + esc(r.vendor || 'No distributor') + (r.invoice ? ' · #' + esc(r.invoice) : '') + '<br><span class="sub">' + ls.map(function (id) { return r.lines[id] + ' ' + esc(nm[id] || id); }).join(', ') + '</span></span><button type="button" class="x" data-xrdel="' + esc(r.id) + '" aria-label="Remove this delivery">×</button></div>'; }).join('');
  }

  /* ---------- Menu tab: costing ---------- */
  var ctab = 'drinks';
  function prices() { var d = get('foh_config/barprice') || {}, s = d.items || {}, out = {}; Object.keys(INVPRICE).forEach(function (k) { out[k] = Object.assign({ inv: true }, INVPRICE[k]); }); Object.keys(s).forEach(function (k) { if (s[k] && num(s[k].cost) != null) out[k] = Object.assign({}, s[k], { inv: false }); else if (s[k] && out[k] && s[k].ml != null) out[k].ml = s[k].ml; }); return { items: out, target: num(d.target) || 22 }; }
  function match(ing, bottles) { var t = String(ing).toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' '), best = null;
    bottles.forEach(function (b) { var k = b.name.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(), w = k.split(' ');
      var hit = t.indexOf(k) >= 0 ? 100 + k.length : (w.length > 1 && t.indexOf(w[0] + ' ' + w[1]) >= 0) ? 50 : (w[0].length > 4 && !/^(tequila|mezcal|vodka|whiskey|bourbon|gin|rum)$/.test(w[0]) && t.indexOf(w[0]) >= 0) ? w[0].length : 0;
      if (hit && (!best || hit > best.hit)) best = { b: b, hit: hit }; }); return best && best.b; }
  function costHtml() {
    var P = prices(), bottles = items().filter(function (i) { return !isBatch(i); });
    var sp = get('foh_config/specs'), it = (sp && sp.items) || {};
    var drinks = Object.keys(it).filter(function (k) { return it[k] && it[k].name && !it[k].deleted && (it[k].build || []).length; }).map(function (k) { var s = it[k], cost = 0, any = false, miss = [];
      s.build.forEach(function (r) { var m = String(r[0]).match(/([\d.]+)\s*oz/i); if (!m) return; var b = match(r[1], bottles), p = b && P.items[b.id], c = p && num(p.cost); if (c == null) { miss.push(r[1]); return; } any = true; cost += (+m[1]) * c / ((num(p.ml) || 750) / 29.5735); });
      var price = num(String(s.price || '').replace(/[^0-9.]/g, '')); return { name: s.name, price: price, cost: any ? cost : null, pc: any && price ? cost / price * 100 : null, miss: miss }; });
    var h = '<h3 class="xp-h">Costing</h3><div class="xp-ctab" role="tablist"><button type="button" role="tab" data-xct="drinks" aria-selected="' + (ctab === 'drinks') + '">Drink menu</button><button type="button" role="tab" data-xct="bottles" aria-selected="' + (ctab === 'bottles') + '">Bottle prices</button></div>';
    if (ctab === 'drinks') return h + '<p class="sub">Pour cost from the bottle prices. Target ' + P.target + '%. A + means some ingredients have no price yet.</p>' + drinks.map(function (d) {
      return '<div class="xp-row"><span style="flex:1"><b>' + esc(d.name) + '</b><br><span class="sub">' + (d.price ? '$' + d.price : 'No price') + ' · cost ' + money(d.cost) + (d.miss.length ? '+' : '') + '</span></span><b' + (d.pc > P.target ? ' style="color:var(--bad)"' : '') + '>' + (d.pc == null ? '–' : d.pc.toFixed(1) + '%') + '</b></div>'; }).join('');
    return h + '<p class="sub">Cost per bottle from the latest invoice; type a cost to replace it. Size is 750 ml unless you change it (1000 for a liter).</p>' + bottles.map(function (i) { var p = P.items[i.id] || {}, ml = num(p.ml) || (isBeer(i) ? 355 : 750);
      return '<div class="xp-row"><span style="flex:1">' + esc(i.name) + '<br><span class="sub">' + (num(p.cost) != null ? money(num(p.cost) / (ml / 29.5735)) + ' an oz' : 'No price') + '</span></span><input type="number" min="0" inputmode="numeric" style="width:70px;flex:none" value="' + (num(p.ml) == null ? '' : num(p.ml)) + '" placeholder="' + ml + '" data-xpml="' + esc(i.id) + '" aria-label="Size in ml"><input type="number" min="0" step="0.01" inputmode="decimal" style="width:84px;flex:none" value="' + (num(p.cost) == null ? '' : num(p.cost)) + '" placeholder="$" data-xpcost="' + esc(i.id) + '" aria-label="Cost"></div>'; }).join('');
  }

  /* ---------- the old Saturday inventory task comes off his week ---------- */
  var satDone = false;
  function satFix() { if (satDone) return; var c = get('foh_config/bevtasks'); if (c === undefined && !B.cache['foh_config/barlist']) return; satDone = true; c = c || {}; if (c.sat1 || (c.off || {}).s2) return; A.save('update', 'foh_config/bevtasks', { off: { s2: true }, sat1: true }); }

  /* ---------- Inventory page (Dec 8 and 9 2026) ----------
     Four tabs: Bar count and Beer cooler (that part of the count), Order, Past counts. The batch count is on the Batches
     page. Edit list in the header opens the bottle list (add, rename, move, remove bottles, pars). */
  /* Progress on the count (Dec 9 2026): lines counted out of every line on the list, including entries still waiting on
     this phone for Save. */
  function prog(w, iv) {
    var c = Object.assign({}, (iv && iv.c) || {}); try { var d = JSON.parse(localStorage.getItem('vicio_bardraft:barinv/' + w) || 'null'); if (d && d.c) Object.assign(c, d.c); } catch (x) {}
    var all = items().filter(function (i) { return !isBatch(i); }), n = all.filter(function (i) { return val({ c: c }, i) != null; }).length;
    return n ? n + ' of ' + all.length + ' counted' : 'Not started';
  }
  var vwk = '';
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-xwk]'); if (!t) return; e.preventDefault(); var n = +t.dataset.xwk; vwk = n ? add(vwk || cwk(), n) : cwk(); draw(); });
  function weekViewHtml() {
    var d = get('foh_barinv/' + vwk) || {}, has = d.c && Object.keys(d.c).length;
    if (vwk > cwk()) return '<p class="sub">This week hasn’t come yet. Type a name above to assign who counts it.</p>';
    return has ? '<p class="sub">The count for this week, to read. Under par shows in orange.</p>' + countTable(d.c, null, vwk) : '<p class="sub">No count was filled out this week.</p>';
  }
  var inv = 'bar'; try { inv = localStorage.getItem('vicio_bev_inv') || 'bar'; } catch (x) {}
  function invTabs(on) {
    var nb = document.querySelector('.nav button[data-tab="count"]');
    if (nb && !nb.dataset.xinv) { nb.dataset.xinv = '1'; [].slice.call(nb.childNodes).forEach(function (n) { if (n.nodeType === 3 && /count/i.test(n.textContent)) n.textContent = 'Inventory'; }); }
    if (inv === 'batch') inv = 'bar';
    var xc = document.getElementById('xcount'); if (!xc || !on) return;
    var fr = xc.querySelector('iframe'), st = xc.querySelector('.xi-tabs');
    if (!st) { st = document.createElement('div'); st.className = 'xi-tabs'; st.setAttribute('role', 'tablist'); xc.insertBefore(st, xc.firstChild); }
    var h = [['bar', 'Bar count'], ['beer', 'Beer cooler'], ['order', 'Order'], ['review', 'Past counts' + (newSubs() ? ' (' + newSubs() + ' new)' : '')]].map(function (t) { return '<button type="button" role="tab" data-xinv="' + t[0] + '" aria-selected="' + (inv === t[0]) + '">' + t[1] + '</button>'; }).join('');
    if (st._h !== h) { st._h = h; st.innerHTML = h; }
    /* One header row (Dec 9 2026, Eric: "it needs to be clear what week he's doing ... the ability to assign somebody the
       next week ... copy link for staff and full screen takes up too much space"): title, the week and count day, where the
       count stands and who has it; Copy staff link and Full screen sit on the same row; under it, who counts next Tuesday. */
    var sh = xc.querySelector('.xs-share'), hd = xc.querySelector('.xi-head');
    if (!hd) { hd = document.createElement('div'); hd.className = 'xi-head'; hd.innerHTML = '<div class="xi-top"><span class="xi-info"></span><span class="xi-act"></span></div><label class="xi-asg"><span></span><input list="xstaff" placeholder="Assign someone" data-xasg aria-label="Who counts next week"><datalist id="xstaff"></datalist></label><span class="xs-link" hidden></span>'; xc.insertBefore(hd, xc.firstChild); }
    if (sh) { var cb = sh.querySelector('[data-xscopy]'), fs = sh.querySelector('a.btn'), act = hd.querySelector('.xi-act'); if (cb) { cb.textContent = 'Copy staff link'; act.appendChild(cb); } if (fs) act.appendChild(fs); sh.style.display = 'none'; }
    if (!hd.querySelector('[data-xinv="list"]')) { var eb = document.createElement('button'); eb.type = 'button'; eb.className = 'btn small'; eb.dataset.xinv = 'list'; eb.textContent = 'Edit list'; hd.querySelector('.xi-act').appendChild(eb); }
    /* Weeks are named by their Monday, with arrows to go back through filled-out weeks and ahead to assign future ones
       (Eric, Dec 9 2026). This week shows the live count; a past week shows its count to read; a future week takes a name. */
    if (!vwk) vwk = cwk(); var off = vwk !== cwk(), fut = vwk > cwk();
    document.body.classList.toggle('xi-off', off); st.style.display = off ? 'none' : ''; if (fr && off) fr.hidden = true;
    var w = vwk, nw = off ? vwk : add(w, 7), iv = get('foh_barinv/' + w) || {}, nl = Object.keys(iv.c || {}).filter(function (k) { return iv.c[k] != null && iv.c[k] !== ''; }).length, dn = iv.done && iv.done.at ? iv.done : null, asg = ((get('foh_config/barassign') || {}).w) || {};
    var info = '<b>Bar inventory</b><span class="xi-wk"><button type="button" data-xwk="-7" aria-label="Previous week">‹</button><span>Week of ' + esc(fmt(add(w, 1))) + (off ? '' : ' · this week') + '</span><button type="button" data-xwk="7" aria-label="Next week">›</button>' + (off ? '<button type="button" class="xi-now" data-xwk="0">This week</button>' : '') + '</span><span class="sub">' + (fut && !nl ? 'Not counted yet' : dn ? 'Submitted by ' + esc(dn.by || 'someone') + ' · ' + prog(w, iv) : off ? (nl ? nl + ' lines, not submitted' : 'Not started') : prog(w, iv) + (nl ? ', not submitted' : '')) + (asg[w] && asg[w].who ? ' · assigned to <b>' + esc(asg[w].who) + '</b>' : '') + '</span>';
    var ie = hd.querySelector('.xi-info'); if (ie._h !== info) { ie._h = info; ie.innerHTML = info; }
    var ai0, lab = hd.querySelector('.xi-asg span'), lt = off ? 'Who counts this week:' : 'Next week (' + fmt(add(nw, 1)) + '):'; hd.querySelector('.xi-asg').style.display = off && !fut ? 'none' : ''; ai0 = hd.querySelector('[data-xasg]'); ai0.dataset.wk = nw; if (lab.textContent !== lt) lab.textContent = lt;
    var ai = hd.querySelector('[data-xasg]'), av = (asg[nw] && asg[nw].who) || ''; if (document.activeElement !== ai && ai.value !== av) ai.value = av;
    var dl = hd.querySelector('#xstaff'), names = Object.keys(B.cache).filter(function (k) { return /^sstaff\//.test(k) && B.cache[k]; }).map(function (k) { var n = B.cache[k].name || k.slice(7); return n.charAt(0).toUpperCase() + n.slice(1); }).sort(), dh = names.map(function (n) { return '<option value="' + esc(n) + '">'; }).join(''); if (dl._h !== dh) { dl._h = dh; dl.innerHTML = dh; }
    if (fr && !fr.dataset.xl) { fr.dataset.xl = '1'; fr.addEventListener('load', function () { setTimeout(draw, 300); setTimeout(draw, 2500); }); }
    if (fr) { fr.hidden = off || /^(batch|list|review|order)$/.test(inv);
      try { var d = fr.contentDocument; if (d && d.body) { if (d.body.dataset.xinv !== inv) d.body.dataset.xinv = inv;
        if (!d.getElementById('xinv-css')) { var c = d.createElement('style'); c.id = 'xinv-css'; c.textContent = 'body[data-xinv=bar] [data-fold="sec_inv_beer"]{display:none!important}body[data-xinv=beer] [data-fold="sec_bar"],body[data-xinv=beer] .x-dbar{display:none!important}'; d.head.appendChild(c); } } } catch (x) {} }
  }
  document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-xinv]'); if (!t || !t.closest('.xi-tabs,.xi-act')) return; e.preventDefault(); inv = t.dataset.xinv; try { localStorage.setItem('vicio_bev_inv', inv); } catch (x) {} draw(); var fr = document.querySelector('#xcount iframe'); try { fr && fr.contentWindow.scrollTo(0, 0); } catch (x) {} });

  /* ---------- Staff counts: review counts sent from the staff link (Dec 9 2026) ----------
     Eric: "when we copy link for staff, can that be one that the bar manager reviews? It's a blank count. They pick what
     date they did it, and the bar manager has a way to review this." Copy link for staff now gives the blank count
     (foh.html?barcount&staff=1). Each count sent from it lands here: date counted, who, every line next to its par and the
     week's own count. Use it as the count for that week (it fills in the bar and cooler count, and the order works from
     it), or delete it. */
  var STAFFLINK = location.href.split('#')[0].split('?')[0].replace(/[^\/]*$/, '') + 'foh.html?barcount&staff=1', subOpen = {};
  function subs() { return Object.keys(B.cache).filter(function (k) { return k.indexOf('foh_barsub/') === 0 && B.cache[k] && B.cache[k].c; }).map(function (k) { return Object.assign({ id: k.slice(11) }, B.cache[k]); }).sort(function (a, b) { return (b.at || 0) - (a.at || 0); }); }
  function missN(x) { return typeof x.missing === 'number' ? x.missing : (x.missing || []).length; }
  function newSubs() { return subs().filter(function (x) { return !x.used; }).length; }
  function sundayOf(s) { return add(s, -dt(s).getDay()); }
  /* Lines to double-check (Dec 9 2026): against the week before, a bottle that went UP with no delivery logged, or a bottle
     that dropped by more than one. Cooler items (pieces) only flag when they go up. */
  function flagOf(i, v, wk) {
    if (!wk || v == null) return ''; var prev = val(get('foh_barinv/' + add(wk, -7)) || {}, i); if (prev == null) return '';
    var from = add(wk, -7), got = recvs().some(function (r) { return r.date >= from && r.lines && [i.id].concat(i.was || []).some(function (k) { return r.lines[k]; }); });
    if (v > prev + 0.05 && !got) return 'Up from ' + prev + ', no delivery logged';
    if (!isBeer(i) && prev - v > 1) return 'Down ' + Math.round((prev - v) * 10) / 10 + ' from ' + prev;
    return '';
  }
  function countTable(c, cur, wk) {
    var by = {}, nf = 0; items().forEach(function (i) { (by[i.group] = by[i.group] || []).push(i); if (flagOf(i, val({ c: c }, i), wk)) nf++; });
    if (wk) return '<p class="xr-sum' + (nf ? ' bad' : '') + '">' + (nf ? nf + ' line' + (nf > 1 ? 's' : '') + ' to double-check, marked below.' : (get('foh_barinv/' + add(wk, -7)) ? 'Nothing looks off against the week before.' : 'No count the week before to compare with.')) + '</p>' + countTable0(c, cur, wk, by);
    return countTable0(c, cur, wk, by);
  }
  function countTable0(c, cur, wk, by) {
    return '<div class="xr-tbl"><div class="xr-r xr-h"><span>Item</span><span>Count</span><span>Par</span><span>' + (cur ? 'On the week' : '') + '</span></div>' + Object.keys(by).map(function (gname) {
      var r = by[gname].filter(function (i) { return val({ c: c }, i) != null; }); if (!r.length) return '';
      return '<p class="sub" style="margin:8px 0 2px;font-weight:700">' + esc(gname) + '</p>' + r.map(function (i) { var v = val({ c: c }, i), p = par(i), w = cur ? val({ c: cur }, i) : null; var fl = flagOf(i, v, wk); return '<div class="xr-r' + (fl ? ' xr-flag' : '') + '"><span>' + esc(i.name) + (fl ? '<small>⚠ ' + esc(fl) + '</small>' : '') + '</span><b' + (p != null && v < p ? ' style="color:var(--warn)"' : '') + '>' + v + '</b><span>' + (p == null ? '–' : p) + '</span><span>' + (cur ? (w == null ? '–' : w) : '') + '</span></div>'; }).join(''); }).join('') + '</div>';
  }
  /* Every past weekly count (Dec 9 2026, Eric: "how should he be able to look through all the previous bar counts?"):
     one line per week, newest first, with who submitted it; See the count opens every line next to its par. */
  function historyHtml() {
    var wks = Object.keys(B.cache).filter(function (k) { return /^foh_barinv\/\d{4}-\d{2}-\d{2}$/.test(k) && B.cache[k] && B.cache[k].c && Object.keys(B.cache[k].c).length; }).sort().reverse();
    var h = '<h3 class="xp-h">Every week</h3><p class="sub">Each week’s count, newest first. Counts are done on Tuesday.</p>';
    if (!wks.length) return h + '<p class="sub">No counts yet.</p>';
    return h + wks.map(function (k) { var w = k.slice(11), d = B.cache[k], n = Object.keys(d.c).filter(function (x) { return d.c[x] != null && d.c[x] !== ''; }).length, dn = d.done && d.done.at ? d.done : null, key = 'w' + w;
      return '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><span><b>Week of ' + esc(fmt(add(w, 1))) + '</b><br><span class="sub">' + n + ' lines' + (dn ? ' · submitted by ' + esc(dn.by || 'someone') + ', ' + esc(new Date(dn.at).toLocaleString('en-US', { timeZone: 'America/Phoenix', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) : '') + '</span></span>' + (dn ? '<span class="pill good">Submitted</span>' : '<span class="pill">Open</span>') + '</div>' +
        (subOpen[key] ? countTable(d.c, null, w) : '') + '<div class="row" style="margin-top:8px"><button type="button" class="btn small" data-xsubview="' + key + '">' + (subOpen[key] ? 'Hide the count' : 'See the count') + '</button></div></div>'; }).join('');
  }
  function reviewHtml() { return staffHtml() + historyHtml(); }
  function staffHtml() {
    var list = subs();
    var h = '<h3 class="xp-h">From staff</h3><p class="sub">Counts sent from the staff link. Nothing changes the week’s count until you use one. Copy staff link (at the top) gives the blank count with a Date counted box.</p>';
    if (!list.length) return h + '<p class="sub">No staff counts waiting.</p>';
    return h + list.map(function (x) {
      var wk = sundayOf(x.date || today()), cur = (get('foh_barinv/' + wk) || {}).c || {}, n = Object.keys(x.c).filter(function (k) { return x.c[k] !== '' && x.c[k] != null; }).length;
      var rows = subOpen[x.id] ? countTable(x.c, cur, wk) : '';
      return '<div class="card"><div class="row" style="justify-content:space-between;align-items:flex-start"><span><b>' + esc(fmt(x.date || today())) + '</b> · ' + esc(x.who || 'No name') + '<br><span class="sub">' + n + ' lines counted' + (missN(x) ? ', ' + missN(x) + ' left blank' : '') + ' · sent ' + esc(new Date(x.at).toLocaleString('en-US', { timeZone: 'America/Phoenix', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })) + '</span></span>' + (x.used ? '<span class="pill good">Used for week of ' + esc(fmt(add(x.used.wk, 1))) + '</span>' : '<span class="pill warn">To review</span>') + '</div>' + rows +
        '<div class="row" style="margin-top:8px;flex-wrap:wrap"><button type="button" class="btn small" data-xsubview="' + esc(x.id) + '">' + (subOpen[x.id] ? 'Hide the count' : 'See the count') + '</button><button type="button" class="btn small primary" data-xsubuse="' + esc(x.id) + '">' + (x.used ? 'Use it again' : 'Use as the count for week of ' + esc(fmt(add(wk, 1)))) + '</button><button type="button" class="btn small danger" data-xsubdel="' + esc(x.id) + '">Delete</button></div></div>'; }).join('');
  }
  /* Copy link for staff copies the review link, not the live count. */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-xscopy]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation();
    var s = document.querySelector('.xi-head .xs-link') || b.parentNode.querySelector('.xs-link'); function shown(ok) { b.textContent = ok ? 'Copied' : 'Copy it below'; if (s) { s.hidden = false; s.textContent = STAFFLINK; } setTimeout(function () { b.textContent = 'Copy staff link'; }, 2500); }
    try { navigator.clipboard.writeText(STAFFLINK).then(function () { shown(true); }, function () { shown(false); }); } catch (x) { shown(false); }
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-xsubview],[data-xsubuse],[data-xsubdel]'); if (!t) return; e.preventDefault(); var d = t.dataset;
    if (d.xsubview) { subOpen[d.xsubview] = !subOpen[d.xsubview]; draw(); return; }
    var x = B.cache['foh_barsub/' + (d.xsubuse || d.xsubdel)]; if (!x) return;
    if (d.xsubdel) { if (!armed('sd' + d.xsubdel, t, 'Tap again to delete')) return; A.save('delete', 'foh_barsub/' + d.xsubdel, null); delete B.cache['foh_barsub/' + d.xsubdel]; draw(); A.toast('Staff count deleted'); return; }
    var wk = sundayOf(x.date || today()); if (!armed('su' + d.xsubuse, t, 'Tap again: fills in the week of ' + fmt(add(wk, 1)))) return;
    A.save('update', 'foh_barinv/' + wk, { c: x.c, at: Date.now(), who: x.who || '', done: { at: Date.now(), by: (x.who || 'Staff') + ', reviewed by ' + (A.who() || 'the bar manager'), missing: missN(x) } });
    A.save('update', 'foh_barsub/' + d.xsubuse, { used: { at: Date.now(), by: A.who(), wk: wk } }); A.toast('Used as the count for the week of ' + fmt(add(wk, 1)));
  });

  /* ---------- placing ---------- */
  var boxes = {};
  function box(k) { if (boxes[k] && document.body.contains(boxes[k])) return boxes[k]; var b = document.createElement('div'); b.className = 'xp-box'; boxes[k] = b; return b; }
  function busy(b) { var a = document.activeElement; return a && b.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  function place(k, after, html) { var b = box(k); if (!after) { b.hidden = true; return; } if (b.previousSibling !== after) after.parentNode.insertBefore(b, after.nextSibling); b.hidden = false; if (!busy(b)) { var h = html(); if (b._h !== h) { b._h = h; b.innerHTML = h; } } }
  function draw() {
    satFix(); dressDrinkForm(); hideDeleted(); iconGlass();
    var tab = B.U.tab, app = document.getElementById('app');
    var countBox = document.querySelector('.xp-box[data-xptab="count"]');
    invTabs(tab === 'count');
    var strip = document.querySelector('#xcount .xi-tabs');
    place('weekview', tab === 'count' && vwk && vwk !== cwk() ? document.querySelector('#xcount .xi-head') : null, weekViewHtml);
    place('review', tab === 'count' && vwk === cwk() && inv === 'review' ? strip : null, reviewHtml);
    place('order', tab === 'count' && vwk === cwk() && inv === 'order' ? strip : null, orderTabHtml);
    place('batchcount', tab === 'batch' ? document.querySelector('.xp-box[data-xptab="batch"]') : null, function () { return batchesHtml() || '<p class="sub">No house batches on the batch plan yet.</p>'; });
    place('count', tab === 'count' && vwk === cwk() && !/^(order|review)$/.test(inv) ? countBox : null, function () { return recvHtml() + sizesHtml(); });
    place('menu', tab === 'menu' ? app : null, costHtml);
  }
  new MutationObserver(function () { setTimeout(draw, 0); }).observe(document.body, { childList: true, subtree: true });
  setInterval(function () { if (!document.hidden) draw(); }, 4000);

  /* ---------- actions ---------- */
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.dataset && d.dataset.xszfold != null) openSz = d.open; if (d && d.dataset && d.dataset.xnvfold != null) openNv = d.open; }, true);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-xddel],[data-xocopy],[data-xomark],[data-xrnew],[data-xrline],[data-xrcancel],[data-xrdel],[data-xct]'); if (!t) return; e.preventDefault(); var d = t.dataset;
    if (d.xddel) { var id = d.xddel, it = specItem(id) || {}; if (!armed('d' + id, t, 'Tap again to delete ' + (it.name || 'it'))) return; var o = { items: {}, at: Date.now(), by: A.who() }; o.items[id] = /^b_/.test(id) ? null : { deleted: true, off: true }; A.save('update', 'foh_config/specs', o); var x = document.querySelector('.sheet [data-act="close"]'); x && x.click(); A.toast((it.name || 'Drink') + ' deleted'); return; }
    if (d.xct) { ctab = d.xct; draw(); return; }
    if (d.xocopy != null) { try { navigator.clipboard.writeText(d.xocopy).then(function () { A.toast('Order copied'); }, function () { A.toast('Could not copy'); }); } catch (x) { A.toast('Could not copy'); } return; }
    if (d.xomark) { var w = cwk(), inv = get('foh_barinv/' + w) || {}, lines = {};
      items().filter(function (i) { return (vendorOf(i)) === d.xomark && !isBatch(i) && !isRid(i); }).forEach(function (i) { var cur = val(inv, i), p = par(i); if (p == null || cur == null) return; if (!isBeer(i) && cur >= rp()) return; var need = Math.max(0, Math.ceil(p - cur - 1e-9)), q = oq[w + '|' + i.id]; var n = q != null ? q : need; if (n > 0) lines[i.id] = n; });
      var v = {}; v[d.xomark] = { at: Date.now(), lines: lines, by: A.who() }; A.save('update', 'foh_barorder/' + w, { vendors: v }); A.toast('Marked ordered'); return; }
    if (d.xrnew != null) { rv = { date: today(), vendor: '', invoice: '', lines: [{ id: '', qty: '' }] }; draw(); return; }
    if (d.xrline != null) { syncRv(); rv.lines.push({ id: '', qty: '' }); draw(); return; }
    if (d.xrcancel != null) { rv = null; draw(); return; }
    if (d.xrdel) { if (!armed('r' + d.xrdel, t, 'Tap again')) return; A.save('delete', 'foh_barrecv/' + d.xrdel, null); delete B.cache['foh_barrecv/' + d.xrdel]; draw(); A.toast('Delivery removed'); }
  });
  function syncRv() { var f = document.querySelector('form[data-xrform]'); if (!f || !rv) return; rv.date = f.elements.date.value; rv.vendor = f.elements.vendor.value; rv.invoice = f.elements.invoice.value; f.querySelectorAll('[data-xrid]').forEach(function (s) { rv.lines[+s.dataset.xrid].id = s.value; }); f.querySelectorAll('[data-xrq]').forEach(function (s) { rv.lines[+s.dataset.xrq].qty = s.value; }); }
  document.addEventListener('change', function (e) {
    var el = e.target, d = el.dataset || {}, o;
    if (d.xasg != null) { var aw = el.dataset.wk || add(cwk(), 7), ao = { w: {} }; ao.w[aw] = { who: el.value.trim(), at: Date.now(), by: A.who() }; A.save('update', 'foh_config/barassign', ao); A.toast(el.value.trim() ? el.value.trim() + ' has the count for the week of ' + fmt(add(aw, 1)) : 'Nobody assigned'); return; }
    if (d.xvset) { var vv = el.value.trim(); if (!vv) return; var vg = groups(), hit = null; vg.forEach(function (g) { g.items.forEach(function (it) { if (it.id === d.xvset) hit = it; }); }); if (!hit) return; hit.vendor = vv; saveList(vg); A.toast(hit.name + ': ' + vv); return; }
    if (d.xrp != null) { var r2 = num(el.value); A.save('update', 'foh_config/bar', { reorder: r2 == null ? 0.75 : r2 }); A.toast('Reorder point saved'); return; }
    if (d.xbon) { o = { on: {} }; o.on[d.xbon] = el.value === '' ? null : +el.value; A.save('update', 'foh_batchlog/' + cwk(), o); return; }
    if (d.xsz || d.xven) { var p = (d.xsz || d.xven).split(':'), g = groups(), it = g[+p[0]] && g[+p[0]].items[+p[1]]; if (!it) return; var v = el.value.trim(); if (d.xsz) { if (v) it.size = v; else delete it.size; } else { if (v) it.vendor = v; else delete it.vendor; } saveList(g); return; }
    if (d.xoq) { oq[d.xoq] = el.value === '' ? 0 : Math.max(0, +el.value || 0); return; }
    if (d.xrid != null || d.xrq != null) { syncRv(); return; }
    if (d.xpml || d.xpcost) { var id = d.xpml || d.xpcost, cur = prices().items[id] || {}, n = { cost: num(cur.cost), ml: num(cur.ml) }; if (cur.inv) n.cost = d.xpcost ? null : n.cost; if (d.xpml) n.ml = num(el.value); else n.cost = num(el.value); var x = { items: {}, at: Date.now(), by: A.who() }; x.items[id] = n; A.save('update', 'foh_config/barprice', x); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target; if (!f.dataset || f.dataset.xrform == null) return; e.preventDefault(); syncRv();
    var lines = {}; rv.lines.forEach(function (l) { var q = num(l.qty); if (l.id && q > 0) lines[l.id] = (lines[l.id] || 0) + q; });
    if (!Object.keys(lines).length) { A.toast('Pick a bottle and how many came.'); return; }
    var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    A.save('set', 'foh_barrecv/' + id, { date: rv.date || today(), vendor: rv.vendor || '', invoice: rv.invoice || '', lines: lines, by: A.who(), at: Date.now() });
    rv = null; draw(); A.toast('Delivery saved');
  });

  var st = document.createElement('style');
  st.textContent = '.xr-sum{margin:8px 0 0;font-size:13.5px;color:var(--good);font-weight:600}.xr-sum.bad{color:var(--warn)}.xr-flag{background:var(--warn-bg,rgba(245,165,36,.12))}.xr-r small{display:block;color:var(--warn);font-size:12px;font-weight:600}.xv-row{display:flex;gap:6px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}.xv-row>span{flex:1;min-width:0;font-size:14px}.xv-row select{flex:none;max-width:46%}.xv-row input{background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:8px;min-height:42px;font-size:15px;color:var(--ink)}.xi-head{margin:2px 0 6px}.xi-top{display:flex;align-items:center;gap:6px 8px;flex-wrap:wrap}.xi-info{display:contents}.xi-info>b{font-size:17px;flex:1;order:0}.xi-act{order:1}.xi-top .xi-wk{order:2;flex:1 1 100%}.xi-wk>span{flex:1;text-align:center;white-space:nowrap}.xi-top .sub{order:3;flex:1 1 100%}.xi-act a.btn{color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:10px;background:var(--surface)}.xi-wk{font-weight:700;color:var(--cherry);font-size:15px;display:flex;align-items:center;gap:6px;margin:2px 0}.xi-wk button{min-width:38px;height:36px;border-radius:9px;border:1px solid var(--line);background:var(--surface);font-size:20px;font-weight:700;color:var(--ink)}.xi-wk .xi-now{font-size:12.5px;padding:0 8px}body.xi-off .xp-box[data-xptab="count"]{display:none}.xi-act{display:flex;gap:6px;flex:none}.xi-act .btn{min-height:40px;padding:0 10px;font-size:13px;display:inline-flex;align-items:center}.xi-asg{display:flex;align-items:center;gap:8px;margin-top:6px;font-size:13.5px;color:var(--muted)}.xi-asg input{flex:1;min-width:0;min-height:40px;background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:6px 10px;font-size:15px;color:var(--ink)}.xs-link{display:block;font-size:12.5px;word-break:break-all;color:var(--muted);margin-top:4px}.xs-link[hidden]{display:none}.xr-tbl{margin-top:8px}.xr-r{display:grid;grid-template-columns:1fr 54px 44px 74px;gap:6px;padding:5px 0;border-top:1px solid var(--line);font-size:14px;align-items:center}.xr-r>*:not(:first-child){text-align:center}.xr-h{font-size:11.5px;color:var(--muted);text-transform:uppercase;letter-spacing:.04em;border-top:0}.xi-tabs{display:flex;gap:6px;margin:4px 0 10px;position:sticky;top:calc(52px + env(safe-area-inset-top,0px));z-index:12;background:var(--bg);padding:6px 0}.xi-tabs{flex-wrap:wrap}.xi-top .xi-act{flex:1 1 100%;flex-wrap:nowrap}.xi-act .btn{flex:1 1 0;justify-content:center;padding:0 4px!important;font-size:12.5px!important;white-space:nowrap}.xi-tabs button{flex:1 1 20%;min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--surface);font-weight:700;font-size:14.5px}.xi-tabs button[aria-selected=true]{background:var(--cherry);border-color:var(--cherry);color:#fff}#xcount .xp-box{padding-left:0;padding-right:0}' + '.xg-wrap{display:inline-flex;width:30px;justify-content:center;flex:none}.xg-ic{width:26px;height:36px;object-fit:contain;color:var(--ink)}.xp-gl{grid-template-columns:30px 1fr 60px 60px 36px 40px!important}.xp-gl.xp-th{grid-template-columns:1fr 60px 60px 36px 40px!important;padding-left:36px}' +
    '.xp-sz span{flex:1;min-width:0;font-size:14px}.xp-sz select{width:96px;flex:none}.xp-sz input{width:120px;flex:none!important}.xp-ctab{display:flex;gap:6px;margin:6px 0}.xp-ctab button{flex:1;min-height:44px;border-radius:10px;border:1px solid var(--line);background:var(--surface);font-weight:700}.xp-ctab button[aria-selected=true]{background:var(--cherry);color:#fff;border-color:var(--cherry)}' +
    '.xp-box .card .xp-row:first-of-type{border-top:0}.xp-box select{background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:8px;min-height:42px;font-size:15px;color:var(--ink)}';
  document.head.appendChild(st);
  draw();
}();
