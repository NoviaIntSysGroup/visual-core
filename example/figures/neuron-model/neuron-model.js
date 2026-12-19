/* Neuron Model — figure module.
   The artificial neuron that stands in for a real one: inputs x weighted by w and summed, the
   dot product w · x, then a nonlinearity f gives the output y. Inputs take x's hue and weights
   w's, as in the deck's dot-product apps. */
(function () {
  /* 1 · Imports */
  var cm   = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var D    = window.Diagram;

  /* 2 · Canvas */
  var PAGE = { w: cm(10.1), h: cm(2.9) };

  /* 3 · Type */
  var TEXT = { label: TYPE.slideBody.size };

  /* 4 · Colour */
  var COLOR = { input: 'var(--graphic-tertiary)', edge: 'var(--edges)', curve: 'var(--graphic-primary)', box: 'var(--graphic-soft)' };

  /* 5 · Layout */
  var LINE  = { edge: 'var(--line-width-strong)', curve: 'var(--line-width-strong)' };
  var HEAD  = { length: cm(0.2), width: cm(0.16) };
  var SUM   = { x: cm(4.1), y: cm(1.45), r: cm(0.45) };
  var INPUT = { dx: cm(-3.05), dys: [cm(-1.0), cm(-0.3), cm(1.0)], dots: cm(0.4), r: cm(0.13), label: cm(0.3) };
  var F     = { gap: cm(0.75), w: cm(1.2), h: cm(1.0), radius: cm(0.08), pad: cm(0.15), gain: 9 };
  var OUT   = { arrow: cm(0.7), gap: cm(0.15) };
  var WEIGHT = { at: 0.42, lift: cm(0.28) };

  /* 6 · Content */
  var COPY = {
    inputs:  ['x_1', 'x_2', 'x_n'],
    weights: ['w_1', 'w_2', 'w_n'],
    sum: '\\Sigma',
    dot: '\\mathbf{w} \\cdot \\mathbf{x}',
    f: 'f',
    out: 'y = f(\\mathbf{w} \\cdot \\mathbf{x})',
    ariaLabel: 'An artificial neuron: inputs x 1 to x n, each multiplied by its weight w 1 to w n, are summed into the dot product w dot x, which a nonlinearity f turns into the output y.'
  };

  /* 9 · Helpers, draw, export */
  function r(n) { return Math.round(n * 100) / 100; }
  function xy(p) { return r(p[0]) + ' ' + r(p[1]); }

  function label(fig, tex, x, y, align, cls) {
    fig.math(tex, { x: x, y: y + TEXT.label * 0.3, size: TEXT.label, align: align || 'middle', cls: cls || '' });
  }

  function draw(fig) {
    var d = D.create(PAGE.w, PAGE.h, { arrow: HEAD }), box = { stroke: COLOR.edge, strokeWidth: LINE.edge, fill: COLOR.box };
    var link = { arrow: true, gap: 0, appearance: { color: COLOR.edge, width: LINE.edge } };

    d.node('sum', { x: SUM.x - SUM.r, y: SUM.y - SUM.r, w: 2 * SUM.r, h: 2 * SUM.r, shape: 'circle', frame: true, appearance: box });
    INPUT.dys.forEach(function (dy, i) {
      d.node('x' + i, { at: ['sum', { dx: INPUT.dx, dy: dy }], w: 2 * INPUT.r, h: 2 * INPUT.r, shape: 'circle', frame: true, appearance: { fill: COLOR.input, stroke: 'none' } });
      d.edge('x' + i + '.e', 'sum', link);
    });
    d.node('f', { at: ['sum.e', { dx: F.gap }], anchor: 'w', w: F.w, h: F.h, radius: F.radius, frame: true, appearance: box });
    var f = d.at('f.nw');
    d.point('out', ['f.e', { dx: OUT.arrow }]);
    d.edge('sum', 'f', link);
    d.edge('f.e', 'out', link);
    fig.place(d.render('neuron-model'), { x: 0, y: 0, w: PAGE.w });

    INPUT.dys.forEach(function (_, i) {
      var name = d.at(['x' + i, { dx: -INPUT.label }]), w = d.between('x' + i + '.e', 'sum', WEIGHT.at);
      label(fig, COPY.inputs[i], name.x, name.y, 'end', 'neuron-model-x');
      label(fig, COPY.weights[i], w.x, w.y - WEIGHT.lift, 'middle', 'neuron-model-w');
    });
    var dots = d.cross('x0', ['sum', { dy: INPUT.dots }]);
    label(fig, '\\vdots', dots.x, dots.y);

    label(fig, COPY.sum, SUM.x, SUM.y);
    label(fig, COPY.dot, SUM.x, SUM.y + SUM.r + TEXT.label);

    var path = '', inner = { w: F.w - 2 * F.pad, h: F.h - 2 * F.pad };
    for (var k = 0; k <= 24; k++) {
      var u = k / 24, s = 1 / (1 + Math.exp(-F.gain * (u - 0.5)));
      path += (k ? ' L' : 'M') + xy([f.x + F.pad + u * inner.w, f.y + F.pad + (1 - s) * inner.h]);
    }
    fig.path(path, { fill: 'none', stroke: COLOR.curve, width: LINE.curve });
    label(fig, COPY.f, f.x + F.w / 2, f.y - TEXT.label * 0.7);

    var out = d.at(['out', { dx: OUT.gap }]);
    label(fig, COPY.out, out.x, out.y, 'start');
  }

  /* Figure · 10.1 × 2.9 cm · still · an artificial neuron: weighted inputs summed */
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
