/* Summary — figure composition module.
   The dot-products deck's Summary slide's three 3.0 × 3.0 cm thumbnails side by side, as on
   the slide: a receptive field, a search, a classifier. Each is drawn in the file of the
   figure it summarizes; this one only places them. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm;
  var PARTS = [window.SummaryFieldsFigure, window.SummarySearchFigure, window.SummaryClassifierFigure];

  /* 2 · Canvas ------------------------------------------------------------- */
  var GAP = cm(0.6);   /* between the thumbnails */

  /* 9 · Helpers → draw → export ------------------------------------------- */
  window.SummaryFigure = {
    width: PARTS.reduce(function (w, M) { return w + M.width; }, 0) + (PARTS.length - 1) * GAP,
    height: Math.max.apply(null, PARTS.map(function (M) { return M.height; })),
    title: 'Summary', name: 'summary', className: 'summary-fig',
    ariaLabel: PARTS.map(function (M) { return M.ariaLabel; }).join(' '),
    parts: PARTS,
    draw: function (fig) {
      PARTS.reduce(function (x, M) { fig.nestModule(M, { x: x, y: 0 }); return x + M.width + GAP; }, 0);
    }
  };
})();
