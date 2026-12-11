/* Bar Bible on the Beverage Director's Menu page (Dec 11 2026, Eric: "on the menu and specs page under beverage director
   a button to the right of add a drink that says bar Bible and shows all of our recipes based on what's entered on
   this page"). Read-only: every drink's spec as entered on the Menu page (foh_config/specs), in the page's order:
   build, glass, ice, method, rim, garnish and notes. Search, jump to a section, and Print (one clean sheet set).
   Drinks taken off the menu come last under "Off the menu". Loaded by bev-4.js. */
!function () {
  var B = window.__vbev; if (!B || window.__barbible) return; window.__barbible = true;
  var GROUPS = ['Clásicos', 'Más Mexicano', 'Specialties', 'House shots', 'Mocktails'];
  var open = false, q = '', last = '';
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fold(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function drinks() {
    if (typeof B.specs === 'function') try { return B.specs(); } catch (e) {}
    var d = B.cache['foh_config/specs'], it = (d && d.items) || {};
    return Object.keys(it).filter(function (k) { return it[k] && it[k].name; }).map(function (k) { return Object.assign({ id: k }, it[k]); }).sort(function (a, b) {
      var x = GROUPS.indexOf(a.group), y = GROUPS.indexOf(b.group); x = x < 0 ? 99 : x; y = y < 0 ? 99 : y;
      return x - y || (a.order == null ? 999 : a.order) - (b.order == null ? 999 : b.order) || String(a.name).localeCompare(b.name); });
  }
  function hasSpec(d) { return (d.build || []).some(function (l) { return String(l[1] || l[0] || '').trim(); }); }
  function card(d) {
    var build = (d.build || []).filter(function (l) { return String(l[0] || '').trim() || String(l[1] || '').trim(); });
    var facts = [['Glass', d.glass], ['Ice', d.ice], ['Method', d.method], ['Rim', d.rim], ['Garnish', d.garnish]].filter(function (f) { return String(f[1] || '').trim(); });
    return '<article class="bb-card" id="bb-' + esc(d.id) + '"><header><h3>' + esc(d.name) + '</h3>' + (d.price ? '<span class="bb-price">' + esc(d.price) + '</span>' : '') + '</header>' +
      (d.menu ? '<p class="bb-menu">' + esc(d.menu) + '</p>' : '') +
      (build.length ? '<table class="bb-build"><tbody>' + build.map(function (l) { return '<tr><td>' + esc(l[0] || '') + '</td><td>' + esc(l[1] || '') + '</td></tr>'; }).join('') + '</tbody></table>'
        : '<p class="bb-miss">Spec not written yet. Add it on the Menu page.</p>') +
      (facts.length ? '<dl class="bb-facts">' + facts.map(function (f) { return '<dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd>'; }).join('') + '</dl>' : '') +
      ((d.notes || []).length ? '<ul class="bb-notes">' + d.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '') + '</article>';
  }
  function body() {
    var all = drinks(), f = fold(q).trim(), on = all.filter(function (d) { return !d.off; }), off = all.filter(function (d) { return d.off; });
    function hit(d) { if (!f) return true; return fold([d.name, d.group, d.menu, d.glass, d.garnish, d.rim, (d.build || []).map(function (l) { return l.join(' '); }).join(' ')].join(' ')).indexOf(f) >= 0; }
    var secs = []; on.forEach(function (d) { var g = d.group || 'Other', s = secs.filter(function (x) { return x.g === g; })[0]; if (!s) { s = { g: g, items: [] }; secs.push(s); } s.items.push(d); });
    if (off.length) secs.push({ g: 'Off the menu', items: off, off: true });
    var n = 0, html = secs.map(function (s) { var it = s.items.filter(hit); n += it.length; if (!it.length) return '';
      return '<section class="bb-sec' + (s.off ? ' bb-offsec' : '') + '" id="bbs-' + esc(fold(s.g).replace(/[^a-z0-9]+/g, '_')) + '"><h2>' + esc(s.g) + ' <small>' + it.length + '</small></h2><div class="bb-grid">' + it.map(card).join('') + '</div></section>'; }).join('');
    var missing = on.filter(function (d) { return !hasSpec(d); }).length;
    return { n: n, total: on.length, off: off.length, missing: missing, secs: secs, html: html || '<p class="bb-empty">' + (all.length ? 'No drink matches “' + esc(q) + '”.' : 'No drinks on the Menu page yet. Add one with + Add a drink.') + '</p>' };
  }
  function draw() {
    var el = document.getElementById('bb'); if (!open) { if (el) el.remove(); document.body.classList.remove('bb-on'); return; }
    var b = body(), key = JSON.stringify([q, B.cache['foh_config/specs'] && B.cache['foh_config/specs'].at, b.n]);
    if (!el) { el = document.createElement('div'); el.id = 'bb'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Bar Bible'); document.body.appendChild(el);
      el.innerHTML = '<div class="bb-top"><div class="bb-head"><div><small>Vicio</small><h1>Bar Bible</h1></div><button type="button" class="btn small" data-bbprint>Print</button><button type="button" class="btn icon ghost" data-bbclose aria-label="Close">×</button></div>' +
        '<input type="search" class="bb-q" placeholder="Search drinks, spirits, garnish" aria-label="Search the Bar Bible"><div class="bb-jump"></div></div><div class="bb-sub"></div><div class="bb-body"></div>';
      last = ''; }
    document.body.classList.add('bb-on');
    if (key === last) return; last = key;
    el.querySelector('.bb-sub').innerHTML = b.total + ' drink' + (b.total === 1 ? '' : 's') + ' on the menu' + (b.off ? ' · ' + b.off + ' off the menu' : '') + (b.missing ? ' · <b>' + b.missing + ' still need a spec</b>' : '') + '<span class="bb-print-date"> · Printed ' + new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + '</span>';
    el.querySelector('.bb-jump').innerHTML = q ? '' : b.secs.map(function (s) { return '<button type="button" data-bbjump="bbs-' + esc(fold(s.g).replace(/[^a-z0-9]+/g, '_')) + '">' + esc(s.g) + '</button>'; }).join('');
    el.querySelector('.bb-body').innerHTML = b.html;
  }
  /* The button, to the right of + Add a drink, whenever the Menu page is on screen. */
  function addButton() {
    var nd = document.querySelector('#app [data-act="newdrink"]'); if (!nd || nd.parentNode.querySelector('[data-bbopen]')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.setAttribute('data-bbopen', '');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="margin-right:6px;vertical-align:-3px"><path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16H6.5A1.5 1.5 0 0 0 5 20.5zM5 20.5A1.5 1.5 0 0 0 6.5 22H19M9 7h6"/></svg>Bar Bible';
    nd.insertAdjacentElement('afterend', b);
    var row = nd.parentNode; if (getComputedStyle(row).display !== 'flex') { row.style.display = 'flex'; row.style.gap = '8px'; row.style.flexWrap = 'wrap'; }
  }
  new MutationObserver(addButton).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
  addButton();
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-bbopen],[data-bbclose],[data-bbprint],[data-bbjump]'); if (!t) return;
    e.preventDefault(); e.stopPropagation();
    if (t.hasAttribute('data-bbopen')) { open = true; q = ''; draw(); var s = document.querySelector('#bb .bb-q'); if (s) s.value = ''; document.getElementById('bb').scrollTop = 0; try { history.pushState({ bb: 1 }, ''); } catch (x) {} return; }
    if (t.hasAttribute('data-bbclose')) { close(); return; }
    if (t.hasAttribute('data-bbprint')) { window.print(); return; }
    var sec = document.getElementById(t.dataset.bbjump), box = document.getElementById('bb'); if (sec && box) box.scrollTo({ top: sec.offsetTop - box.querySelector('.bb-top').offsetHeight - 6, behavior: 'smooth' });
  }, true);
  function close() { if (!open) return; open = false; draw(); }
  document.addEventListener('input', function (e) { if (e.target.classList && e.target.classList.contains('bb-q')) { q = e.target.value; draw(); } });
  document.addEventListener('keydown', function (e) { if (open && e.key === 'Escape') { close(); } });
  window.addEventListener('popstate', function () { if (open) close(); });
  setInterval(function () { if (open && !document.hidden) draw(); }, 4000);
  var st = document.createElement('style');
  st.textContent =
    'body.bb-on{overflow:hidden}#bb{position:fixed;inset:0;z-index:60;background:var(--bg);color:var(--ink);overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}' +
    '.bb-top{position:sticky;top:0;z-index:2;background:var(--bg);padding:calc(10px + env(safe-area-inset-top,0px)) 14px 8px;border-bottom:1px solid var(--line);max-width:980px;margin:0 auto}' +
    '.bb-head{display:flex;align-items:center;gap:8px}.bb-head>div{flex:1}.bb-head small{display:block;font-size:11px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:var(--cherry,#8B1E1E)}.bb-head h1{margin:0;font-size:26px;line-height:1.1}' +
    '.bb-head .btn.icon{font-size:26px;width:44px;height:44px}.bb-q{width:100%;margin-top:8px;min-height:44px;border:1px solid var(--line);border-radius:12px;padding:0 12px;font-size:16px;background:var(--surface);color:var(--ink)}' +
    '.bb-jump{display:flex;gap:6px;overflow-x:auto;padding-top:8px;scrollbar-width:none}.bb-jump:empty{display:none}.bb-jump button{flex:none;min-height:36px;padding:0 12px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font-size:14px;font-weight:600}' +
    '.bb-sub{max-width:980px;margin:0 auto;padding:10px 14px 0;font-size:13.5px;color:var(--muted)}.bb-sub b{color:var(--warn,#B45309)}.bb-print-date{display:none}' +
    '.bb-body{max-width:980px;margin:0 auto;padding:4px 14px 60px}.bb-sec h2{font-size:15px;text-transform:uppercase;letter-spacing:.08em;margin:18px 0 8px;color:var(--cherry,#8B1E1E);display:flex;align-items:center;gap:8px}.bb-sec h2 small{font-size:12px;color:var(--muted);letter-spacing:0}' +
    '.bb-offsec h2{color:var(--muted)}.bb-offsec .bb-card{opacity:.75}.bb-grid{display:grid;grid-template-columns:1fr;gap:10px}@media(min-width:700px){.bb-grid{grid-template-columns:1fr 1fr}}' +
    '.bb-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:12px 14px;break-inside:avoid}.bb-card header{display:flex;align-items:baseline;gap:8px}.bb-card h3{margin:0;font-size:19px;flex:1}.bb-price{font-weight:700;color:var(--muted)}' +
    '.bb-menu{margin:2px 0 8px;font-size:13.5px;color:var(--muted);font-style:italic}.bb-build{width:100%;border-collapse:collapse;margin:4px 0 8px;font-size:15px}.bb-build td{padding:5px 0;border-top:1px solid var(--line);vertical-align:top}.bb-build tr:first-child td{border-top:0}.bb-build td:first-child{width:34%;font-weight:700;padding-right:10px;white-space:nowrap}' +
    '.bb-miss{margin:6px 0;font-weight:600;color:var(--warn,#B45309)}.bb-facts{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;margin:0;font-size:14px}.bb-facts dt{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);padding-top:2px}.bb-facts dd{margin:0}' +
    '.bb-notes{margin:8px 0 0;padding-left:18px;font-size:13px;color:var(--muted)}.bb-notes li{margin:2px 0}.bb-empty{padding:30px 0;text-align:center;color:var(--muted)}' +
    '@media print{@page{size:letter;margin:.45in}body.bb-on>*:not(#bb){display:none!important}body.bb-on{overflow:visible;background:#fff}#bb{position:static;overflow:visible;background:#fff;color:#111}' +
    '#bb .bb-q,#bb .bb-jump,#bb [data-bbprint],#bb [data-bbclose]{display:none!important}.bb-top{position:static;border-bottom:2px solid #8B1E1E;padding:0 0 6px;max-width:none}.bb-sub{padding:6px 0 0;max-width:none}.bb-print-date{display:inline}.bb-body{padding:0;max-width:none}' +
    '.bb-grid{grid-template-columns:1fr 1fr;gap:8px}.bb-card{border-color:#bbb;padding:8px 10px;page-break-inside:avoid}.bb-card h3{font-size:15px}.bb-build{font-size:12px}.bb-facts{font-size:11.5px}.bb-notes{font-size:10.5px}.bb-sec h2{margin:12px 0 6px;break-after:avoid}}';
  document.head.appendChild(st);
}();
