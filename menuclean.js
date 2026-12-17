/* Bar menu clean-up (Dec 5 2026, Eric: "We're not batching Vegas Bomb or Guava Goddess anymore. Remove Vegas bomb
   completely." and "Remove Chipotle tequila."). Loaded by config.js; FOH only.
   - Bar count: Chipotle tequila (batch), Vegas Bomb (batch) and Guava Goddess (batch) are off the speed rail.
   - Vegas Bomb is gone from the Drinks page (including "Not on the current menu?") and from the training quizzes.
   Guava Goddess stays on the menu; it is just not batched any more. */
(function () {
  if (window.__vicioMenuClean || window.VICIO_BOARD !== 'foh') return;
  window.__vicioMenuClean = true;
  var OFF = /^(Chipotle tequila \(batch\)|Vegas Bomb \(batch\)|Guava Goddess \(batch\))$/i;
  var done = { count: false, drinks: false };
  function count() {
    if (done.count) return true;
    if (typeof BARINV === 'undefined' || typeof INVITEMS === 'undefined' || typeof slug !== 'function') return false;
    if (!BARINV.some(function (g) { return g[0] === 'Speed rail, top'; })) return false;   /* wait for barcount.js */
    BARINV.forEach(function (g) { g[1] = g[1].filter(function (n) { return !OFF.test(String(n).trim()); }); });
    INVITEMS.length = 0;
    BARINV.forEach(function (g) { g[1].forEach(function (n) { INVITEMS.push([slug(n), n, g[0]]); }); });
    return (done.count = true);
  }
  function drinks() {
    if (done.drinks) return true;
    if (typeof DRINKS === 'undefined' || !window.__vicioDrinks27) return false;
    for (var i = DRINKS.length - 1; i >= 0; i--) if (DRINKS[i].id === 'vegas_bomb' || /^vegas bomb$/i.test(DRINKS[i].name || '')) DRINKS.splice(i, 1);
    try { if (typeof QUIZZES !== 'undefined') Object.keys(QUIZZES).forEach(function (k) { var z = QUIZZES[k]; if (z && Array.isArray(z.q)) z.q = z.q.filter(function (q) { return !/vegas bomb/i.test(JSON.stringify(q)); }); }); } catch (e) {}
    try { if (typeof BARMENU !== 'undefined') BARMENU.forEach(function (row) { if (Array.isArray(row[2])) row[2] = row[2].filter(function (it) { return !/^vegas bomb$/i.test(String(it[0] || '')); }); }); } catch (e) {}
    try { if (typeof ui !== 'undefined' && ui.dSel === 'vegas_bomb') ui.dSel = 'n27_daiquiri'; } catch (e) {}
    return (done.drinks = true);
  }
  /* Dec 17 2026, Eric: the bar count page (foh.html?barcount) was shaking. The drinks list never loads there, so this kept
     waiting for it and redrew the whole page five times a second for 30 seconds. Now it redraws only when a clean-up
     has just happened. */
  (function start(n) {
    var c0 = done.count, d0 = done.drinks, a = count(), b = drinks();
    if ((a && !c0) || (b && !d0)) { try { render(); } catch (e) {} }
    if ((!a || !b) && n < 150) setTimeout(function () { start(n + 1); }, 200);
  })(0);
})();
