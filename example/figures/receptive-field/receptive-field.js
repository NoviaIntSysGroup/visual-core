/* Receptive Field — figure composition module.
   10.1 × 3.7 cm, 4 steps. How a neuron's template is learned from data, artificial or real: a
   handwritten 7 runs through a layer to the neuron being studied; the layers before it are
   approximated away by direct weights w, fitted so f(w · x) matches the neuron's response y; w, laid
   back out on the 28 × 28 grid, is the neuron's receptive field; last, the 7 shows under it. The
   field is an oriented edge detector (positive weights in one hue, negative in another), the shape
   first-layer filters and V1 neurons share. The digit is drawn as in the MLP MNIST figure. */
(function () {
  /* ---- Imports ----------------------------------------------------------- */
  var cm   = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var D    = window.Diagram;

  /* ---- Canvas + placement spacings --------------------------------------- */
  /* A two-column slide's column fits 10.1 cm at the deck's 1.5× import (431.5 pt). */
  var PAGE = { w: cm(10.1), h: cm(3.7) };

  /* ---- Type --------------------------------------------------------------- */
  var TEXT = { label: TYPE.slideBody.size };

  /* ---- Colour ------------------------------------------------------------- */
  var COLOR = {
    input: 'var(--graphic-tertiary)', edge: 'var(--edges)', node: 'var(--graphic-soft)', ink: 'var(--text)',
    active: 'var(--graphic-primary)', pick: 'var(--accent-strong)',
    plus: 'var(--graphic-primary)', minus: 'var(--graphic-secondary)'
  };

  /* ---- Layout knobs ------------------------------------------------------- */
  var LINE  = { edge: 'var(--line-width)', active: 'var(--line-width-strong)', node: 'var(--line-width-strong)' };
  var HEAD  = { length: cm(0.2), width: cm(0.16) };
  /* The digit and the field: MNIST's 28-pixel grid; each pen stroke's half-width and soft edge, in pixels. */
  var DIGIT = { px: 28, x: cm(0.2), y: cm(0.6), size: cm(2.0), pen: 1.3, soft: 1.0 };
  var FLAT  = { before: cm(0.25), after: cm(0.2) };   /* clearance of the arrow that flattens the image into x: past the digit, short of x */
  /* Each column's distance from the one before (x's from the digit), its node centres and its ⋮ from the row through the
     digit's centre, node radius. */
  var LAYER = {
    x:  { dx: cm(1.05), dys: [cm(-1.2), cm(-0.7), cm(-0.2), cm(0.7), cm(1.2)], dots: cm(0.25), r: cm(0.1) },
    h:  { dx: cm(1.7),  dys: [cm(-1.05), cm(-0.45), cm(0.15), cm(1.05)],       dots: cm(0.6),  r: cm(0.18) }
  };
  var NEURON = { dx: cm(1.65), r: cm(0.3), label: cm(0.7) };   /* from h's column; label: centre to its name below */
  var FIELD  = { gap: cm(1.0), ghost: 0.2 };   /* the receptive field, on the digit's grid, `gap` after the neuron; how strong the 7 shows under it */
  /* The field's Gabor: centre and spread along / across the bar, in pixels; stripe period; cut-off. */
  var GABOR  = { c: [17, 14.5], along: 5, across: 2.2, period: 6, min: 0.06 };
  var RESHAPE = { gap: cm(0.15), lift: cm(0.3) };   /* the neuron → field arrow: clearance at each end; its w label's lift */
  var NAMES  = { y: cm(3.2) };                      /* the row naming the input and the field, with the approximation between */

  /* ---- Content ------------------------------------------------------------ */
  var COPY = {
    x: '\\mathbf{x}',
    w: '\\mathbf{w}',
    neuron: 'neuron',
    field: 'receptive field',
    eq: '\\text{fit } \\mathbf{w}\\!:\\; y \\approx f(\\mathbf{w} \\cdot \\mathbf{x})',
    /* The 7's pen strokes, as [column, row] points on the pixel grid. */
    strokes: [[[7, 7], [14, 6.5], [21, 6]], [[21, 6], [17, 15], [13, 23]]],
    ariaLabel: 'A handwritten 7 is flattened into the input x and passes through a layer to one neuron. The layer is then approximated away: x connects to the neuron directly with weights w, fitted from data so that the neuron\'s response y is about f of w dot x. Laid back out on the 28 by 28 grid, w is the neuron\'s receptive field: an oriented edge detector. Last, the faded 7 shows under it: the field lies over the 7\'s down-stroke.'
  };

  /* ---- Steps --------------------------------------------------------------
     One record per step: whether the layer is approximated away by direct weights, whether w
     is laid out as the receptive field, and whether the faded 7 shows under it. */
  var STEP = [
    { direct: false, field: false, ghost: false },
    { direct: true,  field: false, ghost: false },
    { direct: true,  field: true,  ghost: false },
    { direct: true,  field: true,  ghost: true }
  ];

  /* ---- Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    /* Each pixel's ink: how far inside the nearest pen stroke it lies, softened at the edge. */
    var ink = [], field = [];
    for (var row = 0; row < DIGIT.px; row++) {
      for (var col = 0; col < DIGIT.px; col++) {
        var v = Math.max(0, Math.min(1, (DIGIT.pen + DIGIT.soft - nearest([col + 0.5, row + 0.5])) / DIGIT.soft));
        if (v > 0.05) ink.push({ col: col, row: row, v: Math.round(v * 100) / 100 });
        var g = gabor([col + 0.5, row + 0.5]);
        if (Math.abs(g) > GABOR.min) field.push({ col: col, row: row, v: Math.round(g * 100) / 100 });
      }
    }
    return (_geo = { ink: ink, field: field, pixel: DIGIT.size / DIGIT.px });
  }

  /* ---- Helpers ------------------------------------------------------------ */
  function r(n) { return Math.round(n * 100) / 100; }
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

  /* The field's weight at pixel p: a bar along the 7's down-stroke, flanked by negative stripes. */
  function gabor(p) {
    var s = COPY.strokes[1], dx = s[2][0] - s[0][0], dy = s[2][1] - s[0][1], len = Math.hypot(dx, dy);
    var ux = dx / len, uy = dy / len, px = p[0] - GABOR.c[0], py = p[1] - GABOR.c[1];
    var a = px * ux + py * uy, b = px * uy - py * ux;
    return Math.exp(-a * a / (2 * GABOR.along * GABOR.along) - b * b / (2 * GABOR.across * GABOR.across))
      * Math.cos(2 * Math.PI * b / GABOR.period);
  }

  /* A formula centred on (x, y), or with its start or end there. */
  function label(fig, tex, x, y, align, cls) {
    fig.math(tex, { x: x, y: y + TEXT.label * 0.3, size: TEXT.label, align: align || 'middle', cls: cls || '' });
  }

  /* A word centred on (x, y). */
  function word(fig, text, x, y) {
    fig.text([text], { x: x, y: y + TEXT.label * 0.3, role: 'slideBody' });
  }

  /* A framed 28 × 28 grid at (x, y), each listed pixel filled in its colour, as strong as |v|; the
     digit faded `ghost` underneath, when given. */
  function grid(fig, x, y, pixels, paint, ghost, size) {
    var g = GEO(), side = size || DIGIT.size, px = side / DIGIT.px;
    fig.rect(x, y, side, side, { fill: COLOR.node, stroke: COLOR.edge, width: LINE.edge });
    if (ghost) g.ink.forEach(function (p) {
      fig.rect(x + p.col * px, y + p.row * px, px, px, { fill: COLOR.ink, opacity: r(p.v * ghost) });
    });
    pixels.forEach(function (p) {
      fig.rect(x + p.col * px, y + p.row * px, px, px, { fill: paint(p.v), opacity: Math.abs(p.v) });
    });
  }

  /* ---- Draw --------------------------------------------------------------- */
  function draw(fig, step) {
    var s = STEP[step], g = GEO();
    /* The network, and over it the layer's circles, which the direct edges run behind. */
    var d = D.create(PAGE.w, PAGE.h, { arrow: HEAD }), over = D.create(PAGE.w, PAGE.h);
    var away = s.direct ? 'receptive-field-dim' : '';   /* the layer, once it is approximated away */
    var thin = { width: LINE.edge }, lit = { color: COLOR.active, width: LINE.active };

    d.node('digit', { x: DIGIT.x, y: DIGIT.y, w: DIGIT.size, h: DIGIT.size });
    d.point('x', ['digit.e', { dx: LAYER.x.dx }]);
    d.point('h', ['x', { dx: LAYER.h.dx }]);
    Object.keys(LAYER).forEach(function (key) {
      var L = LAYER[key];
      L.dys.forEach(function (dy, i) {
        var p = d.cross([key, { dx: -L.r }], [key, { dy: dy - L.r }]), at = { x: p.x, y: p.y, w: 2 * L.r, h: 2 * L.r, shape: 'circle' };
        if (key === 'x') return d.node('x' + i, Object.assign(at, { frame: true, appearance: { fill: COLOR.input, stroke: 'none' } }));
        d.node('h' + i, at);
        over.node('h' + i, Object.assign({ frame: true, class: away, appearance: { stroke: COLOR.edge, strokeWidth: LINE.node } }, at));
      });
    });
    /* The neuron being studied, ringed in the pick colour, and the receptive field level with the digit. */
    var n = d.cross(['h', { dx: NEURON.dx - NEURON.r }], ['h', { dy: -NEURON.r }]);
    d.node('neuron', { x: n.x, y: n.y, w: 2 * NEURON.r, h: 2 * NEURON.r, shape: 'circle', frame: true, appearance: { stroke: COLOR.pick, strokeWidth: LINE.node } });
    var f = d.cross(['neuron.e', { dx: FIELD.gap }], 'digit.n');
    d.node('field', { x: f.x, y: f.y, w: DIGIT.size, h: DIGIT.size });

    /* The digit flattened into x, the layer's edges, x wired straight to the neuron, and w laid out as the field. */
    d.edge(['digit.e', { dx: FLAT.before }], [d.cross('x0.w', 'x'), { dx: -FLAT.after }], { arrow: true, gap: 0, appearance: { width: LINE.node } });
    LAYER.h.dys.forEach(function (_, j) {
      LAYER.x.dys.forEach(function (_, i) { d.edge('x' + i, 'h' + j, { gap: 0, class: away, appearance: thin }); });
      d.edge('h' + j, 'neuron', { gap: 0, class: away, appearance: s.direct ? thin : lit });
    });
    if (s.direct) LAYER.x.dys.forEach(function (_, i) { d.edge('x' + i, 'neuron', { gap: 0, appearance: lit }); });
    if (s.field) d.edge('neuron', 'field', { arrow: true, gap: RESHAPE.gap, appearance: { width: LINE.node } });

    grid(fig, DIGIT.x, DIGIT.y, g.ink, function () { return COLOR.ink; });
    fig.place(d.render('receptive-field-' + step), { x: 0, y: 0, w: PAGE.w });
    fig.place(over.render('receptive-field-layer-' + step), { x: 0, y: 0, w: PAGE.w });
    Object.keys(LAYER).forEach(function (key) {
      var p = d.cross(key, [key, { dy: LAYER[key].dots }]);
      label(fig, '\\vdots', p.x, p.y, 'middle', key === 'h' ? away : '');
    });

    /* w named over its arrow, and laid back out on the grid: the receptive field, then over the faded 7 it answers part of. */
    if (s.field) {
      var w = d.between('neuron.e', 'field.w');
      label(fig, COPY.w, w.x, w.y - RESHAPE.lift);
      grid(fig, f.x, f.y, g.field, function (v) { return v > 0 ? COLOR.plus : COLOR.minus; }, s.ghost && FIELD.ghost);
      fig.text([COPY.field], { x: f.x + DIGIT.size, y: NAMES.y + TEXT.label * 0.3, role: 'slideBody', align: 'end' });
    }

    var name = d.cross('neuron', ['neuron', { dy: NEURON.label }]);
    label(fig, COPY.x, d.between('digit', 'digit').x, NAMES.y);
    word(fig, COPY.neuron, name.x, name.y);
    if (s.direct) label(fig, COPY.eq, d.between('x', 'neuron').x, NAMES.y);
  }

  /* The summary slide's thumbnail, sized like its two siblings: the receptive field over the faded 7. */
  var THUMB = { w: cm(3.0), h: cm(3.0), side: cm(2.8) };
  function drawThumb(fig) {
    grid(fig, (THUMB.w - THUMB.side) / 2, (THUMB.h - THUMB.side) / 2, GEO().field,
      function (v) { return v > 0 ? COLOR.plus : COLOR.minus; }, FIELD.ghost, THUMB.side);
  }

  window.SummaryFieldsFigure = {
    width:     THUMB.w,
    height:    THUMB.h,
    title:     'Summary, Receptive Fields',
    name:      'summary-fields',
    className: 'receptive-field-fig',
    ariaLabel: 'A neuron\'s receptive field w laid out on the grid of a handwritten 7: an oriented edge detector lying over the faded 7\'s down-stroke.',
    draw:      drawThumb
  };

  window.ReceptiveFieldFigure = {
    width:     PAGE.w,
    height:    PAGE.h,
    title:     'Receptive Field',
    name:      'receptive-field',
    className: 'receptive-field-fig',
    ariaLabel: COPY.ariaLabel,
    steps:     STEP.length,
    draw:      draw
  };
})();
