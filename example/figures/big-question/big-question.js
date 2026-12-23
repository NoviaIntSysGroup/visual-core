/* The Big Question — figure module.
   What the question is about: a brain, the signals of its neurons and what it experiences.
   Press 1: a lens on the brain opens onto a network of neurons with loops, where signals keep
   going round: each cell flashes as it fires and fades again, so the activity looks random. It is
   computed from a seed, the same every time. Press 2: two thought bubbles rise from the brain,
   with the movement and music Penfield stirred on an earlier slide. The question of what joins
   them to the signals is left to the slide that places the figure.
   It uses the shared `BrainFigure` (figures/brain/), the cells of `TextbookNeuronFigure`
   (figures/textbook-neuron/) and the note of `PenfieldFigure` (figures/penfield/); all three must
   load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, D = window.Diagram;
  var B = window.BrainFigure, N = window.TextbookNeuronFigure;
  var ease = window.Figure.ease, mix = window.Figure.mix;

  /* 2 · Canvas */
  var PAGE = { w: cm(15), h: 130 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                signal: 'var(--graphic-primary)', experience: 'var(--graphic-secondary)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)' };

  /* 5 · Layout */
  /* The brain stands in the middle of the page. */
  var BRAIN = { scale: 2.1, spot: { cx: 560, cy: 210 }, r: 6 };
  /* `side`: from the page's edges to the lens on the right and the bubbles on the left. */
  var EDGE = { side: 7 };
  var LENS = { r: 58 };
  /* The thought bubbles, level with the lens's top and bottom, and each one's trail back to the
     brain. `mover` is the icon's size; `note` scales Penfield's. */
  var BUBBLE = { w: 90, h: 42, mover: 31, note: 2.7 };
  var TRAILS = {
    mover: [{ x: 165, y: 41.5, r: 4.5 }, { x: 142, y: 36, r: 3.3 }, { x: 120, y: 32.5, r: 2.2 }],
    note:  [{ x: 165, y: 88.5, r: 4.5 }, { x: 142, y: 94, r: 3.3 }, { x: 120, y: 97.5, r: 2.2 }]
  };
  /* The network, from the lens's centre: each cell's place and the cells it signals, which form
     loops so that activity can come back. */
  var CELLS = [
    { x: -43, y: -15, to: [2] },
    { x: -43, y: 17,  to: [3] },
    { x: -22, y: -36, to: [3, 5] },
    { x: -20, y: -1,  to: [0, 6] },
    { x: -22, y: 36,  to: [1, 7] },
    { x: 1,   y: -43, to: [6, 8] },
    { x: 1,   y: -15, to: [8, 9] },
    { x: 0,   y: 20,  to: [3, 10] },
    { x: 22,  y: -31, to: [11] },
    { x: 20,  y: 2,   to: [11, 12] },
    { x: 12,  y: 42,  to: [4, 13] },
    { x: 42,  y: -13, to: [12] },
    { x: 39,  y: 17,  to: [13] },
    { x: 31,  y: 37,  to: [7] }
  ];
  /* `gap`: from a synapse's bouton to the dendrite tip it sits by. `bend`: how far off the
     straight line, in degrees, an axon leaves and arrives. `pull`: how long it holds that. */
  var AXON = { gap: 1.8, knob: 1.6, bend: 18, pull: 0.4, samples: 30 };
  var NEURON = { reach: 10.5 };
  var PULSE = { r: 2.1 };
  /* A cell fires on its own `every` so often, and with chance `pass` when a signal reaches it,
     but not again within `rest` seconds. */
  var FIRING = { every: 0.45, pass: 0.6, rest: 1.4, seed: 7 };

  /* 6 · Content */
  var ACT = { open: 1.4, send: 5, ask: 2.5, fade: 0.5, speed: 26, cross: 0.2, decay: 1 };
  var COPY = {
    ariaLabel: 'A brain seen from the side, with a lens on its surface opening onto a network of '
      + 'neurons. Electrical signals keep passing from cell to cell, each cell flashing and fading. '
      + 'Thought bubbles with a running figure and music notes rise from the brain.'
  };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.open + ACT.send }, { dur: ACT.ask }]);

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var middle = PAGE.h / 2;
    var brain = { x: (PAGE.w - B.width * BRAIN.scale) / 2, y: middle - B.height * BRAIN.scale / 2 };
    var lens = { x: PAGE.w - EDGE.side - LENS.r, y: middle };
    var spot = B.at(BRAIN.spot);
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
    _geo = { brain: brain, lens: lens, cells: cells,
             bubbles: { mover: { x: EDGE.side, y: middle - LENS.r },
                        note: { x: EDGE.side, y: middle + LENS.r - BUBBLE.h } },
             spot: { x: brain.x + spot.x * BRAIN.scale, y: brain.y + spot.y * BRAIN.scale } };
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
    var c = mix(g.spot, g.lens, k), rad = mix(BRAIN.r, LENS.r, k), from = g.spot;
    var d = distance(from, c);
    if (d > rad - BRAIN.r + 0.5) {
      var axis = Math.atan2(c.y - from.y, c.x - from.x), phi = Math.acos((BRAIN.r - rad) / d);
      [phi, -phi].forEach(function (a) {
        var u = { x: Math.cos(axis + a), y: Math.sin(axis + a) };
        fig.rule(from.x + u.x * BRAIN.r, from.y + u.y * BRAIN.r, c.x + u.x * rad, c.y + u.y * rad,
          { stroke: COLOR.quiet, width: LINE.detail });
      });
    }
    fig.circle(from.x, from.y, BRAIN.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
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
      fig.path(polyline(a.pts), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
      fig.circle(end.x, end.y, AXON.knob, { fill: COLOR.line });
      cell.spikes.forEach(function (s) {
        var run = since - s;
        if (run <= 0 || run >= a.dur + ACT.decay) return;
        var reach = Math.round(Math.min(1, run / a.dur) * AXON.samples), at = a.pts[reach];
        fig.fade(1 - ease(run, a.dur, ACT.decay), function () {
          fig.path(polyline(a.pts.slice(0, reach + 1)), { fill: 'none', stroke: COLOR.signal, width: LINE.outline });
          if (reach < AXON.samples) fig.circle(at.x, at.y, PULSE.r, { fill: COLOR.signal });
          else fig.circle(end.x, end.y, AXON.knob, { fill: COLOR.signal });
        });
      });
    });
  }

  /* What the brain experiences, in thought bubbles that rise from it. */
  function experience(fig, g, step) {
    var paint = { fill: COLOR.body, stroke: COLOR.experience, width: LINE.outline };
    var mover = g.bubbles.mover, note = g.bubbles.note;
    Object.keys(TRAILS).forEach(function (key) {
      var b = g.bubbles[key];
      TRAILS[key].forEach(function (c) { fig.circle(c.x, c.y, c.r, paint); });
      fig.rect(b.x, b.y, BUBBLE.w, BUBBLE.h, Object.assign({ radius: BUBBLE.h / 2 }, paint));
    });
    window.PenfieldFigure.note(fig, note.x + BUBBLE.w / 2, note.y + BUBBLE.h / 2, BUBBLE.note);
    var d = D.create(PAGE.w, PAGE.h);
    d.node('mover', { x: mover.x + (BUBBLE.w - BUBBLE.mover) / 2, y: mover.y + (BUBBLE.h - BUBBLE.mover) / 2,
      w: BUBBLE.mover, h: BUBBLE.mover, icon: 'moving', appearance: D.iconApp(COLOR.experience) });
    fig.place(d.render('big-question-' + step), { x: 0, y: 0, w: PAGE.w });
  }

  function draw(fig, step) {
    var g = GEO(), t = PLAY.at(step).t, since = t - ACT.open;
    fig.nestModule(B.tinted([], BRAIN.scale), { x: g.brain.x, y: g.brain.y, scale: BRAIN.scale });
    lens(fig, g, ease(t, 0, ACT.open - ACT.fade));
    fig.fade(ease(t, ACT.open - ACT.fade, ACT.fade), function () {
      g.cells.forEach(function (c) { axons(fig, c, since); });
      g.cells.forEach(function (c) {
        N.cell(fig, Object.assign(look(c), { width: LINE.detail, level: level(c, since),
          rest: { body: COLOR.line, edge: COLOR.line }, fired: { body: COLOR.signal, edge: COLOR.signal } }));
      });
    });
    fig.fade(ease(since, ACT.send, ACT.fade), function () { experience(fig, g, step); });
  }

  /* Figure · 15.0 × 4.6 cm · played, 2 presses · a brain's neurons firing in loops, and thoughts rising from it */
  window.BigQuestionFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'The Big Question', name: 'big-question', className: 'big-question-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
