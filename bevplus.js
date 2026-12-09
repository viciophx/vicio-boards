/* Everything from Colette's Bev Director tab on his own page, all editable (Dec 6 2026, Eric: "everything under the beverage
   director page, he should be able to edit and update"). Loaded by bev.html after the main script.
   Count tab: the bottle list (bottles and beers: add, remove, rename, reorder) and the glassware count.
   Batches tab: buyouts and events (special menu, guests, extra bottles on top of the normal pars).
   Plan tab: the rest of the week as one list (day, hours, done, remove, add).
   Everything saves to the same sheet as Colette's Board and the FOH iPads. */
!function () {
  var B = window.__vbev; if (!B || window.__bevplus) return; window.__bevplus = true;
  var API = 'https://script.google.com/macros/s/AKfycbwnt4jHMTZlybdKiFQf6crJDGCqUCR5mIZas_Atr_q2saX3d0J-oU4ldZs4_n5LBTMSMA/exec';
  var BEV_TASKS = [["m1", "Inventory count and ordering block, 3 to 5 pm", "Inventory", "Tuesday"], ["m2", "Bar schedule for the week is built today: flag any gaps", "Team", "Monday"], ["m3", "Enter the count and review variance by item", "Inventory", "Tuesday"], ["m4", "Place spirits, wine, beer, and dry goods orders", "Ordering", "Tuesday"], ["th1", "Vicio opens at 4 pm: send the first restock run from Centrico", "Vicio", "Thursday"], ["f1", "Restock Vicio before Friday service", "Vicio", "Friday"], ["s1", "Restock Vicio before Saturday service", "Vicio", "Saturday"], ["s2", "Saturday close: the closing bartender documents inventory", "Vicio", "Saturday"], ["s3", "Send product about to go bad back to Centrico for Sunday", "Vicio", "Saturday"], ["su3", "Send schedule requests for next week", "Team", "Sunday"], ["st8", "Open: check the handhelds are charged", "Vicio", "Thursday"], ["st9", "Close: leave the ice machine running", "Vicio", "Thursday"], ["st10", "Log every transfer that arrives from Centrico", "Vicio", "Friday"], ["w1", "Receive deliveries and check invoices against what arrived", "Ordering", "Any day this week"], ["w2", "Review product mix: what sold and what did not", "Money", "Any day this week"], ["w3", "Review comps, voids, and the waste log", "Money", "Any day this week"], ["w4", "Track pour cost, waste, and spillage, and act on it", "Money", "Any day this week"], ["w5", "One-on-one with the lead bartenders", "Team", "Any day this week"], ["w6", "Keep staff trained on the agave list and current specials", "Team", "Any day this week"], ["w7", "Send the weekly beverage recap to ownership", "Admin", "Any day this week"], ["w8", "Set and update Vicio par levels", "Vicio", "Any day this week"], ["w9", "Check draft lines, kegs, and CO2", "Upkeep", "Any day this week"], ["mo1", "Month-end full count with bottle weights", "Inventory", "This month"], ["mo2", "Calculate pour cost by category", "Money", "This month"], ["mo3", "Re-cost the ten best sellers against new prices", "Money", "This month"], ["mo4", "Review distributor price changes and deals", "Ordering", "This month"], ["mo5", "Check staff certification expiry dates", "Team", "This month"], ["mo6", "Deep clean: back bar, speed rails, floor drains", "Upkeep", "This month"], ["mo8", "Staff tasting or training session", "Team", "This month"], ["mo9", "Review dead stock and plan how to move it", "Inventory", "This month"]];
  var SPEC_GLASS = [['coupe', '7 oz coupe'], ['dbl_rocks', 'Double rocks'], ['fluted_rocks', 'Fluted double rocks'], ['faceted_rocks', 'Faceted rocks'], ['shot', 'Shot glass'], ['rocks', 'Rocks 13.5 oz'], ['pint', 'Pint'], ['water', 'Water']];
  var OLD_BEERS = /^(corona|victoria|pacifico|tecate|tecate_light|estrella|carta_blanca)$/;
  var NEW_BEERS = [['michelob_ultra', 'Michelob Ultra'], ['dos_equis', 'Dos Equis'], ['modelo_especial', 'Modelo Especial'], ['church_music', 'Church Music IPA'], ['miller_high_life', 'Miller High Life'], ['miller_high_life_pony', 'Miller High Life Pony'], ['sonora_clara', 'Sonora Clara'], ['sonora_negra', 'Sonora Negra']];
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { if (v === '' || v == null) return null; var n = +v; return isNaN(n) ? null : n; }
  function slug(t) { return String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''); }
  function today() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  function dt(s) { return new Date(s + 'T12:00:00'); }
  function add(s, n) { var d = dt(s); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function sunday(s) { return add(s, -dt(s).getDay()); }
  function fmt(s) { var d = dt(s); return DN[d.getDay()] + ' ' + MN[d.getMonth()] + ' ' + d.getDate(); }
  function who() { try { return localStorage.getItem('vbev_name') || ''; } catch (e) { return ''; } }
  function pin() { try { return localStorage.getItem('vicio_pin') || ''; } catch (e) { return ''; } }
  function get(p) { return B.cache[p]; }
  function merge(t, s) { Object.keys(s || {}).forEach(function (k) { var v = s[k]; if (v && typeof v === 'object' && !Array.isArray(v)) t[k] = merge(t[k] && typeof t[k] === 'object' && !Array.isArray(t[k]) ? t[k] : {}, v); else t[k] = v; }); return t; }
  function toast(t) { var e = document.querySelector('.toast'); e && e.remove(); var a = document.createElement('div'); a.className = 'toast'; a.setAttribute('role', 'status'); a.textContent = t; document.body.appendChild(a); setTimeout(function () { a.remove(); }, 2600); }
  function save(op, path, data) {
    B.cache[path] = op === 'set' ? JSON.parse(JSON.stringify(data)) : merge(JSON.parse(JSON.stringify(B.cache[path] || {})), data);
    draw();
    return fetch(API, { method: 'POST', body: JSON.stringify({ op: op, path: path, data: data, pin: pin() }) }).then(function (r) { return r.json(); })
      .then(function (j) { if (!j.ok) throw new Error(j.error || 'failed'); }).catch(function () { toast('Not saved. Check the signal and try again.'); });
  }
  function wk() { return B.U.wk || sunday(today()); }
  function cwk() { return sunday(today()); }
  var arm = null; function armed(id, btn, txt) { if (arm === id) { arm = null; return true; } arm = id; btn.textContent = txt; setTimeout(function () { if (arm === id) { arm = null; draw(); } }, 3500); return false; }

  /* ---------- bottle list ---------- */
  function groups() { var d = get('foh_config/barlist'); return d && Array.isArray(d.groups) ? JSON.parse(JSON.stringify(d.groups)) : []; }
  function saveGroups(g, extra) { var d = { groups: g, at: Date.now(), by: who() }; if (extra) merge(d, extra); var o = get('foh_config/barlist') || {}; if (o.beers1) d.beers1 = true; return save('set', 'foh_config/barlist', d); }
  var beersChecked = false, delAsk = null;
  function beers() {
    if (beersChecked) return; var d = get('foh_config/barlist'); if (!d || !Array.isArray(d.groups)) return; beersChecked = true; if (d.beers1) return;
    var g = groups(), b = g.find(function (x) { return /beer/i.test(x.name); }); if (!b || !b.items.some(function (i) { return OLD_BEERS.test(i.id); })) return;
    b.items = NEW_BEERS.map(function (x) { return { id: x[0], name: x[1] }; }); saveGroups(g, { beers1: true });
  }
  /* Pars on the bottle list (Dec 8 2026, Eric: drink menu bottles par 3, speed rail par 4, "make sure that's editable so
     the beverage director can change that"). Each bottle has a par box; each section can set all its bottles at once. */
  function parOf(it) { var p = ((get('foh_config/bar') || {}).par) || {}, v = p[it.id]; if (v == null) (it.was || []).some(function (o) { if (p[o] != null) { v = p[o]; return true; } return false; }); return num(v); }
  function bottlesHtml() {
    var g = groups(); if (!g.length) return '<p class="sub">Loading the bottle list…</p>';
    /* Dec 8 2026, Eric: "add the option for the beverage director to be able to change titles of bottles". Each name is a
       box with a pencil: type the new name and it saves when he leaves the box (counts and par carry over to the new name).
       Each bottle can also go to another section, and sections can be renamed or added. */
    return '<h3 class="xp-h">Bottle list</h3><p class="sub">What the count lists, in the order things sit. To change a bottle’s name, tap the name, type the new one and tap away; its counts and par carry over. Use the section menu to move a bottle (for example to Need to get rid of). Add a bottle at the bottom of its section; × takes one off (it asks first). Type a par in its box, or set a whole section at once. The count changes within a minute.</p>' +
      g.map(function (gr, gi) {
        return '<details class="xp-g" data-xpg="' + gi + '"' + (open['g' + gi] ? ' open' : '') + '><summary><b>' + esc(gr.name) + '</b><span class="sub">' + gr.items.length + '</span></summary>' +
          '<label class="xp-gname">Section name<input value="' + esc(gr.name) + '" data-xpgren="' + gi + '" aria-label="Section name"></label>' +
          '<div class="xp-gpar">Set every bottle here to par <input type="number" min="0" step="0.5" inputmode="decimal" data-xpgparv="' + gi + '" aria-label="Par for every bottle in ' + esc(gr.name) + '"><button type="button" class="btn small" data-xpgpar="' + gi + '">Apply</button></div>' +
          gr.items.map(function (it, n) {
            if (delAsk === gi + ':' + n) return '<div class="xp-row xp-ask" role="alert"><span style="flex:1"><b>Remove ' + esc(it.name) + ' from the count?</b><br><span class="sub">Past counts stay. You can add it back any time.</span></span><button type="button" class="btn small danger" data-xpdelyes="' + gi + ':' + n + '">Yes, remove</button><button type="button" class="btn small" data-xpdelno>Cancel</button></div>';
            return '<div class="xp-row xp-brow"><span class="xp-nm"><span aria-hidden="true">✎</span><input value="' + esc(it.name) + '" data-xpren="' + gi + ':' + n + '" aria-label="Name of ' + esc(it.name) + ', type to rename"></span><select data-xpto="' + gi + ':' + n + '" aria-label="Section for ' + esc(it.name) + '">' + g.map(function (x, xi) { return '<option value="' + xi + '"' + (xi === gi ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' + (/\(batch\)/i.test(it.name) ? '' : '<label class="xp-par" title="Par">Par<input type="number" min="0" step="0.5" inputmode="decimal" value="' + (parOf(it) == null ? '' : parOf(it)) + '" data-xppar="' + esc(it.id) + '" aria-label="Par for ' + esc(it.name) + '"></label>') + '<button type="button" data-xpmv="' + gi + ':' + n + ':-1" aria-label="Move up">↑</button><button type="button" data-xpmv="' + gi + ':' + n + ':1" aria-label="Move down">↓</button><button type="button" class="x" data-xpdel="' + gi + ':' + n + '" aria-label="Take ' + esc(it.name) + ' off the count">×</button></div>';
          }).join('') +
          '<form class="xp-add" data-xpadd="' + gi + '"><input name="n" placeholder="Add to ' + esc(gr.name) + '" aria-label="New item name"><button class="btn small primary">Add</button></form></details>';
      }).join('') + '<form class="xp-add" data-xpnewg><input name="n" placeholder="New section name" aria-label="New section name"><button class="btn small">Add section</button></form>';
  }

  /* ---------- glassware ---------- */
  function glassItems() { var d = get('foh_config/glass'); var it = d && Array.isArray(d.items) && d.items.length ? d.items : SPEC_GLASS.map(function (x) { return { id: x[0], name: x[1], par: null }; }); return JSON.parse(JSON.stringify(it)).filter(function (x) { return !/^(martini|highball|wine)( glass)?$/i.test(String(x.name).trim()); }); }
  function saveGlass(items) { var o = get('foh_config/glass') || {}; return save('set', 'foh_config/glass', { items: items, spec1: true, at: Date.now(), by: who(), was: o.was }); }
  function glassHtml() {
    var c = (get('foh_glass/' + cwk()) || {}).c || {}, its = glassItems();
    return '<h3 class="xp-h">Glassware</h3><p class="sub">Week of ' + fmt(cwk()) + '. Set a par once, type the count each week; Need is what to order or pull from storage.</p><div class="xp-tbl">' +
      '<div class="xp-gl xp-th"><span>Glass</span><span>Par</span><span>Count</span><span>Need</span><span></span></div>' +
      its.map(function (g) { var n = num(c[g.id]), p = num(g.par), need = p != null && n != null ? Math.max(0, p - n) : null;
        return '<div class="xp-gl"><input value="' + esc(g.name) + '" data-xgname="' + esc(g.id) + '" aria-label="Glass name"><input type="number" min="0" inputmode="numeric" value="' + (p == null ? '' : p) + '" data-xgpar="' + esc(g.id) + '" aria-label="Par"><input type="number" min="0" inputmode="numeric" value="' + (n == null ? '' : n) + '" data-xgcnt="' + esc(g.id) + '" aria-label="Count"><b' + (need ? ' class="bad"' : '') + '>' + (need == null ? '–' : need) + '</b><button type="button" class="x" data-xgdel="' + esc(g.id) + '" aria-label="Remove ' + esc(g.name) + '">×</button></div>'; }).join('') +
      '</div><form class="xp-add" data-xgadd><input name="n" placeholder="Add a glass, like Nick and Nora" aria-label="New glass"><button class="btn small primary">Add</button></form>';
  }

  /* ---------- buyouts and events ---------- */
  var evEdit = null;
  function specs() { var d = get('foh_config/specs'); var it = (d && d.items) || {}; return Object.keys(it).filter(function (k) { return it[k] && it[k].name; }).map(function (k) { return { id: k, name: it[k].name, group: it[k].group || 'Other', build: it[k].build || [] }; }); }
  function batches() { var d = get('foh_config/batchplan'); return ((d && d.items) || []).filter(function (b) { return !b.norec; }); }
  function eventsHtml() {
    var w = wk(), evs = (get('foh_batchlog/' + w) || {}).events || {}, sp = specs(), bl = batches();
    var ids = Object.keys(evs).filter(function (k) { return evs[k] && evs[k].name; });
    var h = '<div class="xp-ev"><div class="xp-evh"><h3 class="xp-h">Buyouts and events</h3><button class="btn small primary" data-xeadd>+ Add</button></div>';
    h += ids.map(function (k) { var e = evs[k], ad = Object.keys(e.add || {}).filter(function (b) { return num(e.add[b]); });
      return '<div class="card"><b>' + esc(e.name) + '</b> <span class="sub">' + (e.date ? fmt(e.date) : 'No date') + (num(e.guests) ? ' · ' + num(e.guests) + ' guests' : '') + '</span>' +
        ((e.drinks || []).length ? '<p class="sub" style="margin:4px 0">Menu: ' + e.drinks.map(function (d) { var s = sp.find(function (x) { return x.id === d; }); return esc(s ? s.name : d); }).join(' · ') + '</p>' : '') +
        (ad.length ? '<p class="sub" style="margin:4px 0">Extra: ' + ad.map(function (b) { var x = bl.find(function (y) { return y.id === b; }); return esc(x ? x.name : b) + ' +' + num(e.add[b]); }).join(' · ') + '</p>' : '') +
        '<div class="row"><button class="btn small" data-xeedit="' + esc(k) + '">Edit</button><button class="btn small danger" data-xedel="' + esc(k) + '">Remove</button></div></div>'; }).join('') || (evEdit ? '' : '<p class="sub">No events this week. Extra batches for an event go on top of the normal pars.</p>');
    if (evEdit) { var e = evEdit === 'new' ? {} : (evs[evEdit] || {}), sel = e.drinks || [];
      h += '<form class="card xp-evf" data-xeform="' + esc(evEdit) + '"><label class="f">Event<input name="name" required value="' + esc(e.name || '') + '" placeholder="Like Smith wedding buyout"></label><div class="two"><label class="f">Date<input type="date" name="date" value="' + esc(e.date || '') + '" min="' + w + '" max="' + add(w, 6) + '"></label><label class="f">Estimated guests<input type="number" min="0" inputmode="numeric" name="guests" value="' + esc(e.guests == null ? '' : e.guests) + '"></label></div>' +
        '<p class="sub" style="margin:8px 0 4px;font-weight:600">Special drink menu</p><div class="xp-chips">' + sp.map(function (s) { return '<label class="xp-chip"><input type="checkbox" name="drink" value="' + esc(s.id) + '"' + (sel.indexOf(s.id) >= 0 ? ' checked' : '') + '> ' + esc(s.name) + '</label>'; }).join('') + '</div>' +
        '<label class="f">Drinks not on our menu (one per line)<textarea name="other" rows="2">' + esc(e.other || '') + '</textarea></label>' +
        '<p class="sub" style="margin:8px 0 4px;font-weight:600">Extra bottles to batch (on top of par)</p>' + bl.map(function (b) { return '<div class="xp-row"><span style="flex:1">' + esc(b.name) + '</span><input type="number" min="0" step="0.5" inputmode="decimal" name="add_' + esc(b.id) + '" value="' + esc(num((e.add || {})[b.id]) == null ? '' : num((e.add || {})[b.id])) + '" placeholder="0" style="width:80px" aria-label="Extra ' + esc(b.name) + '"></div>'; }).join('') +
        '<label class="f">Notes<textarea name="notes" rows="2">' + esc(e.notes || '') + '</textarea></label><div class="row"><button class="btn primary" style="flex:1">Save event</button><button type="button" class="btn" data-xecancel>Cancel</button></div></form>'; }
    return h + '</div>';
  }

  /* ---------- the rest of the week ---------- */
  function tasks() { var cfg = get('foh_config/bevtasks') || {}, off = cfg.off || {}, ad = cfg.add || {};
    return BEV_TASKS.filter(function (t) { return !off[t[0]]; }).map(function (t) { return { id: t[0], text: t[1], kind: t[2], def: t[3] }; })
      .concat(Object.keys(ad).filter(function (k) { return ad[k] && ad[k].text && !off[k]; }).map(function (k) { return { id: k, text: ad[k].text, kind: 'Added', def: '' }; })); }
  function weekHtml() {
    var w = wk(), doc = get('foh_bevtasks/' + w) || {}, done = doc.t || {}, day = doc.d || {}, hrs = doc.h || {}, ts = tasks(), days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return add(w, i); });
    function val(t) { if (day[t.id] !== undefined) return day[t.id]; var i = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(t.def); return i < 0 ? '' : days[i]; }
    function ord(t) { var v = val(t); return v === 'skip' ? '9' : v || '8'; }
    var rows = ts.slice().sort(function (a, b) { return ord(a).localeCompare(ord(b)); }).map(function (t) { var v = val(t);
      return '<div class="xp-task' + (done[t.id] ? ' done' : '') + (v === 'skip' ? ' skip' : '') + '"><label class="xp-tl"><input type="checkbox" data-xtdone="' + esc(t.id) + '"' + (done[t.id] ? ' checked' : '') + '><span>' + esc(t.text) + '<small>' + esc(t.kind) + '</small></span></label>' +
        '<select data-xtday="' + esc(t.id) + '" aria-label="Day"><option value="">Pick a day</option>' + days.map(function (d) { return '<option value="' + d + '"' + (v === d ? ' selected' : '') + '>' + fmt(d) + '</option>'; }).join('') + '<option value="skip"' + (v === 'skip' ? ' selected' : '') + '>Not this week</option></select>' +
        '<input data-xthrs="' + esc(t.id) + '" value="' + esc(hrs[t.id] || '') + '" placeholder="Hours, like 3 to 5 pm" aria-label="Hours"><button type="button" class="x" data-xtdel="' + esc(t.id) + '" aria-label="Remove for good">×</button></div>'; }).join('');
    return '<h3 class="xp-h">The rest of the week</h3><p class="sub">Pick a day and the hours for each task. “Not this week” moves it to the bottom; × removes a task for good.</p>' + rows +
      '<form class="xp-add" data-xtadd><input name="n" placeholder="Add a task, like Train the new barback" aria-label="New task"><button class="btn small primary">Add</button></form>';
  }

  /* ---------- placing it on the page ---------- */
  var open = {}, boxes = {};
  function box(tab) { if (boxes[tab] && document.body.contains(boxes[tab])) return boxes[tab]; var b = document.createElement('div'); b.className = 'xp-box'; b.dataset.xptab = tab; boxes[tab] = b; return b; }
  function busy(b) { var a = document.activeElement; return a && b.contains(a) && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName); }
  function draw() {
    beers();
    var tab = B.U.tab, app = document.getElementById('app'), xc = document.getElementById('xcount');
    var html = { count: function () { return bottlesHtml() + glassHtml(); }, batch: eventsHtml, plan: weekHtml }[tab];
    Object.keys(boxes).forEach(function (k) { if (k !== tab) boxes[k].hidden = true; });
    if (!html || !app) return;
    var b = box(tab), anchor = tab === 'count' ? xc : app; if (!anchor) return;
    if (tab === 'batch') { if (b.parentNode !== app.parentNode || b.nextSibling !== app) app.parentNode.insertBefore(b, app); }
    else if (b.previousSibling !== anchor) anchor.parentNode.insertBefore(b, anchor.nextSibling);
    b.hidden = false; if (!busy(b)) { var h = html(); if (b.innerHTML !== h) b.innerHTML = h; }
  }
  new MutationObserver(function () { setTimeout(draw, 0); }).observe(document.getElementById('app'), { childList: true });
  document.addEventListener('click', function () { setTimeout(draw, 50); });
  setInterval(function () { if (!document.hidden) draw(); }, 4000);

  /* ---------- actions ---------- */
  document.addEventListener('toggle', function (e) { var d = e.target; if (d && d.dataset && d.dataset.xpg != null) open['g' + d.dataset.xpg] = d.open; }, true);
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-xpmv],[data-xpgpar],[data-xpdel],[data-xpdelyes],[data-xpdelno],[data-xgdel],[data-xeadd],[data-xeedit],[data-xedel],[data-xecancel],[data-xtdel]'); if (!t) return; e.preventDefault();
    var d = t.dataset;
    if (d.xpmv) { var p = d.xpmv.split(':'), g = groups(), gr = g[+p[0]], i = +p[1], j = i + (+p[2]); if (!gr || j < 0 || j >= gr.items.length) return; var x = gr.items[i]; gr.items[i] = gr.items[j]; gr.items[j] = x; saveGroups(g); return; }
    /* Dec 8 2026, Eric: "when he clicks on X to get rid of a bottle, do another confirmation button to make sure he doesn't
       do it on accident": × asks first (Yes, remove / Cancel) right on that line. */
    if (d.xpdel) { delAsk = d.xpdel; draw(); return; }
    if (d.xpdelno != null) { delAsk = null; draw(); return; }
    if (d.xpdelyes) { var q = d.xpdelyes.split(':'), g2 = groups(), it = g2[+q[0]] && g2[+q[0]].items[+q[1]]; delAsk = null; if (!it) { draw(); return; } g2[+q[0]].items.splice(+q[1], 1); saveGroups(g2); toast(it.name + ' taken off. Past counts stay.'); return; }
    if (d.xpgpar) { var gpi = +d.xpgpar, inp = document.querySelector('[data-xpgparv="' + gpi + '"]'), pv = inp && num(inp.value), grp = groups()[gpi]; if (pv == null || !grp) { toast('Type the par first.'); return; } if (!armed('gp' + gpi, t, 'Tap to confirm')) return; var po = { par: {} }; grp.items.forEach(function (x) { if (!/\(batch\)/i.test(x.name)) po.par[x.id] = pv; }); save('update', 'foh_config/bar', po); toast('Par ' + pv + ' for every bottle in ' + grp.name); return; }
    if (d.xgdel) { if (!armed('g' + d.xgdel, t, 'Tap again')) return; saveGlass(glassItems().filter(function (x) { return x.id !== d.xgdel; })); toast('Glass removed'); return; }
    if (d.xeadd != null) { evEdit = 'new'; draw(); return; }
    if (d.xeedit) { evEdit = d.xeedit; draw(); return; }
    if (d.xecancel != null) { evEdit = null; draw(); return; }
    if (d.xedel) { if (!armed('e' + d.xedel, t, 'Tap again to remove')) return; var o = { events: {} }; o.events[d.xedel] = null; save('update', 'foh_batchlog/' + wk(), o); toast('Event removed'); return; }
    if (d.xtdel) { if (!armed('t' + d.xtdel, t, 'Tap again')) return; var off = { off: {} }; off.off[d.xtdel] = true; save('update', 'foh_config/bevtasks', off); toast('Removed from the list'); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target, d = el.dataset || {}, o;
    if (d.xpto) { var pt = d.xpto.split(':'), gt = groups(), from = gt[+pt[0]], to = gt[+el.value]; if (!from || !to || from === to) return; var mv = from.items.splice(+pt[1], 1)[0]; to.items.push(mv); open['g' + el.value] = true; saveGroups(gt); toast(mv.name + ' moved to ' + to.name); return; }
    if (d.xppar) { o = { par: {} }; o.par[d.xppar] = num(el.value); save('update', 'foh_config/bar', o); toast('Par saved'); return; }
    if (d.xpgren) { var gg = groups(), gx = gg[+d.xpgren], gn = el.value.trim(); if (!gx || !gn || gn === gx.name) return; gx.name = gn; saveGroups(gg); toast('Section renamed'); return; }
    if (d.xpren) { var p = d.xpren.split(':'), g = groups(), it = g[+p[0]] && g[+p[0]].items[+p[1]], nm = el.value.trim(); if (!it || !nm || nm === it.name) return; var id = slug(nm); if (id !== it.id) { it.was = Array.from(new Set((it.was || []).concat([it.id]))); it.id = id; } it.name = nm; saveGroups(g); toast('Renamed'); return; }
    if (d.xgname) { var gi = glassItems(), g1 = gi.find(function (x) { return x.id === d.xgname; }); if (!g1 || !el.value.trim()) return; g1.name = el.value.trim(); saveGlass(gi); return; }
    if (d.xgpar) { var gp = glassItems(), g2 = gp.find(function (x) { return x.id === d.xgpar; }); if (!g2) return; g2.par = num(el.value); saveGlass(gp); return; }
    if (d.xgcnt) { o = { c: {} }; o.c[d.xgcnt] = num(el.value); save('update', 'foh_glass/' + cwk(), o); return; }
    if (d.xtdone) { o = { t: {} }; o.t[d.xtdone] = el.checked ? { at: Date.now(), by: who() } : null; save('update', 'foh_bevtasks/' + wk(), o); return; }
    if (d.xtday) { o = { d: {} }; o.d[d.xtday] = el.value; save('update', 'foh_bevtasks/' + wk(), o); return; }
    if (d.xthrs) { o = { h: {} }; o.h[d.xthrs] = el.value.trim() || null; save('update', 'foh_bevtasks/' + wk(), o); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, d = f.dataset || {}; if (d.xpadd == null && d.xpnewg == null && d.xgadd == null && d.xtadd == null && d.xeform == null) return; e.preventDefault();
    var n = f.elements.n ? f.elements.n.value.trim() : '';
    if (d.xpnewg != null) { if (!n) return; var ng = groups(); if (ng.some(function (x) { return x.name.toLowerCase() === n.toLowerCase(); })) { toast('There is already a section with that name.'); return; } ng.push({ name: n, items: [] }); open['g' + (ng.length - 1)] = true; saveGroups(ng); toast('Section added'); return; }
    if (d.xpadd != null) { if (!n) return; var g = groups(), gr = g[+d.xpadd], id = slug(n); if (g.some(function (x) { return x.items.some(function (y) { return y.id === id; }); })) { toast('That one is already on the list.'); return; } gr.items.push({ id: id, name: n }); open['g' + d.xpadd] = true; saveGroups(g); toast('Added ' + n); return; }
    if (d.xgadd != null) { if (!n) return; var gi = glassItems(), gid = slug(n); if (gi.some(function (x) { return x.id === gid; })) { toast('That glass is already on the list.'); return; } gi.push({ id: gid, name: n, par: null }); saveGlass(gi); toast('Added ' + n); return; }
    if (d.xtadd != null) { if (!n) return; var o = { add: {} }; o.add['a' + Date.now().toString(36)] = { text: n, at: Date.now() }; save('update', 'foh_config/bevtasks', o); toast('Added'); return; }
    if (d.xeform != null) { var fd = new FormData(f), name = String(fd.get('name') || '').trim(); if (!name) { toast('Give the event a name.'); return; }
      var eid = d.xeform === 'new' ? 'e' + Date.now().toString(36) : d.xeform, ad = {};
      [].slice.call(f.querySelectorAll('input[name^="add_"]')).forEach(function (i) { var v = num(i.value); ad[i.name.slice(4)] = v > 0 ? v : null; });
      var ev = { events: {} }; ev.events[eid] = { name: name, date: String(fd.get('date') || ''), guests: num(fd.get('guests')), drinks: fd.getAll('drink').map(String), other: String(fd.get('other') || ''), notes: String(fd.get('notes') || ''), add: ad, at: Date.now(), by: who() };
      evEdit = null; save('update', 'foh_batchlog/' + wk(), ev); toast('Event saved. Its extra batches are added to Make.'); }
  });

  var st = document.createElement('style');
  st.textContent = '.xp-par{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--muted);flex:none}.xp-row .xp-par input{width:56px;flex:none;text-align:center;padding:6px 4px}.xp-gpar{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--muted);padding:0 0 8px}.xp-gpar input{width:60px;background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:6px;min-height:38px;font-size:15px;color:var(--ink);text-align:center}.xp-ask{background:var(--bad-bg);border-radius:10px;padding:10px;border-top:0;margin:4px 0}.xp-ask .btn{flex:none}.xp-nm{flex:1;min-width:0;display:flex;align-items:center;gap:4px}.xp-nm>span{opacity:.6;font-size:14px}.xp-nm input{flex:1;min-width:0}.xp-brow{flex-wrap:wrap}.xp-brow .xp-nm{flex:1 1 100%}.xp-brow select{flex:1 1 0;width:auto;min-width:0;background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:6px;min-height:42px;font-size:13px;color:var(--ink)}.xp-gname{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);padding:4px 0 8px}.xp-gname input{flex:1;background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:6px 8px;min-height:38px;font-size:15px;color:var(--ink)}' + '.xp-box{max-width:640px;margin:0 auto;padding:4px 16px 24px}.xp-h{margin:18px 0 4px;font-size:18px}.xp-g{background:var(--surface);border:1px solid var(--line);border-radius:12px;margin:8px 0;padding:0 12px}.xp-g>summary{display:flex;justify-content:space-between;align-items:center;padding:12px 0;min-height:44px;cursor:pointer;list-style:none}.xp-g>summary::-webkit-details-marker{display:none}' +
    '.xp-row{display:flex;gap:6px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}.xp-row input,.xp-add input,.xp-gl input,.xp-task select,.xp-task input[data-xthrs]{background:var(--bg);border:1px solid var(--line);border-radius:9px;padding:8px;min-height:42px;font-size:16px;color:var(--ink);min-width:0}.xp-row input{flex:1}.xp-row button,.xp-gl button,.xp-task button{height:42px;min-width:40px;border:1px solid var(--line);background:var(--surface-2);border-radius:9px;font-weight:700}.x{color:var(--bad)}' +
    '.xp-add{display:flex;gap:6px;padding:8px 0 12px}.xp-add input{flex:1}.xp-gl{display:grid;grid-template-columns:1fr 64px 64px 40px 40px;gap:6px;align-items:center;padding:6px 0;border-top:1px solid var(--line)}.xp-th{font-size:12px;color:var(--muted);text-transform:uppercase;letter-spacing:.05em;border-top:0}.xp-gl b{text-align:center}.xp-gl b.bad{color:var(--bad)}' +
    '.xp-ev{margin:6px 0 4px}.xp-evh{display:flex;justify-content:space-between;align-items:center;gap:8px}.xp-chips{display:flex;flex-wrap:wrap;gap:6px}.xp-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:999px;padding:6px 10px;font-size:14px;background:var(--bg)}.xp-chip input{width:18px;height:18px}' +
    '.xp-task{display:grid;grid-template-columns:1fr 40px;gap:6px;padding:10px 0;border-top:1px solid var(--line)}.xp-task select,.xp-task input[data-xthrs]{grid-column:1/-1}.xp-tl{display:flex;gap:10px;align-items:center;font-weight:600}.xp-tl input{width:22px;height:22px;flex:none}.xp-tl small{display:block;font-weight:400;color:var(--muted);font-size:12.5px}.xp-task.done .xp-tl span{text-decoration:line-through;color:var(--muted)}.xp-task.skip{opacity:.55}';
  document.head.appendChild(st);
  draw();
  /* Later additions live in bevextra.js and use these helpers. */
  window.__bevplusApi = { get: get, save: save, armed: armed, esc: esc, who: who, toast: toast, draw: draw, num: num };
  var x = document.createElement('script'); x.src = 'bevextra.js?v=' + Date.now(); document.head.appendChild(x);
}();
