/* Vicio BOH: pick the job first (Eric, Dec 9 2026). Loaded last by config.js; kitchen only, iPads and computers (phones
   keep their icon home screen).
   Eric: "the BOH page structure needs to be redone. The menu is very confusing ... I like the idea of having big icons as
   soon as somebody logs into the back of house. Because what are they working on? If they're working on dough, then they
   tap that and it's just focused on dough ... I want them to be able to pick the job as soon as they're on the board."
   - Home: "What are you working on?" with six big buttons, Open, Prep, Dough, Inventory, Cleaning, Close, each with where
     that job stands. A Prep / Service switch at the top. Logs, Recipes and Search under the jobs, then every other page as
     small buttons.
   - Inside a job: the two rows of small icons are gone. One slim bar: Home, the job's name, and Logs, Recipes, Search.
   - Prep is two steps in order: 1 What's low (walk the stations and tap what is low or out), 2 Prep list (everything
     marked, out first; tick each one done). Done checking moves on to step 2. The list no longer needs a par.
   - Close shows only the closing checklist, notes for tomorrow and Close the night.
   - Service opens straight on the service screen, with the same slim bar.
   PREVIEW: this only runs where it has been switched on (open kitchen.html?new=1 once on that device; ?new=0 turns it
   off). Everywhere else the board is unchanged. */
(function () {
  if (window.__bohHome || window.VICIO_BOARD !== 'kitchen') return;
  window.__bohHome = true;
  function isNew() { try { var m = /[?&]new=([01])/.exec(location.search); if (m) { if (m[1] === '1') localStorage.setItem('vicio_boh_new', '1'); else localStorage.removeItem('vicio_boh_new'); } return localStorage.getItem('vicio_boh_new') === '1'; } catch (e) { return false; } }
  if (!isNew()) return;
  var MQ = window.matchMedia ? window.matchMedia('(min-width: 641px)') : { matches: true };
  function es() { try { return typeof lang === 'function' ? lang() === 'es' : ui.lang === 'es'; } catch (e) { return false; } }
  function tt(a, b) { return es() ? b : a; }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var P = {
    open: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.5 12H22M5 5l1.8 1.800M17.2 17.200L19 19M5 19l1.8-1.800M17.2 6.800L19 5"/>',
    prep: '<path d="M4 20l9-9M13 11l6-6c1 3 0 6-2.5 8.500L13 11zM4 20l3 .5.5-3"/>',
    dough: '<circle cx="12" cy="12" r="8"/><path d="M8.5 10.500c1-2 3.5-3 5.5-2"/>',
    inventory: '<path d="M3 8l9-4 9 4-9 4zM3 8v8l9 4 9-4V8M12 12v8"/>',
    cleaning: '<path d="M9 3l1.5 4.500L15 9l-4.5 1.500L9 15l-1.500-4.500L3 9l4.500-1.500zM17.5 13l.9 2.600 2.600.900-2.600.900-.900 2.600-.900-2.600-2.600-.900 2.600-.900z"/>',
    close: '<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>',
    logs: '<path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7"/>',
    recipes: '<path d="M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zM5 18a2 2 0 0 1 2-2h12M9 7h6M9 11h4"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    home: '<path d="M4 11l8-7 8 7v9h-5v-6h-6v6H4z"/>',
    service: '<path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9.500V12M10 9.500h4"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || P.open) + '</svg>'; }
  var JOBS = [['open', 'Open', 'Abrir', '#F59E0B'], ['prep', 'Prep', 'Prep', '#16A34A'], ['dough', 'Dough', 'Masa', '#D9A441'], ['inventory', 'Inventory', 'Inventario', '#F97316'], ['cleaning', 'Cleaning', 'Limpieza', '#14B8A6'], ['close', 'Close', 'Cerrar', '#6366F1']];
  var IN_JOBS = ['today', 'prep', 'inventory', 'dough', 'cleaning', 'logs', 'recipes'];
  var job = '', step = 1;
  try { job = sessionStorage.getItem('vicio_bh_job') || ''; } catch (e) {}
  function keep() { window.__bhJob = job; try { sessionStorage.setItem('vicio_bh_job', job); } catch (e) {} }
  function today() { return iso(new Date()); }
  function pday() { return (S.prep && S.prep[today()]) || {}; }
  function marks() { var low = pday().low || {}, out = [], lo = []; try { kGroups().forEach(function (g) { g[1].forEach(function (x) { var s = low[x[0]]; if (s === 'out') out.push({ id: x[0], name: x[1], sec: g[0] }); else if (s === 'low') lo.push({ id: x[0], name: x[1], sec: g[0] }); }); }); } catch (e) {} return { out: out, low: lo }; }
  function listN(pre, list) { var d = (S.shift && S.shift.done) || {}, n = 0; list.forEach(function (x, i) { if (d[pre + i]) n++; }); return n + ' ' + tt('of', 'de') + ' ' + list.length + ' ' + tt('done', 'listo'); }
  function status(id) {
    try {
      if (id === 'open') return listN('ol_', OPENLIST);
      if (id === 'close') return listN('cl_', CLOSELIST);
      if (id === 'prep') { var m = marks(), dn = pday().done || {}, all = m.out.concat(m.low), d = all.filter(function (x) { return dn[x.id]; }).length;
        if (all.length) return m.out.length + ' ' + tt('out', 'agotado') + ', ' + m.low.length + ' ' + tt('low', 'bajo') + ' · ' + d + ' ' + tt('of', 'de') + ' ' + all.length + ' ' + tt('done', 'listo');
        return pday().check ? tt('Checked, nothing low', 'Revisado, nada bajo') : tt('Stations not checked yet', 'Estaciones sin revisar'); }
      if (id === 'dough') return tt('Batches and the dough schedule', 'Tandas y horario de masa');
      if (id === 'inventory') return tt('Counts and the Céntrico order', 'Conteos y pedido a Céntrico');
      if (id === 'cleaning') return new Date().toLocaleDateString(es() ? 'es-MX' : 'en-US', { weekday: 'long' });
    } catch (e) {}
    return '';
  }
  function setStep(n) { step = n; if (n === 1) { ui.tab = 'inventory'; ui.kinvTab = 'prep'; ui.kprepEdit = false; } else ui.tab = 'prep'; ui.prepDate = today(); }
  function go(j) {
    job = j; keep();
    try {
      if (j === 'service') { ui.tab = 'today'; setMode('service'); }
      else if (j === 'logs' || j === 'recipes') { ui.tab = j; }
      else {
        setMode(j === 'open' ? 'open' : 'prep');
        if (j === 'open' || j === 'close') ui.tab = 'today';
        else if (j === 'dough') ui.tab = 'dough';
        else if (j === 'prep') setStep(pday().check ? 2 : 1);
        else if (j === 'inventory') { ui.tab = 'inventory'; if (ui.kinvTab !== 'centrico') ui.kinvTab = 'whole'; }
        else if (j === 'cleaning') ui.tab = 'cleaning';
        else if (j.indexOf('page:') === 0) ui.tab = j.slice(5);
      }
      try { localStorage.setItem('vicio_tab', ui.tab); } catch (x) {}
    } catch (e) {}
    render(); window.scrollTo(0, 0);
  }
  function title() {
    if (job === 'service') return tt('Service', 'Servicio');
    if (job === 'logs') return tt('Logs', 'Registros'); if (job === 'recipes') return tt('Recipes', 'Recetas');
    var j = JOBS.filter(function (x) { return x[0] === job; })[0]; if (j) return tt(j[1], j[2]);
    if (job.indexOf('page:') === 0) { var t = (typeof TABS !== 'undefined' ? TABS : []).filter(function (x) { return x[0] === job.slice(5); })[0]; return t ? (typeof tr === 'function' ? tr(t[1]) : t[1]) : ''; }
    return '';
  }
  /* ---- Prep list, step 2: everything marked on the walk, out first. No par needed. ---- */
  function prepList() {
    var m = marks(), dn = pday().done || {}, all = m.out.concat(m.low), d = all.filter(function (x) { return dn[x.id]; }).length, chk = pday().check;
    var row = function (x) { var r = null; try { r = recipeOf(x.id); } catch (e) {} return '<li><label><input type="checkbox" data-pdone="' + esc(x.id) + '" data-pdate="' + today() + '"' + (dn[x.id] ? ' checked' : '') + '><span><b>' + esc(x.name) + '</b> <small class="bh-sec">' + esc(x.sec) + '</small></span></label>' + (r ? '<button type="button" class="btn x" data-act="recipe" data-id="' + esc(r) + '">' + tt('Recipe', 'Receta') + '</button>' : '') + '</li>'; };
    var sec = function (name, cls, list) { return list.length ? '<section class="card' + (cls ? ' edge' : '') + '"><div class="cardhead"><h3>' + name + '</h3><span class="count">' + list.filter(function (x) { return dn[x.id]; }).length + ' ' + tt('of', 'de') + ' ' + list.length + '</span></div><ul class="checks plist">' + list.map(row).join('') + '</ul></section>' : ''; };
    if (!all.length) return '<section class="card edge"><h3>' + (chk ? tt('Nothing to prep', 'Nada que preparar') : tt('Walk the stations first', 'Primero revisa las estaciones')) + '</h3><p>' + (chk ? tt('Nothing was marked low or out on the walk.', 'No se marcó nada bajo o agotado.') : tt('Tap what is low or out at each station. The prep list builds itself from that.', 'Toca lo que está bajo o agotado en cada estación. La lista se arma sola.')) + '</p><div><button type="button" class="btn primary" data-bhstep="1">' + tt('Go to What’s low', 'Ir a Qué falta') + '</button></div></section>';
    return (typeof progress === 'function' ? progress(Math.round(100 * d / all.length)) : '') + '<p class="status">' + d + ' ' + tt('of', 'de') + ' ' + all.length + ' ' + tt('done', 'listo') + (chk ? ' · ' + tt('stations checked by ', 'estaciones revisadas por ') + esc(chk.by || '') : '') + '</p>' +
      sec(tt('Out: do these first', 'Agotado: primero estos'), true, m.out) + sec(tt('Low', 'Bajo'), false, m.low) +
      (d === all.length ? '<section class="card"><h3>' + tt('Prep is done', 'Prep terminado') + '</h3><div><button type="button" class="btn primary" data-bhhome>' + tt('Back to Home', 'Volver al inicio') + '</button></div></section>' : '');
  }
  /* ---- the slim bar inside a job ---- */
  function bar() {
    var b = document.getElementById('bh-bar'), app = document.querySelector('.app'); if (!app) return;
    var steps = job === 'prep' ? '<span class="bh-steps" role="tablist">' + [[1, tt('1  What’s low', '1  Qué falta')], [2, tt('2  Prep list', '2  Lista de prep')]].map(function (s) { var on = (s[0] === 1 && ui.tab === 'inventory') || (s[0] === 2 && ui.tab === 'prep'); return '<button type="button" role="tab" aria-selected="' + on + '" data-bhstep="' + s[0] + '">' + s[1] + '</button>'; }).join('') + '</span>' : '';
    var q = function (k, n) { return '<button type="button" class="bh-q' + (job === k ? ' on' : '') + '" data-bhgo="' + k + '">' + ico(k) + '<span>' + n + '</span></button>'; };
    var h = '<button type="button" class="bh-homebtn" data-bhhome>' + ico('home') + '<span>' + tt('Home', 'Inicio') + '</span></button><b class="bh-title">' + esc(title()) + '</b>' + steps + '<span class="bh-sp"></span>' + q('logs', tt('Logs', 'Registros')) + q('recipes', tt('Recipes', 'Recetas')) + '<button type="button" class="bh-q" data-bhsearch>' + ico('search') + '<span>' + tt('Search', 'Buscar') + '</span></button>' +
      /* Dec 10 2026, Eric: "I clicked BOH Open and don't have a way to select English". The language switch is on this bar in every job. */
      '<button type="button" class="bh-q bh-lang2" data-act="lang" aria-label="' + (es() ? 'Switch to English' : 'Cambiar a español') + '">' + (es() ? 'English' : 'Español') + '</button>';
    if (!b) { b = document.createElement('div'); b.id = 'bh-bar'; app.insertBefore(b, app.firstChild); }
    if (b._h !== h) { b._h = h; b.innerHTML = h; }
  }
  /* ---- home ---- */
  function home() {
    var h = document.getElementById('bh-home'), d = new Date(), svc = ui.mode === 'service', m = marks();
    var tabs = (typeof TABS !== 'undefined' ? TABS : []), ed = false; try { ed = isEditor(); } catch (e) {}
    var more = []; try { GROUPS.forEach(function (g) { if (g[0] === 'Admin' && !ed) return; g[1].forEach(function (id) { if (IN_JOBS.indexOf(id) < 0) more.push(id); }); }); } catch (e) {}
    var html = '<div class="bh-wrap"><div class="bh-top"><div><small>' + tt('Kitchen', 'Cocina') + '</small><h1>Vicio</h1></div><div class="bh-date">' + d.toLocaleDateString(es() ? 'es-MX' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric' }) + '</div>' +
      '<div class="bh-mode" role="group" aria-label="Mode"><button type="button" aria-pressed="' + !svc + '" data-bhmode="prep">Prep</button><button type="button" aria-pressed="' + svc + '" data-bhmode="service">' + tt('Service', 'Servicio') + '</button></div>' +
      '<button type="button" class="bh-lang" data-act="lang">' + (es() ? 'English' : 'Español') + '</button></div>' +
      '<h2 class="bh-ask">' + tt('What are you working on?', '¿En qué estás trabajando?') + '</h2><div class="bh-grid">' +
      JOBS.map(function (j) { var warn = j[0] === 'prep' && m.out.length; return '<button type="button" class="bh-tile' + (warn ? ' warn' : '') + '" data-bhgo="' + j[0] + '"><span class="bh-ic" style="background:' + j[3] + '">' + ico(j[0]) + '</span><b>' + tt(j[1], j[2]) + '</b><small>' + esc(status(j[0])) + '</small></button>'; }).join('') + '</div>' +
      '<div class="bh-row">' + [['logs', tt('Logs', 'Registros')], ['recipes', tt('Recipes', 'Recetas')]].map(function (x) { return '<button type="button" class="bh-mid" data-bhgo="' + x[0] + '">' + ico(x[0]) + '<span>' + x[1] + '</span></button>'; }).join('') + '<button type="button" class="bh-mid" data-bhsearch>' + ico('search') + '<span>' + tt('Search', 'Buscar') + '</span></button></div>' +
      (more.length ? '<p class="bh-morel">' + tt('More pages', 'Más páginas') + '</p><div class="bh-more">' + more.map(function (id) { var t = tabs.filter(function (x) { return x[0] === id; })[0]; return t ? '<button type="button" data-bhgo="page:' + id + '">' + esc(typeof tr === 'function' ? tr(t[1]) : t[1]) + '</button>' : ''; }).join('') + '</div>' : '') + '</div>';
    if (!h) { h = document.createElement('div'); h.id = 'bh-home'; document.body.appendChild(h); }
    if (h._h !== html) { h._h = html; h.innerHTML = html; }
  }
  /* Close: only the closing cards of the Today page. */
  var CLOSE_OK = /closing checklist|close the night|notes for tomorrow|lista de cierre|cerrar la noche|notas para ma/i;
  function closeFilter() {
    var on = job === 'close' && ui.tab === 'today';
    Array.prototype.forEach.call(document.querySelectorAll('#view section, #view details.card, #view div.card'), function (c) {
      if (c.parentElement && c.parentElement.closest('section, .card')) return;
      var h = c.querySelector('h3'), keepIt = !on || c.classList.contains('x-signin') || (h && CLOSE_OK.test(h.textContent));
      c.classList.toggle('bh-hide', !keepIt);
    });
  }
  function draw() {
    var act = !!MQ.matches; document.body.classList.toggle('bh', act);
    var h = document.getElementById('bh-home'), b = document.getElementById('bh-bar');
    if (!act) { if (h) h.remove(); if (b) b.remove(); document.body.classList.remove('bh-athome'); window.__bhJob = ''; return; }
    /* the clock moved the board into or out of Service */
    if (ui.mode === 'service' && job && job !== 'service' && job !== 'logs' && job !== 'recipes') { job = 'service'; keep(); }
    if (ui.mode !== 'service' && job === 'service') { job = ''; keep(); }
    window.__bhJob = job;
    document.body.classList.toggle('bh-athome', !job);
    if (!job) { if (b) b.remove(); home(); } else { if (h) h.remove(); bar(); closeFilter(); }
  }
  document.addEventListener('click', function (e) {
    if (!MQ.matches) return;
    var t = e.target.closest && e.target.closest('[data-bhgo],[data-bhhome],[data-bhstep],[data-bhmode],[data-bhsearch]');
    if (!t) {
      /* Done checking on the walk moves on to the prep list */
      if (job === 'prep' && e.target.closest && e.target.closest('[data-klowdone]')) setTimeout(function () { if (pday().check && ui.tab === 'inventory') { setStep(2); render(); window.scrollTo(0, 0); } }, 250);
      return;
    }
    e.preventDefault(); e.stopPropagation(); var d = t.dataset;
    if (t.hasAttribute('data-bhhome')) { job = ''; keep(); draw(); window.scrollTo(0, 0); return; }
    if (t.hasAttribute('data-bhsearch')) { var s = document.querySelector('[data-xsearch]'); if (s) s.click(); return; }
    if (d.bhstep) { setStep(+d.bhstep); render(); window.scrollTo(0, 0); return; }
    if (d.bhmode) { if (d.bhmode === 'service') go('service'); else { try { setMode('prep'); } catch (x) {} render(); } return; }
    if (d.bhgo) go(d.bhgo);
  }, true);
  var st = document.createElement('style');
  st.textContent = '@media (min-width:641px){' +
    'body.bh #rail,body.bh #x-subnav,body.bh #adminbar,body.bh #focusbar,body.bh .modesw{display:none!important}' +
    'body.bh .app{display:block!important}body.bh.bh-athome .app{visibility:hidden}' +
    '#bh-bar{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:10px;padding:8px 16px;background:var(--surface,#fff);border-bottom:1px solid var(--line,#D8D2CA);color:var(--ink,#111)}' +
    '.bh-homebtn,.bh-q{display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 16px;border-radius:14px;border:1px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,#111);font:700 16px system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '.bh-homebtn{background:var(--cherry,#8B1E1E);border-color:var(--cherry,#8B1E1E);color:#fff}.bh-homebtn svg,.bh-q svg{width:24px;height:24px}.bh-q.on{background:var(--cherry-soft,rgba(139,30,30,.12));border-color:var(--cherry,#8B1E1E);color:var(--cherry,#8B1E1E)}' +
    '.bh-title{font:800 22px system-ui,-apple-system,sans-serif;text-transform:uppercase;letter-spacing:.02em;margin:0 6px}.bh-sp{flex:1}' +
    '.bh-steps{display:inline-flex;gap:4px;padding:4px;border-radius:14px;border:1px solid var(--line,#D8D2CA);background:var(--bg,#F5F3EF)}.bh-steps button{min-height:44px;padding:0 18px;border-radius:10px;border:0;background:none;color:var(--muted,#6B6B6B);font:700 16px system-ui,-apple-system,sans-serif;cursor:pointer;white-space:pre}.bh-steps button[aria-selected=true]{background:var(--cherry,#8B1E1E);color:#fff}' +
    'body.vo-sbar-on #bh-home{top:60px}body.bh #head h1,body.bh #head .eyebrow{display:none!important}#bh-home{position:fixed;inset:0;z-index:18;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg,#F5F3EF);color:var(--ink,#111)}' +
    '.bh-wrap{max-width:1100px;margin:0 auto;padding:calc(22px + env(safe-area-inset-top,0px)) 24px 120px}' +
    '.bh-top{display:flex;align-items:center;gap:16px;margin-bottom:18px}.bh-top small{font:700 12px system-ui,-apple-system,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--muted,#6B6B6B)}.bh-top h1{margin:0;font-size:40px;line-height:1}.bh-date{flex:1;font:600 18px system-ui,-apple-system,sans-serif;color:var(--muted,#6B6B6B)}' +
    '.bh-mode{display:inline-flex;padding:4px;border-radius:14px;border:1px solid var(--line,#D8D2CA);background:var(--surface,#fff)}.bh-mode button{min-height:48px;padding:0 22px;border-radius:10px;border:0;background:none;color:var(--muted,#6B6B6B);font:700 17px system-ui,-apple-system,sans-serif;cursor:pointer}.bh-mode button[aria-pressed=true]{background:var(--ink,#111);color:var(--surface,#fff)}' +
    '.bh-lang{min-height:48px;padding:0 16px;border-radius:12px;border:1px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,#111);font:700 15px system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '.bh-ask{font-size:26px;margin:6px 0 14px}' +
    '.bh-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}' +
    '.bh-tile{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:190px;padding:18px 12px;border-radius:22px;border:2px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,#111);font:inherit;cursor:pointer;text-align:center;-webkit-tap-highlight-color:transparent}.bh-tile:active{transform:scale(.98)}' +
    '.bh-tile.warn{border-color:#E5484D;background:rgba(229,72,77,.08)}.bh-ic{width:84px;height:84px;border-radius:22px;display:flex;align-items:center;justify-content:center;color:#fff}.bh-ic svg{width:48px;height:48px}.bh-tile b{font:800 26px system-ui,-apple-system,sans-serif}.bh-tile small{font:600 15px system-ui,-apple-system,sans-serif;color:var(--muted,#6B6B6B);min-height:18px}.bh-tile.warn small{color:#C62828}' +
    '.bh-row{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:16px}.bh-mid{display:flex;align-items:center;justify-content:center;gap:10px;min-height:68px;border-radius:18px;border:1px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,#111);font:700 19px system-ui,-apple-system,sans-serif;cursor:pointer}.bh-mid svg{width:28px;height:28px}' +
    '.bh-morel{margin:22px 0 8px;font:700 12px system-ui,-apple-system,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#6B6B6B)}.bh-more{display:flex;flex-wrap:wrap;gap:8px}.bh-more button{min-height:46px;padding:0 16px;border-radius:12px;border:1px solid var(--line,#D8D2CA);background:var(--surface,#fff);color:var(--ink,#111);font:600 15px system-ui,-apple-system,sans-serif;cursor:pointer}' +
    '.bh-hide{display:none!important}.bh-sec{font-weight:500;color:var(--muted,#6B6B6B);margin-left:6px}' +
    '}';
  document.head.appendChild(st);
  (function start() {
    if (typeof render !== 'function' || typeof ui === 'undefined' || typeof VIEWS === 'undefined' || !document.getElementById('view') || typeof kGroups !== 'function') return setTimeout(start, 200);
    if (!document.querySelector('#tabs button') && (start.n = (start.n || 0) + 1) < 40) return setTimeout(start, 200);
    /* a new session starts on Home; Service hours start on the service screen */
    if (!job && ui.mode === 'service') job = 'service';
    keep();
    var p0 = VIEWS.prep; VIEWS.prep = function () { return MQ.matches && job === 'prep' ? prepList() : p0.apply(this, arguments); };
    var r0 = render; render = function () { var out = r0.apply(this, arguments); try { draw(); } catch (e) {} return out; };
    try { MQ.addEventListener ? MQ.addEventListener('change', function () { render(); }) : MQ.addListener(function () { render(); }); } catch (e) {}
    setInterval(function () { try { if (!document.hidden) draw(); } catch (e) {} }, 2000);
    render();
  })();
})();
