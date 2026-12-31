/* The Big Question — figure module.
   What the question is about: a person, the signals of their neurons and what they experience.
   Press 1: a lens on the brain opens onto a network of neurons with loops, where signals keep
   going round: each cell flashes as it fires and fades again, so the activity looks random. It is
   computed from a seed, the same every time. Press 2: a thought cloud rises from the head, with
   the movement and music Penfield stirred on an earlier slide, and the tree the next section
   narrows the question down to. The question of what joins them to the signals is left to the
   slide that places the figure.
   It uses the person of `BrainScannersFigure` (figures/brain-scanners/), the shared `BrainFigure`
   (figures/brain/), the cells of `TextbookNeuronFigure` (figures/textbook-neuron/), the note of
   `PenfieldFigure` (figures/penfield/) and the tree of `NarrowSeeingFigure` (figures/narrowing/);
   all must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, D = window.Diagram;
  var B = window.BrainFigure, P = window.BrainScannersFigure, N = window.TextbookNeuronFigure;
  var ease = window.Figure.ease, mix = window.Figure.mix;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: 192 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                clothes: 'var(--graphic-neutral)', signal: 'var(--graphic-primary)',
                experience: 'var(--graphic-secondary)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)', signal: 'var(--line-width-very-strong)' };

  /* 5 · Layout */
  /* From the page's edges to the lens on the right. */
  var EDGE = { side: 7 };
  var LENS = { r: 88 };
  /* The person, and the spot on their brain that the lens magnifies. */
  var PERSON = { x: 226, y: 7, scale: 0.3 };
  var SPOT = { cx: 690, cy: 210, r: 7 };
  /* The thought cloud: an ellipse with a puff between each two of `puffs`, in degrees clockwise
     from the right; `round` is a puff's radius as a share of the distance it spans. */
  var CLOUD = { x: 104, y: 84, rx: 84, ry: 60, puffs: [8, 48, 88, 130, 172, 212, 250, 290, 330], round: 0.58 };
  var TRAIL = [{ x: 232, y: 36, r: 2.6 }, { x: 219, y: 42, r: 4 }, { x: 203, y: 51, r: 5.6 }];
  /* What the cloud holds, from its centre. `scale` enlarges Penfield's note, and the
     icon is `drawn` smaller than its `size`, so that its lines grow as heavy as the note's. */
  var TREE = { x: -38, y: 2, h: 74 };
  var NOTE = { x: 32, y: -30, scale: 3.4 };
  var MOVER = { x: 34, y: 24, size: 56, drawn: 22 };
  /* The network, from the lens's centre: each cell's place and the cells it signals, which form
     loops so that activity can come back. */
  var CELLS = [
    { x: -61, y: -22, to: [2] },
    { x: -60, y: 25,  to: [3] },
    { x: -33, y: -54, to: [3, 5] },
    { x: -30, y: -2,  to: [0, 6] },
    { x: -33, y: 54,  to: [1, 7] },
    { x: 2,   y: -65, to: [6, 8] },
    { x: 2,   y: -23, to: [8, 9] },
    { x: 0,   y: 30,  to: [3, 10] },
    { x: 33,  y: -47, to: [11] },
    { x: 30,  y: 3,   to: [11, 12] },
    { x: 15,  y: 62,  to: [4, 13] },
    { x: 61,  y: -19, to: [12] },
    { x: 59,  y: 26,  to: [13] },
    { x: 44,  y: 51,  to: [7] }
  ];
  /* `gap`: from a synapse's bouton to the dendrite tip it sits by. `bend`: how far off the
     straight line, in degrees, an axon leaves and arrives. `pull`: how long it holds that. */
  var AXON = { gap: 2.7, knob: 2.4, bend: 18, pull: 0.4, samples: 30 };
  var NEURON = { reach: 17 };
  var PULSE = { r: 3.2 };
  /* A cell fires on its own `every` so often, and with chance `pass` when a signal reaches it,
     but not again within `rest` seconds. */
  var FIRING = { every: 0.45, pass: 0.6, rest: 1.4, seed: 7 };

  /* 6 · Content */
  var ACT = { open: 1.4, send: 5, ask: 2.5, fade: 0.5, speed: 39, cross: 0.2, decay: 1 };
  var COPY = {
    ariaLabel: 'A person seen from the side, with a lens on their brain opening onto a network of '
      + 'neurons. Electrical signals keep passing from cell to cell, each cell flashing and fading. '
      + 'A thought cloud with a tree, music notes and a running figure rises from their head.'
  };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.open + ACT.send }, { dur: ACT.ask }]);

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var lens = { x: PAGE.w - EDGE.side - LENS.r, y: PAGE.h / 2 };
    var cells = CELLS.map(function (c, i) {
      return { seed: i + 1, x: lens.x + c.x, y: lens.y + c.y, exits: [], axons: [], spikes: [] };
    });
    /* The way each link leaves its cell: bowing away from the middle of the network. */
    function side(from, to) { return from.y + to.y < 2 * lens.y ? 1 : -1; }
    CELLS.forEach(function (c, i) {
      var from = cells[i];
      from.exits = c.to.map(function (k) { return angle(from, cells[k]) - side(from, cells[k]) * AXON.bend; });
    });
    CELLS.forEach(function (c, i) {
      var from = cells[i], roots = N.roots(look(from));
      c.to.forEach(function (k, n) {
        var to = cells[k], root = roots[n];
        /* Into the dendrite tip that faces the arriving axon, along the way that tip points. */
        var tip = nearestTip(to, angle(to, from) + side(from, to) * AXON.bend), radial = angle(to, tip);
        var end = polar(tip, AXON.gap, radial), long = distance(root, end) * AXON.pull;
        var pts = curve(root, polar(root, long, angle(from, root)), polar(end, long, radial), end);
        from.axons.push({ to: to, pts: pts, dur: distance(root, end) / ACT.speed });
      });
    });
    fire(cells);
    _geo = { lens: lens, cells: cells, spot: P.onBrain(PERSON, SPOT) };
    return _geo;
  }

  /* 9 · Helpers, draw, export */

  function distance(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }
  function look(c) { return { seed: c.seed, x: c.x, y: c.y, reach: NEURON.reach, exits: c.exits }; }
  function angle(a, b) { return Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI; }
  function polar(c, rad, deg) {
    var a = deg * Math.PI / 180;
    return { x: c.x + rad * Math.cos(a), y: c.y + rad * Math.sin(a) };
  }
  /* The end of the cell's dendrite that lies closest to the direction `deg`. */
  function nearestTip(c, deg) {
    function off(p) { return Math.abs(((angle(c, p) - deg) % 360 + 540) % 360 - 180); }
    return N.tips(look(c)).reduce(function (best, p) { return off(p) < off(best) ? p : best; });
  }
  /* The points of the cubic curve from `a` to `d`, pulled towards `b` and `c`. */
  function curve(a, b, c, d) {
    var pts = [];
    for (var i = 0; i <= AXON.samples; i++) {
      var t = i / AXON.samples, s = 1 - t;
      pts.push({ x: s * s * s * a.x + 3 * s * s * t * b.x + 3 * s * t * t * c.x + t * t * t * d.x,
                 y: s * s * s * a.y + 3 * s * s * t * b.y + 3 * s * t * t * c.y + t * t * t * d.y });
    }
    return pts;
  }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + p.x.toFixed(2) + ',' + p.y.toFixed(2); }).join(' ');
  }

  /* Fills in when each cell fires, over the whole time the figure plays. */
  function fire(cells) {
    var seed = FIRING.seed, queue = [], end = ACT.send + ACT.ask;
    function random() { seed = seed * 48271 % 2147483647; return seed / 2147483647; }
    for (var t = 0; t < end; t += FIRING.every) queue.push({ cell: cells[Math.floor(random() * cells.length)], t: t });
    while (queue.length) {
      queue.sort(function (a, b) { return a.t - b.t; });
      var next = queue.shift(), spikes = next.cell.spikes;
      if (next.t > end || next.t - spikes[spikes.length - 1] < FIRING.rest) continue;
      spikes.push(next.t);
      next.cell.axons.forEach(function (a) {
        if (random() < FIRING.pass) queue.push({ cell: a.to, t: next.t + a.dur + ACT.cross });
      });
    }
  }

  /* The lens: a circle that grows out of the spot on the brain, joined to it by its tangents. */
  function lens(fig, g, k) {
    var c = mix(g.spot, g.lens, k), rad = mix(SPOT.r, LENS.r, k), from = g.spot;
    var d = distance(from, c);
    if (d > rad - SPOT.r + 0.5) {
      var axis = Math.atan2(c.y - from.y, c.x - from.x), phi = Math.acos((SPOT.r - rad) / d);
      [phi, -phi].forEach(function (a) {
        var u = { x: Math.cos(axis + a), y: Math.sin(axis + a) };
        fig.rule(from.x + u.x * SPOT.r, from.y + u.y * SPOT.r, c.x + u.x * rad, c.y + u.y * rad,
          { stroke: COLOR.quiet, width: LINE.detail });
      });
    }
    fig.circle(from.x, from.y, SPOT.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    if (k > 0) fig.circle(c.x, c.y, rad, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
  }

  /* How far a cell is lit at `since`: up as it fires, then fading. */
  function level(cell, since) {
    return cell.spikes.reduce(function (most, s) {
      return Math.max(most, ease(since, s, ACT.cross) * (1 - ease(since, s + ACT.cross, ACT.decay)));
    }, 0);
  }

  /* A cell's axons at `since`: each spike runs out along them in blue, which then fades. */
  function axons(fig, cell, since) {
    cell.axons.forEach(function (a) {
      var end = a.pts[AXON.samples];
      fig.path(polyline(a.pts), { fill: 'none', stroke: COLOR.quiet, width: LINE.outline });
      fig.circle(end.x, end.y, AXON.knob, { fill: COLOR.quiet });
      cell.spikes.forEach(function (s) {
        var run = since - s;
        if (run <= 0 || run >= a.dur + ACT.decay) return;
        var reach = Math.round(Math.min(1, run / a.dur) * AXON.samples), at = a.pts[reach];
        fig.fade(1 - ease(run, a.dur, ACT.decay), function () {
          fig.path(polyline(a.pts.slice(0, reach + 1)), { fill: 'none', stroke: COLOR.signal, width: LINE.signal });
          if (reach < AXON.samples) fig.circle(at.x, at.y, PULSE.r, { fill: COLOR.signal });
          else fig.circle(end.x, end.y, AXON.knob, { fill: COLOR.signal });
        });
      });
    });
  }

  /* What the person experiences, in a thought cloud that rises from their head. */
  function experience(fig, step) {
    var paint = { fill: COLOR.body, stroke: COLOR.experience, width: LINE.signal };
    var rim = CLOUD.puffs.map(function (deg) {
      var a = deg * Math.PI / 180;
      return { x: CLOUD.x + CLOUD.rx * Math.cos(a), y: CLOUD.y + CLOUD.ry * Math.sin(a) };
    });
    fig.path(rim.reduce(function (d, p, i) {
      var to = rim[(i + 1) % rim.length], rad = distance(p, to) * CLOUD.round;
      return d + ' A ' + [rad, rad, 0, 0, 1, to.x, to.y].join(' ');
    }, 'M ' + rim[0].x + ' ' + rim[0].y) + ' Z', paint);
    TRAIL.forEach(function (c) { fig.circle(c.x, c.y, c.r, paint); });
    window.NarrowSeeingFigure.tree(fig, CLOUD.x + TREE.x, CLOUD.y + TREE.y, TREE.h, COLOR.experience);
    fig.nest({ x: CLOUD.x + NOTE.x, y: CLOUD.y + NOTE.y, scale: NOTE.scale }, function (f) {
      window.PenfieldFigure.note(f, 0, 0);
    });
    var d = D.create(MOVER.drawn, MOVER.drawn);
    d.node('mover', { x: 0, y: 0, w: MOVER.drawn, h: MOVER.drawn, icon: 'moving', appearance: D.iconApp(COLOR.experience) });
    fig.place(d.render('big-question-' + step),
      { x: CLOUD.x + MOVER.x - MOVER.size / 2, y: CLOUD.y + MOVER.y - MOVER.size / 2, w: MOVER.size });
  }

  function draw(fig, step) {
    var g = GEO(), t = PLAY.at(step).t, since = t - ACT.open;
    P.person(fig, PERSON, { brain: B.tinted([], P.brainScale * PERSON.scale), foot: PAGE.h, clothes: COLOR.clothes });
    lens(fig, g, ease(t, 0, ACT.open - ACT.fade));
    fig.fade(ease(t, ACT.open - ACT.fade, ACT.fade), function () {
      g.cells.forEach(function (c) { axons(fig, c, since); });
      g.cells.forEach(function (c) {
        N.cell(fig, Object.assign(look(c), { level: level(c, since), rest: { body: COLOR.quiet }, fired: { body: COLOR.signal } }));
      });
    });
    fig.fade(ease(since, ACT.send, ACT.fade), function () { experience(fig, step); });
  }

  /* Figure · 20.8 × 6.8 cm · played, 2 presses · a person's neurons firing in loops, and what they experience */
  window.BigQuestionFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'The Big Question', name: 'big-question', className: 'big-question-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
