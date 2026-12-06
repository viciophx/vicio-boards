/* The bar count and the beer cooler count belong to the Beverage Director (Dec 6 2026, Eric). FOH only.
   On the iPads both sections are folded away behind one button. The same board opened with ?barcount
   (foh.html?barcount) shows only those two counts, with the photos, sliders and voice counting: that is the link on the
   Beverage Director's page and the one he sends to staff when someone else has to count. */
(function () {
  if (window.__vicioBarTabs || window.VICIO_BOARD !== 'foh') return;
  window.__vicioBarTabs = true;
  var ONLY = !!window.__VICIO_BARONLY || /barcount/.test(location.search + location.hash), SECS = ['sec_bar', 'sec_inv_beer'];
  var URL = location.href.split('#')[0].replace(/[^\/]*$/, '') + 'foh.html?barcount';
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
    var mark = new Set(); keep.forEach(function (s) { for (var n = s; n && n !== document.body; n = n.parentElement) mark.add(n); });
    mark.forEach(function (n) {
      if (n.hidden) n.hidden = false; n.classList.add('x-keep');
      var p = n.parentElement; if (!p) return;
      [].slice.call(p.children).forEach(function (c) { if (!mark.has(c) && !/^(SCRIPT|STYLE|LINK)$/.test(c.tagName) && !c.classList.contains('x-only') && !c.hidden && !(c.closest && c.closest('.x-vpanel,[data-xvlive]'))) c.hidden = true; });
    });
    if (!document.querySelector('.x-only')) {
      var h = document.createElement('div'); h.className = 'x-only';
      h.innerHTML = '<b>Vicio · Bar count</b><span>Count each section, then submit it. Pars are set by the Beverage Director.</span>';
      keep[0].parentNode.insertBefore(h, keep[0]);
    }
  }
  /* The beer cooler count lists the Beers group of the shared bottle list (config/barlist), so the Beverage Director adds and
     removes beers in one place, on his page. Par 32 each. That group is not counted a second time in the bar count. */
  var beerWatch = false, beerSig = '';
  function beers() {
    if (beerWatch || typeof watchDoc !== 'function' || typeof COUNTFORMS === 'undefined') return; beerWatch = true;
    try { watchDoc('config/barlist', function (d) {
      var g = d && Array.isArray(d.groups) ? d.groups.find(function (x) { return /beer/i.test(x.name); }) : null; if (!g) return;
      var f = COUNTFORMS.find(function (x) { return x.id === 'inv_beer'; }); if (!f) return;
      var sig = JSON.stringify(g.items); if (sig === beerSig) return; beerSig = sig;
      f.groups = [['Beer cooler', g.items.map(function (b) { return [b.id, b.name, 'pieces', '', 32]; })]];
      f.desc = 'Count every beer in the cooler in individual pieces. Par is 32 for every beer.';
      setTimeout(function () { try { render(); } catch (e) {} }, 0);
    }); } catch (e) {}
  }
  function hideBarBeers() { document.querySelectorAll('[data-fold="sec_bar"] details.fold[data-fold="inv_beers"],[data-fold="sec_bar"] details.fold[data-fold="inv_beer"]').forEach(function (d) { if (!d.hidden) d.hidden = true; }); }
  function apply() { beers(); if (ONLY) { isolate(); hideBarBeers(); } else fold(); }
  var st = document.createElement('style');
  st.textContent = '.x-barmoved{padding:12px 0;display:grid;gap:10px;justify-items:start}.x-barmoved p{margin:0}.x-barmoved .btn{display:inline-flex;align-items:center;min-height:48px;padding:0 18px;border-radius:12px;background:var(--cherry,#8B1E1E);color:#fff;font-weight:700;text-decoration:none}' +
    '.x-keep{grid-column:1/-1!important;width:auto!important;max-width:none!important;min-width:0}.x-only{grid-column:1/-1;display:grid;gap:2px;padding:14px 4px 6px}.x-only b{font-size:20px}.x-only span{opacity:.75;font-size:14px}';
  document.head.appendChild(st);
  (function start() {
    if (typeof render !== 'function' || !document.getElementById('view')) return setTimeout(start, 300);
    var r0 = render; render = function () { var out = r0.apply(this, arguments); try { apply(); } catch (e) {} return out; };
    setInterval(function () { try { apply(); } catch (e) {} }, 1000);
    apply();
  })();
})();
