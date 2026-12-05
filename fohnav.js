/* FOH navigation and a tighter top (Dec 5 2026, Eric: "Let's work on foh next"; picked: always-on menu, tighten the top,
   Host / Expo pages). iPads only (641 px and wider); phones keep phone.js.
   - Always-on menu: Today / Host / Expo / Bartender / Training / Checklists / Schedule stay on every page. On Guests, Counts
     and Learn they sit first in the page bar and that page's own buttons (Reservations / Catering / Reviews...) follow, the
     same way the kitchen's Open / Prep / Service / Dough / Logs now stay in its top bar.
   - Page bar: small icon-over-word buttons in one row; scrolls sideways if it runs out of room.
   - The top: the page title is hidden (the lit button already says where you are), and Back / date / Next, the ice machine
     switch and the opening / mid shift / closing bars share one row.
   - Host: "Who is on tonight?" and Menus to print sit side by side, Menus to print is one short row.
   - Expo: each "What runs with what" dish keeps its items right under its name instead of spreading down the box. */
(function () {
  if (window.VICIO_BOARD !== 'foh' || window.__vicioFohNav) return;
  window.__vicioFohNav = true;
  var CSS = '@media (min-width:641px){' +
    /* the top */
    'body:not(.x-phone) #head .x-hc1{display:none!important}' +
    'body:not(.x-phone) #head .x-hrow{display:flex!important;flex-wrap:wrap!important;align-items:center!important;gap:6px 14px!important;margin:0!important}' +
    'body:not(.x-phone) #head .x-hc3{order:-1;flex:0 1 auto!important;margin:0!important;width:auto!important}' +
    'body:not(.x-phone) #head .x-hc2{flex:1 1 auto!important;display:flex!important;align-items:center!important;gap:10px!important;margin:0!important;max-width:none!important;flex-wrap:nowrap}' +
    'body:not(.x-phone) #head .x-hbar{margin:0!important;gap:8px!important;flex-wrap:nowrap!important;align-items:center}' +
    'body:not(.x-phone) #head .x-hbar .nav{gap:6px!important;flex-wrap:nowrap!important;align-items:center}' +
    'body:not(.x-phone) #head .x-hbar .nav .btn,body:not(.x-phone) #head .x-hbar .nav button{min-height:36px!important;padding:0 12px!important;font-size:14px!important}' +
    'body:not(.x-phone) #head .x-hbar .date{font-size:17px!important;white-space:nowrap;display:flex;align-items:center;gap:6px}body:not(.x-phone) #head .x-hbar .date .pill{font-size:10px!important;padding:2px 7px!important}' +
    'body:not(.x-phone) #head .x-hbar .count{display:none!important}' +
    'body:not(.x-phone) #head .x-iceswitch{min-height:36px!important;padding-top:3px!important;padding-bottom:3px!important}' +
    'body:not(.x-phone) #head .shiftbar.x-mini{flex:1 1 280px!important;width:auto!important;min-width:0!important;margin:0!important}body:not(.x-phone) #head .shiftbar.x-mini .seg{flex:1 1 0!important;min-width:0!important}' +
    'body:not(.x-phone) #head.x-empty{display:none!important}' +
    /* page bar */
    '#x-pbar{display:flex;flex-wrap:nowrap;gap:8px;align-items:stretch;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none;margin:8px 0 0;max-width:100%}#x-pbar::-webkit-scrollbar{display:none}' +
    'html body #x-pbar>nav{flex:0 0 auto!important;display:flex!important;flex-wrap:nowrap!important;gap:2px!important;margin:0!important;padding:3px!important;border:1px solid var(--line,#2E2E34);border-radius:12px;width:auto!important;max-width:none!important;overflow:visible!important;background:var(--bg,transparent)}' +
    'html body #x-pbar>nav button{appearance:none;border:0;background:none;color:var(--muted,#A1A1AA);flex:0 0 auto!important;display:inline-flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;min-height:48px!important;padding:4px 9px!important;border-radius:10px;font:700 11px system-ui,-apple-system,sans-serif!important;white-space:nowrap;cursor:pointer}' +
    'html body #x-pbar>nav button[aria-current="page"]{background:var(--surface-2,rgba(127,127,127,.18));color:var(--ink,inherit)}' +
    'html body #x-pbar>nav .x-ic{width:20px!important;height:20px!important}html body #x-pbar>nav small{display:none}' +
    'html body #x-pbar>#x-next{flex:1 1 280px;min-width:280px;width:auto!important;margin:0!important;align-self:stretch;flex-wrap:nowrap!important;overflow:hidden}html body #x-pbar>#x-next b{flex:0 1 auto;font-size:15px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}html body #x-pbar>#x-next small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}' +
    /* Host */
    '.x-hosttop{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:stretch}.x-hosttop>*{margin:0!important}' +
    '.x-hosttop .x-signin .x-row{flex-wrap:wrap}.x-hosttop .x-signin select{min-width:0;flex:1 1 180px}' +
    '#x-menus>p.status{display:none}#x-menus{padding-top:12px!important;padding-bottom:12px!important}#x-menus>.nav{margin-top:8px!important}#x-menus>.nav .btn{min-height:36px!important}' +
    /* Expo */
    'html body .x-runs li{align-content:start!important}' +
    'html body body.x-pg-expo .x-runs,html body.x-pg-expo .x-runs{display:block!important;columns:5 165px;column-gap:14px}html body.x-pg-expo .x-runs li{break-inside:avoid;margin-bottom:4px}' +
    'html body #x-pbar>.x-expowho{flex:0 0 auto;margin:0 0 0 auto!important;padding:4px 10px!important;display:flex;align-items:center}html body #x-pbar>.x-expowho .x-row{margin:0!important;gap:8px;flex-wrap:nowrap;align-items:center}html body #x-pbar>.x-expowho select{min-height:40px}' +
  '}' +
  '@media (min-width:641px) and (max-width:900px){.x-hosttop{grid-template-columns:1fr}}';
  var tonightHTML = '';
  function bar() {
    try {
      if (window.innerWidth < 641 || document.body.classList.contains('x-phone')) return;
      var view = document.getElementById('view'), head = document.getElementById('head'); if (!view) return;
      var sn = document.getElementById('x-subnav'), pb = document.getElementById('x-pbar'), an = document.getElementById('x-anav');
      var onTonight = !!(sn && sn.querySelector('[data-xmode]'));
      if (onTonight) tonightHTML = sn.innerHTML.replace(/ aria-current="page"/g, '');
      if (!tonightHTML) tonightHTML = [['lists', 'Today'], ['service', 'Host'], ['expo', 'Expo'], ['bar', 'Bartender'], ['train', 'Training']].map(function (m) { return '<button type="button" data-act="mode" data-v="' + m[0] + '" data-xmode="1"><span>' + m[1] + '</span></button>'; }).join('') +
        '<button type="button" data-tab="lists"><span>Checklists</span></button><button type="button" data-tab="schedule"><span>Schedule</span></button>';
      if (!pb) { pb = document.createElement('div'); pb.id = 'x-pbar'; }
      /* where the bar goes: where the page pills were, or under the top */
      var spot = sn && sn.parentNode !== pb ? sn : null;
      if (spot) spot.parentNode.insertBefore(pb, spot);
      else if (!pb.parentNode || !document.body.contains(pb)) { if (head && head.parentNode) head.insertAdjacentElement('afterend', pb); else view.insertBefore(pb, view.firstChild); }
      if (onTonight) { if (an) an.remove(); }
      else {
        if (!an) { an = document.createElement('nav'); an.id = 'x-anav'; an.setAttribute('aria-label', 'Tonight'); }
        if (an.innerHTML !== tonightHTML) an.innerHTML = tonightHTML;
        if (an.parentNode !== pb || pb.firstChild !== an) pb.insertBefore(an, pb.firstChild);
      }
      if (sn && sn.parentNode !== pb) pb.appendChild(sn);
      /* landscape: the Next bar fills the room to the right of the buttons */
      var nx = document.getElementById('x-next');
      if (nx && window.innerWidth >= 1000 && nx.parentNode !== pb && pb.parentNode) pb.appendChild(nx);
      if (nx && window.innerWidth < 1000 && nx.parentNode === pb) pb.insertAdjacentElement('afterend', nx);
      /* Expo: "On Expo" name picker at the right end of the button row instead of crowding the top */
      var ew = document.querySelector('#head .x-expowho');
      if (ew && window.innerWidth >= 1000 && pb.parentNode) pb.appendChild(ew);
      if (!pb.children.length) pb.remove();
      if (head) head.classList.toggle('x-empty', head.offsetHeight < 12 && !head.querySelector('.x-iceswitch'));
      /* Host: who is on and the menus side by side */
      var si = view.querySelector(':scope>section.x-signin'), mn = document.getElementById('x-menus');
      if (si && mn && mn.parentNode === view && si.nextElementSibling === mn) {
        var w = document.createElement('div'); w.className = 'x-hosttop'; view.insertBefore(w, si); w.appendChild(si); w.appendChild(mn);
      }
    } catch (e) {}
  }
  (function wrap() {
    if (typeof render !== 'function' || !document.getElementById('view') || !document.querySelector('#tabs .x-gbtn')) return setTimeout(wrap, 200);
    if (render.__xfn) return;
    var st = document.createElement('style'); st.id = 'x-fohnav-css'; st.textContent = CSS; document.head.appendChild(st);
    var r0 = render;
    render = function () { var x = r0.apply(this, arguments); bar(); return x; };
    render.__xfn = true;
    window.addEventListener('resize', bar);
    setInterval(bar, 1000);
    render();
  })();
})();
