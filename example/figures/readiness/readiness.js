/* Readiness — figure module.
   What basic research leads to, after the last content slide of the Swedish talk. The nine
   Technology Readiness Levels are the scale, and two ways along it stand under the same two
   heads. The first is known: a material that turns light into electricity ends up in a solar
   panel. Who works where hangs under the levels, and the ranges are rough. The second is ours: it
   starts at level 1 right under the scale's own, and only a dashed line reaches level 9, as nobody
   has walked it. Both its ends are the same eye, in the look of the narrowing scene, so that the
   only news at the far one is the fault in the retina and the glass that finds it.
   Load the narrowing figures, with what they need, first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, D = window.Diagram;
  var SCENE = window.NarrowTargetFigure.scene;

  /* 2 · Canvas: the narrowing scene's */
  var PAGE = { w: cm(20.8), h: 186, margin: 4 };

  /* 3 · Type */
  var TEXT = { label: TYPE.slideDetail.size };
  var ROW = { line: TYPE.slideBody.size * 1.2 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                light: 'var(--graphic-tertiary)', ours: 'var(--graphic-primary)',
                panel: 'var(--text-soft)', post: 'var(--graphic-neutral)', fault: 'var(--graphic-defect)' };
  var TINT = { ours: 'var(--graphic-primary-tint)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)', signal: 'var(--line-width-very-strong)' };

  /* 5 · Layout */
  var NAME = { y: 12 };
  /* The two ends' columns, `w` wide, and the two ways' heights, each with its captions' first line. */
  var END = { w: 124 };
  var KNOWN = { y: 47, caption: 86 };
  var OURS = { y: 135, caption: 170, label: 6 };
  var LEVEL = { count: 9, size: 20, inset: 30 };
  var WHO = { top: 67, h: 19, gap: 4, radius: 4 };
  /* The sun, and its light on an object `w` by `h`, all from the middle of their column. */
  var SUN = { x: -44, y: -14, r: 6, ray: { from: 8.5, to: 12, count: 8 } };
  var OBJECT = { x: 10, y: 3, w: 60, h: 32 };
  var BEAM = { opacity: 0.28 };
  /* Atoms and solar cells stand in the same rows and columns. */
  var GRID = { cols: 5, rows: 3, atom: 7 };
  var PANEL = { slant: 10, post: 5, foot: { w: 26, h: 3 } };
  /* The eye, from the middle of its column, and the nerve behind it with its spikes. */
  var EYE = { x: -20, scale: 0.6, r: 34, nerve: 46, spikes: [36, 25, 14] };
  /* The glass over the retina's fault, `angle` degrees round the eye. */
  var GLASS = { angle: -38, r: 10, handle: 14, fault: 2.6 };

  /* 6 · Content */
  var COPY = {
    start: 'Discovery', levels: 'Nine Technology Readiness Levels', end: 'Product',
    known: { start: ['A material that turns', 'light into electricity'], end: ['A new solar panel,', '10–20 years later'] },
    ours: { start: ['How the brain reads', 'the eye’s signals'], end: ['An eye test that finds', 'disease earlier'],
            study: 'This study, 2019', way: 'Perhaps, many years later' },
    who: [[{ name: 'Basic research', from: 1, to: 3 }],
          [{ name: 'Mostly universities', from: 1, to: 6 }, { name: 'Mostly companies', from: 6, to: 9 }]],
    ariaLabel: 'Nine Technology Readiness Levels in a row, from a discovery to a product. A material that '
      + 'turns light into electricity is discovered at level 1, and 10 to 20 years later a new kind of solar panel '
      + 'stands at level 9. Basic research covers levels 1 to 3; universities mostly work up to level 6 and companies '
      + 'from there on. Below, our 2019 study of how the brain reads the signals from the eye stands at level 1, and a dashed '
      + 'arrow leads to what it may become at level 9: an eye test that finds disease earlier.'
  };

  /* 7 · Steps */
  var STEP = [{}, { who: true }, { who: true, ours: true }, { who: true, ours: true, hope: true }];

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var first = PAGE.margin + END.w + LEVEL.inset, last = PAGE.w - first;
    return (_geo = { start: PAGE.margin + END.w / 2, middle: PAGE.w / 2, end: PAGE.w - PAGE.margin - END.w / 2,
                     first: first, pitch: (last - first) / (LEVEL.count - 1) });
  }
  function levelX(n) { return GEO().first + (n - 1) * GEO().pitch; }

  /* 9 · Helpers, draw, export */
  function polygon(pts) {
    return 'M ' + pts.map(function (p) { return p.x + ',' + p.y; }).join(' L ') + ' Z';
  }
  function name(fig, text, x) { fig.text(text, { x: x, y: NAME.y, role: 'slideBody', weight: 700 }); }
  function caption(fig, lines, x, y) { fig.text(lines, { x: x, y: y, role: 'slideBody', lineHeight: ROW.line }); }
  function level(d, id, n, y, appearance) {
    d.node(id, { at: { x: levelX(n), y: y }, w: LEVEL.size, h: LEVEL.size, shape: 'circle', frame: true,
      label: D.bold(String(n)), appearance: Object.assign({ stroke: COLOR.line, fill: COLOR.body }, appearance) });
  }

  /* The sun and its light on the object, whose left edge runs from (left, top) to (foot, bottom). */
  function sunlight(fig, left, foot) {
    var top = OBJECT.y - OBJECT.h / 2, bottom = OBJECT.y + OBJECT.h / 2;
    fig.path(polygon([SUN, { x: left, y: top }, { x: foot, y: bottom }]), { fill: COLOR.light, opacity: BEAM.opacity });
    for (var i = 0; i < SUN.ray.count; i++) {
      var a = i / SUN.ray.count * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a);
      fig.rule(SUN.x + c * SUN.ray.from, SUN.y + s * SUN.ray.from, SUN.x + c * SUN.ray.to, SUN.y + s * SUN.ray.to,
        { stroke: COLOR.light, width: LINE.outline });
    }
    fig.circle(SUN.x, SUN.y, SUN.r, { fill: COLOR.light });
  }
  /* The new material, as its atoms. */
  function material(fig, d, x, y) {
    var left = OBJECT.x - OBJECT.w / 2, top = OBJECT.y - OBJECT.h / 2;
    fig.nest({ x: x, y: y }, function (f) { sunlight(f, left, left); });
    for (var row = 0; row < GRID.rows; row++) for (var col = 0; col < GRID.cols; col++) {
      d.node('a' + row + col, { at: { x: x + left + col * OBJECT.w / (GRID.cols - 1), y: y + top + row * OBJECT.h / (GRID.rows - 1) },
        w: GRID.atom, h: GRID.atom, shape: 'circle', frame: true, appearance: { stroke: COLOR.line, fill: COLOR.body } });
      if (col) d.edge('a' + row + (col - 1), 'a' + row + col, { gap: 0, appearance: { color: COLOR.line } });
      if (row) d.edge('a' + (row - 1) + col, 'a' + row + col, { gap: 0, appearance: { color: COLOR.line } });
    }
  }
  function solarPanel(fig, x, y) {
    var P = PANEL, w = OBJECT.w, h = OBJECT.h, left = OBJECT.x - w / 2, top = OBJECT.y - h / 2, bottom = top + h;
    function at(u, v) { return { x: left + P.slant * (1 - v) + u * (w - P.slant), y: top + v * h }; }
    fig.nest({ x: x, y: y }, function (f) {
      sunlight(f, at(0, 0).x, at(0, 1).x);
      f.rule(OBJECT.x, bottom, OBJECT.x, bottom + P.post, { stroke: COLOR.post, width: LINE.signal });
      f.rect(OBJECT.x - P.foot.w / 2, bottom + P.post, P.foot.w, P.foot.h, { fill: COLOR.post, radius: P.foot.h / 2 });
      f.path(polygon([at(0, 0), at(1, 0), at(1, 1), at(0, 1)]), { fill: COLOR.panel, stroke: COLOR.line, width: LINE.outline });
      var paint = { stroke: COLOR.body, width: LINE.detail };
      for (var i = 1; i < GRID.cols; i++) f.rule(at(i / GRID.cols, 0).x, top, at(i / GRID.cols, 1).x, bottom, paint);
      for (var j = 1; j < GRID.rows; j++) f.rule(at(0, j / GRID.rows).x, at(0, j / GRID.rows).y, at(1, j / GRID.rows).x, at(1, j / GRID.rows).y, paint);
    });
  }
  /* The eye with spikes leaving it, and with `examined` the retina's fault under a glass. */
  function eye(fig, x, y, examined) {
    var back = EYE.r * EYE.scale;
    fig.nest({ x: x + EYE.x, y: y }, function (f) {
      SCENE.fibre(f, SCENE.track([{ x: back, y: 0 }, { x: back + EYE.nerve, y: 0 }]), EYE.spikes, SCENE.spike);
      f.nest({ x: 0, y: 0, scale: EYE.scale }, function (e) { SCENE.eye(e); });
      if (!examined) return;
      var a = GLASS.angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), rad = SCENE.retina.r * EYE.scale;
      f.circle(rad * c, rad * s, GLASS.fault, { fill: COLOR.fault });
      f.circle(rad * c, rad * s, GLASS.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
      var from = rad + GLASS.r, to = from + GLASS.handle;
      f.rule(from * c, from * s, to * c, to * s, { stroke: COLOR.line, width: LINE.signal });
    });
  }

  function draw(fig, step) {
    var g = GEO(), s = STEP[step];
    var d = D.create(PAGE.w, PAGE.h, { fontSize: TEXT.label, lineHeight: TEXT.label * 1.3 });
    name(fig, COPY.start, g.start);
    name(fig, COPY.levels, g.middle);
    name(fig, COPY.end, g.end);

    material(fig, d, g.start, KNOWN.y);
    caption(fig, COPY.known.start, g.start, KNOWN.caption);
    solarPanel(fig, g.end, KNOWN.y);
    caption(fig, COPY.known.end, g.end, KNOWN.caption);
    for (var n = 1; n <= LEVEL.count; n++) {
      level(d, 'l' + n, n, KNOWN.y);
      if (n > 1) d.edge('l' + (n - 1), 'l' + n, { gap: 0, appearance: { color: COLOR.line } });
    }

    if (s.who) COPY.who.forEach(function (row, i) {
      row.forEach(function (who) {
        /* Two that share a level meet at its middle. */
        function shares(from, to) { return row.some(function (other) { return other[from] === who[to]; }); }
        var from = levelX(who.from) + (shares('to', 'from') ? WHO.gap / 2 : -LEVEL.size / 2);
        var to = levelX(who.to) + (shares('from', 'to') ? -WHO.gap / 2 : LEVEL.size / 2);
        d.node(who.name, { x: from, y: WHO.top + i * (WHO.h + WHO.gap), w: to - from, h: WHO.h, frame: true,
          radius: WHO.radius, label: who.name });
      });
    });

    if (s.ours) {
      eye(fig, g.start, OURS.y, false);
      caption(fig, COPY.ours.start, g.start, OURS.caption);
      level(d, 'study', 1, OURS.y, { stroke: COLOR.ours, fill: TINT.ours });
      fig.text(COPY.ours.study, { x: levelX(1) - LEVEL.size / 2, y: OURS.y + LEVEL.size / 2 + ROW.line, role: 'slideDetail', align: 'start', weight: 700 });
    }
    if (s.hope) {
      eye(fig, g.end, OURS.y, true);
      caption(fig, COPY.ours.end, g.end, OURS.caption);
      level(d, 'hope', LEVEL.count, OURS.y);
      d.edge('study', 'hope', { arrow: true, line: 'dashed', appearance: { color: COLOR.line } });
      fig.text(COPY.ours.way, { x: g.middle, y: OURS.y - OURS.label, role: 'slideDetail' });
    }
    fig.place(d.render('readiness'), { x: 0, y: 0, w: PAGE.w });
  }

  /* Figure · 20.8 × 6.6 cm · stepped, 3 presses · nine readiness levels from a discovery to a product: a solar panel's way, and what eye research may lead to */
  window.ReadinessFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Readiness Levels', name: 'readiness', className: 'readiness-fig',
    ariaLabel: COPY.ariaLabel,
    steps: STEP.length, draw: draw
  };
})();
