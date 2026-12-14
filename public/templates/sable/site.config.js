// Swap these for a real business. Everything else is edited in /templates/sable.
window.SITE = {
  brand: 'Sable',
  email: 'hello@example.com',
  phone: '+34 600 000 000',
};

// Personalisation section. One entry per car. Pictures are assets/cfg/<car>-paint-<id>.webp, <car>-rim-<id>.webp (same side
// view, only the wheels differ) and <car>-in-<id>.webp. An id of '' means the standard car picture, assets/<photo>.webp.
// wheels: [x%, y%] centre of the front and rear wheel in the side picture, then the wheel's radius as % of its width.
(() => {
  const rims = [['', 'Standard'], ['black', 'Gloss black'], ['mono', 'Polished disc']];
  const interiors = [['black', 'Black', '#141414'], ['tan', 'Cognac', '#8a4b22'], ['ivory', 'Ivory', '#ddd3bf']];
  window.SITE.configurator = [
    { id: 'roadster', name: 'Roadster', photo: 'side', wheels: [[32.1, 66.2], [71.9, 65.5], 4.35], rims: [['', 'Gloss black'], ['mono', 'Polished disc']], interiors,
      paints: [['', 'Obsidian black', '#0c0c0e'], ['silver', 'Liquid silver', '#c3c6cb'], ['red', 'Racing red', '#8d0f12'], ['blue', 'Sapphire blue', '#173a86']] },
    { id: 'gt', name: 'Gran Turismo', photo: 'gt', wheels: [[26.7, 65], [71.9, 64.9], 4.85], rims, interiors,
      paints: [['', 'Midnight blue', '#141b33'], ['black', 'Jet black', '#0b0b0c'], ['silver', 'Liquid silver', '#c3c6cb'], ['red', 'Burgundy', '#4f0d17']] },
    { id: 'suv', name: 'Terrain', photo: 'suv', wheels: [[31.4, 66.9], [71, 66.6], 4.55], rims, interiors,
      paints: [['', 'Forest green', '#1d3b2a'], ['black', 'Jet black', '#0b0b0c'], ['white', 'Pearl white', '#e4e3de'], ['sand', 'Desert sand', '#b29b76']] },
    { id: 'ev', name: 'Electric', photo: 'ev', wheels: [[30.5, 65.5], [70.3, 65.5], 4.2], rims, interiors,
      paints: [['', 'Pearl white', '#e9e9e6'], ['black', 'Jet black', '#0b0b0c'], ['blue', 'Sapphire blue', '#173a86'], ['grey', 'Graphite', '#4a4d52']] },
  ];
})();
