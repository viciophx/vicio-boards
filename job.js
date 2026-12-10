/* Vicio FOH: pick your job, see only your job (Eric, Dec 1 2026). Loaded last by config.js; FOH only.
   Eric: "I want them to pick their job and it only displays what they need for their job. I don't want Host / Busser on the
   same page as Bartender anymore."
   - The first time the board is opened on a service day, it asks "What's your job tonight?": Host / Busser, Bartender,
     Expo, or Manager (sees everything). The choice is kept on that iPad or phone for the night
     (localStorage vicio_job = { d: <service date>, job }).
   - Everything that reads the checklists then only sees that job's lists: the Today and Checklists pages, the progress
     bars and percentages, the "what's next" bar, the late banner, due badges and search. A bartender never sees a Host /
     Busser list and the other way round. Manager sees all of it as before. The night report still covers every job, and
     a solo night (one person running everything) shows every list.
   - Each job opens on its own screen: Host / Busser on the Host screen, Bartender on the Bartender screen, Expo on the
     Expo screen. The pills and phone icons for the other jobs are hidden, and so is the Host / Bartender switch on
     Checklists.
   - A chip beside the name chip shows the job and switches it. On Colette's Board the boards open as Manager. */
(function () {
  if (window.__vicioJobs || window.VICIO_BOARD !== 'foh') return;
  window.__vicioJobs = true;
  var IN_COLETTE = false; try { IN_COLETTE = !!(window.parent && window.parent !== window); } catch (e) { IN_COLETTE = true; }
  var JOBS = [['host', 'Host / Busser', 'service', '#8B5CF6', '<path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9.5V12M10 9.5h4"/>'],
    ['bar', 'Bartender', 'bar', '#D9A441', '<path d="M9.5 3h5l-.5 3h-4zM8 6h8l-1.2 14a1 1 0 0 1-1 1h-3.6a1 1 0 0 1-1-1zM8.4 10.5h7.2"/>'],
    ['expo', 'Expo', 'expo', '#F97316', '<path d="M7 3h10v18l-2.5-1.5L12 21l-2.5-1.5L7 21zM10 8h4M10 12h4"/>'],
    ['mgr', 'Manager', 'lists', '#475569', '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.400 7 6"/>']];
  var BYPASS = 0;
  function day() { try { return svcDate(); } catch (e) { return ''; } }
  function solo() { try { return localStorage.getItem('vicio_solo') === day(); } catch (e) { return false; } }
  function stored() { try { var o = JSON.parse(localStorage.getItem('vicio_job') || 'null'); return o && o.d === day() ? o.job : null; } catch (e) { return null; } }
  function job() { return IN_COLETTE ? 'mgr' : stored(); }
  function eff() { var j = job(); return !j || solo() ? 'mgr' : j; }
  function info(j) { return JOBS.filter(function (x) { return x[0] === j; })[0]; }
  function allowed(key) { var j = eff(); return j === 'mgr' || BYPASS > 0 || String(key).indexOf(j + '_') === 0 || !/^(host|bar|expo)_/.test(key); }
  function ask() {
    var el = document.getElementById('x-job'); if (el) el.remove();
    document.body.insertAdjacentHTML('beforeend', '<div id="x-job" role="dialog" aria-modal="true" aria-label="What is your job tonight?"><div class="xj-card"><h2>What’s your job tonight?</h2><p>You’ll only see what your job needs. You can switch any time.</p><div class="xj-grid">' +
      JOBS.map(function (j) { return '<button type="button" data-xjob="' + j[0] + '"><span style="background:' + j[3] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + j[4] + '</svg></span><b>' + j[1] + '</b>' + (j[0] === 'mgr' ? '<small>Sees everything</small>' : '') + '</button>'; }).join('') + '</div></div></div>');
  }
  function choose(j) {
    try { localStorage.setItem('vicio_job', JSON.stringify({ d: day(), job: j })); } catch (e) {}
    var i = info(j), el = document.getElementById('x-job'); if (el) el.remove();
    try { if (j === 'host' || j === 'bar') { ui.role = j; localStorage.setItem('vicio_foh_role', j); } } catch (e) {}
    try { ui.tab = 'today'; setMode(i[2]); } catch (e) {}
    render(); window.scrollTo(0, 0);
    try { if (typeof whoName === 'function' && !whoName()) { var c = document.querySelector('[data-nfwho]'); if (c) setTimeout(function () { c.click(); }, 150); } } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-xjob],[data-xjobask],#rail .brand,.top .brand'); if (!b) return;
    /* Dec 10 2026, Eric: "when I click logo take me back to who's working what station screen". The Vicio logo opens the
       job picker (the Switch chip went away with the solo and sign-in chips). */
    if (b.classList.contains('brand')) { if (IN_COLETTE) return; e.preventDefault(); e.stopPropagation(); ask(); return; }
    e.preventDefault(); e.stopPropagation();
    if (b.hasAttribute('data-xjobask')) ask(); else choose(b.dataset.xjob);
  }, true);
  function chip() {
    var bar = document.querySelector('#x-night .x-nfbar'); if (!bar || bar.querySelector('[data-xjobask]') || IN_COLETTE) return;
    var i = info(job());
    bar.insertAdjacentHTML('afterbegin', '<button type="button" class="x-chip' + (i ? '' : ' need') + '" data-xjobask>' + (i ? 'Job: <b>' + i[1] + '</b> · Switch' : 'Pick your job') + '</button>');
  }
  function enforce() {
    var j = eff(), raw = job();
    document.body.dataset.job = j;
    if (raw && raw !== 'mgr' && !solo()) {
      var want = info(raw)[2];
      try { if (ui.tab === 'today' && ui.mode !== want && ui.mode !== 'train') { setMode(want); return true; } } catch (e) {}
      try { if ((raw === 'host' || raw === 'bar') && ui.role !== raw) { ui.role = raw; return ui.tab === 'lists'; } } catch (e) {}
    }
    return false;
  }
  var st = document.createElement('style'), H = ['host', 'bar', 'expo'], css = '';
  H.forEach(function (j) {
    H.filter(function (o) { return o !== j; }).forEach(function (o) {
      css += 'body[data-job="' + j + '"] details[data-fold^="' + o + '_"],body[data-job="' + j + '"] section[data-fold^="' + o + '_"]{display:none!important}';
    });
  });
  var MODE = { host: 'service', bar: 'bar', expo: 'expo' };
  H.forEach(function (j) {
    ['lists', 'service', 'bar', 'expo'].filter(function (m) { return m !== MODE[j]; }).forEach(function (m) {
      css += 'body[data-job="' + j + '"] #x-subnav [data-xmode][data-v="' + m + '"],body[data-job="' + j + '"] #head .modesw .seg2 [data-v="' + m + '"]{display:none!important}';
    });
    css += 'body[data-job="' + j + '"] #xp-home [data-xpgo^="mode:"]{display:none!important}body[data-job="' + j + '"] .x-jobhide{display:none!important}';
  });
  css += 'body[data-job="expo"] #x-subnav [data-tab="lists"],body[data-job="expo"] #xp-home [data-xpgo="tab:lists"]{display:none!important}' +
    '#rail .brand,.top .brand{cursor:pointer}#x-job{position:fixed;inset:0;z-index:1003;background:rgba(0,0,0,.86);display:flex;align-items:center;justify-content:center;padding:16px}.xj-card{width:min(560px,100%);background:var(--surface,#18181B);color:var(--ink,#EDEDF0);border:1px solid var(--line,#2E2E34);border-radius:22px;padding:22px}.xj-card h2{margin:0 0 4px;font-size:26px}.xj-card p{margin:0 0 16px;color:var(--muted,#A1A1AA)}' +
    '.xj-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.xj-grid button{display:flex;flex-direction:column;align-items:center;gap:8px;min-height:140px;padding:16px 8px;border-radius:18px;border:1px solid var(--line,#2E2E34);background:var(--bg,#000);color:inherit;font:inherit;cursor:pointer}' +
    '.xj-grid span{width:66px;height:66px;border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff}.xj-grid svg{width:36px;height:36px}.xj-grid b{font-size:18px}.xj-grid small{color:var(--muted,#A1A1AA);font-size:12px}';
  st.textContent = css; document.head.appendChild(st);
  function hideRoleSwitch() {
    Array.prototype.forEach.call(document.querySelectorAll('#view .chips'), function (c) { c.classList.toggle('x-jobhide', !!c.querySelector('[data-act="role"]')); });
  }
  (function start() {
    if (typeof render !== 'function' || typeof ui === 'undefined' || typeof sections !== 'function' || !document.getElementById('view')) return setTimeout(start, 200);
    if (!document.querySelector('#tabs .x-gbtn') && (start.n = (start.n || 0) + 1) < 60) return setTimeout(start, 200);
    /* Other add-ons wrap sections() too (the AM shift lists add items on top); keep this filter outermost. */
    function wrapSections() { if (sections.__job) return; var s0 = sections; sections = function (key) { return allowed(key) ? s0.apply(this, arguments) : []; }; sections.__job = true; }
    wrapSections();
    if (typeof nightFacts === 'function') { var n0 = nightFacts; nightFacts = function () { BYPASS++; try { return n0.apply(this, arguments); } finally { BYPASS--; } }; }
    var r0 = render, busy = false;
    render = function () {
      try { wrapSections(); } catch (e) {}
      if (!busy) { busy = true; try { enforce(); } catch (e) {} busy = false; }
      var out = r0.apply(this, arguments);
      try { hideRoleSwitch(); chip(); } catch (e) {}
      return out;
    };
    render();
    if (!IN_COLETTE && !stored() && (function () { try { return typeof OPEN !== 'undefined' ? !!OPEN[new Date(day() + 'T12:00:00').getDay()] : true; } catch (e) { return true; } })()) ask();
  })();
})();
