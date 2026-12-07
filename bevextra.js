/* Later additions to the Beverage Director's page (loaded by bevplus.js). */
!function () {
  var A = window.__bevplusApi; if (!A || window.__bevextra) return; window.__bevextra = true;
  /* Removing a drink recipe (Dec 6 2026, Eric). The drink form gets "Delete this drink". A drink first added on this page is
     erased; one from the printed menu is marked deleted (and off the menu), so it leaves the FOH Drinks page, this list and
     Colette's Board. */
  function specItem(id) { var d = A.get('foh_config/specs'); return d && d.items && d.items[id]; }
  function dressDrinkForm() {
    var f = document.querySelector('.sheet form[data-form="drink"]'); if (!f || !f.dataset.id || f.querySelector('[data-xddel]')) return;
    var r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '14px';
    r.innerHTML = '<button type="button" class="btn danger" data-xddel="' + A.esc(f.dataset.id) + '">Delete this drink</button>'; f.appendChild(r);
  }
  function hideDeleted() { document.querySelectorAll('#app .drink[data-id]').forEach(function (b) { var it = specItem(b.dataset.id), gone = !!(it && it.deleted); if (b.hidden !== gone) b.hidden = gone; }); }
  new MutationObserver(function () { dressDrinkForm(); hideDeleted(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-xddel]'); if (!b) return; e.preventDefault();
    var id = b.dataset.xddel, it = specItem(id) || {};
    if (!A.armed('d' + id, b, 'Tap again to delete ' + (it.name || 'it'))) return;
    var o = { items: {}, at: Date.now(), by: A.who() };
    o.items[id] = /^b_/.test(id) ? null : { deleted: true, off: true };
    A.save('update', 'foh_config/specs', o);
    var x = document.querySelector('.sheet [data-act="close"]'); x && x.click();
    A.toast((it.name || 'Drink') + ' deleted');
  });
}();
