/* Neuron Zoom — figure module.
   A brain seen from the side, with a lens on its cortex that opens into a circle beside it,
   where separate nerve cells appear, each ending just short of the next. Then the first cell
   fires: a pulse runs down its axon, splits, crosses each gap and fires the cells it reaches.
   The brain is the shared `BrainFigure` (figures/brain/) and each cell is one of
   `TextbookNeuronFigure` (figures/textbook-neuron/); both must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var B = window.BrainFigure, N = window.TextbookNeuronFigure;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                signal: 'var(--graphic-primary)', fired: 'var(--graphic-primary-tint)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)' };
  var K = B.scale;
  var BRAIN = B.scaled({ x: 4, y: 6 });
  var LENS = { cx: 560, cy: 210, r: 3.25 * K };
  var ZOOM = B.scaled({ x: 89.2, y: 25, r: 20.25 });
  var SOMA = B.scaled({ r: 1.6 });
  var REACH = 3.9 * K;
  /* `gap`: from a synapse's bouton to the dendrite tip it sits by. */
  var TERMINAL = { knob: 0.65 * K, gap: 0.8 * K };
  var CELLS = {
    a: { x: -13.5, y: 0, split: { x: -8.5, y: 0 }, to: ['b', 'c'] },
    b: { x: -1.35, y: -9.9, to: ['d'] },
    c: { x: -1.35, y: 9.9,  to: ['d'] },
    d: { x: 10.8, y: 0,  out: { x: 16.6, y: 0 } },
    e: { x: 4.5, y: -15.3, to: ['d'] },
    f: { x: 4.5, y: 15.3,  to: ['d'] }
  };
  var PULSE = { r: 0.8 * K, glow: 1.7 * K, ring: 2.2 };
  var NAME = { y: TEXT.name };
  var CAPTION = { y: BRAIN.y + B.height + ROW.line };
  var PAGE = { w: cm(4.0) * K, h: NAME.y + CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  var ACT = { zoom: { start: 0.2, dur: 1.2 }, cells: { start: 1.5, each: 0.3, fade: 0.5 },
              hold: 3.6, fire: 3.8, speed: 20 * K, cross: 0.3, flash: 0.5, ring: 0.6, end: 6.4 };
  var COPY = {
    name:    'Neurons',
    signals: [{ t: 'Cells → pass ' }, { t: 'signals', cls: 'fig-accent-primary' }, { t: ' on' }],
    ariaLabel: 'A brain seen from the side, with a lens on its surface. The lens opens into a '
      + 'close-up: separate nerve cells, each ending just short of the next. One cell fires, '
      + 'and an electrical pulse runs along its fibre, splits, and fires the cells it reaches.'
  };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.hold }, { dur: ACT.end - ACT.hold }]);

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var lens = B.at(LENS);
    var keys = Object.keys(CELLS), cells = {};
    keys.forEach(function (k, i) {
      var c = CELLS[k];
      cells[k] = { key: k, seed: i + 1, x: ZOOM.x + c.x * K, y: ZOOM.y + c.y * K, appear: ACT.cells.start + i * ACT.cells.each,
                   fire: i ? Infinity : ACT.fire, branches: [] };
    });
    function layout(k) {
      var c = CELLS[k];
      var fork = c.split && { x: ZOOM.x + c.split.x * K, y: ZOOM.y + c.split.y * K };
      var ends = (c.to || []).map(function (tk) { return { target: cells[tk] }; });
      if (c.out) ends.push({ point: { x: ZOOM.x + c.out.x * K, y: ZOOM.y + c.out.y * K } });
      return { fork: fork, ends: ends };
    }
    /* The ways the axon leaves each cell, which its dendrites keep clear of. */
    keys.forEach(function (k) {
      var s = cells[k], l = layout(k);
      s.exits = l.ends.map(function (e) {
        var u = unit(s, l.fork || e.target || e.point);
        return Math.atan2(u.y, u.x) * 180 / Math.PI;
      });
    });
    keys.forEach(function (k) {
      var s = cells[k], fork = layout(k).fork, ends = layout(k).ends;
      var roots = N.roots({ seed: s.seed, x: s.x, y: s.y, reach: REACH, exits: s.exits });
      ends.forEach(function (e, n) {
        var from = fork || s, aim = e.target || e.point, u = unit(from, aim), end = aim;
        if (e.target) {
          /* The dendrite tip that faces the axon, and the bouton just off it. */
          var tip = N.tips({ seed: e.target.seed, x: e.target.x, y: e.target.y, reach: REACH, exits: e.target.exits })
            .reduce(function (a, b) { return Math.hypot(a.x - from.x, a.y - from.y) < Math.hypot(b.x - from.x, b.y - from.y) ? a : b; });
          end = along(tip, unit(e.target, tip), TERMINAL.gap);
          u = unit(from, end);
        }
        var pts = [roots[n]];
        if (fork) pts.push(fork);
        pts.push(end);
        var b = { pts: pts, lens: lengths(pts), u: u, target: e.target };
        b.length = b.lens[b.lens.length - 1];
        s.branches.push(b);
      });
    });
    keys.forEach(function (k) {
      var s = cells[k];
      s.quiet = s.fire;
      s.branches.forEach(function (b) {
        b.arrive = s.fire + b.length / ACT.speed;
        s.quiet = Math.max(s.quiet, b.arrive + ACT.cross);
        if (b.target) b.target.fire = Math.min(b.target.fire, b.arrive + ACT.cross);
      });
    });
    _geo = { lens: { x: BRAIN.x + lens.x, y: BRAIN.y + lens.y }, cells: keys.map(function (k) { return cells[k]; }) };
    return _geo;
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function deg(a) { a = a * Math.PI / 180; return { x: Math.cos(a), y: Math.sin(a) }; }
  function unit(p, q) { var d = Math.hypot(q.x - p.x, q.y - p.y); return { x: (q.x - p.x) / d, y: (q.y - p.y) / d }; }
  function along(p, u, len) { return { x: p.x + u.x * len, y: p.y + u.y * len }; }
  function turn(u, a) { var v = deg(a); return { x: u.x * v.x - u.y * v.y, y: u.x * v.y + u.y * v.x }; }
  function lengths(pts) {
    var acc = [0];
    for (var i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return acc;
  }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }
  function upTo(b, d) {
    var out = [b.pts[0]];
    for (var i = 1; i < b.pts.length; i++) {
      if (d >= b.lens[i]) { out.push(b.pts[i]); continue; }
      var k = (d - b.lens[i - 1]) / (b.lens[i] - b.lens[i - 1]), p = b.pts[i - 1], q = b.pts[i];
      out.push({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
      break;
    }
    return out;
  }

  function zoom(fig, g, k) {
    var c = { x: g.lens.x + (ZOOM.x - g.lens.x) * k, y: g.lens.y + (ZOOM.y - g.lens.y) * k };
    var rad = LENS.r + (ZOOM.r - LENS.r) * k, d = Math.hypot(c.x - g.lens.x, c.y - g.lens.y);
    if (d > rad - LENS.r + 0.5) {
      var e = unit(g.lens, c), phi = Math.acos((LENS.r - rad) / d) * 180 / Math.PI;
      [phi, -phi].forEach(function (a) {
        var n = turn(e, a);
        fig.path(polyline([along(g.lens, n, LENS.r), along(c, n, rad)]),
          { fill: 'none', stroke: COLOR.quiet, width: LINE.detail });
      });
    }
    fig.circle(g.lens.x, g.lens.y, LENS.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    if (k > 0) fig.circle(c.x, c.y, rad, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
  }

  function cell(fig, s, t) {
    var fired = t >= s.fire, active = fired && t < s.quiet;
    s.branches.forEach(function (b) {
      var run = (t - s.fire) * ACT.speed, done = active && run >= b.length;
      fig.path(polyline(b.pts), { fill: 'none', stroke: done ? COLOR.signal : COLOR.line, width: LINE.outline });
      if (active && !done) fig.path(polyline(upTo(b, run)), { fill: 'none', stroke: COLOR.signal, width: LINE.outline });
      var end = b.pts[b.pts.length - 1], paint = done ? COLOR.signal : COLOR.line;
      fig.circle(end.x, end.y, TERMINAL.knob, { fill: paint });
    });
    N.cell(fig, { seed: s.seed, x: s.x, y: s.y, reach: REACH, exits: s.exits,
      width: LINE.detail, level: active ? 1 : 0,
      rest: { body: COLOR.line, edge: COLOR.line }, fired: { body: COLOR.signal, edge: COLOR.signal } });
    if (fired) {
      var since = t - s.fire, flash = 1 - clamp(since / ACT.flash), ring = clamp(since / ACT.ring);
      if (flash > 0) fig.circle(s.x, s.y, SOMA.r, { fill: COLOR.signal, opacity: r(flash) });
      if (ring < 1) {
        fig.circle(s.x, s.y, SOMA.r * (1 + ring * (PULSE.ring - 1)),
          { fill: 'none', stroke: COLOR.signal, width: LINE.outline, opacity: r(1 - ring) });
      }
    }
  }

  function pulses(fig, s, t) {
    s.branches.forEach(function (b) {
      var run = (t - s.fire) * ACT.speed;
      if (run <= 0) return;
      var fade = run < b.length ? 1 : 1 - clamp((t - b.arrive) / ACT.cross);
      if (fade <= 0) return;
      var pts = upTo(b, Math.min(run, b.length)), at = pts[pts.length - 1];
      fig.circle(at.x, at.y, PULSE.glow, { fill: COLOR.signal, opacity: r(0.35 * fade) });
      fig.circle(at.x, at.y, PULSE.r, { fill: COLOR.signal, opacity: r(fade) });
    });
  }

  function scene(fig, step) {
    var g = GEO(), t = PLAY.at(step).t;
    fig.nestModule(window.BrainFigure, { x: BRAIN.x, y: BRAIN.y });
    zoom(fig, g, window.Figure.ease(t, ACT.zoom.start, ACT.zoom.dur));
    g.cells.forEach(function (s) {
      var k = window.Figure.ease(t, s.appear, ACT.cells.fade);
      if (k <= 0) return;
      var size = 0.6 + 0.4 * k;
      fig.raw('<g style="opacity:' + r(k) + '">');
      fig.nest({ x: s.x * (1 - size), y: s.y * (1 - size), scale: size }, function (f) { cell(f, s, t); });
      fig.raw('</g>');
    });
    g.cells.forEach(function (s) { pulses(fig, s, t); });
    if (t >= ACT.fire) fig.text([COPY.signals], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
  }

  function draw(fig, step) {
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (f) { scene(f, step); });
  }

  /* Figure · 4.0 × 2.4 cm · played, 2 presses · a lens on the brain opens onto one neuron */
  window.NeuronZoomFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Neuron Zoom', name: 'neuron-zoom', className: 'neuron-zoom-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
