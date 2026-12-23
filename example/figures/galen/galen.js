/* Galen — figure module.
   A pig with a nerve from its brain down the neck and back up to its voice box. Press 1: a
   signal runs along the nerve and the pig squeals; the nerve is cut and the squeal stops.
   The pig is from the public-domain "Cochon.svg" on Commons. It shares its size and layout
   with the `Galvani` card. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var F = window.Figure, ease = F.ease;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                signal: 'var(--graphic-primary)', voice: 'var(--graphic-secondary)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', nerve: 'var(--line-width-very-strong)' };
  var SCENE = { y: 6, h: 38 };
  var PIG = { x: 30, y: 4, scale: 0.7 };
  var SOUND = { r: [5, 9, 13], span: 40 };
  var PULSE = { r: 2.2 };
  var CUT = { at: 0.45, size: 3.5 };
  var NAME = { y: TEXT.name };
  var CAPTION = { y: SCENE.y + SCENE.h + ROW.line };
  var PAGE = { w: cm(4.0), h: NAME.y + CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  /* Every point is in the drawing's pixels; its paths hold only absolute pairs. */
  var ART = {
    body: 'M 40.107547,49.783233 C 40.486917,45.933233 41.220061,42.783233 41.736758,42.783233 C 42.253454,42.783233 42.676206,43.422478 42.676206,44.203778 C 42.676206,46.135825 46.361854,46.792059 58.240996,46.975108 C 69.105663,47.142525 71.075227,46.615797 70.176206,43.783233 C 69.856461,42.775806 70.000752,41.700686 70.496853,41.394079 C 70.999608,41.083359 72.578477,43.865447 74.014681,47.051486 C 75.080743,49.416411 76.180752,51.986819 76.4786,53.714282 C 76.662581,54.781339 76.815326,55.558319 77.356676,56.427203 L 80.405686,56.427227 C 80.769766,55.830921 80.741606,54.437341 80.794686,52.533233 C 80.859856,50.195733 80.837726,47.710296 80.745526,47.010041 C 80.653326,46.309785 81.900476,44.623961 83.516976,43.263765 C 88.911616,38.724469 91.875006,27.136582 89.662276,19.233477 C 87.247226,10.607767 79.299766,5.4904808 64.92963,3.3083918 C 55.414208,1.8634848 41.873765,2.7455568 34.106671,5.3163078 C 25.449234,8.1817438 15.676206,13.033745 15.676206,14.466455 C 15.676206,15.55553 15.235183,15.617572 13.623799,14.755185 C 12.494974,14.151057 10.874296,13.797724 10.022292,13.970002 C 8.7917059,14.218829 9.0080929,14.85926 11.074699,17.084755 C 14.042509,20.280742 14.373244,21.783233 12.10895,21.783233 C 10.385793,21.783233 6.0659079,25.193715 3.9297549,27.804391 C 3.1802949,28.720336 1.6192289,29.383486 1.6138249,29.920702 C 1.5956349,31.728856 3.6038889,33.450914 5.1117249,34.625799 C 7.9203109,36.814211 12.741168,37.639702 17.208691,36.117464 L 21.71215,34.582981 L 25.671817,38.160303 C 27.950692,40.21913 30.249425,41.500499 31.087248,41.178996 C 32.178974,40.760061 33.086659,42.453714 34.717019,47.9518 C 35.56968,50.827241 36.579971,54.779878 37.168164,56.272591 L 39.714723,56.417019 C 39.999855,55.221018 39.861008,52.285221 40.107547,49.783233 z',
    eye: 'M 9.6762059,25.783233 C 9.6762059,25.233233 10.126206,24.783233 10.676206,24.783233 C 11.226206,24.783233 11.676206,25.233233 11.676206,25.783233 C 11.676206,26.333233 11.226206,26.783233 10.676206,26.783233 C 10.126206,26.783233 9.6762059,26.333233 9.6762059,25.783233 z',
    brain: { x: 27, y: 15, rx: 8, ry: 6 },
    nerve: [[29, 20], [38, 29], [40, 38], [34, 40], [27, 35]],
    voice: { x: 27, y: 35, r: 2.6 },
    snout: { x: 2, y: 31 }
  };
  var ACT = { run: { start: 0.3, dur: 0.8 }, squeal: 1.1, cut: 2.3, caption: 2.7, end: 3.2, fade: 0.3 };
  var COPY = {
    name:    'Squealing Pig',
    caption: [{ t: 'Cut nerve', cls: 'fig-accent-primary' }, { t: ' → no squeal' }],
    ariaLabel: 'A pig with a nerve running from its brain down the neck and back to its voice '
      + 'box. A signal runs along the nerve and the pig squeals. Then the nerve is cut and the '
      + 'squeal stops: the brain controls the voice through the nerve.'
  };

  /* 7 · Steps */
  var PLAY = F.beats([{}, { dur: ACT.end }]);

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function onPage(x, y) { return { x: PIG.x + x * PIG.scale, y: PIG.y + y * PIG.scale }; }
  function placed(d) {
    return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (m, x, y) {
      var p = onPage(+x, +y);
      return r(p.x) + ',' + r(p.y);
    });
  }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }

  /* The nerve's points up to a share `k` of its length, and those after it. */
  function split(pts, k) {
    var lens = [0];
    for (var i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    var goal = lens[lens.length - 1] * k, j = 1;
    while (j < pts.length - 1 && lens[j] < goal) j++;
    var at = F.mix(pts[j - 1], pts[j], (goal - lens[j - 1]) / (lens[j] - lens[j - 1]));
    return { at: at, before: pts.slice(0, j).concat(at), after: [at].concat(pts.slice(j)) };
  }

  function sound(fig, hue, line) {
    var from = onPage(ART.snout.x, ART.snout.y);
    SOUND.r.forEach(function (rad) {
      var a = SOUND.span * Math.PI / 180, x = from.x - rad * Math.cos(a), dy = rad * Math.sin(a);
      fig.path('M ' + r(x) + ',' + r(from.y - dy) + ' A ' + rad + ',' + rad + ' 0 0 0 ' + r(x) + ',' + r(from.y + dy),
        { fill: 'none', stroke: hue, width: LINE.outline, line: line });
    });
  }

  function scene(fig, step) {
    var t = PLAY.at(step).t, cut = t > ACT.cut;
    var nerve = ART.nerve.map(function (p) { return onPage(p[0], p[1]); });
    fig.path(placed(ART.body), { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    fig.path(placed(ART.eye), { fill: COLOR.line });
    var b = ART.brain, c = onPage(b.x, b.y), rx = b.rx * PIG.scale, ry = b.ry * PIG.scale;
    fig.path('M ' + r(c.x - rx) + ',' + r(c.y) + ' A ' + r(rx) + ',' + r(ry) + ' 0 1 0 ' + r(c.x + rx) + ',' + r(c.y)
      + ' A ' + r(rx) + ',' + r(ry) + ' 0 1 0 ' + r(c.x - rx) + ',' + r(c.y) + ' Z',
      { fill: COLOR.signal });
    var voice = onPage(ART.voice.x, ART.voice.y), halves = split(nerve, CUT.at);
    fig.path(polyline(halves.before), { fill: 'none', stroke: COLOR.signal, width: LINE.nerve });
    fig.path(polyline(halves.after), { fill: 'none', stroke: cut ? COLOR.quiet : COLOR.signal, width: LINE.nerve });
    fig.circle(voice.x, voice.y, ART.voice.r * PIG.scale, { fill: cut ? COLOR.quiet : COLOR.signal });
    var run = ease(t, ACT.run.start, ACT.run.dur);
    if (run > 0 && run < 1) {
      var p = split(nerve, run).at;
      fig.circle(p.x, p.y, PULSE.r, { fill: COLOR.signal });
    }
    if (cut) {
      var k = halves.at, s = CUT.size;
      fig.rule(k.x - s, k.y + s, k.x + s, k.y - s, { stroke: COLOR.line, width: LINE.nerve });
      fig.fade(ease(t, ACT.cut, ACT.fade), function () { sound(fig, COLOR.quiet, 'dotted'); });
    } else {
      fig.fade(ease(t, ACT.squeal, ACT.fade), function () { sound(fig, COLOR.voice); });
    }
    fig.fade(ease(t, ACT.caption, ACT.fade), function () {
      fig.text([COPY.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
    });
  }

  function draw(fig, step) {
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (f) { scene(f, step); });
  }

  /* Figure · 4.0 × 2.4 cm · played, 1 press · a pig's squeal stops when a nerve is cut */
  window.GalenFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Galen: Squealing Pig', name: 'galen', className: 'galen-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
