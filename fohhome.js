/* Vicio FOH: big buttons for each job (Eric, Dec 10 2026). Loaded last by config.js; FOH only, iPads and computers (phones
   keep their icon home screen). Eric: "I really like the way the back of house board ended up with the bigger icons. I
   want to do the same thing for front of house. I still want to leave it where they pick what they are working on today:
   Expo, Busser/host, or bartender. Once they pick, then you'll have the open and the other categories just like you do for
   the back of house."
   - "What's your job tonight?" stays first (job.js). After the pick, the job's home has two big buttons: Open (the job's
     opening list; Expo's checklist) and Service. Service opens the rest, each showing where it stands:
       Host / Busser: Mid shift, Close, Service screen, Reservations, Training
       Bartender:     Mid shift, Close, Service screen, Drink specs, Bar count
       Expo:          Service screen, Menu, Training
   - Inside one: only that list or screen, under one slim bar: Home (or back to Service), the name, Search, and
     English / Español. The Vicio logo on the job's home goes back to "What's your job tonight?".
   - Manager keeps the full board as it is.
   PREVIEW: runs only where it was switched on (foh.html?new=1 once on that device; foh.html?new=0 turns it off). */
(function () {
  if (window.__fohHome || window.VICIO_BOARD !== 'foh') return;
  window.__fohHome = true;
  try { var m = /[?&]new=([01])/.exec(location.search); if (m) { if (m[1] === '1') localStorage.setItem('vicio_foh_new', '1'); else localStorage.removeItem('vicio_foh_new'); } if (localStorage.getItem('vicio_foh_new') !== '1') return; } catch (e) { return; }
  var IN_COLETTE = false; try { IN_COLETTE = !!(window.parent && window.parent !== window); } catch (e) { IN_COLETTE = true; }
  if (IN_COLETTE) return;
  var MQ = window.matchMedia ? window.matchMedia('(min-width: 641px)') : { matches: true };
  function es() { try { return ui.lang === 'es'; } catch (e) { return false; } }
  function tt(a, b) { return es() ? b : a; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function day() { try { return svcDate(); } catch (e) { return ''; } }
  function job() { try { var o = JSON.parse(localStorage.getItem('vicio_job') || 'null'); return o && o.d === day() ? o.job : null; } catch (e) { return null; } }
  var P = {
    open: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.8 1.8M17.2 17.2L19 19M5 19l1.8-1.8M17.2 6.8L19 5"/>',
    mid: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    close: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    service: '<path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9.5V12M10 9.5h4"/>',
    resv: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    train: '<path d="M3 9l9-5 9 5-9 5zM7 11.5V16c0 1.5 2.2 3 5 3s5-1.5 5-3v-4.5"/>',
    drinks: '<path d="M6 4h12l-6 8zM12 12v7M8 20h8"/>',
    count: '<path d="M6 3h12v18H6zM9 7h6M9 11h6M9 15h3"/>',
    menu: '<path d="M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM9 7h6M9 11h4"/>',
    expo: '<path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || P.open) + '</svg>'; }
  /* [id, English, Spanish, icon, colour, what it opens] */
  var TILES = {
    host: [['host_open', 'Open', 'Abrir', 'open', '#F59E0B', { list: 'host_open' }], ['host_mid', 'Mid shift', 'Medio turno', 'mid', '#0EA5E9', { list: 'host_mid' }], ['host_close', 'Close', 'Cerrar', 'close', '#6366F1', { list: 'host_close' }],
      ['svc', 'Service', 'Servicio', 'service', '#8B5CF6', { mode: 'service' }], ['resv', 'Reservations', 'Reservaciones', 'resv', '#16A34A', { tab: 'seating' }], ['train', 'Training', 'Entrenamiento', 'train', '#64748B', { tab: 'training' }]],
    bar: [['bar_open', 'Open', 'Abrir', 'open', '#F59E0B', { list: 'bar_open' }], ['bar_mid', 'Mid shift', 'Medio turno', 'mid', '#0EA5E9', { list: 'bar_mid' }], ['bar_close', 'Close', 'Cerrar', 'close', '#6366F1', { list: 'bar_close' }],
      ['svc', 'Service', 'Servicio', 'service', '#D9A441', { mode: 'bar' }], ['drinks', 'Drink specs', 'Recetas de bebidas', 'drinks', '#E5484D', { tab: 'drinks' }], ['count', 'Bar count', 'Conteo del bar', 'count', '#16A34A', { tab: 'inventory' }]],
    expo: [['expo_svc', 'Open', 'Abrir', 'open', '#F97316', { list: 'expo_svc', mode: 'expo' }], ['svc', 'Service', 'Servicio', 'service', '#8B5CF6', { mode: 'expo' }],
      ['menu', 'Menu', 'Menú', 'menu', '#16A34A', { tab: 'menu' }], ['train', 'Training', 'Entrenamiento', 'train', '#64748B', { tab: 'training' }]]
  };
  /* Dec 10 2026, Eric: "Just like back of house, when I select host, busser, bartender, expo, show me two options: open, so
     I know what I need to do to get open, and then service." Mid shift, close and the job's other screens are inside
     Service ("Inside Service"). */
  var OPENID = { host: 'host_open', bar: 'bar_open', expo: 'expo_svc' };
  function top(j) { return (TILES[j] || []).filter(function (t) { return t[0] === OPENID[j]; }).concat([['hub', 'Service', 'Servicio', 'service', '#8B5CF6', { hub: true }]]); }
  function hub(j) { return (TILES[j] || []).filter(function (t) { return t[0] !== OPENID[j]; }).map(function (t) { return t[0] === 'svc' ? [t[0], 'Service screen', 'Pantalla de servicio', t[3], t[4], t[5]] : t; }); }
  var JOBNAME = { host: ['Host / Busser', 'Host / Busser'], bar: ['Bartender', 'Bartender'], expo: ['Expo', 'Expo'] };
  var cur = ''; try { cur = sessionStorage.getItem('vicio_fh') || ''; } catch (e) {}
  function keep() { try { sessionStorage.setItem('vicio_fh', cur); } catch (e) {} }
  function tile(id) { var j = job(); return (top(j).concat(hub(j)).filter(function (t) { return t[0] === id; })[0]) || null; }
  function inHub(id) { return hub(job()).some(function (t) { return t[0] === id; }); }
  function listN(key) {
    try { var it = flat(key, day()), dn = (S.shift && S.shift.done) || {}; if (!it.length) return ''; var a = it.filter(function (i) { return dn[i[0]]; }).length; return a === it.length ? tt('Done', 'Listo') : a + tt(' of ', ' de ') + it.length + tt(' done', ' listo'); } catch (e) { return ''; }
  }
  function status(t) {
    var o = t[5]; if (o.list) return listN(o.list);
    if (t[0] === 'svc') return tt('Tonight’s screen', 'Pantalla de esta noche');
    if (t[0] === 'hub') { var j = job(), m = hub(j).filter(function (x) { return x[5].list; }).map(function (x) { return tt(x[1], x[2]) + ': ' + listN(x[5].list); }); return m.join(' · ') || tt('Tonight’s screen', 'Pantalla de esta noche'); }
    if (t[0] === 'resv') return tt('Tonight’s book', 'Reservaciones de hoy');
    if (t[0] === 'count') return tt('Counted on Tuesday', 'Se cuenta el martes');
    return '';
  }
  function open(id) {
    var t = tile(id); if (!t) return;
    if (t[5].hub) { cur = 'hub'; keep(); draw(); window.scrollTo(0, 0); return; }
    cur = id; keep(); var o = t[5];
    try {
      var j = job();
      /* Service mode sends any page but its own back to Today (foh.html), so a list opens in the Checklists mode. */
      if (o.list && !o.mode) { setMode('lists'); ui.tab = 'lists'; ui.role = j; try { localStorage.setItem('vicio_foh_role', j); } catch (x) {} }
      else if (o.mode) { ui.tab = 'today'; setMode(o.mode); }
      else if (o.tab) ui.tab = o.tab;
      try { localStorage.setItem('vicio_tab', ui.tab); } catch (x) {}
    } catch (e) {}
    render(); window.scrollTo(0, 0);
  }
  function home() {
    var j = job(), h = document.getElementById('fh-home'), atHub = cur === 'hub', list = atHub ? hub(j) : top(j);
    var html = '<div class="fh-wrap"><div class="fh-top"><button type="button" class="fh-logo" data-xjobask aria-label="' + tt('Change job', 'Cambiar trabajo') + '"><small>Vicio</small><b>' + esc(tt(JOBNAME[j][0], JOBNAME[j][1])) + '</b></button><span class="fh-date">' + new Date(day() + 'T12:00:00').toLocaleDateString(es() ? 'es-MX' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + '</span>' +
      '<button type="button" class="fh-small" data-xjobask>' + tt('Change job', 'Cambiar trabajo') + '</button><button type="button" class="fh-small" data-act="lang">' + (es() ? 'English' : 'Español') + '</button></div>' +
      (atHub ? '<div class="fh-hubhead"><button type="button" class="fh-homebtn" data-fhhome>' + ico('home') + '<span>' + tt('Home', 'Inicio') + '</span></button><h2 class="fh-ask">' + tt('Service', 'Servicio') + '</h2></div>' : '<h2 class="fh-ask">' + tt('What are you working on?', '¿En qué estás trabajando?') + '</h2>') +
      '<div class="fh-grid' + (atHub ? '' : ' fh-two') + '">' +
      list.map(function (t) { var s = status(t); return '<button type="button" class="fh-tile' + (s === tt('Done', 'Listo') ? ' done' : '') + '" data-fhgo="' + t[0] + '"><span class="fh-ic" style="background:' + t[4] + '">' + ico(t[3]) + '</span><b>' + esc(tt(t[1], t[2])) + '</b><small>' + esc(s) + '</small></button>'; }).join('') + '</div>' +
      '<div class="fh-row"><button type="button" class="fh-mid" data-fhsearch>' + ico('search') + '<span>' + tt('Search', 'Buscar') + '</span></button></div></div>';
    if (!h) { h = document.createElement('div'); h.id = 'fh-home'; document.body.appendChild(h); }
    if (h._h !== html) { h._h = html; h.innerHTML = html; }
  }
  function bar() {
    var t = tile(cur), b = document.getElementById('fh-bar'), app = document.querySelector('.app'); if (!app || !t) return;
    var back = inHub(cur) ? '<button type="button" class="fh-homebtn" data-fhback>‹ <span>' + tt('Service', 'Servicio') + '</span></button>' : '<button type="button" class="fh-homebtn" data-fhhome>' + ico('home') + '<span>' + tt('Home', 'Inicio') + '</span></button>';
    var h = back + '<b class="fh-title">' + esc(tt(t[1], t[2])) + '</b><span class="fh-sp"></span>' +
      '<button type="button" class="fh-q" data-fhsearch>' + ico('search') + '<span>' + tt('Search', 'Buscar') + '</span></button><button type="button" class="fh-q" data-act="lang">' + (es() ? 'English' : 'Español') + '</button>';
    if (!b) { b = document.createElement('div'); b.id = 'fh-bar'; app.insertBefore(b, app.firstChild); }
    if (b._h !== h) { b._h = h; b.innerHTML = h; }
  }
  /* Inside a list: only that list's card (and, for Close, the notes and Close the night). */
  function filter() {
    var t = tile(cur), key = t && t[5].list, isClose = /_close$/.test(key || '');
    document.body.classList.toggle('fh-one', !!key);
    Array.prototype.forEach.call(document.querySelectorAll('#view .card, #view .grid > *, #view > .bar, #view > .chips, #view .x-dash'), function (c) {
      if (!key) { c.classList.remove('fh-hide'); return; }
      if (c.parentElement && c.parentElement.closest('.card')) return;
      var f = c.dataset ? c.dataset.fold || '' : '', keepIt = f.indexOf(key + '_') === 0 || c.classList.contains('x-signin') || (isClose && (f === 'notes' || c.classList.contains('x-close')));
      if (!keepIt && c.querySelector && c.querySelector('details[data-fold^="' + key + '_"]')) keepIt = true;
      c.classList.toggle('fh-hide', !keepIt);
      if (keepIt && f.indexOf(key + '_') === 0 && c.tagName === 'DETAILS' && !c.open && !c.dataset.fhOpened) { c.dataset.fhOpened = '1'; c.open = true; }
    });
  }
  function draw() {
    var on = !!MQ.matches && !!TILES[job()];
    document.body.classList.toggle('fh', on);
    var h = document.getElementById('fh-home'), b = document.getElementById('fh-bar');
    if (!on) { if (h) h.remove(); if (b) b.remove(); document.body.classList.remove('fh-athome', 'fh-one'); return; }
    if (cur && cur !== 'hub' && !tile(cur)) { cur = ''; keep(); }
    var athome = !cur || cur === 'hub';
    document.body.classList.toggle('fh-athome', athome);
    if (athome) { if (b) b.remove(); home(); } else { if (h) h.remove(); bar(); filter(); }
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-fhgo],[data-fhhome],[data-fhback],[data-fhsearch],[data-xjob]'); if (!t) return;
    if (t.hasAttribute('data-xjob')) { cur = ''; keep(); setTimeout(function () { try { render(); } catch (x) {} }, 0); return; }   /* job.js saves the pick; then the job's home */
    if (!MQ.matches) return;
    e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-fhhome')) { cur = ''; keep(); draw(); window.scrollTo(0, 0); return; }
    if (t.hasAttribute('data-fhback')) { cur = 'hub'; keep(); draw(); window.scrollTo(0, 0); return; }
    if (t.hasAttribute('data-fhsearch')) { var s = document.querySelector('#rail [data-act="search"], [data-xsearch], #rail button[aria-label*="earch"]'); if (!s) s = Array.prototype.filter.call(document.querySelectorAll('#rail button'), function (x) { return /search|buscar/i.test(x.textContent); })[0]; if (s) s.click(); return; }
    open(t.dataset.fhgo);
  }, true);
  var st = document.createElement('style');
  st.textContent = '@media (min-width:641px){' +
    'body.fh #rail,body.fh #x-subnav,body.fh #focusbar,body.fh .modesw,body.fh #x-next,body.fh .x-next{display:none!important}body.fh .app{display:block!important}body.fh.fh-athome .app{visibility:hidden}' +
    'body.fh-one .fh-hide{display:none!important}' +
    '#fh-bar{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:10px;padding:8px 16px;background:var(--surface,#18181B);border-bottom:1px solid var(--line,#2E2E34);color:var(--ink,#EDEDF0)}' +
    '.fh-homebtn,.fh-q{display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 16px;border-radius:14px;border:1px solid var(--line,#2E2E34);background:var(--bg,#000);color:var(--ink,#EDEDF0);font:700 16px system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '.fh-homebtn{background:var(--cherry,#E5484D);border-color:var(--cherry,#E5484D);color:#fff}.fh-homebtn svg,.fh-q svg{width:24px;height:24px}.fh-title{font:800 22px system-ui,-apple-system,sans-serif;text-transform:uppercase;letter-spacing:.02em;margin:0 6px}.fh-sp{flex:1}' +
    '#fh-home{position:fixed;inset:0;z-index:18;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg,#000);color:var(--ink,#EDEDF0)}.fh-wrap{max-width:1100px;margin:0 auto;padding:calc(22px + env(safe-area-inset-top,0px)) 24px 120px}' +
    '.fh-top{display:flex;align-items:center;gap:14px;margin-bottom:18px}.fh-logo{display:flex;flex-direction:column;align-items:flex-start;background:none;border:0;color:inherit;cursor:pointer;padding:0;text-align:left}.fh-logo small{font:800 13px system-ui,-apple-system,sans-serif;letter-spacing:.2em;text-transform:uppercase;color:var(--cherry,#E5484D)}.fh-logo b{font:800 34px system-ui,-apple-system,sans-serif;line-height:1.05}' +
    '.fh-date{flex:1;font:600 18px system-ui,-apple-system,sans-serif;color:var(--muted,#A1A1AA)}.fh-small{min-height:48px;padding:0 16px;border-radius:12px;border:1px solid var(--line,#2E2E34);background:var(--surface,#18181B);color:var(--ink,#EDEDF0);font:700 15px system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '.fh-ask{font-size:26px;margin:6px 0 14px}.fh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.fh-grid.fh-two{grid-template-columns:1fr 1fr}.fh-two .fh-tile{min-height:300px}.fh-two .fh-ic{width:110px;height:110px;border-radius:28px}.fh-two .fh-ic svg{width:62px;height:62px}.fh-two .fh-tile b{font-size:34px}.fh-two .fh-tile small{font-size:16px;max-width:90%}' +
    '.fh-hubhead{display:flex;align-items:center;gap:14px;margin:6px 0 14px}.fh-hubhead .fh-ask{margin:0}' +
    '.fh-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:190px;padding:18px 12px;border-radius:22px;border:2px solid var(--line,#2E2E34);background:var(--surface,#18181B);color:var(--ink,#EDEDF0);font:inherit;cursor:pointer;text-align:center;-webkit-tap-highlight-color:transparent}.fh-tile:active{transform:scale(.98)}.fh-tile.done{border-color:#2EA043}' +
    '.fh-ic{width:84px;height:84px;border-radius:22px;display:flex;align-items:center;justify-content:center;color:#fff}.fh-ic svg{width:48px;height:48px}.fh-tile b{font:800 26px system-ui,-apple-system,sans-serif}.fh-tile small{font:600 15px system-ui,-apple-system,sans-serif;color:var(--muted,#A1A1AA);min-height:18px}.fh-tile.done small{color:#3FB950}' +
    '.fh-row{display:grid;grid-template-columns:1fr;gap:16px;margin-top:16px}.fh-mid{display:flex;align-items:center;justify-content:center;gap:10px;min-height:68px;border-radius:18px;border:1px solid var(--line,#2E2E34);background:var(--surface,#18181B);color:var(--ink,#EDEDF0);font:700 19px system-ui,-apple-system,sans-serif;cursor:pointer}.fh-mid svg{width:28px;height:28px}' +
    '}';
  document.head.appendChild(st);
  (function start() {
    if (typeof render !== 'function' || typeof ui === 'undefined' || typeof setMode !== 'function' || !document.getElementById('view')) return setTimeout(start, 200);
    if (!document.querySelector('#tabs .x-gbtn') && (start.n = (start.n || 0) + 1) < 60) return setTimeout(start, 200);
    var r0 = render; render = function () { var out = r0.apply(this, arguments); try { draw(); } catch (e) {} return out; };
    try { MQ.addEventListener ? MQ.addEventListener('change', function () { render(); }) : MQ.addListener(function () { render(); }); } catch (e) {}
    setInterval(function () { try { if (!document.hidden) draw(); } catch (e) {} }, 2000);
    render();
  })();
})();
