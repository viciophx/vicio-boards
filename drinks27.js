/* Vicio FOH: the cocktail and beer menu as printed Nov 27 2026 is live (Eric: "switch the board to it now"). Loaded by
   config.js; FOH only.
   - Drinks page groups: Clásicos, Más Mexicano, Specialties, House shots, Mocktails, then Beer, Seltzers and No alcohol.
     Drinks that left the menu (the margaritas, Mezcal Paloma, San Carlos Paloma, Tequila Lemon Drop, Vegas Bomb) move to
     "Not on the current menu?", which only managers and Bartender view see.
   - Builds and prices come from the printed menu and Eric's Nov 12 specs. The draft has no glass, ice, method or garnish;
     the ones here are standard bar practice and each drink says so until Eric confirms. The Negroni's Campari and vermouth
     amounts and the M&M shot are not written anywhere yet, so those show as specs still missing.
   - Dec 5 2026: the Cl\u00e1sicos and M\u00e1s Mexicano specs are the Beverage Director's handwritten sheets (glass, method,
     garnish, builds), including the Negroni amounts, Dolin Rouge, Granada-Vallet, El Guel in the Carajillo and the $1 spicy add-on.
   - Beer list: the seven printed beers and prices.
   - Bartender Today buttons go to the new groups, and the "New cocktail menu, coming soon" button is gone. */
(function () {
  if (window.__vicioDrinks27 || window.VICIO_BOARD !== 'foh') return;
  window.__vicioDrinks27 = true;
  var SPD = 'Spec from the Beverage Director (handwritten sheets, Dec 5 2026).', SPICY = 'Make it spicy for $1: add 2 dashes of habanero bitters.';
  var SUG = 'Glass, ice, method and garnish are suggested (standard bar practice) until Eric confirms them.';
  function d(id, name, group, price, menu, build, glass, ice, method, rim, garnish, notes, warn) {
    return { id: id, name: name, group: group, price: price, menu: menu, glass: glass, ice: ice, build: build, method: method, rim: rim || '', garnish: garnish, notes: notes || [SUG], warn: warn || '', spec: build.length > 0 && build.every(function (b) { return String(b[0]).trim(); }) };
  }
  var NEW = [
    d('n27_daiquiri', 'Daiquiri', 'Cl\u00e1sicos', '$10', 'Rum, lime, house simple syrup', [['2 oz', 'Flor de Ca\u00f1a rum'], ['1 oz', 'Lime juice'], ['0.75 oz', 'House simple syrup']], '7 oz coupe', 'None', 'Combine in a tin, shake, double strain', '', 'Lime wedge', [SPD, SPICY]),
    d('n27_centrico', 'Centrico Marg', 'Cl\u00e1sicos', '$10', 'Tequila, house made sour mix, orange liqueur', [['2 oz', 'House tequila mix'], ['2 oz', 'House sour mix']], 'Fluted double rocks (the Old Fashioned glass)', 'Fresh ice', 'Combine in a tin, shake, single strain over fresh ice', 'Salt', 'Lime wedge', [SPD, SPICY, 'Tequila mix (batch): 3 parts tequila, 1 part triple sec, 0.45 part agave, by weight.', 'House sour mix (batch): equal parts lemon juice, lime juice and house simple syrup, by weight.']),
    d('n27_paloma', 'Paloma en Botella', 'Cl\u00e1sicos', '$10', 'Tequila, lime, grapefruit Jarritos', [['2 oz', 'Real de Valle tequila'], ['1 oz', 'Lime juice'], ['1 bottle', 'Grapefruit Jarritos, Taj\u00edn rimmed']], 'Served in the Jarritos bottle. No glass', 'None', 'Rim a grapefruit Jarritos with Taj\u00edn, pour out about 4 oz, then slowly fill with the tequila and lime', 'Taj\u00edn', 'Lime wedge', [SPD, SPICY]),
    d('n27_oldfash', 'Old Fashioned', 'Cl\u00e1sicos', '$10', 'Bourbon, house simple syrup, Angostura and orange bitters', [['2 oz', 'Old Grand Dad Bottled in Bond bourbon'], ['0.25 oz', 'House simple syrup'], ['2 dashes', 'Angostura bitters'], ['2 dashes', 'Orange bitters']], 'Regular double rocks', '1 large cube', 'Combine in a mixing glass, stir 25 to 30 seconds, double strain', '', 'Orange peel', [SPD, SPICY, 'The sheet does not say what ice goes in the glass; the large cube is kept from before.']),
    d('n27_negroni', 'Negroni', 'Cl\u00e1sicos', '$12', 'Gin, bitter liqueur, sweet vermouth', [['1 oz', 'Waterloo Gin'], ['1 oz', 'Dolin Rouge sweet vermouth'], ['1 oz', 'Campari']], 'Double rocks', '1 large cube', 'Combine in a mixing glass, stir 25 to 30 seconds', '', 'Expressed orange peel', [SPD, 'The sheet does not say what ice goes in the glass; the large cube is kept from before.']),
    d('n27_martini', 'Martini', 'Cl\u00e1sicos', '$12', 'Gin or vodka: dirty, classic or bone dry', [['2 oz + 1 oz', 'Dirty: gin or vodka + olive brine'], ['2.5 oz + 0.5 oz', 'Classic: gin or vodka + Dolin Dry Vermouth'], ['3 oz', 'Bone dry: gin or vodka only']], '7 oz coupe', 'None', 'Ask: stirred or shaken? Stir 25 to 30 seconds, or shake until very cold', '', 'Dirty: 2 olives. Classic and bone dry: lemon twist', [SPD, 'Ask the guest: gin or vodka (Waterloo Gin or Tito\u2019s), and stirred or shaken.']),
    d('n27_espresso', 'Espresso Martini', 'Cl\u00e1sicos', '$12', 'Vodka, cold brew, house simple syrup', [['2 oz', 'Tito\u2019s vodka'], ['1 oz', 'Cold brew'], ['0.75 oz', 'House simple syrup']], '7 oz coupe', 'None', 'Whip shake (small tin a quarter full of ice, shake hard), double strain', '', 'One coffee bean', [SPD]),
    d('n27_funky', 'Funky Daiquiri', 'M\u00e1s Mexicano', '$14', 'Charanda (Mexican rum), lime, house piloncillo syrup', [['2 oz', 'Uruapan Charanda Blanco'], ['1 oz', 'Lime juice'], ['0.75 oz', 'House simple syrup']], '7 oz coupe', 'None', 'Combine in a tin, shake, double strain', '', 'Lime wedge', [SPD, 'The sheet says house simple syrup; the printed menu says piloncillo syrup.']),
    d('n27_mexof', 'Mexican Old Fashioned', 'M\u00e1s Mexicano', '$14', 'Mexican heirloom corn whiskey, house piloncillo syrup, orange and Aztec chocolate bitters', [['2 oz', 'Sierra Norte Yellow corn whiskey'], ['0.25 oz', 'House piloncillo syrup'], ['2 dashes', 'Orange bitters'], ['2 dashes', 'Aztec Chocolate bitters']], 'Faceted rocks glass', '1 large cube', 'Combine in a mixing glass, stir 20 to 30 seconds, double strain', '', 'Expressed orange peel', [SPD, 'The sheet does not say what ice goes in the glass; the large cube is kept from before.']),
    d('n27_mezneg', 'Mezcal Negroni', 'M\u00e1s Mexicano', '$14', 'Mezcal, Mexican bitter liqueur, sweet vermouth', [['1 oz', 'Fidencio mezcal'], ['1 oz', 'Granada-Vallet'], ['1 oz', 'Dolin Rouge sweet vermouth']], 'Faceted rocks glass', '1 large cube', 'Combine in a mixing glass, stir 20 to 30 seconds, double strain', '', 'Expressed orange peel', [SPD, 'The sheet does not say what ice goes in the glass; the large cube is kept from before.']),
    d('n27_carajillo', 'Carajillo', 'M\u00e1s Mexicano', '$14', 'Cold brew, licor de hierbas y vainilla', [['1.5 oz', 'Cold brew'], ['1.5 oz', 'El Guel licor de hierbas y vainilla']], 'Regular double rocks', 'Fresh ice', 'Whip shake (small tin a quarter full of ice, shake hard), double strain', '', 'Expressed orange peel', [SPD, 'Batched: pour 3 oz of the batch.', 'The sheet does not say what ice goes in the glass; fresh ice is kept from before.']),
    d('n27_boiler', 'Boilermaker', 'Specialties', '$8', 'Miller High Life Pony, shot of tequila', [['1', 'Miller High Life Pony'], ['1 shot (1.5 oz)', 'Real del Valle tequila']], 'Pony bottle + shot glass', 'None', 'Serve side by side', '', 'None', ['The tequila is Real del Valle (Eric, Dec 1). The 1.5 oz shot size is assumed until Eric confirms.']),
    d('n27_mm', 'M&M', 'House shots', '$8', 'House shot', [], 'Shot', '', '', '', '', ['New house shot on the Nov 27 menu. The spec is not written yet. Ask Eric.'])
  ];
  var MOVE = { guava_goddess: 'Specialties', green_tea: 'House shots', mexican_candy: 'House shots' };
  var PRICE = { guava_goddess: '$16', green_tea: '$8', mexican_candy: '$8' };
  var GROUPS = ['Cl\u00e1sicos', 'M\u00e1s Mexicano', 'Specialties', 'House shots', 'Mocktails', 'Not on the current menu?'];
  var BEER = [['Miller High Life', '$6', '', ''], ['Miller High Life Pony', '$4', '', ''], ['Church Music', '$7', '', ''], ['Michelob Ultra', '$6', '', ''], ['Dos Equis', '$6', '', ''], ['Sana Clara', '$6', '', ''], ['Sana Negra', '$6', '', '']];
  var ES = { 'Cl\u00e1sicos': 'Cl\u00e1sicos', 'M\u00e1s Mexicano': 'M\u00e1s Mexicano', Specialties: 'Especialidades', 'House shots': 'Shots de la casa', Mocktails: 'Sin alcohol', Beer: 'Cerveza' };
  function apply() {
    if (typeof DRINKS === 'undefined' || typeof DGROUPS === 'undefined' || typeof BARMENU === 'undefined') return false;
    if (apply.done) return true; apply.done = true;
    DRINKS.forEach(function (x) {
      if (MOVE[x.id]) { x.group = MOVE[x.id]; if (PRICE[x.id]) x.price = PRICE[x.id]; }
      else if (/^(Margaritas|Cocktails|Shots)$/.test(x.group)) x.group = 'Not on the current menu?';
    });
    var g = DRINKS.find(function (x) { return x.id === 'guava_goddess'; });
    /* Eric, Dec 1: the tequila is Real del Valle and the mezcal is La Vieja Taberna. */
    if (g) g.build = (g.build || []).map(function (r) { return /^tequila$/i.test(String(r[1]).trim()) ? [r[0], 'Real del Valle tequila'] : /^mezcal$/i.test(String(r[1]).trim()) ? [r[0], 'La Vieja Taberna (mezcal)'] : r; });
    /* Eric, Dec 1: the Mexican Candy's tamarind is Agavales Spicy Tamarindo. */
    var mc = DRINKS.find(function (x) { return x.id === 'mexican_candy'; });
    if (mc) mc.build = (mc.build || []).map(function (r) { return /^tamarind$/i.test(String(r[1]).trim()) ? [r[0], 'Agavales Spicy Tamarindo'] : r; });
    if (g) { g.menu = 'Tequila, mezcal, guava, Aperol, lime, grapefruit, basil tincture'; g.notes = (g.notes || []).concat(['The Nov 27 menu says basil tincture. The spec still says muddled basil until Eric sets the tincture amount.']); }
    /* Eric, Dec 1: every beer's weekly par is 32 cans, on the beer cooler count too. */
    try { COUNTFORMS.forEach(function (f) { if (f.id !== 'inv_beer') return; f.desc = String(f.desc).replace(/Par is 16 unless noted\./, 'Par is 32 cans for every beer.'); f.groups.forEach(function (g) { g[1].forEach(function (it) { it[4] = 32; if (/No par set/i.test(it[3])) it[3] = ''; }); }); }); } catch (e) {}
    NEW.forEach(function (n) { if (!DRINKS.some(function (x) { return x.id === n.id; })) DRINKS.push(n); });
    DGROUPS.length = 0; GROUPS.forEach(function (x) { DGROUPS.push(x); });
    BARMENU.forEach(function (row) { if (row[0] === 'Beer') row[2] = BEER.slice(); });
    for (var i = BARMENU.length - 1; i >= 0; i--) if (/^(Featured cocktail|Cocktails|Shots)$/.test(BARMENU[i][0])) BARMENU.splice(i, 1);
    return true;
  }
  function es() { try { return ui.lang === 'es'; } catch (e) { return false; } }
  function barButtons() {
    var row = document.querySelector('#x-barq .x-barqrow'); if (!row || row.dataset.n27) return;
    row.dataset.n27 = '1';
    row.innerHTML = ['Cl\u00e1sicos', 'M\u00e1s Mexicano', 'Specialties', 'House shots', 'Beer'].map(function (g, i) {
      return '<button type="button" class="btn' + (i === 0 ? ' primary' : '') + '" data-barq="' + g + '">' + (es() ? ES[g] || g : g) + '</button>';
    }).join('');
  }
  var st = document.createElement('style'); st.textContent = '.x-nmbtn{display:none!important}'; document.head.appendChild(st);
  (function start() {
    if (!apply() || typeof render !== 'function') return setTimeout(start, 150);
    try { if (ui.dSel && !DRINKS.some(function (x) { return x.id === ui.dSel && x.group !== 'Not on the current menu?'; }) && !/^b:/.test(ui.dSel)) ui.dSel = 'n27_daiquiri'; } catch (e) {}
    var r0 = render; render = function () { var out = r0.apply(this, arguments); setTimeout(function () { try { barButtons(); } catch (e) {} }, 0); return out; };
    render();
  })();
})();
