/* Brain History — figure module.
   Every history card of the neuroscience deck in date order, two rows of four: the ones its two
   timelines show, and the spares, Descartes and the ion channels. Each card is its own figure
   in its own file; this one only places them, each on its last frame. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var ROWS = [
    [window.GalenFigure, window.DescartesFigure, window.GalvaniFigure, window.NerveImpulseFigure],
    [window.BrocaWernickeFigure, window.NeuronZoomFigure, window.PenfieldFigure, window.IonChannelsFigure]
  ];

  /* 2 · Canvas */
  var GAP = cm(0.6);

  /* 8 · Derived */
  function rowWidth(row) { return row.reduce(function (w, M) { return w + M.width; }, 0) + (row.length - 1) * GAP; }
  function rowHeight(row) { return Math.max.apply(null, row.map(function (M) { return M.height; })); }

  /* 9 · Helpers, draw, export */
  var PARTS = [].concat.apply([], ROWS);
  /* Figure · 17.8 × 5.3 cm · still · the neuroscience history cards in date order */
  window.BrainHistoryFigure = {
    width: Math.max.apply(null, ROWS.map(rowWidth)),
    height: ROWS.reduce(function (h, row) { return h + rowHeight(row); }, 0) + (ROWS.length - 1) * GAP,
    title: 'Brain History', name: 'brain-history', className: 'brain-history-fig',
    ariaLabel: PARTS.map(function (M) { return M.ariaLabel; }).join(' '),
    parts: PARTS,
    draw: function (fig) {
      ROWS.reduce(function (y, row) {
        row.reduce(function (x, M) {
          fig.nestModule(M, { x: x, y: y, step: M.steps > 1 ? M.steps - 1 : null });
          return x + M.width + GAP;
        }, 0);
        return y + rowHeight(row) + GAP;
      }, 0);
    }
  };
})();
