/* Navigation that takes less room on the iPads (Dec 5 2026, Eric: "lets work on navigation. it takes up too much space").
   Both boards; style only, nothing moves between pages and every button stays.
   - FOH side menu on a landscape iPad: 220 px wide becomes a 96 px icon column (icon over the word).
   - The top menu bar (kitchen, and FOH in portrait): shorter buttons with the icon beside the word.
   - Page title: smaller, the small label over it is hidden, and on the kitchen the date sits on the same line.
   - The page pills (Today / Host / Expo... and Open / Prep / Service...): one row, shorter, scrolls sideways if needed.
   - The "Next" bar and the gaps between the top and the first card are slimmer.
   Phones keep their own layout (phone.js).
   Also the tighter Online orders box (kitchen cards and the late-order ring). */
(function () {
  var B = window.VICIO_BOARD;
  if (window.__vicioNavTight || (B !== 'foh' && B !== 'kitchen')) return;
  window.__vicioNavTight = true;
  var CSS =
    /* every iPad size */
    '@media (min-width:641px){' +
      'html body main{padding-top:14px!important}html body #view{gap:12px}' +
      'html body #head .eyebrow{display:none!important}' +
      'html body #head h1{font-size:28px!important;line-height:1.05!important;margin:0!important}' +
      'html body #x-subnav{margin:8px 0 0!important;padding:3px!important;gap:3px!important;flex-wrap:nowrap!important;overflow-x:auto;-webkit-overflow-scrolling:touch;width:fit-content;max-width:100%;scrollbar-width:none}' +
      'html body #x-subnav::-webkit-scrollbar{display:none}' +
      'html body #x-subnav button{flex:0 0 auto!important;flex-direction:row!important;gap:6px!important;min-height:40px!important;padding:0 12px!important;font-size:14px!important;white-space:nowrap}' +
      'html body #x-subnav .x-ic{width:18px!important;height:18px!important}' +
      'html body #x-next{padding:7px 12px!important;margin:8px 0 0!important;min-height:0!important;font-size:15px}html body #x-next .x-nk{font-size:11px}' +
      'html body #view>.bar{margin:0!important}' +
    '}' +
    /* the top menu bar */
    '@media (min-width:641px){' +
      'html body #rail{padding-top:6px!important;padding-bottom:6px!important;gap:6px 12px!important}' +
      'html body #rail .brand svg{height:24px!important}' +
      'html body #tabs .x-gbtn,html body #tabs .x-sbtn{min-height:46px!important;padding:6px 14px!important;font-size:14.5px!important;gap:8px!important;border-radius:10px!important}' +
      'html body #tabs .x-sbtn .x-ic,html body #tabs .x-sbtn svg{width:22px!important;height:22px!important}html body #tabs .lang{align-self:center!important;min-height:36px!important;height:auto!important}' +
      'html body #tabs .x-gbtn .x-ic{width:22px!important;height:22px!important}' +
    '}' +
    /* FOH side menu on a landscape iPad: an icon column */
    (B === 'foh' ? '@media (min-width:821px){' +
      'html body .app{grid-template-columns:96px minmax(0,1fr)!important}' +
      'html body #rail{padding:12px 8px!important;gap:10px!important;align-items:stretch}' +
      'html body #rail .brand{padding:0!important;align-items:center!important}html body #rail .brand svg{height:22px!important;margin:0 auto}html body #rail .brand-sub{display:none!important}' +
      'html body #tabs{gap:6px!important}' +
      'html body #tabs .x-gbtn,html body #tabs .x-sbtn{flex-direction:column!important;justify-content:center!important;gap:4px!important;min-height:64px!important;padding:8px 4px!important;font-size:11px!important;letter-spacing:.04em;text-align:center;width:100%}' +
      'html body #tabs .x-gbtn .x-ic,html body #tabs .x-sbtn .x-ic,html body #tabs .x-sbtn svg{width:26px!important;height:26px!important}' +
      'html body #tabs .x-gbtn .pct{margin:0!important;font-size:10px!important}' +
      'html body #rail .lang{padding:6px 0!important;min-height:36px}' +
      'html body #head .x-hrow{margin-bottom:6px!important;gap:8px 18px!important}' +
    '}' : '') +
    /* kitchen: the date on the title line */
    (B === 'kitchen' ? '@media (min-width:641px){' +
      'html body #head{display:flex;flex-wrap:wrap;align-items:center;gap:4px 16px}html body #head h1{flex:0 0 auto}' +
      'html body #head .lede{display:none!important}html body #head>*{margin-top:0!important;margin-bottom:0!important}' +
      'html body #head #x-subnav{flex:1 1 100%;margin-top:6px!important}' +
    '}' : '');
  /* Kitchen navigation (Eric, Dec 5 2026): in every mode, Service included, the page pills (Open / Prep / Service / Dough /
     Logs, or Recipes / Training / FAQ) sit in the top menu bar right after Search, as small icons with the word under them,
     and ES / EN is at the far end. ("open, prep navigation needs to be up top next to search"; this replaced a left icon
     column in Service mode the same afternoon.) In Service the big page title is hidden.
     "Ice Machine can be removed from service section on back of house": the ice machine card
     and the ice machine line in Close the night are left off the kitchen's Service page. */
  if (B === 'kitchen') CSS +=
    '@media (min-width:641px){' +
      /* Service: the big page title is hidden (the Service button is lit in the bar) */
      'body.mode-svc #head h1{display:none!important}body.mode-svc main{padding-top:10px!important}' +
      /* every mode: the page pills sit in the top menu bar, to the right of Search (Eric, Dec 5 2026) */
      '#rail{flex-wrap:nowrap!important;overflow-x:auto!important;scrollbar-width:none}#rail::-webkit-scrollbar{display:none}' +
      '#rail #x-subnav{flex:0 0 auto!important;margin:0!important;padding:3px!important;gap:2px!important;border-radius:12px!important;width:auto!important;max-width:none!important;overflow:visible!important}' +
      '#rail #tabs{flex:0 0 auto!important;flex-wrap:nowrap!important;gap:2px!important}#rail{gap:6px!important}' +
      '#rail #tabs .x-gbtn,#rail #tabs .x-sbtn,#rail #x-subnav button{flex-direction:column!important;gap:2px!important;font-size:10.5px!important;padding:4px 7px!important;min-height:48px!important}' +
      '#rail #tabs .x-gbtn .x-ic,#rail #tabs .x-sbtn svg,#rail #x-subnav .x-ic{width:20px!important;height:20px!important}' +
      '#rail #x-subnav small{display:none}#rail .lang{flex:none;margin-left:auto}' +
      '#rail #x-anav{display:flex;flex:0 0 auto;gap:2px;padding:3px;border:1px solid var(--line,#E4E4E7);border-radius:12px}#rail #x-anav button{appearance:none;border:0;background:none;color:var(--muted,#71717A);display:inline-flex;flex-direction:column;align-items:center;gap:2px;font:700 10.5px system-ui,-apple-system,sans-serif;padding:4px 7px;min-height:48px;border-radius:10px;cursor:pointer;justify-content:center}#rail #x-anav .x-ic{width:20px!important;height:20px!important}#rail #x-anav small{display:none}' +
      'html body #rail>.lang{appearance:none;border:1px solid var(--line,#E4E4E7);background:var(--surface,#fff);color:var(--ink,#111);border-radius:10px;padding:8px 12px;font:700 13px var(--f-body,system-ui);min-height:40px;cursor:pointer;white-space:nowrap}' +
    '}';
  function svcRail() {
    try {
      var on = B === 'kitchen' && window.innerWidth >= 641 && !document.body.classList.contains('x-phone'), svc = on && document.body.classList.contains('mode-svc');
      var sn = document.getElementById('x-subnav'), rail = document.getElementById('rail'), tabs = document.getElementById('tabs');
      if (on && sn && rail && sn.parentNode !== rail) { if (tabs && tabs.nextSibling) rail.insertBefore(sn, tabs.nextSibling); else rail.appendChild(sn); }
      if (!on && sn && rail && sn.parentNode === rail) { var v = document.getElementById('view'); if (v) v.insertBefore(sn, v.firstChild); }
      /* the "Next up" bar is placed right after the pills; keep it on the page, at the top */
      var nx = document.getElementById('x-next'), view = document.getElementById('view');
      if (nx && rail && rail.contains(nx) && view) view.insertBefore(nx, view.firstChild);
      /* ES / EN at the far end of the bar, after the pills */
      var lg = rail && rail.querySelector('#tabs .lang');
      if (on && lg) { [].slice.call(rail.children).forEach(function (c) { if (c !== lg && c.classList && c.classList.contains('lang')) c.remove(); }); rail.appendChild(lg); }
      if (svc) {
        document.querySelectorAll('#view .x-ice').forEach(function (e) { e.remove(); });
        document.querySelectorAll('#view p.status').forEach(function (p) { if (/^(Ice machine|Máquina de hielo)/.test(p.textContent.trim())) p.remove(); });
      }
    } catch (e) {}
  }
  /* Always-on menu (Eric, Dec 5 2026: "should we just have an always on menu up top for boh? when I click recipes the menu
     disappears"): Open / Prep / Service / Dough / Logs stay in the top bar on every page. On Recipes, Counts and the rest they
     sit right after Search, and that page's own buttons (Recipes / Training / FAQ...) follow them. */
  var tonightHTML = '';
  function alwaysNav() {
    try {
      if (B !== 'kitchen' || window.innerWidth < 641 || document.body.classList.contains('x-phone')) return;
      var rail = document.getElementById('rail'), tabs = document.getElementById('tabs'), sn = document.getElementById('x-subnav'), an = document.getElementById('x-anav');
      if (!rail || !tabs) return;
      var onTonight = !!(sn && sn.querySelector('[data-xmode]'));
      if (onTonight) { tonightHTML = sn.innerHTML.replace(/ aria-current="page"/g, ''); if (an) an.remove(); return; }
      if (!tonightHTML) tonightHTML = (typeof MODES !== 'undefined' ? MODES : []).map(function (m) { return '<button type="button" data-act="mode" data-v="' + m[0] + '" data-xmode="1"><span>' + m[1] + '</span></button>'; }).join('') + '<button type="button" data-tab="logs"><span>Logs</span></button>';
      if (!an) { an = document.createElement('nav'); an.id = 'x-anav'; an.setAttribute('aria-label', 'Tonight'); }
      if (an.innerHTML !== tonightHTML) an.innerHTML = tonightHTML;
      var after = tabs;
      if (an.parentNode !== rail || an.previousSibling !== after) rail.insertBefore(an, after.nextSibling);
      if (sn && sn.parentNode === rail && an.nextSibling !== sn) rail.insertBefore(sn, an.nextSibling);
    } catch (e) {}
  }
  (function wrap() {
    if (B !== 'kitchen') return;
    if (typeof render !== 'function') return setTimeout(wrap, 200);
    if (render.__xsvc) return;
    var r0 = render;
    render = function () { var x = r0.apply(this, arguments); svcRail(); alwaysNav(); return x; };
    render.__xsvc = true;
    window.addEventListener('resize', svcRail);
    setInterval(function () { svcRail(); alwaysNav(); }, 1000);
    render();
  })();
  /* The language button says the language it switches to, in full: "Español" on an English board, "English" on a Spanish
     one (Eric, Dec 5 2026: "change es to espanol and en to english"). Both boards. */
  function langLabel() {
    try {
      var es = typeof lang === 'function' ? lang() === 'es' : (typeof ui !== 'undefined' && ui.lang === 'es');
      var want = es ? 'English' : 'Español';
      document.querySelectorAll('button.lang').forEach(function (b) { if (b.textContent !== want) b.textContent = want; });
    } catch (e) {}
  }
  (function wrapLang() {
    if (typeof render !== 'function') return setTimeout(wrapLang, 200);
    if (render.__xlang) return;
    var r0 = render;
    render = function () { var x = r0.apply(this, arguments); langLabel(); return x; };
    render.__xlang = true;
    setInterval(langLabel, 1000);
    langLabel();
  })();
  /* Online orders box (Eric, Dec 5 2026: "tighten up the box for boh"): four cards across on the kitchen, no Pickup and
     price line on kitchen cards, smaller names, a slimmer box when it sits inside Service, and a late order flashes a thick
     red ring instead of turning the whole card red, so the items stay readable while it blinks (both boards). */
  CSS +=
    'html body #vo .vo-c.blink{animation:vo-ring 1s steps(1,end) infinite}@keyframes vo-ring{50%{border-color:var(--bad,#D93A3A);box-shadow:0 0 0 4px var(--bad,#D93A3A),0 0 16px var(--bad,#D93A3A)}}' +
    'html body #vo.vo-k .vo-cards{gap:8px;grid-template-columns:repeat(auto-fill,minmax(min(100%,222px),1fr))}html body #vo.vo-k .vo-c{padding:9px 10px;gap:5px;border-radius:12px}html body #vo.vo-k .vo-h b{font-size:16px;line-height:1.15}html body #vo.vo-k .vo-tm{font-size:18px}' +
    'html body #vo.vo-k .vo-h>div:first-child>.vo-st{display:none}html body #vo.vo-k .vo-c.esc{background:var(--bad-soft,#FDECEC)}html body #vo.vo-k h3{margin:2px 0 0;font-size:12px}' +
    'html body.vo-dock #svc-orders{padding:10px 14px 12px}html body.vo-dock #vo.vo-k .vo-w{gap:6px}html body.vo-dock #vo.vo-k .vo-top{padding:0 0 6px}';
  function add() {
    if (!document.head) return setTimeout(add, 50);
    if (document.getElementById('x-navtight-css')) return;
    var st = document.createElement('style'); st.id = 'x-navtight-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  add();
})();
