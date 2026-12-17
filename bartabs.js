/* The bar count and the beer cooler count belong to the Beverage Director (Dec 6 2026, Eric). FOH only.
   On the iPads both sections are folded away behind one button. The same board opened with ?barcount
   (foh.html?barcount) shows only those two counts, with the photos, sliders and voice counting: that is the link on the
   Beverage Director's page and the one he sends to staff when someone else has to count. */
(function () {
  if (window.__vicioBarTabs || window.VICIO_BOARD !== 'foh') return;
  window.__vicioBarTabs = true;
  var ONLY = !!window.__VICIO_BARONLY || /barcount/.test(location.search + location.hash), SECS = ['sec_bar', 'sec_inv_beer'];
  var URL = location.href.split('#')[0].replace(/[^\/]*$/, '') + 'foh.html?barcount';
  /* Staff link (Dec 9 2026, Eric: "when we copy link for staff, can that be one that the bar manager reviews? It's a blank
     count. They pick what date they did it, and the bar manager has a way to review this."). foh.html?barcount&staff=1
     opens a blank count with a Date counted box. Nothing goes on this week's count: entries stay on the phone, and Submit
     sends the whole count to barsub/<id> for the Beverage Director to review on his page (use it as the week's count, or
     delete it). */
  /* Test link (Dec 9 2026, Eric: "copy test link ... not save anywhere where it disrupts what we're doing"): ?barcount&test=1
     is the same blank count for practice. Nothing it does is sent to the sheet, not even on Save. */
  var TEST = ONLY && /[?&]test\b/.test(location.search), SKEY = TEST ? 'test' : 'staff';
  var STAFF = ONLY && (TEST || /[?&]staff\b/.test(location.search)), staffSent = null, staffMsg = '', msgAt = 0;
  function today() { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Phoenix', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  function sdraft() { return getDraft(SKEY) || { c: {} }; }
  function dpart(x) { var d = new Date(x + 'T12:00:00'); return d; }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nextTue(x) { var d = dpart(x); d.setDate(d.getDate() + (((2 - d.getDay()) + 7) % 7 || 7)); return ymd(d); }
  function nice(x) { var d = dpart(x); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()] + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()] + ' ' + d.getDate(); }
  /* On the staff count the button says Save bar count (the bar manager reviews it) and there is no Email order. */
  function staffLabels() { if (!STAFF) return; var m = document.querySelector('.x-ssent'); if (m && staffMsg && m.textContent !== staffMsg) { m.hidden = false; m.textContent = staffMsg; } var di = document.querySelector('[data-xsdate]'); if (di && sdraft().date && di.value !== sdraft().date && document.activeElement !== di) di.value = sdraft().date; [].slice.call(document.querySelectorAll('[data-bssubmit]')).forEach(function (b) { if (/submit/i.test(b.textContent)) b.textContent = b.textContent.replace(/submit bar count/i, 'Save bar count'); }); }
  function es() { try { return localStorage.getItem('vicio_lang') === 'es'; } catch (e) { return false; } }
  function secs() { return SECS.map(function (k) { return document.querySelector('[data-fold="' + k + '"]'); }).filter(Boolean); }
  function fold() {
    secs().forEach(function (sec, i) {
      [].slice.call(sec.children).forEach(function (c) { if (c.tagName !== 'SUMMARY' && !c.classList.contains('x-barmoved') && !c.hidden) c.hidden = true; });
      if (sec.querySelector(':scope > .x-barmoved')) return;
      var d = document.createElement('div'); d.className = 'x-barmoved';
      d.innerHTML = (es() ? '<p>' + (i ? 'El conteo de la hielera de cerveza' : 'El conteo del bar') + ' ahora lo hace el Director de Bebidas.</p><a class="btn" href="' + URL + '" target="_blank" rel="noopener">Abrir el conteo</a>'
        : '<p>' + (i ? 'The beer cooler count' : 'The bar count') + ' is done by the Beverage Director now, on his page or from the link he sends.</p><a class="btn" href="' + URL + '" target="_blank" rel="noopener">Open the count</a>');
      sec.appendChild(d);
    });
  }
  function isolate() {
    try { sessionStorage.setItem('vicio_phone_page_foh', '1'); } catch (e) {}
    if (document.body.classList.contains('xp-athome')) document.body.classList.remove('xp-athome');
    if (typeof ui !== 'undefined' && ui.tab !== 'inventory') { ui.tab = 'inventory'; try { render(); } catch (e) {} }
    var keep = secs(); if (!keep.length) return;
    if (keep.length === 2 && keep[1].parentNode === keep[0].parentNode && (keep[1].compareDocumentPosition(keep[0]) & Node.DOCUMENT_POSITION_FOLLOWING)) keep[0].parentNode.insertBefore(keep[1], keep[0].nextSibling);
    keep.forEach(function (s) { if (!s.open) s.open = true; });
    /* Dec 17 2026, Eric: on the bar count link the Online orders button blinked. This hid it with hidden=true once a
       second and the orders script showed it again each time. Everything outside the count is now hidden with a class
       (x-bchide, display:none) that other scripts do not touch. */
    var mark = new Set(); keep.forEach(function (s) { for (var n = s; n && n !== document.body; n = n.parentElement) mark.add(n); });
    mark.forEach(function (n) {
      if (n.hidden) n.hidden = false; n.classList.remove('x-bchide'); n.classList.add('x-keep');
      var p = n.parentElement; if (!p) return;
      [].slice.call(p.children).forEach(function (c) { if (!mark.has(c) && !/^(SCRIPT|STYLE|LINK)$/.test(c.tagName) && !c.classList.contains('x-only') && !c.classList.contains('x-bchide') && !(c.closest && c.closest('.x-vpanel,[data-xvlive]'))) c.classList.add('x-bchide'); });
    });
    if (!document.querySelector('.x-only')) {
      var h = document.createElement('div'); h.className = 'x-only';
      h.innerHTML = STAFF ? (TEST ? '<b>Vicio · Bar count <em class="x-test">PRACTICE</em></b><span>This is a practice count. Nothing you enter here is saved or sent, so go ahead and try everything.</span>' : '<b>Vicio · Bar count</b><span>Count each section, then tap Save bar count at the bottom. The bar manager reviews it before it counts.</span>') + '' + '<label class="x-sdate">Date counted<input type="date" data-xsdate value="' + (sdraft().date || today()) + '"></label><p class="x-ssent" hidden></p>'
        : '<b>Vicio · Bar count</b><span>Count each section, then submit it. Pars are set by the Beverage Director.</span>';
      keep[0].parentNode.insertBefore(h, keep[0]);
    }
  }
  /* The beer cooler count lists the Beers group of the shared bottle list (config/barlist), so the Beverage Director adds and
     removes beers in one place, on his page. Par 32 each. That group is not counted a second time in the bar count.
     Mixers and N/A in the cooler (Dec 8 2026, Eric: Zing Zang, Clamato, agua, Mexican Coke, Jarritos, ginger ale, tonic,
     Dirty Sue) are the "Cooler mixers and N/A" group: counted here too, in pieces, at their own par (config/bar). */
  var beerWatch = false, beerSig = '';
  var PHASE = /phasing out|get rid of/i, phaseOpen = false;
  function coolerGroup(x) { return /beer|cooler/i.test(x.name); }
  /* the cooler count's Phasing out group folds like a section (closed until opened) */
  function foldPhase() {
    var sec = document.querySelector('[data-fold="sec_inv_beer"]'); if (!sec) return;
    [].slice.call(sec.querySelectorAll('p.grp')).forEach(function (pg) {
      if (!/^phasing out/i.test(pg.textContent) || pg.parentNode.classList.contains('x-phase')) return;
      var tw = pg.nextElementSibling; if (!tw || !tw.classList.contains('tablewrap')) return;
      var d = document.createElement('details'); d.className = 'x-phase'; d.open = phaseOpen;
      var sm = document.createElement('summary'); d.appendChild(sm); pg.parentNode.insertBefore(d, pg); sm.appendChild(pg); d.appendChild(tw);
      d.addEventListener('toggle', function () { phaseOpen = d.open; });
    });
  }
  function beers() {
    if (beerWatch || typeof watchDoc !== 'function' || typeof COUNTFORMS === 'undefined') return; beerWatch = true;
    /* Dec 17 2026: start from this device's copy of the last saved list (kept by barcount.js), so the cooler count does
       not show the old built-in beers while the sheet loads. */
    function onList(d) {
      var gs = d && Array.isArray(d.groups) ? d.groups.filter(coolerGroup) : []; if (!gs.length) return;
      var f = COUNTFORMS.find(function (x) { return x.id === 'inv_beer'; }); if (!f) return;
      var par = ((typeof S !== 'undefined' && S.barcfg) || {}).par || {};
      var sig = JSON.stringify(gs) + JSON.stringify(par); if (sig === beerSig) return; beerSig = sig;
      /* Phasing out (Dec 8 2026, Eric: Bud Light): its own folded group at the bottom of the cooler count, par 0, never ordered. */
      gs.sort(function (a, b) { return (PHASE.test(a.name) ? 1 : 0) - (PHASE.test(b.name) ? 1 : 0); });
      f.groups = gs.map(function (g) { var out = PHASE.test(g.name) || g.out, beer = !out && /beer/i.test(g.name);
        return [out ? 'Phasing out' : beer ? 'Beer cooler' : g.name, g.items.map(function (b) { var p = par[b.id]; return [b.id, b.name, 'pieces', '', out ? 0 : beer ? 32 : (p == null || p === '' ? null : +p)]; })]; });
      f.desc = 'Count every beer, mixer and N/A in the cooler in individual pieces. Par is 32 for every beer.';
      setTimeout(function () { try { render(); } catch (e) {} }, 0);
    }
    try { var c0 = JSON.parse(localStorage.getItem('vicio_barlist_cache') || 'null'); if (c0 && Array.isArray(c0.groups)) onList(c0); } catch (e) {}
    try { watchDoc('config/barlist', onList); } catch (e) {}
    if (!beers.tick) beers.tick = setInterval(function () { var p = ((typeof S !== 'undefined' && S.barcfg) || {}).par; if (p && beerSig && beerSig.indexOf(JSON.stringify(p)) < 0) { beerWatch = false; beerSig = ''; beers(); } }, 6000);
  }
  function hideBarBeers() { document.querySelectorAll('[data-fold="sec_bar"] details.fold[data-fold="inv_beers"],[data-fold="sec_bar"] details.fold[data-fold="inv_beer"],[data-fold="sec_bar"] details.fold[data-fold^="inv_cooler"]').forEach(function (d) { if (!d.hidden) d.hidden = true; }); }
  /* Cooler count on a phone (Dec 8 2026, Eric: "I don't want to scroll side to side to fill out the count ... move last week
     to the right of the count"): columns are Item, Count, Par, Restock, then Last week; the Unit column (always pieces)
     comes off. */
  function coolerCols() {
    var sec = document.querySelector('[data-fold="sec_inv_beer"]'); if (!sec) return;
    [].slice.call(sec.querySelectorAll('table')).forEach(function (t) {
      if (t.dataset.xcc) return; t.dataset.xcc = '1'; t.classList.add('x-cool');
      [].slice.call(t.rows).forEach(function (r) { var c = [].slice.call(r.cells);
        var ord = c.length === 6 ? [0, 5, 3, 4, 2] : c.length === 4 ? [0, 3, 2] : null; if (!ord) return;
        var keep = ord.map(function (i) { return c[i]; }); c.forEach(function (x) { x.remove(); }); keep.forEach(function (x) { r.appendChild(x); }); });
    });
  }
  /* Who has the count (Dec 9 2026): the Beverage Director assigns it on his page (config/barassign). Shown on the iPad
     note and on the count link. */
  var ASG = {}, asgWatch = false;
  function asgNote() {
    if (!asgWatch && typeof watchDoc === 'function') { asgWatch = true; try { watchDoc('config/barassign', function (d) { ASG = (d && d.w) || {}; }); } catch (e) {} }
    var wk = (typeof ui !== 'undefined' && ui.week) || ''; if (STAFF) { var dd = dpart(sdraft().date || today()); dd.setDate(dd.getDate() - dd.getDay()); wk = ymd(dd); }
    var who = !TEST && ASG[wk] && ASG[wk].who, t = who ? 'This count is assigned to ' + who + '.' : '';
    [].slice.call(document.querySelectorAll('.x-barmoved, .x-only')).forEach(function (h) { var n = h.querySelector('.x-asg'); if (!n) { n = document.createElement('p'); n.className = 'x-asg'; h.insertBefore(n, h.children[1] || null); } if (n.textContent !== t) n.textContent = t; n.hidden = !t; });
  }
  /* Copy test link, next to Copy staff link on the Beverage Director's Inventory header (this count runs inside his page). */
  function testBtn() {
    try { var pd = window.parent !== window && window.parent.document, act = pd && pd.querySelector('.xi-act'); if (!act || act.querySelector('[data-xtcopy]')) return;
      var b = pd.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.setAttribute('data-xtcopy', ''); b.textContent = 'Copy test link'; act.insertBefore(b, act.children[1] || null);
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var link = URL + '&test=1', s = pd.querySelector('.xi-head .xs-link');
        function shown(ok) { b.textContent = ok ? 'Copied' : 'Copy it below'; if (s) { s.hidden = false; s.textContent = link; } setTimeout(function () { b.textContent = 'Copy test link'; }, 2500); }
        try { window.parent.navigator.clipboard.writeText(link).then(function () { shown(true); }, function () { shown(false); }); } catch (x) { shown(false); } });
    } catch (e) {}
  }
  function apply() { testBtn(); beers(); foldPhase(); coolerCols(); staffLabels(); asgNote(); if (ONLY) { isolate(); hideBarBeers(); } else fold(); }
  /* Count now, save at the end (Dec 8 2026, Eric: "I don't want to reload the page every time we click on something. Just
     save my entry and have a submit or save button at the very bottom."). Each bottle entry stays on this device (it
     survives a reload) and nothing goes to the sheet until Save or Submit at the bottom. Submit sends every entry, then
     locks the count as before. */
  var MEM = {};
  function dkey(path) { return 'vicio_bardraft:' + path; }
  function getDraft(path) { try { var v = localStorage.getItem(dkey(path)); if (v) return JSON.parse(v); } catch (e) {} return MEM[path] || null; }
  function putDraft(path, d) { MEM[path] = d; try { if (d) localStorage.setItem(dkey(path), JSON.stringify(d)); else localStorage.removeItem(dkey(path)); } catch (e) {} }
  function draftN(path) { var d = getDraft(path); return d && d.c ? Object.keys(d.c).length : 0; }
  var saving = false;
  function flush(path) {
    var d = getDraft(path); if (!d || !d.c || !Object.keys(d.c).length) return false;
    var p = { c: d.c, at: Date.now() }; if (d.who) p.who = d.who;
    saving = true; try { save(path, p); } finally { saving = false; }
    putDraft(path, null); return true;
  }
  function wrapSave() {
    if (typeof save !== 'function' || save.__vdraft) return !!(save && save.__vdraft);
    var orig = save;
    var w = function (path, patch) {
      if (TEST && !(typeof path === 'string' && /^barinv\//.test(path))) return;
      if (STAFF && typeof path === 'string' && /^barinv\//.test(path)) {
        if (patch && patch.c) { var sd = sdraft(); Object.keys(patch.c).forEach(function (k) { sd.c[k] = patch.c[k]; }); if (patch.who) sd.who = patch.who; sd.at = Date.now(); putDraft(SKEY, sd); staffSent = null; if (Date.now() - msgAt > 3000) staffMsg = ''; drawBar(); }
        if (patch && patch.done && patch.done.at) {
          var s2 = sdraft(), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6), dd = s2.date || today();
          if (!TEST) { saving = true; try { orig('barsub/' + id, { date: dd, who: patch.done.by || s2.who || '', c: s2.c || {}, missing: patch.done.missing || [], at: Date.now() }); } finally { saving = false; } }
          /* Dec 9 2026, Eric: "Once he saves it, the date shows to the next bar count, and it shows an empty one." After
             Save bar count the page starts a fresh blank count dated the next Tuesday. */
          var nx = nextTue(dd); staffSent = null; putDraft(SKEY, { c: {}, date: nx });
          var di = document.querySelector('[data-xsdate]'); if (di) di.value = nx;
          msgAt = Date.now(); staffMsg = TEST ? 'Practice count done. Nothing was saved or sent. Here is a fresh one to try again.' : 'Saved. The ' + nice(dd) + ' count went to the bar manager to review. This is a fresh count for ' + nice(nx) + '.';
          setTimeout(function () { try { render(); window.scrollTo(0, 0); } catch (x) {} }, 0);
        }
        return;
      }
      if (!saving && typeof path === 'string' && /^barinv\//.test(path) && patch) {
        if (patch.c && patch.done === undefined) {
          /* the beer cooler count keeps saving as you go (it has its own Submit); only bar bottles wait for Save */
          var cool = {}, f = typeof COUNTFORMS !== 'undefined' && COUNTFORMS.find(function (x) { return x.id === 'inv_beer'; });
          if (f) f.groups.forEach(function (g) { g[1].forEach(function (it) { cool[it[0]] = 1; }); });
          var now = {}, later = {}; Object.keys(patch.c).forEach(function (k) { (cool[k] ? now : later)[k] = patch.c[k]; });
          if (Object.keys(now).length) { var pn = Object.assign({}, patch, { c: now }); saving = true; try { orig(path, pn); } finally { saving = false; } }
          if (!Object.keys(later).length) return;
          var d = getDraft(path) || { c: {} }; Object.keys(later).forEach(function (k) { d.c[k] = later[k]; });
          if (patch.who) d.who = patch.who; d.at = Date.now(); putDraft(path, d); drawBar(); return;
        }
        if (patch.done) { saving = true; try { var d2 = getDraft(path); if (d2 && d2.c && Object.keys(d2.c).length) { var p2 = { c: d2.c, at: Date.now() }; if (d2.who) p2.who = d2.who; orig(path, p2); } putDraft(path, null); } finally { saving = false; } }
      }
      return orig.apply(this, arguments);
    };
    w.__vdraft = true; save = w; return true;
  }
  function mergeDraft() {
    if (typeof ui === 'undefined' || !ui.week || typeof S === 'undefined') return;
    if (STAFF) { S.inv = { c: Object.assign({}, sdraft().c), done: staffSent }; return; }
    var d = getDraft('barinv/' + ui.week); if (!d || !d.c) return;
    var c = Object.assign({}, (S.inv || {}).c), ch = false;
    Object.keys(d.c).forEach(function (k) { if (c[k] !== d.c[k]) { c[k] = d.c[k]; ch = true; } });
    if (ch) S.inv = Object.assign({}, S.inv, { c: c });
  }
  var bar = null;
  function drawBar() {
    if (typeof ui === 'undefined' || !ui.week) return;
    if (STAFF) { if (!bar) { bar = document.createElement('div'); bar.className = 'x-dbar'; document.body.appendChild(bar); } var ns = Object.keys(sdraft().c || {}).length; if (!ns) { bar.hidden = true; return; } var hs = '<span><b>' + ns + ' entr' + (ns === 1 ? 'y' : 'ies') + '</b> on this phone. ' + (TEST ? 'Practice only: nothing is saved.' : 'Save bar count at the bottom sends it to the bar manager.') + '</span><button type="button" class="btn primary" data-xdgo>Save at the bottom ↓</button>'; if (bar._h !== hs) { bar._h = hs; bar.innerHTML = hs; } bar.hidden = false; return; }
    var sec = document.querySelector('[data-fold="sec_bar"]'), n = draftN('barinv/' + ui.week);
    var show = !!(n && sec && sec.offsetParent && sec.querySelector('details.fold[data-fold^="inv_"]:not([hidden])'));
    if (!bar) { bar = document.createElement('div'); bar.className = 'x-dbar'; document.body.appendChild(bar); }
    if (!show) { if (!bar.hidden) bar.hidden = true; return; }
    var h = '<span><b>' + n + ' entr' + (n === 1 ? 'y' : 'ies') + '</b> kept on this device, not saved yet.</span><button type="button" class="btn" data-xdsave>Save</button><button type="button" class="btn primary" data-xdgo>Submit at the bottom ↓</button>';
    if (bar._h !== h) { bar._h = h; bar.innerHTML = h; } bar.hidden = false;
  }
  function addBottom() {
    if (STAFF) return;
    var sec = document.querySelector('[data-fold="sec_bar"]'); if (!sec || typeof ui === 'undefined') return;
    var sub = sec.querySelector('.x-sub'), n = draftN('barinv/' + ui.week), el = sec.querySelector('.x-dsave');
    var html = n ? '<b>' + n + ' entr' + (n === 1 ? 'y is' : 'ies are') + ' not saved yet.</b> Save keeps them on the sheet so you or someone else can finish later. Submit saves them and locks the count.<div class="x-subrow" style="margin-top:8px"><button type="button" class="btn" data-xdsave>Save my entries</button></div>' : '';
    if (!html) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('div'); el.className = 'x-dsave'; if (sub) sub.parentNode.insertBefore(el, sub); else sec.appendChild(el); }
    if (el._h !== html) { el._h = html; el.innerHTML = html; }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-xdsave],[data-xdgo]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (b.hasAttribute('data-xdgo')) { var t = document.querySelector('[data-fold="sec_bar"] .x-dsave') || document.querySelector('[data-fold="sec_bar"] .x-sub'); if (t) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (flush('barinv/' + ui.week)) { try { render(); } catch (x) {} }
    drawBar();
  }, true);
  document.addEventListener('change', function (e) { var el = e.target; if (!STAFF || !el.dataset || el.dataset.xsdate == null) return; var sd = sdraft(); sd.date = el.value || today(); putDraft(SKEY, sd); });
  window.addEventListener('beforeunload', function (e) { try { if (STAFF && Object.keys(sdraft().c || {}).length) { e.preventDefault(); e.returnValue = ''; return; } } catch (x) {} });
  window.addEventListener('beforeunload', function (e) { try { if (typeof ui !== 'undefined' && draftN('barinv/' + ui.week)) { e.preventDefault(); e.returnValue = ''; } } catch (x) {} });

  var st = document.createElement('style');
  st.textContent = '.x-barmoved{padding:12px 0;display:grid;gap:10px;justify-items:start}.x-barmoved p{margin:0}.x-barmoved .btn{display:inline-flex;align-items:center;min-height:48px;padding:0 18px;border-radius:12px;background:var(--cherry,#8B1E1E);color:#fff;font-weight:700;text-decoration:none}' +
    '.x-dbar{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:900;display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;padding:10px 14px;border-radius:14px;background:#2A1D08;border:1px solid #F5A524;color:#FDE7C2;box-shadow:0 10px 30px rgba(0,0,0,.5);font-size:15px}.x-dbar span{flex:1 1 200px}.x-dbar .btn{min-height:44px}.x-dsave{margin:14px 0 4px;padding:14px 16px;border-radius:14px;border:2px solid #F5A524;background:var(--bg,#000)}.x-dsave b{font-size:16px}' +
    '.x-keep{grid-column:1/-1!important;width:auto!important;max-width:none!important;min-width:0}.x-only{grid-column:1/-1;display:grid;gap:2px;padding:14px 4px 6px}.x-only b{font-size:20px}.x-only span{opacity:.75;font-size:14px}.x-phase{margin-top:10px;border-top:1px solid var(--line,#2E2E34)}.x-phase>summary{list-style:none;cursor:pointer;min-height:44px;display:flex;align-items:center}.x-phase>summary::-webkit-details-marker{display:none}.x-phase>summary p.grp{flex:1;margin:0}.x-phase>summary p.grp span:first-child::after{content:" \\25BE";opacity:.6}.x-phase:not([open])>summary p.grp span:first-child::after{content:" \\25B8"}' +
    '.x-bchide{display:none!important}' +
    '.x-sdate{display:flex;align-items:center;gap:8px;margin-top:8px;font-weight:600;font-size:15px}.x-sdate input{min-height:44px;font-size:16px;border-radius:10px;border:1px solid var(--line,#2E2E34);background:var(--bg,#000);color:inherit;padding:0 10px}.x-ssent{margin:8px 0 0;padding:10px 12px;border-radius:10px;background:#123322;color:#9BE3B8;font-weight:700}body.x-staff .x-mail,body.x-staff .x-sub a[href^="mailto"],body.x-staff [data-bsreopen]{display:none!important}' +
    '.x-test{font-style:normal;font-size:12px;letter-spacing:.06em;background:#F5A524;color:#000;border-radius:6px;padding:2px 7px;margin-left:6px;vertical-align:middle}body.x-testing{box-shadow:inset 0 0 0 4px #F5A524}' +
    '.x-asg{margin:0;font-weight:700;color:#F5A524}' +
    '.x-cool{width:100%}.x-cool th,.x-cool td{padding-left:6px;padding-right:6px}.x-cool td:first-child{width:auto}.x-cool td:nth-child(2) input{width:76px;max-width:76px;min-height:44px;font-size:17px;text-align:center}.x-cool th:nth-child(n+3),.x-cool td:nth-child(n+3){white-space:nowrap}';
  document.head.appendChild(st);
  (function start() {
    if (typeof render !== 'function' || !document.getElementById('view')) return setTimeout(start, 300);
    wrapSave(); if (STAFF) document.body.classList.add('x-staff'); if (TEST) document.body.classList.add('x-testing');
    var r0 = render; render = function () { try { wrapSave(); mergeDraft(); } catch (e) {} var out = r0.apply(this, arguments); try { apply(); addBottom(); drawBar(); } catch (e) {} return out; };
    setInterval(function () { try { wrapSave(); apply(); addBottom(); drawBar(); } catch (e) {} }, 1000);
    apply();
  })();
})();
