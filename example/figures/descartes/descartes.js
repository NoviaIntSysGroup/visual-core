/* Descartes — figure module.
   A kneeling figure with a foot by a fire, and a hollow nerve from the foot to the brain. Press
   1: the fire's pull runs up the nerve, the brain opens, and fluid flows back down to move the
   foot. The art is traced, much simplified, from the engraving in Descartes, "L'homme" (1664),
   on Commons as "Descartes-reflex". It shares its size and layout with the `Galvani` card. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var F = window.Figure, ease = F.ease;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', body: 'var(--graphic-soft)', signal: 'var(--graphic-primary)',
                glow: 'var(--graphic-primary-tint)', fire: 'var(--graphic-tertiary)',
                flame: 'var(--graphic-tertiary-tint)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)',
               nerve: 'var(--line-width-very-strong)' };
  var SCENE = { y: 6, h: 38 };
  var DRAWING = { y: 4, h: 40 };
  var DROP = { r: 1.3, share: [0.25, 0.5, 0.75] };
  var NAME = { y: TEXT.name };
  var CAPTION = { y: SCENE.y + SCENE.h + ROW.line };
  var PAGE = { w: cm(4.0), h: NAME.y + CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  /* Every point is in the engraving's pixels. */
  var ART = {
    top: 17, bottom: 434, middle: 210,
    body: [
      [[188, 75], [186, 55], [196, 38], [212, 25], [232, 17], [258, 20], [278, 30], [292, 48], [300, 60], [292, 80], [275, 97],
       [308, 104], [345, 118], [367, 155], [372, 190], [366, 240], [368, 275], [376, 300], [368, 328], [345, 340], [325, 362],
       [350, 374], [378, 372], [386, 392], [392, 424], [378, 434], [364, 424], [352, 400], [320, 406], [285, 408], [254, 397],
       [256, 370], [272, 336], [235, 322], [208, 300], [190, 330], [176, 362], [168, 392], [145, 404], [113, 403], [132, 394],
       [150, 378], [166, 345], [182, 295], [200, 255], [220, 222], [224, 185], [228, 140], [246, 122], [222, 124], [206, 110],
       [198, 90]]
    ],
    details: [
      [[198, 66], [214, 72], [224, 62], [236, 68], [248, 84], [252, 102]],
      [[215, 89], [229, 87]],
      [[212, 108], [224, 110]],
      [[262, 150], [265, 192], [252, 248], [232, 275], [205, 300]],
      [[265, 263], [295, 272], [318, 292]],
      [[272, 336], [308, 346], [345, 340]]
    ],
    nerve: [[145, 397], [160, 378], [170, 345], [184, 302], [192, 280], [212, 272], [240, 281], [268, 297], [296, 304],
            [324, 299], [345, 278], [355, 240], [353, 195], [342, 152], [322, 124], [296, 112], [277, 98], [270, 76], [266, 52]],
    brain: { x: 263, y: 43, r: 15 },
    fire: [[50, 395], [34, 372], [30, 345], [40, 322], [40, 303], [56, 296], [58, 278], [72, 278], [78, 264], [96, 268], [100, 282],
           [120, 286], [118, 302], [134, 318], [137, 338], [124, 355], [114, 376], [112, 394], [90, 402]],
    licks: [[[62, 392], [54, 362], [66, 335], [62, 318]], [[84, 388], [80, 358], [100, 332], [98, 305]], [[102, 388], [112, 355], [106, 328]]],
    sticks: [[[36, 424], [96, 392]], [[62, 394], [110, 424]]]
  };
  var ACT = { fire: 0.2, up: { start: 0.5, dur: 1.1 }, open: 1.6, down: { start: 1.9, dur: 1.2 }, caption: 3.1, end: 3.6 };
  var COPY = {
    name:    'Nerve fluid',
    caption: [{ t: 'Fluid', cls: 'fig-accent-primary' }, { t: ' → moves the foot' }],
    ariaLabel: 'A kneeling figure holds a foot close to a fire. A hollow nerve runs from the foot '
      + 'up the back to the brain. The heat pulls on the nerve, the brain opens, and a fluid '
      + 'flows back down the nerve to move the foot away.'
  };

  /* 7 · Steps */
  var PLAY = F.beats([{}, { dur: ACT.end }]);

  /* 8 · Derived */
  var S = DRAWING.h / (ART.bottom - ART.top);

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function onPage(p) {
    return { x: PAGE.w / 2 + (p[0] - ART.middle) * S, y: DRAWING.y + (p[1] - ART.top) * S };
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

  /* The point a share `k` of the way along a line of points. */
  function along(pts, k) {
    var lens = [0];
    for (var i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    var goal = lens[lens.length - 1] * k, j = 1;
    while (j < pts.length - 1 && lens[j] < goal) j++;
    return F.mix(pts[j - 1], pts[j], (goal - lens[j - 1]) / (lens[j] - lens[j - 1]));
  }

  function outline(fig, pts, closed, options) { fig.path(curve(pts.map(onPage), closed), options); }

  function fire(fig, lit) {
    outline(fig, ART.fire, true, { fill: lit ? COLOR.flame : COLOR.body, stroke: lit ? COLOR.fire : COLOR.line, width: LINE.outline });
    ART.licks.forEach(function (l) {
      outline(fig, l, false, { fill: 'none', stroke: lit ? COLOR.fire : COLOR.line, width: LINE.detail });
    });
    ART.sticks.forEach(function (s) { outline(fig, s, false, { fill: 'none', stroke: COLOR.line, width: LINE.nerve }); });
  }

  function scene(fig, step) {
    var t = PLAY.at(step).t, nerve = ART.nerve.map(onPage), brain = onPage([ART.brain.x, ART.brain.y]);
    var up = ease(t, ACT.up.start, ACT.up.dur), down = ease(t, ACT.down.start, ACT.down.dur);
    var open = t > ACT.open;
    fire(fig, t > ACT.fire);
    ART.body.forEach(function (p) { outline(fig, p, true, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline }); });
    ART.details.forEach(function (p) { outline(fig, p, false, { fill: 'none', stroke: COLOR.line, width: LINE.detail }); });
    fig.path(curve(nerve), { fill: 'none', stroke: open ? COLOR.signal : COLOR.line, width: LINE.outline });
    fig.circle(brain.x, brain.y, ART.brain.r * S,
      { fill: open ? COLOR.signal : COLOR.body, stroke: open ? COLOR.signal : COLOR.line, width: LINE.outline });
    if (up > 0 && !open) {
      var pull = along(nerve, up);
      fig.circle(pull.x, pull.y, 2 * DROP.r, { fill: COLOR.fire });
    }
    if (down > 0) DROP.share.concat(1).forEach(function (share) {
      var p = along(nerve, 1 - down * share);
      fig.circle(p.x, p.y, DROP.r, { fill: COLOR.signal });
    });
    fig.fade(ease(t, ACT.caption, 0.3), function () {
      fig.text([COPY.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
    });
  }

  function draw(fig, step) {
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (f) { scene(f, step); });
  }

  /* Figure · 4.0 × 2.4 cm · played, 1 press · a fire makes a fluid run down a hollow nerve */
  window.DescartesFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Descartes: Nerve Fluid', name: 'descartes', className: 'descartes-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
