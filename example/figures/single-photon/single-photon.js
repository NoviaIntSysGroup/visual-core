/* Single photon — figure module.
   How few photons can be seen, told in the order it was found out, one place per press. Einstein:
   a beam looks even, but a close-up shows it is made of separate photons. Lorentz: the eye, and a flash of
   only so many. Hecht: the same eye now looks at a fixed point, so that the flash lands to the side,
   where the rods are densest, and a chart shows how often it was seen. The points are one observer's
   (S. S., first series of Table V in Hecht, Shlaer & Pirenne, 1942), and the curve is the paper's: the
   chance that at least `SEEN.needed` photons are absorbed, with the share absorbed fitted to the points.
   Prediction: the flash's spot on the retina with all its 500 rods, to show how unlikely it is that one
   of them catches two photons. Baylor: a toad's rod with its outer segment sucked into a pipette, and
   its answers to one faint flash given again and again. That trace is illustrative: an answer is always
   about 1 pA, as in Baylor, Lamb & Yau (1979), but which flashes are answered is made up.
   Load the narrowing figures, with what they need, first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, SCENE = window.NarrowTargetFigure.scene;

  /* 2 · Canvas: the narrowing scene's */
  var PAGE = { w: cm(20.8), h: 186 };

  /* 3 · Type: names and captions are body text, and every label in a drawing is detail */
  var ROW = { line: TYPE.slideBody.size * 1.2 };
  var BASELINE = TYPE.slideDetail.size * 0.35;

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)', rod: 'var(--graphic-neutral)',
                light: 'var(--graphic-tertiary)', signal: 'var(--graphic-primary)', seen: 'var(--graphic-secondary)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)', signal: 'var(--line-width-very-strong)' };

  /* 5 · Layout */
  var NAME = { y: 12, who: 24 };
  var CAPTION = { y: 169 };
  /* The middles of the five places, with even gaps between what they hold: the eye and the chart, with
     its labels, are the widest. The drawings share the height from 40 to 142, axis titles at 151. */
  var PLACE = { light: 49, eye: 170, test: 297, rods: 416, answer: 537 };
  var PHOTON = { r: 2 };

  /* The lamp and its beam, a ring on it, and the close-up the ring opens into. */
  var LAMP = { x: 5, y: 50, w: 20, h: 16, lens: 4, radius: 2 };
  var BEAM = { to: 88, from: 4, spread: 10, opacity: 0.4 };
  var RING = { x: 49, r: 5 };
  var CLOSE = { x: 49, y: 109, r: 33 };

  /* The eye, its lens `lens` before its middle. The flash comes from `angle` degrees above where it
     looks, both `far` from the lens. */
  var EYE = { x: 200, y: 91, r: 34, lens: 20 };
  var SIGHT = { angle: 20, far: 50, r: 3, lift: 9, drop: 15 };

  var CHART = { left: 255, right: 339, top: 42, bottom: 132, ticksY: 142, titleY: 151, from: 20, to: 260, dot: 2.2, gap: 5, samples: 80 };

  var SPOT = { y: 91, r: 50, fill: 0.4, caught: 2.8 };

  /* The rod, lying with its outer segment in the pipette, and its trace. */
  var ROD = { x: 508, y: 57, soma: 5.5, neck: 6, outer: { w: 34, h: 7 } };
  var PIPETTE = { inset: 5, mouth: 5.5, open: 9, to: 586, nameX: 569 };
  var HIT = { from: 20, gap: 3 };
  var TRACE = { x: 500, base: 125, unit: 34, pitch: 14, peak: 3.4, tick: { y: 135, h: 7 }, flashY: 151, scale: 6, noise: 0.5 };

  /* 6 · Content */
  var SEEN = {
    /* How many photons reached the eye, on average, and the share of 50 flashes that was seen. */
    points: [[24.1, 0], [37.6, 0.04], [58.6, 0.18], [91, 0.54], [141.9, 0.94], [221.3, 1]],
    needed: 7, absorbed: 0.0765, threshold: 0.6, ticks: [25, 50, 100, 200]
  };
  var RODS = 500;
  /* Where in the spot photons are caught, as shares of its radius from its middle. */
  var CATCHES = [[-0.55, -0.5], [0.1, -0.78], [0.62, -0.42], [-0.12, -0.28], [0.3, 0.02], [-0.74, 0.12], [-0.3, 0.42], [0.72, 0.36], [0.22, 0.55], [-0.2, 0.8]];
  /* Photons in the close-up, likewise. */
  var PHOTONS = [[-0.62, -0.3], [-0.2, -0.68], [0.35, -0.55], [0.7, -0.08], [0.12, -0.08], [-0.35, 0.2], [0.45, 0.42], [-0.02, 0.62], [-0.6, 0.55]];
  /* The flash on its way into the eye, as shares of the way from its source to the retina. */
  var FLASH = [0.12, 0.2, 0.25, 0.34, 0.45, 0.5, 0.61, 0.7, 0.76, 0.86];
  /* Whether the rod catches a photon from each flash. */
  var CAUGHT = [false, true, false, false, true, true];
  var COPY = {
    light: { name: 'Light Is Photons', who: 'Einstein, 1905', lines: ['Light comes in', 'separate packets'] },
    eye: { name: 'A First Estimate', who: 'Lorentz, 1911', lines: ['About 100 photons', 'to see a flash'] },
    test: { name: 'Seen or Not Seen?', who: 'Hecht, 1942', lines: ['About 100 photons:', 'seen 6 times in 10'] },
    rods: { name: 'The Prediction', who: 'Hecht, 1942', lines: ['500 rods catch 5–14,', 'so one is enough'] },
    answer: { name: 'One Rod, Recorded', who: 'Baylor, 1979, in toads', lines: ['Each caught photon:', 'the same answer'] },
    flash: 'Flash', look: 'Look here', always: 'Always', never: 'Never', reach: 'Photons reaching the eye',
    rod: 'Rod', pipette: 'Pipette', scale: '1 pA', flashes: 'Same flash, repeated',
    ariaLabel: 'Five steps in the order they were found. Einstein, 1905: a close-up of a beam of light shows separate photons. '
      + 'Lorentz, 1911: a flash that can just be seen brings the eye about 100 photons. Hecht, 1942: an observer looks at a '
      + 'fixed point while faint flashes land to the side; a chart shows them seen more often the more photons reach the eye, '
      + '6 times in 10 at about 100. The prediction: only 5 to 14 of these are absorbed, spread over 500 rods, so '
      + 'one photon must be enough for a rod. Baylor, 1979: a toad\'s rod in a pipette gives the same small current each time it '
      + 'catches a photon from a faint flash, and none when it misses.'
  };

  /* 7 · Steps: how many of the places are shown */
  var STEP = [{ shown: 1 }, { shown: 2 }, { shown: 3 }, { shown: 4 }, { shown: 5 }];

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var a = SIGHT.angle * Math.PI / 180, lens = { x: EYE.x - EYE.lens, y: EYE.y }, R = SCENE.retina.r;
    /* From the lens to the retina, which is a circle about the eye's middle. */
    var on = EYE.lens * Math.cos(a) + Math.sqrt(R * R - Math.pow(EYE.lens * Math.sin(a), 2));
    var spacing = SPOT.r * Math.sqrt(2 * Math.PI / (Math.sqrt(3) * RODS));
    return (_geo = {
      lens: lens,
      source: { x: lens.x - SIGHT.far * Math.cos(a), y: lens.y - SIGHT.far * Math.sin(a) },
      target: { x: lens.x + on * Math.cos(a), y: lens.y + on * Math.sin(a) },
      look: { x: lens.x - SIGHT.far, y: lens.y },
      fovea: { x: EYE.x + R, y: EYE.y },
      rods: mosaic(spacing), rodR: spacing * SPOT.fill,
      threshold: threshold()
    });
  }
  /* The `RODS` places nearest the middle of a honeycomb. */
  function mosaic(spacing) {
    var out = [], n = Math.ceil(SPOT.r / spacing) + 3;
    for (var j = -n; j <= n; j++) {
      for (var i = -n; i <= n; i++) out.push({ x: (i + (j % 2 ? 0.5 : 0)) * spacing, y: j * spacing * Math.sqrt(3) / 2 });
    }
    return out.sort(function (p, q) { return Math.hypot(p.x, p.y) - Math.hypot(q.x, q.y); }).slice(0, RODS);
  }
  /* How often a flash that brings `photons` to the eye is seen: a Poisson tail. */
  function seen(photons) {
    var mean = photons * SEEN.absorbed, term = Math.exp(-mean), below = 0;
    for (var k = 0; k < SEEN.needed; k++) { below += term; term *= mean / (k + 1); }
    return 1 - below;
  }
  function threshold() {
    var photons = CHART.from;
    while (seen(photons) < SEEN.threshold) photons++;
    return photons;
  }
  function chartX(photons) {
    return CHART.left + (CHART.right - CHART.left) * Math.log(photons / CHART.from) / Math.log(CHART.to / CHART.from);
  }
  function chartY(share) { return CHART.bottom + (CHART.top - CHART.bottom) * share; }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }
  function detail(fig, text, x, y, align, weight) {
    fig.text(text, { x: x, y: y, role: 'slideDetail', align: align, weight: weight });
  }
  function label(fig, text, x, y, weight) {
    fig.text(text, { x: x, y: y, role: 'slideBody', weight: weight, lineHeight: ROW.line });
  }
  function photon(fig, x, y) { fig.circle(x, y, PHOTON.r, { fill: COLOR.light }); }
  function heading(fig, copy, x) {
    label(fig, copy.name, x, NAME.y, 700);
    detail(fig, copy.who, x, NAME.who);
    label(fig, copy.lines, x, CAPTION.y);
  }

  function drawLight(fig) {
    var L = LAMP, lens = L.x + L.w + L.lens, thin = { stroke: COLOR.quiet, width: LINE.detail };
    fig.path(polyline([{ x: lens, y: L.y - BEAM.from }, { x: BEAM.to, y: L.y - BEAM.spread }, { x: BEAM.to, y: L.y + BEAM.spread },
                       { x: lens, y: L.y + BEAM.from }]) + ' Z', { fill: COLOR.light, opacity: BEAM.opacity });
    fig.rect(L.x + L.w - 1, L.y - L.h / 3, L.lens + 1, L.h * 2 / 3, { fill: COLOR.quiet });
    fig.rect(L.x, L.y - L.h / 2, L.w, L.h, { fill: COLOR.line, radius: L.radius });
    [-1, 1].forEach(function (side) { fig.rule(RING.x + side * RING.r, L.y, CLOSE.x + side * CLOSE.r, CLOSE.y, thin); });
    fig.circle(RING.x, L.y, RING.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.circle(CLOSE.x, CLOSE.y, CLOSE.r, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    PHOTONS.forEach(function (p) { photon(fig, CLOSE.x + p[0] * CLOSE.r, CLOSE.y + p[1] * CLOSE.r); });
  }

  function drawEye(fig, fixed) {
    var g = GEO(), from = g.source, to = g.target;
    fig.nest({ x: EYE.x, y: EYE.y }, function (f) { SCENE.eye(f); });
    if (fixed) {
      fig.rule(g.look.x + SIGHT.r, g.look.y, g.fovea.x, g.fovea.y, { stroke: COLOR.quiet, width: LINE.detail, line: 'dashed' });
      fig.circle(g.look.x, g.look.y, SIGHT.r, { fill: COLOR.line });
      detail(fig, COPY.look, g.look.x, g.look.y + SIGHT.drop);
    }
    fig.rule(from.x, from.y, to.x, to.y, { stroke: COLOR.light, width: LINE.detail });
    fig.circle(from.x, from.y, SIGHT.r + 1, { fill: COLOR.light });
    detail(fig, COPY.flash, from.x, from.y - SIGHT.lift);
    FLASH.forEach(function (k) { photon(fig, from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k); });
  }

  function drawTest(fig) {
    var C = CHART, g = GEO(), pts = [], at = { x: chartX(g.threshold), y: chartY(SEEN.threshold) };
    var guide = { stroke: COLOR.quiet, width: LINE.detail, line: 'dashed' };
    fig.path(polyline([{ x: C.left, y: C.top }, { x: C.left, y: C.bottom }, { x: C.right, y: C.bottom }]),
      { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    detail(fig, COPY.always, C.left - C.gap, chartY(1) + BASELINE, 'end');
    detail(fig, COPY.never, C.left - C.gap, chartY(0) + BASELINE, 'end');
    SEEN.ticks.forEach(function (n) { detail(fig, String(n), chartX(n), C.ticksY); });
    detail(fig, COPY.reach, (C.left + C.right) / 2, C.titleY);
    fig.rule(C.left, at.y, at.x, at.y, guide);
    fig.rule(at.x, at.y, at.x, C.bottom, guide);
    for (var i = 0; i <= C.samples; i++) {
      var n = C.from * Math.pow(C.to / C.from, i / C.samples);
      pts.push({ x: chartX(n), y: chartY(seen(n)) });
    }
    fig.path(polyline(pts), { fill: 'none', stroke: COLOR.seen, width: LINE.signal });
    SEEN.points.forEach(function (p) {
      fig.circle(chartX(p[0]), chartY(p[1]), C.dot, { fill: COLOR.seen, stroke: COLOR.line, width: LINE.detail });
    });
  }

  function drawRods(fig) {
    var g = GEO(), rad = g.rodR, d = '';
    g.rods.forEach(function (p) {
      d += 'M ' + r(PLACE.rods + p.x - rad) + ',' + r(SPOT.y + p.y) + ' a ' + r(rad) + ',' + r(rad) + ' 0 1 0 ' + r(2 * rad) + ',0 a '
        + r(rad) + ',' + r(rad) + ' 0 1 0 ' + r(-2 * rad) + ',0 ';
    });
    fig.path(d, { fill: COLOR.rod });
    CATCHES.forEach(function (c) {
      var hit = g.rods.reduce(function (best, p) {
        function off(q) { return Math.hypot(q.x - c[0] * SPOT.r, q.y - c[1] * SPOT.r); }
        return off(p) < off(best) ? p : best;
      });
      fig.circle(PLACE.rods + hit.x, SPOT.y + hit.y, SPOT.caught, { fill: COLOR.light });
    });
  }

  /* The current `u` after a flash whose photon was caught, from 0 to 1. */
  function answer(u) { var k = Math.max(0, u / TRACE.peak); return Math.pow(k, 3) * Math.exp(3 * (1 - k)); }
  function drawAnswer(fig) {
    var R = ROD, O = R.outer, P = PIPETTE, T = TRACE, left = R.x + R.soma + R.neck, mouth = left + P.inset, hit = left + O.w / 2;
    var outline = { stroke: COLOR.line, width: LINE.outline };
    fig.rule(R.x, R.y, left, R.y, outline);
    fig.circle(R.x, R.y, R.soma, Object.assign({ fill: COLOR.signal }, outline));
    fig.rect(left, R.y - O.h / 2, O.w, O.h, Object.assign({ fill: COLOR.signal, radius: 1 }, outline));
    [-1, 1].forEach(function (side) {
      fig.path(polyline([{ x: mouth, y: R.y + side * P.mouth }, { x: left + O.w, y: R.y + side * P.mouth }, { x: P.to, y: R.y + side * P.open }]),
        Object.assign({ fill: 'none' }, outline));
    });
    photon(fig, hit, R.y - HIT.from);
    fig.rule(hit, R.y - HIT.from + PHOTON.r, hit, R.y - O.h / 2, { stroke: COLOR.light, width: LINE.detail });
    detail(fig, COPY.rod, R.x, R.y - R.soma - HIT.gap, 'middle', 700);
    detail(fig, COPY.pipette, P.nameX, R.y - P.open - HIT.gap, 'middle', 700);

    CAUGHT.forEach(function (caught, i) {
      var x = T.x + i * T.pitch, pts = [];
      for (var u = 0; u <= T.pitch; u += 0.5) {
        var hum = T.noise * Math.sin(2.1 * (x + u)) * Math.sin(0.83 * (x + u));
        pts.push({ x: x + u, y: T.base - (caught ? answer(u) * T.unit : 0) - hum });
      }
      fig.path(polyline(pts), { fill: 'none', stroke: caught ? COLOR.signal : COLOR.line, width: caught ? LINE.signal : LINE.outline });
      fig.rule(x, T.tick.y, x, T.tick.y + T.tick.h, { stroke: COLOR.light, width: LINE.signal });
    });
    var bar = T.x - T.scale;
    fig.rule(bar, T.base, bar, T.base - T.unit, outline);
    detail(fig, COPY.scale, bar, T.base - T.unit - HIT.gap);
    detail(fig, COPY.flashes, PLACE.answer, T.flashY);
  }

  function draw(fig, step) {
    var shown = STEP[step].shown;
    ['light', 'eye', 'test', 'rods', 'answer'].slice(0, shown).forEach(function (key) { heading(fig, COPY[key], PLACE[key]); });
    drawLight(fig);
    if (shown > 1) drawEye(fig, shown > 2);
    if (shown > 2) drawTest(fig);
    if (shown > 3) drawRods(fig);
    if (shown > 4) drawAnswer(fig);
  }

  /* Figure · 20.8 × 6.6 cm · stepped, 4 presses · from Einstein's photons to a rod that answers just one */
  window.SinglePhotonFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Seeing Single Photons', name: 'single-photon', className: 'single-photon-fig',
    ariaLabel: COPY.ariaLabel, steps: STEP.length, draw: draw
  };
})();
