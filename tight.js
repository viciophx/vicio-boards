/* Expo and Reservations tightened for the iPad (Dec 5 2026, Eric: "look at the expo and the reservation system and tighten
   that up too"). FOH only, drawn on top of the board's own pages; nothing about how they save changes.
   Reservations: smaller page title; no "Next" bar; each booking is one line (time, name, guests, status, Seat) with the
   other buttons (Confirmed, No-show, Cancel, Edit, Delete) behind a "More" button on that line; a wider floor plan with a
   narrower side column; guests who left or were seated drop to one short line on the waitlist.
   Expo: no "Next" bar; the online order cards are compact (smaller phone number and buttons, the how-to line hidden);
   "What runs with what" packs four or five dishes across with smaller icons. */
(function () {
  if (window.VICIO_BOARD !== 'foh' || window.__vicioTight) return;
  window.__vicioTight = true;
  var openRv = null;

  var CSS =
    /* page marks */
    'body.x-pg-seating #x-next,body.x-pg-expo #x-next{display:none!important}' +
    'body.x-pg-seating #head h1{font-size:34px!important;line-height:1!important;margin:0 0 6px!important}body.x-pg-seating #head .eyebrow{display:none!important}' +
    /* reservations: layout */
    'body.x-pg-seating .seatlayout{grid-template-columns:minmax(0,2.3fr) minmax(280px,1fr);gap:14px;margin-top:8px}' +
    '@media (max-width:900px){body.x-pg-seating .seatlayout{grid-template-columns:minmax(0,1fr)}}' +
    'body.x-pg-seating .seatmain>.bar{margin-bottom:6px}body.x-pg-seating .legend{margin:4px 0 6px;font-size:12.5px}' +
    /* reservations: one line per booking */
    'body.x-pg-seating li.x-rv{display:grid!important;grid-template-columns:52px minmax(0,1fr) auto auto;align-items:center;gap:4px 10px;padding:6px 0!important}' +
    'body.x-pg-seating li.x-rv>.ptime{font-size:16px;margin:0}' +
    'body.x-pg-seating li.x-rv>span:nth-child(2) .status{display:inline!important;margin-left:6px;font-size:12.5px}' +
    'body.x-pg-seating li.x-rv>.pill{grid-column:3;grid-row:1;justify-self:end;font-size:11px}' +
    'body.x-pg-seating li.x-rv>.nav{grid-column:4;grid-row:1;display:flex;flex-wrap:nowrap;gap:6px;margin:0}body.x-pg-seating li.x-rv.x-open>.nav{grid-column:2/-1;grid-row:2;flex-wrap:wrap}' +
    'body.x-pg-seating li.x-rv>.nav .btn{min-height:40px;padding:4px 12px;font-size:14px}' +
    'body.x-pg-seating li.x-rv:not(.x-open)>.nav .btn:not([data-act="rvseat"]):not(.x-more){display:none}' +
    'body.x-pg-seating li.x-rv .x-more{min-width:64px}' +
    /* reservations: waitlist people already gone */
    'body.x-pg-seating ul.wl li.x-gone{display:grid!important;grid-template-columns:52px minmax(0,1fr) auto;align-items:center;gap:8px;padding:4px 0!important;opacity:.75;font-size:13.5px}body.x-pg-seating ul.wl li.x-gone>*{flex:none!important;min-width:0}body.x-pg-seating ul.wl li.x-gone .ptime{font-size:12px;margin:0}body.x-pg-seating ul.wl li.x-gone .nav{display:flex;gap:4px;margin:0}' +
    'body.x-pg-seating ul.wl li.x-gone .btn{min-height:36px;padding:2px 10px;font-size:13px}' +
    /* expo: compact order cards */
    'body.x-pg-expo #svc-orders .vo-top h2{font-size:17px}body.x-pg-expo #svc-orders .vo-c{padding:10px;gap:6px}' +
    'body.x-pg-expo #svc-orders .vo-h b{font-size:17px}body.x-pg-expo #svc-orders .vo-ph{font-size:24px}' +
    'body.x-pg-expo #svc-orders .vo-b.big{min-height:46px;font-size:16px;padding:6px 16px}body.x-pg-expo #svc-orders .vo-c>.vo-row+p.vo-mute{display:none}' +
    'body.x-pg-expo #svc-orders .vo-c>p.vo-mute{font-size:13px}body.x-pg-expo #svc-orders ul.vo-it>li{font-size:15px}body.x-pg-expo #svc-orders ul.vo-it>li b{font-size:16px}' +
    'body.x-pg-expo #svc-orders ul.vo-it ul{margin:0 0 0 14px;display:flex;flex-wrap:wrap;gap:0 10px;list-style:none;font-size:14px}body.x-pg-expo #svc-orders ul.vo-it ul li.n{flex-basis:100%;font-weight:700}' +
    'body.x-pg-expo #svc-orders .vo-how{font-size:12px;padding:4px 8px}' +
    /* expo: what runs with what */
    'body.x-pg-expo ul.x-runs{grid-template-columns:repeat(auto-fill,minmax(165px,1fr))!important;gap:2px 12px!important}body.x-pg-expo .x-runs li{padding:5px 0!important}body.x-pg-expo .x-runs b{font-size:14.5px}' +
    'body.x-pg-expo .x-ri{gap:5px;margin-top:2px}body.x-pg-expo .x-ric{min-width:48px;padding:4px 4px 3px;border-radius:8px}body.x-pg-expo .x-ric svg{width:18px;height:18px}' +
    'body.x-pg-expo .x-ric small{font-size:10px;max-width:66px}';

  function mark() {
    try {
      var seat = ui.tab === 'seating', expo = ui.mode === 'expo' && ui.tab === 'today';
      document.body.classList.toggle('x-pg-seating', seat);
      document.body.classList.toggle('x-pg-expo', expo);
      if (seat) document.querySelectorAll('ul.wl > li').forEach(function (li) {
        var pt = li.querySelector('.ptime'); li.classList.toggle('x-gone', !!pt && /^(Left|Seated|Se fue|Sentado)/i.test(pt.textContent.trim()));
      });
    } catch (e) {}
  }

  (function wrap() {
    if (typeof render !== 'function' || typeof resvRow !== 'function' || typeof ui === 'undefined') return setTimeout(wrap, 200);
    var st = document.createElement('style'); st.id = 'x-tight-css'; st.textContent = CSS; document.head.appendChild(st);
    var rr0 = resvRow;
    resvRow = function (r) {
      var out = rr0.apply(this, arguments);
      if (!r || ui.rvEdit === r.id) return out;
      var open = openRv === r.id || ui.rvDel === r.id;
      out = out.replace(/^\s*<li>/, '<li class="x-rv' + (open ? ' x-open' : '') + '">');
      var es = ui.lang === 'es';
      var more = '<button type="button" class="btn x x-more" data-xrvmore="' + r.id + '" aria-expanded="' + open + '">' + (open ? (es ? 'Menos' : 'Less') : (es ? 'Más' : 'More')) + '</button>';
      return out.replace(/<\/span><\/li>\s*$/, more + '</span></li>');
    };
    var r0 = render;
    render = function () { var x = r0.apply(this, arguments); mark(); return x; };
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-xrvmore]'); if (!b) return;
      e.preventDefault(); e.stopPropagation();
      openRv = openRv === b.dataset.xrvmore ? null : b.dataset.xrvmore; render();
    }, true);
    setInterval(mark, 1000);
    render();
  })();
})();
