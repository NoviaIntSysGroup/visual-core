/* Two Lines Meet — figure composition module.
   The history-of-AI deck's Two Lines Meet timeline cards, as on the slide: the brain line
   above (Broca and Wernicke, the neuron, Penfield), the computation line below (Boole, the
   program, the Turing test). Each card is its own played figure in its own folder; this one
   only places them, in two rows, each card on its last frame. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm;
  var ROWS = [
    [window.BrocaWernickeFigure, window.NeuronZoomFigure, window.PenfieldFigure],
    [window.BooleLogicFigure, window.ProgramStepsFigure, window.TuringTestFigure]
  ];

  /* 2 · Canvas ------------------------------------------------------------- */
  var GAP = cm(0.6);   /* between cards, across and down */

  /* 8 · Derived ------------------------------------------------------------ */
  function rowWidth(row) { return row.reduce(function (w, M) { return w + M.width; }, 0) + (row.length - 1) * GAP; }
  function rowHeight(row) { return Math.max.apply(null, row.map(function (M) { return M.height; })); }

  /* 9 · Helpers → draw → export ------------------------------------------- */
  var PARTS = [].concat.apply([], ROWS);
  window.TwoLinesMeetFigure = {
    width: Math.max.apply(null, ROWS.map(rowWidth)),
    height: ROWS.reduce(function (h, row) { return h + rowHeight(row); }, 0) + (ROWS.length - 1) * GAP,
    title: 'Two Lines Meet', name: 'two-lines-meet', className: 'two-lines-meet-fig',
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
