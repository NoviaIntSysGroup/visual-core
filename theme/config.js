/* Config: the figure font and per-role type scale, as values the figure kit measures
   text with; the JS counterpart of theme.css. Exposes window.Config. Loaded before
   the kits. */
(function () {
  var Config = {
    figure: {
      // Helvetica is a base-14 PDF font and Arial is metric-compatible with it
      font: 'Arial, Helvetica, "Liberation Sans", sans-serif',

      type: {
        label:       { size: 10, weight: 400, style: 'normal' },
        title:       { size: 10, weight: 700, style: 'normal' },
        subtitle:    { size: 10, weight: 400, style: 'italic' },
        slideBody:   { size: 10.6, weight: 400, style: 'normal' },
        slideDetail: { size: 8,  weight: 400, style: 'normal' },
        body:        { size: 8,  weight: 400, style: 'normal' },
        legend:      { size: 6,  weight: 400, style: 'normal' },
        fine:        { size: 6,  weight: 400, style: 'normal' }
      }
    }
  };

  if (document.documentElement) {
    document.documentElement.style.setProperty('--f-figure', Config.figure.font);
  }

  window.Config = Config;
})();
