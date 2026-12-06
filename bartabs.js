/* The bar count moved to the Beverage Director's page (Dec 6 2026, Eric: "On FOH, we have a bar count with the bottles.
   I want to move that over to the beverage director"). FOH only. The bar count section on the iPad (bottles, speed well,
   beer cooler) now holds one button that opens the count on his page (bev.html#count): the same shared sheet, the
   same pars, one place to count. Pars are changed there by the Beverage Director. */
(function () {
  if (window.__vicioBarTabs || window.VICIO_BOARD !== 'foh') return;
  window.__vicioBarTabs = true;
  var URL = 'bev.html#count';
  function es() { try { return localStorage.getItem('vicio_lang') === 'es'; } catch (e) { return false; } }
  function apply() {
    var sec = document.querySelector('[data-fold="sec_bar"]'); if (!sec) return;
    [].slice.call(sec.children).forEach(function (c) { if (c.tagName !== 'SUMMARY' && !c.classList.contains('x-barmoved') && !c.hidden) c.hidden = true; });
    if (sec.querySelector(':scope > .x-barmoved')) return;
    var d = document.createElement('div'); d.className = 'x-barmoved';
    d.innerHTML = es()
      ? '<p>El conteo del bar ahora está en la página del Director de Bebidas: estantes, speed well y la hielera de cerveza.</p><a class="btn" href="' + URL + '" target="_blank" rel="noopener">Abrir el conteo del bar</a>'
      : '<p>The bar count now lives on the Beverage Director’s page: shelves, speed well and the beer cooler. Pars are set there.</p><a class="btn" href="' + URL + '" target="_blank" rel="noopener">Open the bar count</a>';
    sec.appendChild(d);
  }
  var st = document.createElement('style');
  st.textContent = '.x-barmoved{padding:12px 0;display:grid;gap:10px;justify-items:start}.x-barmoved p{margin:0}.x-barmoved .btn{display:inline-flex;align-items:center;min-height:48px;padding:0 18px;border-radius:12px;background:var(--cherry,#8B1E1E);color:#fff;font-weight:700;text-decoration:none}';
  document.head.appendChild(st);
  (function start() {
    if (typeof render !== 'function' || !document.getElementById('view')) return setTimeout(start, 300);
    var r0 = render; render = function () { var out = r0.apply(this, arguments); try { apply(); } catch (e) {} return out; };
    setInterval(function () { try { apply(); } catch (e) {} }, 1000);
    apply();
  })();
})();
