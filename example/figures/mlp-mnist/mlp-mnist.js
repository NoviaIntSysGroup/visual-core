/* MLP MNIST — figure composition module.
   10.1 × ~7.1 cm, 5 steps. A multilayer perceptron with two hidden layers reads a handwritten 7:
   the 28 × 28 image flattened into x, then h₁, h₂, and y, one matrix product per step. The
   layer pair being computed is banded and has its edges lit, the others staying in the default
   edge colour; its equation is written, banded too, stacked under the network with one gap above,
   between, and below them. Each layer fills with its activations once computed; the last step reads
   the prediction off y. The digit
   is drawn, not loaded: pixels shaded by their distance to two pen strokes, in MNIST's grid. */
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

  /* ---- Colour ------------------------------------------------------------- */
  var COLOR = {
    input: 'var(--graphic-tertiary)', edge: 'var(--edges)', node: 'var(--graphic-soft)', ink: 'var(--text)',
    active: 'var(--graphic-primary)', band: 'var(--graphic-primary-tint)', pick: 'var(--accent-strong)'
  };

  /* ---- Layout knobs ------------------------------------------------------- */
  /* Theme line widths: the thin one for the many unlit edges and the frame, the strong one for the rest. */
  var LINE  = { edge: 'var(--line-width)', active: 'var(--line-width-strong)', node: 'var(--line-width-strong)', pick: 'var(--line-width-strong)' };
  var HEAD  = { length: cm(0.2), width: cm(0.16) };
  /* The digit: MNIST's 28-pixel grid, its box, and each pen stroke's half-width and soft edge, in pixels. */
  var DIGIT = { px: 28, x: cm(0.2), y: cm(1.0), size: cm(2.0), pen: 1.3, soft: 1.0 };
  var FLAT  = { before: cm(0.25), after: cm(0.2) };   /* clearance of the arrow that flattens the image into x: past the digit, short of x */
  /* Each layer: its column's distance from the one before (x's from the digit), its node centres and its ⋮ (null: none)
     from the row through the digit's centre, node radius. */
  var LAYER = {
    x:  { dx: cm(1.05), dys: [cm(-1.4), cm(-0.9), cm(-0.4), cm(0.9), cm(1.4)], dots: cm(0.25), r: cm(0.1) },
    h1: { dx: cm(1.8),  dys: [cm(-1.25), cm(-0.65), cm(-0.05), cm(1.25)],      dots: cm(0.6),  r: cm(0.2) },
    h2: { dx: cm(1.8),  dys: [cm(-1.0), cm(-0.4), cm(1.0)],                    dots: cm(0.3),  r: cm(0.2) },
    y:  { dx: cm(1.8),  dys: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (k) { return cm((k - 4.5) * 0.378); }), dots: null, r: cm(0.13) }
  };
  var DIGITS = { gap: cm(0.2) };                     /* output node to its digit label */
  var BAND   = { pad: cm(0.35), top: cm(0.05), bottom: cm(3.95), radius: cm(0.15) };   /* the lit layer pair */
  var NAMES  = { y: cm(4.45) };                      /* baseline of the row naming layers and weights */
  var EQ     = { x: cm(4.8), gap: cm(0.3), padX: cm(0.3), padY: cm(0.1) };   /* the = column; space above, between, below; a lit equation's band inset */

  /* ---- Content ------------------------------------------------------------ */
  var PAIRS = [['x', 'h1'], ['h1', 'h2'], ['h2', 'y']];   /* layer pairs, in the order they are computed */
  var COPY = {
    image: '28 \\times 28',
    layers:  { x: '\\mathbf{x}', h1: '\\mathbf{h}_1', h2: '\\mathbf{h}_2', y: '\\mathbf{y}' },
    weights: ['\\mathbf{W}_1', '\\mathbf{W}_2', '\\mathbf{W}_3'],
    /* Each equation's left side up to its =, and its right side. */
    rows: [
      ['\\mathbf{h}_1^\\top = {}', 'f(\\mathbf{x}^\\top \\mathbf{W}_1)'],
      ['\\mathbf{h}_2^\\top = {}', 'f(\\mathbf{h}_1^\\top \\mathbf{W}_2)'],
      ['\\mathbf{y}^\\top = {}',   'f(\\mathbf{h}_2^\\top \\mathbf{W}_3)']
    ],
    /* The 7's pen strokes, as [column, row] points on the pixel grid. */
    strokes: [[[7, 7], [14, 6.5], [21, 6]], [[21, 6], [17, 15], [13, 23]]],
    /* Each node's activation once its layer is computed, 0 to 1; y peaks at 7, the prediction. */
    act: {
      h1: [0.85, 0.2, 0.6, 0.4],
      h2: [0.3, 0.9, 0.55],
      y:  [0.02, 0.03, 0.06, 0.04, 0.02, 0.03, 0.01, 0.92, 0.05, 0.08]
    },
    pick: 7,
    ariaLabel: 'A handwritten 7 on a 28 by 28 grid is flattened into the input x. A multilayer perceptron computes h 1 as f of x transpose W 1, h 2 as f of h 1 transpose W 2, and y as f of h 2 transpose W 3, one matrix product per step, each lit in the network and in its equation. The output y peaks at 7, the prediction.'
  };

  /* ---- Steps --------------------------------------------------------------
     One record per step: the layer pair being computed (an index into PAIRS, or null), and how
     many layers have been computed so far. The last step reads off the prediction. */
  var STEP = [
    { pair: null, done: 0 },
    { pair: 0,    done: 1 },
    { pair: 1,    done: 2 },
    { pair: 2,    done: 3 },
    { pair: null, done: 3, pick: true }
  ];

  /* ---- Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    /* Each pixel's ink: how far inside the nearest pen stroke it lies, softened at the edge. */
    var ink = [];
    for (var row = 0; row < DIGIT.px; row++) {
      for (var col = 0; col < DIGIT.px; col++) {
        var d = nearest([col + 0.5, row + 0.5]);
        var v = Math.max(0, Math.min(1, (DIGIT.pen + DIGIT.soft - d) / DIGIT.soft));
        if (v > 0.05) ink.push({ col: col, row: row, v: Math.round(v * 100) / 100 });
      }
    }
    /* The equations stacked under the names row: baseline = top + the taller part's rise. */
    var top = NAMES.y + TEXT.label * 0.3 + Math.max.apply(null, Object.keys(COPY.layers).map(function (k) { return measure(COPY.layers[k], TEXT.label).depth; })) + EQ.gap;
    var rows = COPY.rows.map(function (row) {
      var a = measure(row[0]), b = measure(row[1]);
      var rise = Math.max(a.h - a.depth, b.h - b.depth), drop = Math.max(a.depth, b.depth), y = top + rise;
      top = y + drop + EQ.gap;
      return { y: y, rise: rise, drop: drop, lhs: a.w, rhs: b.w };
    });
    return (_geo = { ink: ink, pixel: DIGIT.size / DIGIT.px, rows: rows, h: top });
  }

  /* ---- Helpers ------------------------------------------------------------ */
  /* Distance from point p to the nearest segment of any pen stroke, in pixels. */
  function nearest(p) {
    var best = Infinity;
    COPY.strokes.forEach(function (s) {
      for (var i = 1; i < s.length; i++) {
        var a = s[i - 1], b = s[i], dx = b[0] - a[0], dy = b[1] - a[1];
        var t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
        best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy));
      }
    });
    return best;
  }

  /* A label centred on (x, y), or with its start or end there. */
  function label(fig, tex, x, y, align, cls) {
    fig.math(tex, { x: x, y: y + TEXT.label * 0.3, size: TEXT.label, align: align || 'middle', cls: cls || '' });
  }

  function measure(tex, size) { return window.Tex.render(tex, { unitsPerEm: size || TEXT.math }); }

  /* The digit's frame and the layers as a diagram. Each column is a point level with the digit, named for its layer, and
     its nodes are the name and an index. A computed layer's nodes are filled in the active hue, as strong as each activation. */
  function network(s) {
    var d = D.create(PAGE.w, GEO().h, { arrow: HEAD }), keys = Object.keys(LAYER);
    d.node('digit', { x: DIGIT.x, y: DIGIT.y, w: DIGIT.size, h: DIGIT.size, frame: true, radius: 0, appearance: { stroke: COLOR.edge, strokeWidth: LINE.edge } });
    keys.forEach(function (key, k) {
      var L = LAYER[key], act = k && k <= s.done ? COPY.act[key] : null;
      d.point(key, [k ? keys[k - 1] : 'digit.e', { dx: L.dx }]);
      L.dys.forEach(function (dy, i) {
        var p = d.cross([key, { dx: -L.r }], [key, { dy: dy - L.r }]);
        function circle(name, look) { d.node(name, { x: p.x, y: p.y, w: 2 * L.r, h: 2 * L.r, shape: 'circle', frame: true, appearance: look }); }
        if (key === 'x') return circle(key + i, { fill: COLOR.input, stroke: 'none' });
        circle(key + i, { stroke: s.pick && key === 'y' && i === COPY.pick ? COLOR.pick : COLOR.edge, strokeWidth: LINE.node });
        if (act) circle(key + i + '-act', { fill: COLOR.active, stroke: 'none', opacity: act[i] });
      });
    });
    d.edge(['digit.e', { dx: FLAT.before }], [d.cross('x0.w', 'x'), { dx: -FLAT.after }], { arrow: true, gap: 0, appearance: { width: LINE.node } });
    PAIRS.forEach(function (p, k) {
      var look = s.pair === k ? { color: COLOR.active, width: LINE.active } : { width: LINE.edge };
      LAYER[p[1]].dys.forEach(function (_, j) {
        LAYER[p[0]].dys.forEach(function (_, i) { d.edge(p[0] + i, p[1] + j, { gap: 0, appearance: look }); });
      });
    });
    return d;
  }

  /* ---- Draw --------------------------------------------------------------- */
  function draw(fig, step) {
    var s = STEP[step], g = GEO(), d = network(s);

    /* The lit layer pair's band, behind everything. */
    if (s.pair != null) {
      var a = d.between(PAIRS[s.pair][0], PAIRS[s.pair][0]), b = d.between(PAIRS[s.pair][1], PAIRS[s.pair][1]);
      fig.rect(a.x - BAND.pad, BAND.top, b.x - a.x + 2 * BAND.pad, BAND.bottom - BAND.top, { fill: COLOR.band, radius: BAND.radius });
    }
    fig.place(d.render('mlp-mnist-' + step), { x: 0, y: 0, w: PAGE.w });

    /* The digit in its frame: each inked pixel of the 28 × 28 grid as dark as its ink. */
    g.ink.forEach(function (p) {
      fig.rect(DIGIT.x + p.col * g.pixel, DIGIT.y + p.row * g.pixel, g.pixel, g.pixel, { fill: COLOR.ink, opacity: p.v });
    });
    Object.keys(LAYER).forEach(function (key) {
      if (LAYER[key].dots == null) return;
      var p = d.cross(key, [key, { dy: LAYER[key].dots }]);
      label(fig, '\\vdots', p.x, p.y);
    });

    /* The output's digit labels; the prediction's in the pick colour on the last step, as its ring is. */
    LAYER.y.dys.forEach(function (_, k) {
      var p = d.cross(['y' + k + '.e', { dx: DIGITS.gap }], 'y' + k);
      label(fig, String(k), p.x, p.y, 'start', s.pick && k === COPY.pick ? 'mlp-mnist-pick' : '');
    });

    /* The row naming the image, each layer, and the weights between them, all there from the start. */
    label(fig, COPY.image, d.between('digit', 'digit').x, NAMES.y);
    PAIRS.forEach(function (p, k) {
      label(fig, COPY.weights[k], d.between(p[0], p[1]).x, NAMES.y);
    });
    Object.keys(COPY.layers).forEach(function (key) { label(fig, COPY.layers[key], d.between(key, key).x, NAMES.y); });

    /* One equation per computed layer pair, aligned on =; the lit one banded. */
    COPY.rows.slice(0, s.done).forEach(function (row, k) {
      var q = g.rows[k];
      if (s.pair === k) fig.rect(EQ.x - q.lhs - EQ.padX, q.y - q.rise - EQ.padY, q.lhs + q.rhs + 2 * EQ.padX, q.rise + q.drop + 2 * EQ.padY,
        { fill: COLOR.band, radius: BAND.radius });
      fig.math(row[0], { x: EQ.x, y: q.y, size: TEXT.math, align: 'end' });
      fig.math(row[1], { x: EQ.x, y: q.y, size: TEXT.math, align: 'start' });
    });
  }

  window.MlpMnistFigure = {
    width:     PAGE.w,
    get height() { return GEO().h; },   /* derived: the equations stacked */
    title:     'MLP MNIST',
    name:      'mlp-mnist',
    className: 'mlp-mnist-fig',
    ariaLabel: COPY.ariaLabel,
    steps:     STEP.length,
    draw:      draw
  };
})();
