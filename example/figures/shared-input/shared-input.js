/* Shared Input — figure composition module.
   10.1 × ~7.5 cm, 7 steps. Many neurons look at the same input x. Each of the first steps lights the
   edges into one neuron, the rest staying in the default edge colour, and writes that neuron's
   f(xᵀw) at its output on the right; the outputs stay once written. Then three equations, aligned
   on =, are written under the network: W, xᵀW, and XᵀW, one gap above, between, and below them,
   the = column under the input dots. A short note on the right of the last says what XᵀW is. */
(function () {
  /* ---- Imports ----------------------------------------------------------- */
  var cm   = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var D    = window.Diagram;

  /* ---- Canvas + placement spacings --------------------------------------- */
  /* A two-column slide's column fits 10.1 cm at the deck's 1.5× import (431.5 pt); its figure budget is 7.7 cm tall (330 pt). */
  var PAGE = { w: cm(10.1) };   /* the height falls out of the equations: see GEO */

  /* ---- Type --------------------------------------------------------------- */
  var TEXT = { label: TYPE.slideBody.size, math: TYPE.slideBody.size };
  var ROW  = { note: TYPE.slideBody.size * 1.3 };   /* note lines */

  /* ---- Colour ------------------------------------------------------------- */
  var COLOR = {
    input: 'var(--graphic-tertiary)', edge: 'var(--edges)', node: 'var(--graphic-soft)', active: 'var(--graphic-primary)'
  };

  /* ---- Layout knobs ------------------------------------------------------- */
  /* Theme line widths: thin for unlit edges, strong for the lit ones, rings, and arrows. */
  var LINE   = { edge: 'var(--line-width)', active: 'var(--line-width-strong)', node: 'var(--line-width-strong)' };
  var HEAD   = { length: cm(0.2), width: cm(0.16) };
  /* Two columns on one row, each node's centre and the ⋮ measured from it; a name's distance from its input's centre. */
  var INPUT  = { x: cm(2.6), y: cm(1.75), dys: [cm(-1.05), cm(-0.25), cm(1.05)], dots: cm(0.35), r: cm(0.13), label: cm(0.3) };
  var NEURON = { dx: cm(3.3), dys: [cm(-1.15), cm(-0.25), cm(1.15)], dots: cm(0.45), r: cm(0.32) };   /* dx: from the inputs' column */
  var OUT    = { arrow: cm(0.75), gap: cm(0.15) };   /* output arrow length; its label's gap */
  var EQ     = { gap: cm(0.3), note: cm(0.3) };   /* space above, between, below; matrix to its note */

  /* ---- Content ------------------------------------------------------------ */
  var COPY = {
    inputs:  ['x_1', 'x_2', 'x_n'],
    neurons: ['1', '2', 'm'],
    out:     ['f(\\mathbf{x}^\\top \\mathbf{w}_1)', 'f(\\mathbf{x}^\\top \\mathbf{w}_2)', 'f(\\mathbf{x}^\\top \\mathbf{w}_m)'],
    note: ['k inputs', 'at once:', 'matrix–matrix', 'product'],
    /* Each equation's left side up to its =, and its right side. */
    rows: [
      ['\\mathbf{W} = {}', '\\begin{bmatrix} \\mathbf{w}_1 & \\mathbf{w}_2 & \\cdots & \\mathbf{w}_m \\end{bmatrix} \\in \\mathbb{R}^{n \\times m}'],
      ['\\mathbf{x}^\\top \\mathbf{W} = {}', '\\begin{bmatrix} \\mathbf{x}^\\top \\mathbf{w}_1 & \\mathbf{x}^\\top \\mathbf{w}_2 & \\cdots & \\mathbf{x}^\\top \\mathbf{w}_m \\end{bmatrix}'],
      ['\\mathbf{X}^\\top \\mathbf{W} = {}', '\\begin{bmatrix} \\mathbf{x}_1^\\top \\mathbf{w}_1 & \\cdots & \\mathbf{x}_1^\\top \\mathbf{w}_m \\\\ \\vdots & \\ddots & \\vdots \\\\ \\mathbf{x}_k^\\top \\mathbf{w}_1 & \\cdots & \\mathbf{x}_k^\\top \\mathbf{w}_m \\end{bmatrix}']
    ],
    ariaLabel: 'Inputs x 1 to x n all feed neurons 1, 2 to m. One neuron at a time has its incoming edges lit and its output f of x transpose w j written beside it. Then W is the matrix with w 1 to w m as columns, x transpose W holds every neuron’s dot product with x, and with k inputs as the rows of X transpose, X transpose W is the matrix of every input’s dot product with every template.'
  };

  /* ---- Steps --------------------------------------------------------------
     One record per step: the neuron whose edges are lit (null: none), how many outputs are written,
     and how many equations are written. */
  var STEP = [
    { lit: null, outputs: 0, rows: 0 },
    { lit: 0,    outputs: 1, rows: 0 },
    { lit: 1,    outputs: 2, rows: 0 },
    { lit: 2,    outputs: 3, rows: 0 },
    { lit: null, outputs: 3, rows: 1 },
    { lit: null, outputs: 3, rows: 2 },
    { lit: null, outputs: 3, rows: 3 }
  ];

  /* ---- Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var bottom = INPUT.y + NEURON.dys[NEURON.dys.length - 1] + NEURON.r;   /* the network's lowest edge */
    /* Each equation's parts measured, then stacked: baseline = top + the taller part's rise. */
    var rows = COPY.rows.map(function (row) {
      var a = measure(row[0]), b = measure(row[1]);
      return { lhs: a.w, rhs: b.w, rise: Math.max(a.h - a.depth, b.h - b.depth), drop: Math.max(a.depth, b.depth) };
    });
    var top = bottom + EQ.gap;
    rows.forEach(function (row) {
      row.y = top + row.rise;
      top = row.y + row.drop + EQ.gap;
    });
    /* The split sits after the = and its trailing space; half of " = {}" is how far the = centre lies before it. */
    var eqX = INPUT.x + (measure('a = {}').w - measure('a').w) / 2;
    return (_geo = { rows: rows, eqX: eqX, h: top });
  }

  /* ---- Helpers ------------------------------------------------------------ */
  function measure(tex, size) { return window.Tex.render(tex, { unitsPerEm: size || TEXT.math }); }

  /* A label centred on (x, y), or with its start or end there. */
  function label(fig, tex, x, y, align, cls) {
    fig.math(tex, { x: x, y: y + TEXT.label * 0.3, size: TEXT.label, align: align || 'middle', cls: cls || '' });
  }

  /* ---- Draw --------------------------------------------------------------- */
  function draw(fig, step) {
    var s = STEP[step], g = GEO(), d = D.create(PAGE.w, g.h, { arrow: HEAD });
    d.point('inputs', { x: INPUT.x, y: INPUT.y });
    d.point('neurons', ['inputs', { dx: NEURON.dx }]);

    /* The inputs, and the neurons with their output arrows. */
    INPUT.dys.forEach(function (dy, i) {
      var p = d.cross(['inputs', { dx: -INPUT.r }], ['inputs', { dy: dy - INPUT.r }]);
      d.node('x' + i, { x: p.x, y: p.y, w: 2 * INPUT.r, h: 2 * INPUT.r, shape: 'circle', frame: true, appearance: { fill: COLOR.input, stroke: 'none' } });
    });
    NEURON.dys.forEach(function (dy, j) {
      var p = d.cross(['neurons', { dx: -NEURON.r }], ['neurons', { dy: dy - NEURON.r }]);
      d.node('n' + j, { x: p.x, y: p.y, w: 2 * NEURON.r, h: 2 * NEURON.r, shape: 'circle', frame: true, appearance: { fill: COLOR.node, stroke: COLOR.edge, strokeWidth: LINE.node } });
      d.point('out' + j, ['n' + j + '.e', { dx: OUT.arrow }]);
      d.edge('n' + j + '.e', 'out' + j, { arrow: true, gap: 0, appearance: { width: LINE.node } });
    });

    /* Every input feeds every neuron; the lit neuron's edges are drawn last, on top. */
    [false, true].forEach(function (lit) {
      NEURON.dys.forEach(function (_, j) {
        if ((s.lit === j) !== lit) return;
        INPUT.dys.forEach(function (_, i) {
          d.edge('x' + i + '.e', 'n' + j, { arrow: true, gap: 0, appearance: lit ? { color: COLOR.active, width: LINE.active } : { width: LINE.edge } });
        });
      });
    });
    fig.place(d.render('shared-input-' + step), { x: 0, y: 0, w: PAGE.w });

    /* The inputs' names, the neurons' numbers, and each output once its step has come. */
    INPUT.dys.forEach(function (_, i) {
      var p = d.cross(['x' + i, { dx: -INPUT.label }], 'x' + i);
      label(fig, COPY.inputs[i], p.x, p.y, 'end', 'shared-input-x');
    });
    NEURON.dys.forEach(function (_, j) {
      var p = d.between('n' + j, 'n' + j), out = d.cross(['out' + j, { dx: OUT.gap }], 'out' + j);
      label(fig, COPY.neurons[j], p.x, p.y);
      if (j < s.outputs) label(fig, COPY.out[j], out.x, out.y, 'start');
    });
    [['inputs', INPUT], ['neurons', NEURON]].forEach(function (c) {
      var p = d.cross(c[0], [c[0], { dy: c[1].dots }]);
      label(fig, '\\vdots', p.x, p.y);
    });

    /* The equations written so far, each split at its = and aligned on it. */
    COPY.rows.slice(0, s.rows).forEach(function (row, k) {
      fig.math(row[0], { x: g.eqX, y: g.rows[k].y, size: TEXT.math, align: 'end' });
      fig.math(row[1], { x: g.eqX, y: g.rows[k].y, size: TEXT.math, align: 'start' });
    });

    /* The note, with the last equation, on its right and centred on the matrix's middle row. */
    if (s.rows === COPY.rows.length) {
      var last = g.rows[s.rows - 1];
      fig.text(COPY.note, { x: g.eqX + last.rhs + EQ.note, y: last.y - ROW.note * (COPY.note.length - 1) / 2 + TEXT.math * 0.35,
        align: 'start', role: 'slideBody', lineHeight: ROW.note });
    }
  }

  window.SharedInputFigure = {
    width:     PAGE.w,
    get height() { return GEO().h; },   /* derived: the equations stacked */
    title:     'Shared Input',
    name:      'shared-input',
    className: 'shared-input-fig',
    ariaLabel: COPY.ariaLabel,
    steps:     STEP.length,
    draw:      draw
  };
})();
