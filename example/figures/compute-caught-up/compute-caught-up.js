/* Compute and Data Caught Up — figure composition module.
   The history-of-AI deck's Compute and Data Caught Up timeline cards, as on the slide: the
   four Compute and Data cards above, each one's Model Skills card under it. Each card is its
   own figure in those two files; this one only places them, each on its last frame. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm;
  var ROWS = [
    [window.PerceptronScaleFigure, window.LenetScaleFigure, window.AlexnetScaleFigure, window.FrontierScaleFigure],
    [window.PerceptronSkillFigure, window.LenetSkillFigure, window.AlexnetSkillFigure, window.FrontierSkillFigure]
  ];

  /* 2 · Canvas ------------------------------------------------------------- */
  var GAP = cm(0.4);   /* between cards, across and down */

  /* 8 · Derived ------------------------------------------------------------ */
  function rowWidth(row) { return row.reduce(function (w, M) { return w + M.width; }, 0) + (row.length - 1) * GAP; }
  function rowHeight(row) { return Math.max.apply(null, row.map(function (M) { return M.height; })); }

  /* 9 · Helpers → draw → export ------------------------------------------- */
  var PARTS = [].concat.apply([], ROWS);
  window.ComputeCaughtUpFigure = {
    width: Math.max.apply(null, ROWS.map(rowWidth)),
    height: ROWS.reduce(function (h, row) { return h + rowHeight(row); }, 0) + (ROWS.length - 1) * GAP,
    title: 'Compute and Data Caught Up', name: 'compute-caught-up', className: 'compute-caught-up-fig',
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
