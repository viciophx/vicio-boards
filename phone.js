/* Vicio boards: the iPhone version (Eric, Nov 30 2026). Loaded last by config.js; both boards. Only on phone-width
   screens (640 px and under); iPads and computers are unchanged.
   - Home screen: every page is an app icon in a grid, like an iPhone: a coloured rounded square with a white glyph and the
     page name under it. FOH also gets icons for the Host, Expo and Bartender screens and for Search. The grid's top shows
     the date, who is signed in on this phone, and the "what's next" bar. A dock at the bottom holds four icons with no
     words: the pages used most.
   - Inside a page: a slim bar at the top with a Home button (the grid icon) and the page name; the big header, the row of
     page pills and the bottom tab bar are hidden, so the page gets the whole screen. Tables scroll sideways inside their
     own card, cards go edge to edge, and buttons and inputs are at least 44 px tall.
   - It remembers the last page: reopening the board on a phone lands on Home unless a page was open in this session. */
(function () {
  var B = window.VICIO_BOARD;
  if (window.__vicioPhone || (B !== 'foh' && B !== 'kitchen')) return;
  window.__vicioPhone = true;
  var MQ = window.matchMedia ? window.matchMedia('(max-width: 640px)') : { matches: false };
  var P = {
    tonight: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    guests: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9" r="2.4"/><path d="M16.5 14.6c2.6.2 4.5 2 4.5 4.9"/>',
    counts: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    learn: '<path d="M12 6c-2-1.3-4.5-2-8-2v14c3.5 0 6 .7 8 2 2-1.3 4.5-2 8-2V4c-3.5 0-6 .7-8 2zM12 6v14"/>',
    prep: '<path d="M4 20l9-9M13 11l6-6c1 3 0 6-2.5 8.500L13 11zM4 20l3 .5.5-3"/>',
    recipes: '<path d="M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM5 18a2 2 0 0 1 2-2h12M9 7h6M9 11h4"/>',
    more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    today: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.5 12H22M5 5l1.8 1.800M17.2 17.200L19 19M5 19l1.8-1.800M17.2 6.800L19 5"/>',
    lists: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12.500l2.8 2.800L16 9.5"/>',
    schedule: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    seating: '<path d="M5 11V7a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v4M3 13a2 2 0 0 1 4 0v3h10v-3a2 2 0 0 1 4 0v5H3zM6 18v2.500M18 18v2.5"/>',
    events: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.500l1.2-6L3.3 9.300l6.1-.700z"/>',
    reviews: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8.5 9.500h7M8.5 12.500h4"/>',
    inventory: '<path d="M3 8l9-4 9 4-9 4zM3 8v8l9 4 9-4V8M12 12v8"/>',
    menu: '<path d="M12 3l9 17H3zM10 12h.01M13.5 15.500h.01M11 17h.01"/>',
    drinks: '<path d="M5 4h14l-7 8zM12 12v7M8 20h8"/>',
    sop: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/>',
    training: '<path d="M2 9l10-5 10 5-10 5zM6 11.500V16c1.5 1.5 3.5 2.2 6 2.200s4.5-.7 6-2.200v-4.500M22 9v6"/>',
    test: '<path d="M2 9l10-5 10 5-10 5zM6 11.500V16c1.5 1.5 3.5 2.2 6 2.200s4.5-.7 6-2.200v-4.500M22 9v6"/>',
    logs: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7"/>',
    cleaning: '<path d="M9 3l1.5 4.500L15 9l-4.5 1.500L9 15l-1.5-4.500L3 9l4.5-1.500zM17.5 13l.9 2.6 2.6.9-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.900z"/>',
    dough: '<circle cx="12" cy="12" r="8"/><path d="M8.5 10.500c1-2 3.5-3 5.5-2"/>',
    calendar: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    prices: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
    faq: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.500a2.5 2.5 0 1 1 3.5 2.300c-.7.4-1 .9-1 1.700M12 17h.01"/>',
    staff: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/>',
    todo: '<path d="M4 6h10M4 12h10M4 18h6M17 16l2 2 3-4"/>'
  };
  P.host = '<path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9.5V12M10 9.5h4"/>';
  P.expo = '<path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4"/>';
  P.bar = '<path d="M9.5 3h5l-.5 3h-4zM8 6h8l-1.2 14a1 1 0 0 1-1 1h-3.6a1 1 0 0 1-1-1zM8.4 10.5h7.2"/>';
  P.search = '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>';
  P.home = '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>';
  var COLOR = { today: '#F59E0B', lists: '#16A34A', schedule: '#EF4444', seating: '#8B5CF6', events: '#EC4899', reviews: '#0EA5E9', inventory: '#F97316', menu: '#DC2626', drinks: '#D9A441', sop: '#14B8A6', training: '#6366F1', test: '#6366F1',
    logs: '#0EA5E9', cleaning: '#14B8A6', prep: '#16A34A', dough: '#D9A441', calendar: '#EF4444', prices: '#8B5CF6', recipes: '#DC2626', faq: '#64748B', staff: '#EC4899', todo: '#16A34A', host: '#8B5CF6', expo: '#F97316', bar: '#D9A441', search: '#475569' };
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ico(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || P.todo) + '</svg>'; }
  function on() { return !!MQ.matches; }
  function home() { try { return sessionStorage.getItem('vicio_phone_page_' + B) !== '1'; } catch (e) { return true; } }
  function setHome(h) { try { sessionStorage.setItem('vicio_phone_page_' + B, h ? '0' : '1'); } catch (e) {} }
  function tabs() {
    var t = (typeof TABS !== 'undefined' ? TABS : []).map(function (x) { return { id: x[0], name: x[1], kind: 'tab' }; });
    try { if (B === 'kitchen' && typeof GROUPS !== 'undefined') { var okIds = []; GROUPS.forEach(function (g) { if (g[0] !== 'Admin') okIds = okIds.concat(g[1]); }); t = okIds.map(function (id) { return t.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean); if (ui.mode === 'service' && typeof SVC_TABS !== 'undefined') t = t.filter(function (x) { return SVC_TABS.indexOf(x.id) >= 0; }); } } catch (e) {}
    try { if (B === 'foh' && ui.mode === 'service' && typeof SVC_TABS !== 'undefined') t = t.filter(function (x) { return SVC_TABS.indexOf(x.id) >= 0; }); } catch (e) {}
    if (B === 'foh') {
      var modes = Array.prototype.map.call(document.querySelectorAll('#head .modesw .seg2 button[data-act="mode"]'), function (b) { return { v: b.dataset.v, n: b.textContent.trim() }; });
      var mk = { service: 'host', expo: 'expo', bar: 'bar' };
      modes.forEach(function (m) { if (mk[m.v]) t.push({ id: mk[m.v], name: m.n.charAt(0) + m.n.slice(1).toLowerCase(), kind: 'mode', v: m.v }); });
    }
    t.push({ id: 'search', name: 'Search', kind: 'search' });
    return t;
  }
  var DOCK = B === 'foh' ? ['today', 'lists', 'drinks', 'search'] : ['today', 'prep', 'recipes', 'search'];
  function app(x, bare) {
    return '<button type="button" class="xp-app" data-xpgo="' + x.kind + ':' + (x.v || x.id) + '" aria-label="' + esc(x.name) + '"><span class="xp-ic" style="background:' + (COLOR[x.id] || '#64748B') + '">' + ico(x.id) + '</span>' + (bare ? '' : '<b>' + esc(x.name) + '</b>') + '</button>';
  }
  function draw() {
    var act = on(); document.body.classList.toggle('x-phone', act);
    var h = document.getElementById('xp-home'), bar = document.getElementById('xp-bar');
    if (!act) { if (h) h.remove(); if (bar) bar.remove(); document.body.classList.remove('xp-athome'); return; }
    var all = tabs(), isHome = home();
    document.body.classList.toggle('xp-athome', isHome);
    if (isHome) {
      if (bar) bar.remove();
      var who = ''; try { who = typeof whoName === 'function' ? whoName() : ((ui.who && ui.who.name) || ''); } catch (e) {}
      var nx = document.getElementById('x-next'), d = new Date();
      var html = '<div class="xp-top"><div><small>' + (B === 'foh' ? 'Front of house' : 'Kitchen') + '</small><h1>Vicio</h1></div><div class="xp-date">' + d.toLocaleDateString('en-US', { weekday: 'long' }) + '<b>' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</b></div></div>' +
        (who ? '<p class="xp-who">Signed in: <b>' + esc(who.split(' ')[0]) + '</b></p>' : '') + (nx ? '<div class="xp-next">' + nx.outerHTML.replace('id="x-next"', 'id="xp-nextc"') + '</div>' : '') +
        '<div class="xp-grid">' + all.map(function (x) { return app(x); }).join('') + '</div>' +
        '<div class="xp-dock">' + DOCK.map(function (id) { var x = all.filter(function (y) { return y.id === id; })[0]; return x ? app(x, true) : ''; }).join('') + '</div>';
      if (!h) { h = document.createElement('div'); h.id = 'xp-home'; document.body.appendChild(h); }
      if (h.dataset.sig !== html) { h.innerHTML = html; h.dataset.sig = html; }
    } else {
      if (h) h.remove();
      var cur = all.filter(function (x) { return x.kind === 'tab' && x.id === ui.tab; })[0], title = cur ? cur.name : '';
      try { if (B === 'foh' && ui.tab === 'today' && ui.mode && ui.mode !== 'lists') { var m = all.filter(function (x) { return x.kind === 'mode' && x.v === ui.mode; })[0]; if (m) title = m.name; } } catch (e) {}
      var bh = '<button type="button" class="xp-homebtn" data-xphome aria-label="Home">' + ico('home') + '</button><b>' + esc(title) + '</b><button type="button" class="xp-homebtn" data-xpgo="search:search" aria-label="Search">' + ico('search') + '</button>';
      if (!bar) { bar = document.createElement('div'); bar.id = 'xp-bar'; document.body.appendChild(bar); }
      if (bar.dataset.sig !== bh) { bar.innerHTML = bh; bar.dataset.sig = bh; }
    }
  }
  document.addEventListener('click', function (e) {
    if (!on()) return;
    var t = e.target.closest && e.target.closest('[data-xphome],[data-xpgo]'); if (!t) { if (e.target.closest && e.target.closest('#xp-home [data-xnext]')) { setHome(false); setTimeout(draw, 0); } return; }
    e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-xphome')) { setHome(true); draw(); window.scrollTo(0, 0); return; }
    var p = t.dataset.xpgo.split(':'), kind = p[0], v = p[1];
    if (kind === 'search') { var s = document.querySelector('[data-xsearch]'); if (s) s.click(); return; }
    setHome(false);
    if (kind === 'mode') { ui.tab = 'today'; var mb = document.querySelector('#head .modesw .seg2 button[data-act="mode"][data-v="' + v + '"]'); if (mb) mb.click(); else render(); }
    else {
      if (B === 'foh' && v === 'today') { var lb = document.querySelector('#head .modesw .seg2 button[data-act="mode"][data-v="lists"]'); ui.tab = 'today'; if (lb && lb.getAttribute('aria-pressed') !== 'true') lb.click(); else render(); }
      else { ui.tab = v; try { localStorage.setItem(B === 'foh' ? 'vicio_foh_tab' : 'vicio_tab', v); } catch (x) {} render(); }
    }
    draw(); window.scrollTo(0, 0);
  }, true);
  var st = document.createElement('style');
  st.textContent = '@media (max-width:640px){' +
    'body.x-phone #rail,body.x-phone #tabs,body.x-phone #x-subnav{display:none!important}' +
    'body.x-phone.xp-athome #head,body.x-phone.xp-athome #view,body.x-phone.xp-athome main,body.x-phone.xp-athome .app>*:not(#xp-home){display:none!important}' +
    '#xp-home{position:fixed;inset:0;z-index:940;overflow:auto;-webkit-overflow-scrolling:touch;padding:calc(14px + env(safe-area-inset-top,0px)) 16px calc(112px + env(safe-area-inset-bottom,0px));background:radial-gradient(120% 80% at 20% 0%,#3a1418 0%,#16161a 55%,#0b0b0d 100%);color:#fff}' +
    '.xp-top{display:flex;justify-content:space-between;align-items:flex-end;margin:4px 4px 14px}.xp-top small{font:700 11px system-ui,-apple-system,sans-serif;letter-spacing:.14em;text-transform:uppercase;opacity:.7}.xp-top h1{margin:0;font-size:38px;line-height:1;letter-spacing:.02em;color:#fff}' +
    '.xp-date{text-align:right;font:600 13px system-ui,-apple-system,sans-serif;opacity:.9}.xp-date b{display:block;font-size:22px}.xp-who{margin:0 4px 10px;font-size:14px;opacity:.85}' +
    '.xp-next{margin:0 0 16px}.xp-next #xp-nextc{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;width:100%;margin:0;padding:12px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.1);color:#fff;text-align:left;font:inherit;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px)}.xp-next small{color:rgba(255,255,255,.75)!important}' +
    '.xp-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:22px 8px}' +
    '.xp-app{display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;border:0;background:none;color:#fff;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.xp-app:active .xp-ic{transform:scale(.92);filter:brightness(.85)}' +
    '.xp-ic{width:62px;height:62px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;box-shadow:0 4px 10px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.25);transition:transform .08s}.xp-ic svg{width:34px;height:34px}' +
    '.xp-app b{font:500 11.5px system-ui,-apple-system,sans-serif;line-height:1.15;text-align:center;max-width:80px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 1px 2px rgba(0,0,0,.6)}' +
    '.xp-dock{position:fixed;left:12px;right:12px;bottom:calc(10px + env(safe-area-inset-bottom,0px));display:flex;justify-content:space-around;padding:12px 8px;border-radius:28px;background:rgba(255,255,255,.16);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.14)}' +
    '#xp-bar{position:fixed;top:0;left:0;right:0;z-index:930;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:calc(6px + env(safe-area-inset-top,0px)) 10px 6px;background:var(--surface,#18181B);border-bottom:1px solid var(--line,#2E2E34);color:var(--ink,#EDEDF0)}#xp-bar b{font:700 17px system-ui,-apple-system,sans-serif;flex:1;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.xp-homebtn{width:44px;height:44px;border-radius:12px;border:0;background:rgba(127,127,127,.16);color:inherit;display:flex;align-items:center;justify-content:center}.xp-homebtn svg{width:24px;height:24px}' +
    'body.x-phone:not(.xp-athome) #view{padding-bottom:calc(24px + env(safe-area-inset-bottom,0px))!important}' +
    'body.x-phone #head .x-hc1,body.x-phone #head h1,body.x-phone #head .eyebrow{display:none!important}body.x-phone #head{padding-top:calc(62px + env(safe-area-inset-top,0px))!important;padding-bottom:0!important;margin-bottom:8px!important;min-height:0!important}body.x-phone #head .x-hrow{margin:0!important}' +
    'body.x-phone .card,body.x-phone .panel{border-radius:14px}body.x-phone .tablewrap{overflow-x:auto;-webkit-overflow-scrolling:touch}body.x-phone .grid{grid-template-columns:1fr!important}' +
    'body.x-phone button,body.x-phone .btn,body.x-phone select,body.x-phone input:not([type=checkbox]):not([type=radio]):not([type=range]){min-height:44px}body.x-phone #sync{display:none!important}body.x-phone #vo-fab{bottom:calc(16px + env(safe-area-inset-bottom,0px))!important;transform:scale(.85);transform-origin:bottom right}body.x-phone.xp-athome #vo-fab{bottom:calc(112px + env(safe-area-inset-bottom,0px))!important}' +
    '}';
  document.head.appendChild(st);
  (function start() {
    if (typeof render !== 'function' || typeof ui === 'undefined' || !document.getElementById('view')) return setTimeout(start, 200);
    if (!document.querySelector('#tabs .x-gbtn') && (start.n = (start.n || 0) + 1) < 50) return setTimeout(start, 200);
    var r0 = render; render = function () { var out = r0.apply(this, arguments); setTimeout(function () { try { draw(); } catch (e) {} }, 0); return out; };
    try { MQ.addEventListener ? MQ.addEventListener('change', draw) : MQ.addListener(draw); } catch (e) {}
    draw();
  })();
})();
