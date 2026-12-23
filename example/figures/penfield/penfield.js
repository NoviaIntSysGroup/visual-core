/* Penfield — figure module.
   A brain seen from the side and an electrode wired to a stimulator. Press 1: it touches the
   motor cortex, the spot sparks, and a bubble with a moving figure fades in. Press 2: it
   glides to the temporal lobe; that spot sparks, and a thought bubble with music fades in.
   The brain is the shared `BrainFigure` (figures/brain/), which must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var B = window.BrainFigure;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', event: 'var(--graphic-primary)', ability: 'var(--graphic-secondary)',
                body: 'var(--graphic-soft)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', beam: 'var(--line-width-very-strong)' };
  var BRAIN = B.scaled({ x: 29.8, y: 6 });
  var SPOT = { motor: B.landmarks.motor, memory: B.landmarks.memory };
  var SPARK = B.scaled({ r: 1.45, inner: 2.5, outer: 4.7 }), RAYS = 6;
  var ELECTRODE = B.scaled({ needle: 5.85, handle: 13, width: 3.25, back: 7.2 });
  var DIR = { x: -0.616, y: 0.788 };
  var STIMULATOR = B.scaled({ x: 5.5, y: 27.6, w: 13, h: 9.5, radius: 2, slack: 7.2 });
  var BOLT = [[0.58, 0.12], [0.34, 0.56], [0.5, 0.56], [0.42, 0.9], [0.68, 0.44], [0.52, 0.44], [0.62, 0.12]];
  var BUBBLE = B.scaled({ w: 23.5, h: 13, icon: 10, motor: { x: 2.3, y: 6 }, memory: { x: 87.5, y: 6 } });
  var SIDE = { motor: 1, memory: -1 };
  var TRAIL = B.scaled({ gap: 1.45, inset: 4.5, r: [0.7, 1, 1.3] }), TRAIL_AT = [0.15, 0.45, 0.78];
  var NOTE = B.scaled({ heads: [{ x: -2.9, y: 2.5 }, { x: 2.9, y: 1.8 }], rx: 1.45, ry: 1.1, stem: 5.4 });
  var NAME = { y: TEXT.name };
  var CAPTION = { y: BRAIN.y + B.height + ROW.line };
  var PAGE = { w: cm(4.0) * B.scale, h: NAME.y + CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  var ACT = { touch: [{ start: 0.1, dur: 0.4 }, { start: 2.1, dur: 0.4 }], fade: 0.3,
              lift: { start: 1.0, dur: 0.3 }, glide: { start: 1.3, dur: 0.8 }, hold: 0.9, end: 2.9 };
  var COPY = {
    name:    'Brain Mapping',
    caption: [{ t: 'Current', cls: 'fig-accent-primary' }, { t: ' → movement, memory' }],
    ariaLabel: 'A brain seen from the side. An electrode wired to a stimulator touches the motor '
      + 'cortex, a spark flashes there and a bubble shows a moving figure: stimulation causes '
      + 'movement. Then it touches the temporal lobe and a thought bubble with music appears: '
      + 'stimulation evokes an experience.'
  };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.hold }, { dur: ACT.end - ACT.hold }]);

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    function at(p) { var q = window.BrainFigure.at(p); return { x: BRAIN.x + q.x, y: BRAIN.y + q.y }; }
    _geo = { spot: { motor: at(SPOT.motor), memory: at(SPOT.memory) } };
    return _geo;
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }

  function ellipse(cx, cy, rx, ry) {
    return 'M ' + r(cx - rx) + ',' + r(cy) + ' A ' + r(rx) + ',' + r(ry) + ' 0 1 0 ' + r(cx + rx) + ',' + r(cy)
      + ' A ' + r(rx) + ',' + r(ry) + ' 0 1 0 ' + r(cx - rx) + ',' + r(cy) + ' Z';
  }

  function bubble(fig, key, spot) {
    var b = BUBBLE[key], corner = SIDE[key] > 0 ? b.x + BUBBLE.w - TRAIL.inset : b.x + TRAIL.inset;
    var to = { x: corner, y: b.y + BUBBLE.h }, clear = SPARK.outer + TRAIL.gap;
    var dx = to.x - spot.x, dy = to.y - spot.y, len = Math.hypot(dx, dy);
    var from = { x: spot.x + dx / len * clear, y: spot.y + dy / len * clear };
    var paint = { fill: COLOR.body, stroke: COLOR.ability, width: LINE.outline };
    TRAIL_AT.forEach(function (at, i) {
      var x = from.x + (to.x - from.x) * at, y = from.y + (to.y - from.y) * at;
      fig.path(ellipse(x, y, TRAIL.r[i], TRAIL.r[i]), paint);
    });
    fig.rect(b.x, b.y, BUBBLE.w, BUBBLE.h, Object.assign({ radius: BUBBLE.h / 2 }, paint));
  }

  function mover(fig, step) {
    var b = BUBBLE.motor, d = window.Diagram.create(PAGE.w, PAGE.h, { className: 'penfield-icons' });
    d.node('mover', { x: b.x + (BUBBLE.w - BUBBLE.icon) / 2, y: b.y + (BUBBLE.h - BUBBLE.icon) / 2,
      w: BUBBLE.icon, h: BUBBLE.icon, icon: 'moving', appearance: window.Diagram.iconApp(COLOR.ability) });
    fig.place(d.render('penfield-icons-' + step), { x: 0, y: 0, w: PAGE.w });
  }

  /* A pair of notes centred on (cx, cy), `k` times the size in this figure. */
  function note(fig, cx, cy, k) {
    var rx = NOTE.rx * k, stem = NOTE.stem * k;
    var heads = NOTE.heads.map(function (o) { return { x: cx + o.x * k, y: cy + o.y * k }; });
    heads.forEach(function (h) {
      fig.path(ellipse(h.x, h.y, rx, NOTE.ry * k), { fill: COLOR.ability });
      fig.rule(h.x + rx, h.y, h.x + rx, h.y - stem, { stroke: COLOR.ability, width: LINE.outline });
    });
    fig.path('M ' + r(heads[0].x + rx) + ',' + r(heads[0].y - stem) + ' L ' + r(heads[1].x + rx) + ','
      + r(heads[1].y - stem), { fill: 'none', stroke: COLOR.ability, width: LINE.beam });
  }

  function spark(fig, at) {
    fig.path(ellipse(at.x, at.y, SPARK.r, SPARK.r), { fill: COLOR.event });
    for (var i = 0; i < RAYS; i++) {
      var a = 2 * Math.PI * (i + 0.5) / RAYS, ux = Math.cos(a), uy = Math.sin(a);
      fig.rule(at.x + ux * SPARK.inner, at.y + uy * SPARK.inner, at.x + ux * SPARK.outer, at.y + uy * SPARK.outer,
        { stroke: COLOR.event, width: LINE.outline });
    }
  }

  function stimulator(fig, end, out, live) {
    var b = STIMULATOR, from = { x: b.x + b.w, y: b.y + b.h / 2 }, hue = live ? COLOR.event : COLOR.line;
    fig.path('M ' + r(from.x) + ',' + r(from.y) + ' C ' + r(from.x + b.slack) + ',' + r(from.y) + ' '
      + r(end.x + out.x * b.slack) + ',' + r(end.y + out.y * b.slack) + ' ' + r(end.x) + ',' + r(end.y),
      { fill: 'none', stroke: hue, width: LINE.outline });
    fig.rect(b.x, b.y, b.w, b.h, { radius: b.radius, fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    fig.path(BOLT.map(function (q, i) {
      return (i ? 'L ' : 'M ') + r(b.x + q[0] * b.w) + ',' + r(b.y + q[1] * b.h);
    }).join(' ') + ' Z', { fill: hue });
  }

  function electrode(fig, tip, u) {
    var e = ELECTRODE, n = { x: -u.y * e.width / 2, y: u.x * e.width / 2 };
    var a = { x: tip.x + u.x * e.needle, y: tip.y + u.y * e.needle };
    var z = { x: a.x + u.x * e.handle, y: a.y + u.y * e.handle };
    fig.rule(tip.x, tip.y, a.x, a.y, { stroke: COLOR.line, width: LINE.outline });
    fig.path('M ' + [[a, 1], [z, 1], [z, -1], [a, -1]].map(function (c) {
      return r(c[0].x + n.x * c[1]) + ',' + r(c[0].y + n.y * c[1]);
    }).join(' L ') + ' Z', { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    return z;
  }

  function probe(g, t) {
    var u = DIR, keys = ['motor', 'memory'], a = ACT;
    var glide = window.Figure.ease(t, a.glide.start, a.glide.dur), second = t >= a.glide.start + a.glide.dur;
    var off = second ? 1 - window.Figure.ease(t, a.touch[1].start, a.touch[1].dur)
      : t < a.lift.start ? 1 - window.Figure.ease(t, a.touch[0].start, a.touch[0].dur) : window.Figure.ease(t, a.lift.start, a.lift.dur);
    var spot = window.Figure.mix(g.spot.motor, g.spot.memory, glide), back = off * ELECTRODE.back;
    return { tip: { x: spot.x + u.x * back, y: spot.y + u.y * back },
             touching: off === 0 ? keys[second ? 1 : 0] : null };
  }

  function scene(fig, step) {
    var g = GEO(), t = PLAY.at(step).t, p = probe(g, t);
    fig.nestModule(window.BrainFigure, { x: BRAIN.x, y: BRAIN.y });
    ['motor', 'memory'].forEach(function (key, i) {
      fig.fade(window.Figure.ease(t, ACT.touch[i].start + ACT.touch[i].dur, ACT.fade), function () {
        bubble(fig, key, g.spot[key]);
        if (key === 'motor') mover(fig, step);
        else note(fig, BUBBLE.memory.x + BUBBLE.w / 2, BUBBLE.memory.y + BUBBLE.h / 2, 1);
        if (i === 0) fig.text([COPY.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
      });
    });
    var end = electrode(fig, p.tip, DIR);
    stimulator(fig, end, DIR, !!p.touching);
    if (p.touching) spark(fig, g.spot[p.touching]);
  }

  function draw(fig, step) {
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (f) { scene(f, step); });
  }

  /* Figure · 4.0 × 2.4 cm · played, 2 presses · an electrode on the motor cortex */
  window.PenfieldFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Penfield: Stimulation', name: 'penfield', className: 'penfield-fig',
    ariaLabel: COPY.ariaLabel, note: note,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
