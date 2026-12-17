/* Neuron Model — figure composition module.
   10.1 × 2.9 cm. The artificial neuron that stands in for a real one: inputs x weighted by w and
   summed, the dot product w · x, then a nonlinearity f gives the output y. Inputs take x's hue and
   weights w's, as in the deck's dot-product apps. */
(function () {
  /* ---- Imports ----------------------------------------------------------- */
  var cm   = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var D    = window.Diagram;

  /* ---- Canvas + placement spacings --------------------------------------- */
  /* A two-column slide's column fits 10.1 cm at the deck's 1.5× import (431.5 pt). */
  var PAGE = { w: cm(10.1), h: cm(2.9) };

  /* ---- Type --------------------------------------------------------------- */
  var TEXT = { label: TYPE.slideBody.size };

  /* ---- Colour ------------------------------------------------------------- */
  var COLOR = { input: 'var(--graphic-tertiary)', edge: 'var(--edges)', curve: 'var(--graphic-primary)', box: 'var(--graphic-soft)' };

  /* ---- Layout knobs ------------------------------------------------------- */
  var LINE  = { edge: 'var(--line-width-strong)', curve: 'var(--line-width-strong)' };
  var HEAD  = { length: cm(0.2), width: cm(0.16) };
  var SUM   = { x: cm(4.1), y: cm(1.45), r: cm(0.45) };
  /* The inputs, from the sum's centre: their column, node centres, and ⋮; a name's distance from its node's centre. */
  var INPUT = { dx: cm(-3.05), dys: [cm(-1.0), cm(-0.3), cm(1.0)], dots: cm(0.4), r: cm(0.13), label: cm(0.3) };
  var F     = { gap: cm(0.75), w: cm(1.2), h: cm(1.0), radius: cm(0.08), pad: cm(0.15), gain: 9 };   /* the box, `gap` after the sum; the sigmoid's steepness */
  var OUT   = { arrow: cm(0.7), gap: cm(0.15) };
  var WEIGHT = { at: 0.42, lift: cm(0.28) };   /* a weight's label: how far along its edge, how far above it */

  /* ---- Content ------------------------------------------------------------ */
  var COPY = {
    inputs:  ['x_1', 'x_2', 'x_n'],
    weights: ['w_1', 'w_2', 'w_n'],
    sum: '\\Sigma',
    dot: '\\mathbf{w} \\cdot \\mathbf{x}',
    f: 'f',
    out: 'y = f(\\mathbf{w} \\cdot \\mathbf{x})',
    ariaLabel: 'An artificial neuron: inputs x 1 to x n, each multiplied by its weight w 1 to w n, are summed into the dot product w dot x, which a nonlinearity f turns into the output y.'
  };

  /* ---- Helpers ------------------------------------------------------------ */
  function r(n) { return Math.round(n * 100) / 100; }
  function xy(p) { return r(p[0]) + ' ' + r(p[1]); }

  /* A formula centred on (x, y), or starting or ending there. */
  function label(fig, tex, x, y, align, cls) {
    fig.math(tex, { x: x, y: y + TEXT.label * 0.3, size: TEXT.label, align: align || 'middle', cls: cls || '' });
  }

  /* ---- Draw --------------------------------------------------------------- */
  function draw(fig) {
    var d = D.create(PAGE.w, PAGE.h, { arrow: HEAD }), box = { stroke: COLOR.edge, strokeWidth: LINE.edge, fill: COLOR.box };
    var link = { arrow: true, gap: 0, appearance: { color: COLOR.edge, width: LINE.edge } };

    /* The sum, the inputs weighted into it, and the box of the nonlinearity it goes on to. */
    d.node('sum', { x: SUM.x - SUM.r, y: SUM.y - SUM.r, w: 2 * SUM.r, h: 2 * SUM.r, shape: 'circle', frame: true, appearance: box });
    INPUT.dys.forEach(function (dy, i) {
      var p = d.cross(['sum', { dx: INPUT.dx - INPUT.r }], ['sum', { dy: dy - INPUT.r }]);
      d.node('x' + i, { x: p.x, y: p.y, w: 2 * INPUT.r, h: 2 * INPUT.r, shape: 'circle', frame: true, appearance: { fill: COLOR.input, stroke: 'none' } });
      d.edge('x' + i + '.e', 'sum', link);
    });
    var f = d.cross(['sum.e', { dx: F.gap }], ['sum', { dy: -F.h / 2 }]);
    d.node('f', { x: f.x, y: f.y, w: F.w, h: F.h, radius: F.radius, frame: true, appearance: box });
    d.point('out', ['f.e', { dx: OUT.arrow }]);
    d.edge('sum', 'f', link);
    d.edge('f.e', 'out', link);
    fig.place(d.render('neuron-model'), { x: 0, y: 0, w: PAGE.w });

    /* Each input's name left of its node, and its weight above its edge. */
    INPUT.dys.forEach(function (_, i) {
      var name = d.cross(['x' + i, { dx: -INPUT.label }], 'x' + i), w = d.between('x' + i + '.e', 'sum', WEIGHT.at);
      label(fig, COPY.inputs[i], name.x, name.y, 'end', 'neuron-model-x');
      label(fig, COPY.weights[i], w.x, w.y - WEIGHT.lift, 'middle', 'neuron-model-w');
    });
    var dots = d.cross('x0', ['sum', { dy: INPUT.dots }]);
    label(fig, '\\vdots', dots.x, dots.y);

    label(fig, COPY.sum, SUM.x, SUM.y);
    label(fig, COPY.dot, SUM.x, SUM.y + SUM.r + TEXT.label);

    /* The sigmoid in its box, f above it. */
    var path = '', inner = { w: F.w - 2 * F.pad, h: F.h - 2 * F.pad };
    for (var k = 0; k <= 24; k++) {
      var u = k / 24, s = 1 / (1 + Math.exp(-F.gain * (u - 0.5)));
      path += (k ? ' L' : 'M') + xy([f.x + F.pad + u * inner.w, f.y + F.pad + (1 - s) * inner.h]);
    }
    fig.path(path, { fill: 'none', stroke: COLOR.curve, width: LINE.curve });
    label(fig, COPY.f, f.x + F.w / 2, f.y - TEXT.label * 0.7);

    var out = d.cross(['out', { dx: OUT.gap }], 'out');
    label(fig, COPY.out, out.x, out.y, 'start');
  }

  window.NeuronModelFigure = {
    width:     PAGE.w,
    height:    PAGE.h,
    title:     'Neuron Model',
    name:      'neuron-model',
    className: 'neuron-model-fig',
    ariaLabel: COPY.ariaLabel,
    draw:      draw
  };
})();
