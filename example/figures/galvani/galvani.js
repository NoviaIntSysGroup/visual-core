/* Galvani — figure module.
   A dead frog's legs hang from the spine, and an arc of metal rests on the nerve. Press 1: the
   arc swings in and touches the calf, current runs through it and both legs kick, leaving a
   faint trace of where they hung. The art is traced from a public-domain engraving in David
   Ames Wells, "The science of common things" (1859), on Commons as
   "Galvani-frogs-legs-electricity": one leg, mirrored, jointed at hip, knee and ankle, with
   both poses taken from the engraving. It shares its size and layout with the `Penfield`,
   `BrocaWernicke` and `NeuronZoom` cards. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var ease = window.Figure.ease, mix = window.Figure.mix;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                current: 'var(--graphic-primary)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)',
               arc: 'var(--line-width-very-strong)' };
  var SCENE = { y: 6, h: 38 };
  var FROG = { y: 5, h: 40 };
  var SPARK = { r: 1.45, inner: 2.5, outer: 4.7, rays: 6 };
  var SWING = 16;
  var NAME = { y: TEXT.name };
  var CAPTION = { y: SCENE.y + SCENE.h + ROW.line };
  var PAGE = { w: cm(4.0), h: NAME.y + CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  /* Every point is in the engraving's pixels. A leg part is drawn as it lies between its two
     joints in the pose it was traced from. */
  var ART = {
    top: 50, bottom: 577, middle: 511,
    body: [[485, 50], [486, 75], [476, 100], [472, 115], [476, 128], [484, 152], [500, 162], [511, 168],
           [522, 162], [540, 152], [544, 132], [553, 118], [553, 106], [546, 88], [544, 72], [546, 50]],
    nerves: [[[506, 50], [503, 130]], [[523, 50], [521, 130]]],
    hung:   [[482, 158], [475, 315], [474, 430], [418, 570]],
    kicked: [[478, 158], [350, 228], [410, 328], [282, 436]],
    thigh: [[482, 146], [466, 172], [459, 195], [454, 225], [452, 245], [455, 268], [459, 290], [461, 308],
            [468, 322], [480, 324], [487, 312], [497, 296], [506, 270], [510, 245], [509, 215], [507, 190],
            [504, 165], [494, 148]],
    shin: [[475, 305], [464, 312], [463, 330], [462, 355], [464, 385], [468, 410], [469, 428], [476, 434],
           [486, 430], [488, 415], [489, 390], [496, 370], [497, 345], [493, 325], [486, 312]],
    foot: [[402, 322], [398, 338], [378, 355], [355, 366], [335, 380], [345, 388], [365, 382], [385, 375],
           [398, 362], [410, 345], [420, 325], [411, 319]],
    toes: [[[345, 375], [305, 402], [281, 436]], [[347, 382], [320, 402], [302, 428]],
           [[356, 384], [342, 398], [334, 413]], [[374, 376], [375, 390], [372, 402]]],
    arc: [[503, 81], [450, 82], [400, 89], [350, 106], [305, 132], [272, 164], [256, 205], [266, 246], [300, 285],
          [345, 314], [400, 338], [445, 350], [480, 356]]
  };
  var ACT = { swing: { start: 0.2, dur: 0.7 }, kick: { start: 1.0, dur: 0.22 }, trace: { dur: 0.3, alpha: 0.45 },
              caption: { start: 1.3, dur: 0.3 }, end: 1.8 };
  var COPY = {
    name:    'Frog Legs',
    caption: [{ t: 'Current', cls: 'fig-accent-primary' }, { t: ' → muscles twitch' }],
    ariaLabel: 'The legs of a dead frog hang from its spine. A metal arc that rests on the nerve '
      + 'is touched to the calf, a spark flashes there and both legs kick out to the sides: an '
      + 'electric current moves the muscles.'
  };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.end }]);

  /* 8 · Derived */
  var S = FROG.h / (ART.bottom - ART.top);
  var HUNG = pose(ART.hung), KICKED = pose(ART.kicked);
  var PARTS = [
    { traced: HUNG, bone: 0, shape: ART.thigh },
    { traced: HUNG, bone: 1, shape: ART.shin },
    { traced: KICKED, bone: 2, shape: ART.foot, toes: ART.toes }
  ];

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }

  function pose(joints) {
    return joints.slice(1).map(function (q, i) {
      var p = joints[i], dx = q[0] - p[0], dy = q[1] - p[1];
      return { from: p, angle: Math.atan2(dy, dx), length: Math.hypot(dx, dy) };
    });
  }

  function legPose(k) {
    var at = ART.hung[0];
    return HUNG.map(function (b, i) {
      var angle = mix(b.angle, KICKED[i].angle, k), from = at;
      at = [from[0] + Math.cos(angle) * b.length, from[1] + Math.sin(angle) * b.length];
      return { from: from, angle: angle };
    });
  }

  function turned(p, about, to, angle) {
    var c = Math.cos(angle), s = Math.sin(angle), dx = p[0] - about[0], dy = p[1] - about[1];
    return [to[0] + dx * c - dy * s, to[1] + dx * s + dy * c];
  }

  function onPage(p, side) {
    return { x: PAGE.w / 2 + (p[0] - ART.middle) * S * (side || 1), y: FROG.y + (p[1] - ART.top) * S };
  }

  function curve(pts, closed) {
    var n = pts.length;
    function get(i) { return closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]; }
    var d = 'M ' + r(pts[0].x) + ',' + r(pts[0].y);
    for (var i = 0; i < (closed ? n : n - 1); i++) {
      var a = get(i - 1), b = get(i), c = get(i + 1), e = get(i + 2);
      d += ' C ' + r(b.x + (c.x - a.x) / 6) + ',' + r(b.y + (c.y - a.y) / 6) + ' '
        + r(c.x - (e.x - b.x) / 6) + ',' + r(c.y - (e.y - b.y) / 6) + ' ' + r(c.x) + ',' + r(c.y);
    }
    return d + (closed ? ' Z' : '');
  }

  function leg(k, side) {
    var bones = legPose(k), out = { shapes: [], toes: [] };
    PARTS.forEach(function (part) {
      var was = part.traced[part.bone], now = bones[part.bone];
      function place(p) { return onPage(turned(p, was.from, now.from, now.angle - was.angle), side); }
      out.shapes.push(curve(part.shape.map(place), true));
      (part.toes || []).forEach(function (t) { out.toes.push(curve(t.map(place))); });
    });
    return out;
  }

  /* Every outline is drawn before any fill, so the parts merge into one silhouette. */
  function legs(fig, k, hue) {
    var both = [leg(k, 1), leg(k, -1)];
    both.forEach(function (l) {
      l.toes.forEach(function (d) { fig.path(d, { fill: 'none', stroke: hue, width: LINE.detail }); });
      l.shapes.forEach(function (d) { fig.path(d, { fill: hue, stroke: hue, width: LINE.outline }); });
    });
    both.forEach(function (l) { l.shapes.forEach(function (d) { fig.path(d, { fill: COLOR.body }); }); });
  }

  function body(fig) {
    fig.path(curve(ART.body.map(function (p) { return onPage(p); }), true),
      { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    ART.nerves.forEach(function (n) {
      fig.path(curve(n.map(function (p) { return onPage(p); })), { fill: 'none', stroke: COLOR.line, width: LINE.detail });
    });
  }

  function arc(fig, away, live) {
    var hinge = ART.arc[0], pts = ART.arc.map(function (p) {
      return onPage(turned(p, hinge, hinge, away * SWING * Math.PI / 180));
    });
    fig.path(curve(pts), { fill: 'none', stroke: live ? COLOR.current : COLOR.line, width: LINE.arc });
    if (live) spark(fig, pts[pts.length - 1]);
  }

  function spark(fig, at) {
    fig.circle(at.x, at.y, SPARK.r, { fill: COLOR.current });
    for (var i = 0; i < SPARK.rays; i++) {
      var a = 2 * Math.PI * (i + 0.5) / SPARK.rays, ux = Math.cos(a), uy = Math.sin(a);
      fig.rule(at.x + ux * SPARK.inner, at.y + uy * SPARK.inner, at.x + ux * SPARK.outer, at.y + uy * SPARK.outer,
        { stroke: COLOR.current, width: LINE.outline });
    }
  }

  function scene(fig, step) {
    var t = PLAY.at(step).t, k = ease(t, ACT.kick.start, ACT.kick.dur);
    var touch = ACT.swing.start + ACT.swing.dur;
    fig.fade(ACT.trace.alpha * ease(t, ACT.kick.start, ACT.trace.dur), function () { legs(fig, 0, COLOR.quiet); });
    legs(fig, k, COLOR.line);
    body(fig);
    arc(fig, 1 - ease(t, ACT.swing.start, ACT.swing.dur), t >= touch);
    fig.fade(ease(t, ACT.caption.start, ACT.caption.dur), function () {
      fig.text([COPY.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
    });
  }

  function draw(fig, step) {
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (f) { scene(f, step); });
  }

  /* Figure · 4.0 × 2.4 cm · played, 1 press · a current makes a dead frog's legs kick */
  window.GalvaniFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Galvani: Frog Legs', name: 'galvani', className: 'galvani-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
