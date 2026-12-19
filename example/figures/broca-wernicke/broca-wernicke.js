/* Broca and Wernicke — figure module.
   A brain seen from the side, played like Penfield. Press 1: a lesion above the front of the
   lateral sulcus (Broca's area) breaks speech into halting dashes. Press 2: one below the
   sulcus's back end (Wernicke's area) turns it into fluent scribble. The brain is the shared
   `BrainFigure` (figures/brain/), which must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var B = window.BrainFigure;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', crack: 'var(--text)', body: 'var(--graphic-soft)',
                damage: 'var(--graphic-primary)', speech: 'var(--graphic-secondary)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)',
               speech: 'var(--line-width-strong)', link: 'var(--line-width-strong)',
               crack: 'var(--line-width-strong)' };
  var BRAIN = B.scaled({ x: 29.8, y: 6 });
  var REGION = {
    broca:    Object.assign({ rx: 48, ry: 30 }, B.landmarks.broca),
    wernicke: Object.assign({ rx: 52, ry: 28 }, B.landmarks.wernicke)
  };
  var JAG = [1, 0.7, 1.15, 0.8, 1.05, 0.65, 1.2, 0.85, 1, 0.7, 1.1];
  var CRACK = { angles: [-100, 40, 130], reach: 3,
                kinks: [[0.35, 0.22], [0.6, -0.2], [0.82, 0.16], [1, 0]] };
  var BUBBLE = B.scaled({
    w: 23.5, h: 13, radius: 3.6, pad: 3.6, tail: 2.7, tip: 1.45,
    base: { right: 6.6, left: 2.2, w: 4.3 }, patch: { x: 0.45, w: 3.4, h: 1.2 },
    broca: { x: 2.3, y: 6 }, wernicke: { x: 87.5, y: 6 }
  });
  var SIDE = { broca: 1, wernicke: -1 };
  var ARROW = B.scaled({ head: 2.25, standoff: 1.1 });
  var SPEECH = { rows: [0.27, 0.5, 0.73], lastRow: 0.6, halting: 3, gap: 0.7 };
  var SCRIBBLE = B.scaled({ scribble: 1.3, zig: 1.3 });
  var NAME = { y: TEXT.name };
  var CAPTION = { y: BRAIN.y + B.height + ROW.line };
  var PAGE = { w: cm(4.0) * B.scale, h: NAME.y + CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  var COPY = {
    name:    'Speech areas',
    caption: [{ t: 'Damage', cls: 'fig-accent-primary' }, { t: ' → speech fails' }],
    ariaLabel: 'A brain seen from the side. Damage to a region at the front leaves speech '
      + 'halting; damage to a region further back leaves it fluent but meaningless. An arrow '
      + 'runs from each damaged region to the speech it breaks.'
  };

  var ACT = { start: { broca: 0.1, wernicke: 1.8 }, spread: 0.5, crack: 0.3, arrow: 0.4,
              fade: 0.3, hold: 1.6, end: 3.3 };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.hold }, { dur: ACT.end - ACT.hold }]);

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    function at(p) { var q = window.BrainFigure.at(p); return { x: BRAIN.x + q.x, y: BRAIN.y + q.y }; }
    function bubble(key) {
      var b = BUBBLE[key], side = SIDE[key];
      var tip = { x: side > 0 ? b.x + BUBBLE.w - BUBBLE.tip : b.x + BUBBLE.tip, y: b.y + BUBBLE.h + BUBBLE.tail };
      return { x: b.x, y: b.y, side: side, tip: tip };
    }
    _geo = {
      at: at,
      region: { broca: at(REGION.broca), wernicke: at(REGION.wernicke) },
      bubble: { broca: bubble('broca'), wernicke: bubble('wernicke') }
    };
    return _geo;
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function polyline(pts, close) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ') + (close ? ' Z' : '');
  }

  function partial(pts, k) {
    var lens = [0];
    for (var i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    var goal = lens[lens.length - 1] * k, out = [pts[0]];
    for (var j = 1; j < pts.length && lens[j - 1] < goal; j++) {
      out.push(window.Figure.mix(pts[j - 1], pts[j], Math.min(1, (goal - lens[j - 1]) / (lens[j] - lens[j - 1]))));
    }
    return out;
  }

  function lesion(fig, key, k, c) {
    var q = REGION[key], at = GEO().at;
    if (k > 0) fig.path(polyline(JAG.map(function (j, i) {
      var a = 2 * Math.PI * i / JAG.length;
      return at({ cx: q.cx + Math.cos(a) * q.rx * j * k, cy: q.cy + Math.sin(a) * q.ry * j * k });
    }), true), { fill: COLOR.damage, stroke: COLOR.line, width: LINE.detail });
    if (c > 0) CRACK.angles.forEach(function (deg) {
      var a = deg * Math.PI / 180, ux = Math.cos(a), uy = Math.sin(a);
      var pts = [{ cx: q.cx, cy: q.cy }].concat(CRACK.kinks.map(function (n) {
        var along = n[0] * CRACK.reach, side = n[1];
        return { cx: q.cx + (ux * along - uy * side) * q.rx, cy: q.cy + (uy * along + ux * side) * q.ry };
      })).map(at);
      fig.path(polyline(partial(pts, c)), { fill: 'none', stroke: COLOR.crack, width: LINE.crack });
    });
  }

  function row(fig, key, x0, x1, y) {
    var paint = { fill: 'none', stroke: COLOR.speech, width: LINE.speech };
    if (key === 'broca') {
      var n = SPEECH.halting, cell = (x1 - x0) / n, dash = cell * (1 - SPEECH.gap);
      for (var i = 0; i < n; i++) fig.rule(x0 + i * cell, y, x0 + i * cell + dash, y, paint);
    } else {
      var pts = [], steps = Math.max(1, Math.round((x1 - x0) / SCRIBBLE.zig));
      for (var j = 0; j <= steps; j++) {
        pts.push({ x: x0 + (x1 - x0) * j / steps, y: y + (j % 2 ? 1 : -1) * SCRIBBLE.scribble * (j % 3 ? 1 : 0.5) });
      }
      fig.path(polyline(pts), paint);
    }
  }

  function bubble(f, key) {
    var b = GEO().bubble[key], hue = COLOR.speech;
    var right = b.x + BUBBLE.w, bottom = b.y + BUBBLE.h;
    var base = b.side > 0 ? right - BUBBLE.base.right : b.x + BUBBLE.base.left, p = BUBBLE.patch;
    f.path('M ' + r(base) + ',' + r(bottom) + ' L ' + r(b.tip.x) + ',' + r(b.tip.y) + ' L ' + r(base + BUBBLE.base.w) + ',' + r(bottom),
      { fill: COLOR.body, stroke: hue, width: LINE.outline });
    f.rect(b.x, b.y, BUBBLE.w, BUBBLE.h, { radius: BUBBLE.radius, fill: COLOR.body, stroke: hue, width: LINE.outline });
    f.rect(base + p.x, bottom - p.h / 2, p.w, p.h, { fill: COLOR.body });
    SPEECH.rows.forEach(function (fy, i) {
      var x0 = b.x + BUBBLE.pad, full = BUBBLE.w - 2 * BUBBLE.pad;
      row(f, key, x0, x0 + full * (i === SPEECH.rows.length - 1 ? SPEECH.lastRow : 1),
        b.y + BUBBLE.h * fy);
    });
  }

  function arrow(fig, key, k) {
    var g = GEO(), a = g.region[key], z = g.bubble[key].tip;
    var dx = z.x - a.x, dy = z.y - a.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    var h = ARROW.head, reach = Math.max(h, (len - ARROW.standoff) * k);
    var end = { x: a.x + ux * reach, y: a.y + uy * reach }, back = { x: end.x - ux * h, y: end.y - uy * h };
    fig.rule(a.x, a.y, back.x, back.y, { stroke: COLOR.damage, width: LINE.link });
    fig.path(polyline([end, { x: back.x - uy * h * 0.6, y: back.y + ux * h * 0.6 },
      { x: back.x + uy * h * 0.6, y: back.y - ux * h * 0.6 }], true), { fill: COLOR.damage });
  }

  function scene(fig, step) {
    var t = PLAY.at(step).t, ease = window.Figure.ease;
    fig.nestModule(window.BrainFigure, { x: BRAIN.x, y: BRAIN.y });
    ['broca', 'wernicke'].forEach(function (key, i) {
      var t0 = ACT.start[key], t1 = t0 + ACT.spread, t2 = t1 + ACT.crack, t3 = t2 + ACT.arrow;
      lesion(fig, key, ease(t, t0, ACT.spread), ease(t, t1, ACT.crack));
      if (t > t2) arrow(fig, key, ease(t, t2, ACT.arrow));
      fig.fade(ease(t, t3, ACT.fade), function () {
        bubble(fig, key);
        if (i === 0) fig.text([COPY.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
      });
    });
  }

  function draw(fig, step) {
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (f) { scene(f, step); });
  }

  /* Figure · 4.0 × 2.4 cm · played, 2 presses · two brain regions for speech */
  window.BrocaWernickeFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Broca and Wernicke', name: 'broca-wernicke', className: 'broca-wernicke-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
