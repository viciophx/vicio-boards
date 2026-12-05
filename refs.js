/* Reference cards brought over from the old Vicio program board (Dec 5 2026, Eric: "lets bring these over").
   Kitchen, Recipes > FAQ page: the Arizona health inspection walk-through, six groups. The ticks are only for the walk-through
   on this iPad and clear when the page reloads.
   FOH, Learn > Training page: the Toast comp and discount buttons.
   Kitchen recipes: the Dulce Vicio skillet cookie card. */
(function () {
  var B = window.VICIO_BOARD;
  if (window.__vicioRefs || (B !== 'foh' && B !== 'kitchen')) return;
  window.__vicioRefs = true;
  function es() { try { if (typeof lang === 'function') return lang() === 'es'; } catch (e) {} try { return typeof ui !== 'undefined' && ui.lang === 'es'; } catch (e) { return false; } }
  function t(en, sp) { return es() ? sp : en; }
  function h(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var HEALTH = [
    ['Temperature', 'Temperatura', [
      ['Cold food at 41°F or below, every fridge', 'Comida fría a 41°F o menos, en cada refri'],
      ['Hot food at 135°F or above', 'Comida caliente a 135°F o más'],
      ['Working thermometer in every fridge', 'Termómetro que funcione en cada refri'],
      ['Raw chicken bottom, beef above, ready to eat on top', 'Pollo crudo abajo, res arriba de él, lo listo para comer hasta arriba'],
      ['Temp log current', 'Registro de temperaturas al día']]],
    ['Hygiene', 'Higiene', [
      ['Hand sink stocked, hot water, nothing in it', 'Lavamanos surtido, con agua caliente, sin nada adentro'],
      ['Gloves, no bare hand contact', 'Guantes, nada de tocar con la mano'],
      ['Hair restraints', 'Cabello recogido / gorra o red'],
      ['No eating or drinking in prep areas', 'No comer ni beber en las áreas de prep']]],
    ['Labeling', 'Etiquetas', [
      ['Everything labeled and dated', 'Todo etiquetado y con fecha'],
      ['No expired product', 'Nada vencido'],
      ['FIFO, oldest in front', 'PEPS: lo más viejo al frente'],
      ['Dough labeled with date and time mixed', 'Masa etiquetada con fecha y hora de mezcla']]],
    ['Storage', 'Almacén', [
      ['6 inches off the floor', 'A 6 pulgadas del piso'],
      ['Covered and sealed', 'Tapado y sellado'],
      ['Chemicals below and away from food', 'Químicos abajo y lejos de la comida'],
      ['No cardboard on the floor', 'Nada de cartón en el piso']]],
    ['Sanitation', 'Sanitización', [
      ['Sanitizer at 200 ppm, strips visible', 'Sanitizante a 200 ppm, tiras a la vista'],
      ['Three compartment sink set up', 'Tarja de tres compartimentos lista'],
      ['No standing water', 'Sin agua estancada'],
      ['Trash lined, not overflowing', 'Basura con bolsa, sin desbordar']]],
    ['Documents', 'Documentos', [
      ['Food handler cards for everyone', 'Tarjeta de manejador de alimentos para todos'],
      ['Food manager certificate on site', 'Certificado de gerente de alimentos en el local'],
      ['Pest control records', 'Registros de control de plagas'],
      ['Health permit posted', 'Permiso de salud a la vista']]]];

  var COMPS = [
    ['Employee', 'Empleado', '50%'], ['Industry', 'Industria', '10%'], ['Military, first responder', 'Militar, primeros auxilios', '10%'],
    ['Seamus & Cornish', 'Seamus & Cornish', '20%'], ['Family & Friends', 'Familia y amigos', '20%'], ['Madrigal', 'Madrigal', '100%'], ['Eric Rocha', 'Eric Rocha', '100%']];

  var CSS = '.x-ref h3{margin:0 0 4px}.x-hgrid{display:grid;gap:10px 18px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr))}' +
    '.x-hgrid h4{margin:6px 0 4px;font:700 13px var(--f-mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#71717A)}' +
    '.x-hgrid ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}.x-hgrid label{display:flex;gap:10px;align-items:center;min-height:40px;font-size:15px;cursor:pointer}' +
    '.x-hgrid input{width:22px;height:22px;flex:none}.x-hgrid input:checked+span{text-decoration:line-through;opacity:.6}' +
    '.x-comps{width:100%;border-collapse:collapse}.x-comps td{padding:9px 4px;border-top:1px solid var(--line,#E4E4E7);font-size:16px}.x-comps td.n{text-align:right;font:700 17px var(--f-mono,ui-monospace,monospace)}';
  function style() { if (document.getElementById('x-refs-css')) return; var s = document.createElement('style'); s.id = 'x-refs-css'; s.textContent = CSS; document.head.appendChild(s); }

  function healthCard() {
    return '<details class="card x-ref" id="x-health"><summary><h3 style="display:inline">' + t('Health inspection walk-through', 'Revisión de inspección de salud') + '</h3> <span class="status">' +
      t('Arizona checklist · ', 'Lista de Arizona · ') + HEALTH.reduce(function (a, g) { return a + g[2].length; }, 0) + t(' checks', ' puntos') + '</span></summary>' +
      '<p class="status">' + t('Walk the kitchen and tick each one. The ticks are only for this walk-through and clear when the page reloads.', 'Recorra la cocina y marque cada uno. Las marcas son solo para esta revisión y se borran al recargar.') + '</p>' +
      '<div class="x-hgrid">' + HEALTH.map(function (g, gi) {
        return '<div><h4>' + h(t(g[0], g[1])) + '</h4><ul>' + g[2].map(function (x, i) {
          return '<li><label><input type="checkbox" data-xh="' + gi + '-' + i + '"' + (ticks[gi + '-' + i] ? ' checked' : '') + '><span>' + h(t(x[0], x[1])) + '</span></label></li>'; }).join('') + '</ul></div>';
      }).join('') + '</div></details>';
  }
  function compsCard() {
    return '<section class="card x-ref" id="x-comps"><h3>' + t('Toast comps and discounts', 'Cortesías y descuentos en Toast') + '</h3>' +
      '<p class="status">' + t('The discount buttons in Toast and who they are for.', 'Los botones de descuento en Toast y para quién son.') + '</p>' +
      '<table class="x-comps"><tbody>' + COMPS.map(function (c) { return '<tr><td>' + h(t(c[0], c[1])) + '</td><td class="n">' + c[2] + '</td></tr>'; }).join('') + '</tbody></table></section>';
  }

  /* Kitchen, Recipes > Appetizers: the Dulce Vicio skillet cookie card (5 lb batch), same format as recipes.js. */
  if (B === 'kitchen') window.VICIO_RECIPES = (window.VICIO_RECIPES || []).concat([['Appetizers', {"id": "cookie", "name": "Dulce Vicio (Skillet Cookie)", "price": "$11", "tag": "5 lb batch · 13 portions of 6 oz", "sum": "Brown butter chocolate chip cookie dough, baked to order in a buttered cast-iron skillet. From the old program board (Dec 2026).", "ing": {"cols": ["Ingredient", "5 lb batch", "Notes"], "rows": [["Butter, unsalted", "400 g / 14.1 oz", "Brown butter: start with 470 g, brown it, and it ends at about 400 g. Cool before mixing."], ["Brown sugar", "295 g / 10.4 oz", ""], ["White sugar", "265 g / 9.3 oz", ""], ["Eggs, large", "4", ""], ["Vanilla", "10 g / 0.4 oz", ""], ["AP flour", "500 g / 17.6 oz", ""], ["Baking soda", "9 g / 0.3 oz", ""], ["Salt", "11 g / 0.4 oz", ""], ["Cinnamon", "5 g / 0.2 oz", ""], ["Chocolate chips", "600 g / 21.2 oz", ""]]}, "steps": ["Brown the butter: 470 g over medium heat until the milk solids turn golden brown and it smells nutty. Cool until soft but not liquid (about room temperature). It should weigh about 400 g.", "Beat the butter with both sugars until smooth, then the eggs and vanilla.", "Whisk the flour, baking soda, salt and cinnamon together, then mix them in on low just until there is no dry flour.", "Fold in the chocolate chips.", "Portion 6 oz each (13 portions), label and date. Into the freezer in gallon bags."], "build": ["0.5 oz butter in the skillet", "6 oz dough, pressed into the skillet", "Deck 525°F top and bottom, about 9 min", "Shave a quarter Abuelita tablet over the top", "Whipped cream (current menu)"], "portions": [["Dough", "6 oz"], ["Butter in skillet", "0.5 oz"], ["Abuelita", "1/4 tablet, shaved"], ["Bake", "525°F top and bottom, about 9 min"]], "notes": ["The old board finished it with one 4 oz scoop of vanilla ice cream. The new menu says whipped cream. Use the menu unless Eric says otherwise.", "Cookie dough is stored in the freezer in gallon bags (freezer inventory)."], "allergens": "Dairy, egg, gluten.", "esx": {"name": "Dulce Vicio (Galleta en sartén)", "tag": "Tanda de 5 lb · 13 porciones de 6 oz", "sum": "Masa de galleta con chispas de chocolate y mantequilla dorada, horneada al momento en un sartén de hierro con mantequilla.", "ing": {"cols": ["Ingrediente", "Tanda de 5 lb", "Notas"], "rows": [["Mantequilla sin sal", "400 g / 14.1 oz", "Mantequilla dorada: empiece con 470 g, dórela y queda en unos 400 g. Enfríe antes de mezclar."], ["Azúcar morena", "295 g / 10.4 oz", ""], ["Azúcar blanca", "265 g / 9.3 oz", ""], ["Huevos grandes", "4", ""], ["Vainilla", "10 g / 0.4 oz", ""], ["Harina de todo uso", "500 g / 17.6 oz", ""], ["Bicarbonato", "9 g / 0.3 oz", ""], ["Sal", "11 g / 0.4 oz", ""], ["Canela", "5 g / 0.2 oz", ""], ["Chispas de chocolate", "600 g / 21.2 oz", ""]]}, "steps": ["Dore la mantequilla: 470 g a fuego medio hasta que los sólidos se pongan dorados y huela a nuez. Enfríe hasta que esté suave pero no líquida. Debe pesar unos 400 g.", "Bata la mantequilla con los dos azúcares hasta que quede lisa, luego los huevos y la vainilla.", "Mezcle la harina, el bicarbonato, la sal y la canela, y agréguelos a velocidad baja solo hasta que no quede harina seca.", "Incorpore las chispas de chocolate.", "Porcione 6 oz cada una (13 porciones), etiquete con fecha. Al congelador en bolsas de galón."], "build": ["0.5 oz de mantequilla en el sartén", "6 oz de masa, presionada en el sartén", "Horno de piso 525°F arriba y abajo, unos 9 min", "Ralle un cuarto de tableta de Abuelita encima", "Crema batida (menú actual)"], "portions": [["Masa", "6 oz"], ["Mantequilla en el sartén", "0.5 oz"], ["Abuelita", "1/4 de tableta, rallada"], ["Horneado", "525°F arriba y abajo, unos 9 min"]], "notes": ["El tablero viejo lo terminaba con una bola de 4 oz de helado de vainilla. El menú nuevo dice crema batida. Use el menú salvo que Eric diga otra cosa.", "La masa se guarda en el congelador en bolsas de galón."], "allergens": "Lácteos, huevo, gluten."}}]]);
  (function addCookie() {
    if (B !== 'kitchen') return;
    if (!window.__vicioAddRecipes || typeof BOOK === 'undefined') return setTimeout(addCookie, 300);
    window.__vicioAddRecipes();
  })();

  var ticks = {}, openH = false;
  document.addEventListener('change', function (e) { var k = e.target && e.target.dataset && e.target.dataset.xh; if (k) ticks[k] = e.target.checked; });
  document.addEventListener('toggle', function (e) { if (e.target && e.target.id === 'x-health') openH = e.target.open; }, true);

  (function wrap() {
    if (typeof VIEWS === 'undefined' || !VIEWS) return setTimeout(wrap, 200);
    style();
    if (B === 'kitchen' && VIEWS.faq && !VIEWS.faq.__xref) {
      var f0 = VIEWS.faq;
      VIEWS.faq = function () { var out = f0.apply(this, arguments), c = healthCard(); if (openH) c = c.replace('<details class="card x-ref" id="x-health">', '<details class="card x-ref" id="x-health" open>'); return c + out; };
      VIEWS.faq.__xref = true;
    }
    if (B === 'foh' && VIEWS.training && !VIEWS.training.__xref) {
      var t0 = VIEWS.training;
      VIEWS.training = function () { var out = t0.apply(this, arguments); try { if (typeof tq !== 'undefined' && tq.items && tq.items.length) return out; } catch (e) {} return out + compsCard(); };
      VIEWS.training.__xref = true;
    }
    try { if (typeof render === 'function' && typeof ui !== 'undefined' && (ui.tab === 'faq' || ui.tab === 'training')) render(); } catch (e) {}
  })();
})();
