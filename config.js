/* Apps Script web app on the Vicio Schedule sheet. Both boards read it. */
window.VICIO_API = 'https://script.google.com/macros/s/AKfycbwnt4jHMTZlybdKiFQf6crJDGCqUCR5mIZas_Atr_q2saX3d0J-oU4ldZs4_n5LBTMSMA/exec';
/* The add-ons, in the order they load. Each waits for its board on its own and does nothing on the other one.
   nov21: check-all, AM cards, reservations, BOH Open mode. runicons: Expo icons. nov21c: Inside map, attic boxes.
   barcount: the bar count in shelf order. parlock: kitchen pars locked on the iPads. bottleinfo, bottlepics: bottle profiles
   and photos. atticcount, bib, bohinv: attic, soda and kitchen inventory. orderwhole: orders in whole bottles.
   voicecount: count by voice. barsubmit: submit and lock the bar count. es23: Spanish. nightflow: the night on the clock.
   nav23, navplus, navtight, fohnav, tight, phone, job: navigation and layout. menu27, drinks27, specs, menuchange,
   menuclean, batches: menus, drink specs and batch recipes. refs: reference pages. ondeck: kitchen on-deck times.
   bartabs: the bar and cooler counts for the Beverage Director. shotspecials: shot specials on Need to get rid of.
   bohhome: the kitchen's pick-your-job home screen.
   bohopen: the kitchen opening list by category.
   prepneed: the kitchen's "Prep needed from inventory" card, from Colette's Board.
   fohhome: the floor's big buttons for each job (preview: only where foh.html?new=1 was opened). */
/* The new kitchen layout (bohhome, bohopen, the Céntrico order form in bohinv) is ON for every device (Eric, Dec 10 2026:
   "yes switch"). Those add-ons read vicio_boh_new. To put one device back on the old layout open kitchen.html?new=0 once;
   kitchen.html?new=1 brings the new one back. */
(function () { if (/foh\.html/.test(location.pathname)) return; try { var q = location.search; if (/[?&]new=0/.test(q)) localStorage.setItem('vicio_boh_old', '1'); if (/[?&]new=1/.test(q)) localStorage.removeItem('vicio_boh_old'); if (localStorage.getItem('vicio_boh_old') === '1') localStorage.removeItem('vicio_boh_new'); else localStorage.setItem('vicio_boh_new', '1'); } catch (e) {} })();
(function () {
  var ALL = ['nov21', 'runicons', 'nov21c', 'barcount', 'parlock', 'bottleinfo', 'bottlepics', 'atticcount', 'bib', 'bohinv', 'orderwhole', 'voicecount', 'barsubmit', 'es23', 'nightflow', 'nav23', 'navplus', 'menu27', 'drinks27', 'phone', 'job', 'specs', 'refs', 'tight', 'navtight', 'ondeck', 'fohnav', 'menuclean', 'menuchange', 'batches', 'bartabs', 'shotspecials', 'bohhome', 'bohopen', 'fohhome', 'prepneed'];
  /* The count on its own (foh.html?barcount: the Beverage Director's Inventory tab, the staff link, the test link) loads
     only what the count uses, so it opens faster (Dec 9 2026). These are navigation, menus and other pages it never shows. */
  var BC = /barcount/.test(location.search + location.hash);
  var SKIP = BC ? ['runicons', 'nov21c', 'parlock', 'atticcount', 'bib', 'bohinv', 'nightflow', 'nav23', 'navplus', 'menu27', 'drinks27', 'phone', 'job', 'specs', 'refs', 'tight', 'navtight', 'ondeck', 'fohnav', 'menuchange', 'batches', 'bohhome', 'bohopen', 'fohhome'] : [];
  /* On the count, files are re-fetched at most every 5 minutes instead of on every open. */
  var v = BC ? Math.floor(Date.now() / 3e5) : Date.now();
  ALL.forEach(function (n) { if (SKIP.indexOf(n) >= 0) return; try { var e = document.createElement('script'); e.src = n + '.js?v=' + v; e.async = false; (document.head || document.documentElement).appendChild(e); } catch (x) {} });
})();
