/* Bar count by where the bottles are (Dec 6 2026, Eric: "under bar inventory, there should be multiple tabs: top shelf,
   lower shelf, speed well, and beer cooler"). FOH only. One row of tabs at the top of the bar count; each shows only its
   shelf's lines, with how many are counted. Any other group on the list (Wines and bubbly) gets a tab of its own. The
   same tabs are on the Bev Director's page and on Colette's Board. */
(function () {
  if (window.__vicioBarTabs || window.VICIO_BOARD !== 'foh') return;
  window.__vicioBarTabs = true;
  var LOC = { top_shelf: 'top', shelf_2: 'lower', speed_rail_top: 'speed', speed_rail_bottom: 'speed', beers: 'beer', beer: 'beer', beers_and_seltzers: 'beer' };
  var NAME = { top: ['Top shelf', 'Estante de arriba'], lower: ['Lower shelf', 'Estante de abajo'], speed: ['Speed well', 'Speed well'], beer: ['Beer cooler', 'Hielera de cerveza'] };
  function es() { try { return localStorage.getItem('vicio_lang') === 'es'; } catch (e) { return false; } }
  var cur = null; try { cur = localStorage.getItem('vicio_bartab'); } catch (e) {}
  function apply() {
    var sec = document.querySelector('[data-fold="sec_bar"]'); if (!sec) return;
    var groups = [].slice.call(sec.querySelectorAll(':scope details.fold[data-fold^="inv_"]'));
    if (groups.length < 2) return;
    var tabs = [], info = {};
    groups.forEach(function (g) {
      var k = g.getAttribute('data-fold').slice(4), loc = LOC[k] || k;
      if (tabs.indexOf(loc) < 0) tabs.push(loc);
      var c = (g.querySelector('.count') || {}).textContent || '', m = c.match(/(\d+)\D+(\d+)/);
      info[loc] = info[loc] || { a: 0, b: 0, label: NAME[loc] ? NAME[loc][es() ? 1 : 0] : ((g.querySelector('h3') || {}).textContent || k) };
      if (m) { info[loc].a += +m[1]; info[loc].b += +m[2]; }
      g.dataset.xloc = loc;
    });
    if (tabs.indexOf(cur) < 0) cur = tabs[0];
    var bar = sec.querySelector(':scope > .x-bartabs');
    var html = tabs.map(function (t) { var i = info[t]; return '<button type="button" role="tab" data-xbartab="' + t + '" aria-selected="' + (t === cur) + '">' + i.label + '<small>' + i.a + '/' + i.b + '</small></button>'; }).join('');
    if (!bar) { bar = document.createElement('nav'); bar.className = 'x-bartabs'; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'Where the bottles are'); groups[0].parentNode.insertBefore(bar, groups[0]); }
    if (bar.innerHTML !== html) bar.innerHTML = html;
    var voice = !!document.querySelector('.x-vpanel,[data-xvlive]');
    groups.forEach(function (g) { var show = voice || g.dataset.xloc === cur; if (g.hidden === show) g.hidden = !show; if (show && !g.open) g.open = true; });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-xbartab]'); if (!b) return;
    e.preventDefault(); cur = b.dataset.xbartab; try { localStorage.setItem('vicio_bartab', cur); } catch (x) {} apply();
    var bar = b.closest('.x-bartabs'); if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' });
  });
  var st = document.createElement('style');
  st.textContent = '.x-bartabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:6px;margin:10px 0;position:sticky;top:0;z-index:5;background:var(--bg,#111);padding:6px 0}' +
    '.x-bartabs button{appearance:none;border:1px solid var(--line,#2E2E34);background:var(--surface,transparent);color:inherit;border-radius:12px;min-height:54px;padding:6px;font:700 15px system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer}' +
    '.x-bartabs button small{font-weight:500;font-size:12px;opacity:.7}.x-bartabs button[aria-selected="true"]{background:var(--cherry,#8B1E1E);border-color:var(--cherry,#8B1E1E);color:#fff}';
  document.head.appendChild(st);
  (function start() {
    if (typeof render !== 'function' || !document.getElementById('view')) return setTimeout(start, 300);
    var r0 = render; render = function () { var out = r0.apply(this, arguments); try { apply(); } catch (e) {} return out; };
    setInterval(function () { try { apply(); } catch (e) {} }, 1000);
    apply();
  })();
})();
