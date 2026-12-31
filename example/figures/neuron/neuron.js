/* Neuron — figure module.
   A realistic neuron, drawn from a traced pyramidal cell in `cells.js` (load it first): soma and
   dendrites, without the axon, so a figure can draw the axon it needs.
   `NeuronFigure.seeded(seed, { height, color, prune, soma })` gives a neuron of its own for each seed: the
   seed picks a traced cell, turns it about its upright axis and bends it gently, the same way
   every time. `prune` cuts twigs shorter than that many micrometres, for a small drawing, and `soma`
   is the least radius of the cell body. Its `soma` says where the cell body sits, to place the neuron by and to start an
   axon from. `NeuronVariantsFigure` shows the first seeds side by side, to choose among. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), margin: 6 };

  /* 3 · Type */
  var ROW = { label: TYPE.slideDetail.size * 1.6 };

  /* 4 · Colour */
  var COLOR = { cell: 'var(--text)' };

  /* 5 · Layout: widths in points at any size; `swell` thickens the traced radii so they read */
  var NEURON = { height: 120 };
  var LINE = { min: 0.8, max: 4.5, swell: 2.4, steps: 0.5 };
  var SOMA = { swell: 1.15, min: 4 };
  /* How far a seed changes the traced cell: the turn in degrees, the bend as a share of its size. */
  var VARY = { turn: 70, bend: 0.045, waves: 2.2 };
  var SHEET = { columns: 4, rows: 2, height: 110 };

  /* 6 · Content */
  var COPY = { ariaLabel: 'A nerve cell: a small cell body with many branching fibres.',
               sheet: 'Eight nerve cells, each a little different.', seed: 'seed ' };

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }

  /* Numbers from 0 to 1 that are the same every time for the same seed. */
  function random(seed) {
    var a = seed * 2654435761 >>> 0;
    return function () {
      a = a + 0x6D2B79F5 >>> 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* The branches without their twigs shorter than `least`, cut again as new tips appear. */
  function pruned(branches, least) {
    var forks = {};
    branches.forEach(function (b) { forks[b[0].slice(0, 3)] = true; });
    var kept = branches.filter(function (b) {
      var length = 0;
      for (var i = 1; i < b.length; i++) length += Math.hypot(b[i][0] - b[i - 1][0], b[i][1] - b[i - 1][1], b[i][2] - b[i - 1][2]);
      return length >= least || forks[b[b.length - 1].slice(0, 3)];
    });
    return kept.length < branches.length ? pruned(kept, least) : kept;
  }

  /* The seed's cell, seen flat: branches of [x, y, radius] points, and the box around them. */
  function grow(seed, least) {
    var cells = window.NEURON_CELLS, cell = cells[(seed - 1) % cells.length], next = random(seed);
    var turn = (next() * 2 - 1) * VARY.turn * Math.PI / 180, flip = next() < 0.5 ? -1 : 1;
    var reach = 0;
    cell.branches.forEach(function (b) { b.forEach(function (p) { reach = Math.max(reach, Math.hypot(p[0], p[1])); }); });
    /* Smooth waves over the plane: points that touch move together, so no branch comes loose. */
    var waves = [0, 1].map(function () {
      var dir = next() * 2 * Math.PI;
      return { x: Math.cos(dir) * VARY.waves * Math.PI / reach, y: Math.sin(dir) * VARY.waves * Math.PI / reach,
               phase: next() * 2 * Math.PI };
    });
    function bend(x, y, w) {
      /* Nothing moves at the soma, at (0, 0). */
      return (Math.sin(w.x * x + w.y * y + w.phase) - Math.sin(w.phase)) * VARY.bend * reach;
    }
    var box = { x0: 0, x1: 0, y0: 0, y1: 0 };
    var branches = pruned(cell.branches, least || 0).map(function (b) {
      return b.map(function (p) {
        /* The traced y points up, a figure's down. */
        var x = flip * (p[0] * Math.cos(turn) + p[2] * Math.sin(turn)), y = -p[1];
        var q = [x + bend(x, y, waves[0]), y + bend(x, y, waves[1]), p[3]];
        box.x0 = Math.min(box.x0, q[0]); box.x1 = Math.max(box.x1, q[0]);
        box.y0 = Math.min(box.y0, q[1]); box.y1 = Math.max(box.y1, q[1]);
        return q;
      });
    });
    return { branches: branches, box: box, soma: cell.soma };
  }

  /* Draws a grown cell `s` points to the micrometre with its soma at `at`. Segments of one width
     share a path, which keeps the figure light. */
  function paint(fig, neuron, at, s, color, least) {
    var paths = {};
    function xy(p) { return r(at.x + p[0] * s) + ',' + r(at.y + p[1] * s); }
    function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    neuron.branches.forEach(function (b) {
      /* A curve from the middle of one segment to the middle of the next rounds each point. */
      for (var i = 0; i < b.length; i++) {
        var from = i ? mid(b[i - 1], b[i]) : b[0], to = i < b.length - 1 ? mid(b[i], b[i + 1]) : b[i];
        var w = 2 * b[i][2] * s * LINE.swell;
        w = Math.round(Math.max(LINE.min, Math.min(LINE.max, w)) / LINE.steps) * LINE.steps;
        paths[w] = (paths[w] || '') + 'M ' + xy(from) + ' Q ' + xy(b[i]) + ' ' + xy(to) + ' ';
      }
    });
    Object.keys(paths).forEach(function (w) {
      fig.path(paths[w], { fill: 'none', stroke: color, width: +w });
    });
    fig.circle(at.x, at.y, Math.max(least || SOMA.min, neuron.soma * s * SOMA.swell), { fill: color });
  }

  function seeded(seed, options) {
    var o = options || {}, height = o.height || NEURON.height, color = o.color || COLOR.cell;
    var neuron = grow(seed, o.prune), box = neuron.box;
    var s = (height - 2 * PAGE.margin) / (box.y1 - box.y0);
    var soma = { x: PAGE.margin - box.x0 * s, y: PAGE.margin - box.y0 * s };
    return {
      width: (box.x1 - box.x0) * s + 2 * PAGE.margin, height: height, soma: soma,
      title: 'Neuron', name: 'neuron', className: 'neuron-fig', ariaLabel: COPY.ariaLabel,
      draw: function (fig) { paint(fig, neuron, soma, s, color, o.soma); }
    };
  }

  function sheet(fig) {
    var w = PAGE.w / SHEET.columns;
    for (var i = 0; i < SHEET.columns * SHEET.rows; i++) {
      var cell = seeded(i + 1, { height: SHEET.height });
      var x = (i % SHEET.columns) * w, y = Math.floor(i / SHEET.columns) * (SHEET.height + ROW.label);
      fig.nestModule(cell, { x: x + (w - cell.width) / 2, y: y });
      fig.text(COPY.seed + (i + 1), { x: x + w / 2, y: y + SHEET.height + ROW.label / 2, role: 'slideDetail' });
    }
  }

  /* Figure · 3.5 × 4.2 cm · still · a realistic neuron, one for each seed */
  window.NeuronFigure = Object.assign(seeded(1), { seeded: seeded });

  /* Figure · 20.8 × 8.7 cm · still · neurons from the first eight seeds */
  window.NeuronVariantsFigure = {
    width: PAGE.w, height: SHEET.rows * (SHEET.height + ROW.label),
    title: 'Neuron Variants', name: 'neuron-variants', className: 'neuron-variants-fig',
    ariaLabel: COPY.sheet, draw: sheet
  };
})();
