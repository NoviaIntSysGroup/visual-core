/* Program Steps — figure module.
   A program as a recipe card the machine follows: a card of three numbered steps feeding a
   1940s computer, a row of tall cabinets covered in lamps, with a person beside it for scale.
   Press 1: the steps are written in. Press 2: the machine works through them alone, ticking
   each off, and stops on its answer. Laid out like Broca and Wernicke, so the timeline's
   figures match. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };
  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', body: 'var(--graphic-soft)', paper: 'var(--background)',
                writing: 'var(--edges)', live: 'var(--graphic-primary)' };
  var TINT = { live: 'var(--graphic-primary-tint)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', tick: 'var(--line-width-very-strong)' };
  var BLOCK = { top: 4, h: 40, margin: 6, gap: 12 };
  var CARD = { w: 32, radius: 1.5, first: 10, pitch: 11, num: 5.5, bar: 2.4, barIn: 10,
               barOut: 9.5, tick: 5.5, mark: 2.2, band: 1.5 };
  var ARROW = { clear: 2 };
  var CABINET = { n: 3, w: 12, radius: 1 };
  var LAMP = { cols: 2, rows: 6, pitch: 5, r: 1.3, top: 6, lit: 0.45 };
  var PERSON = { size: 14, gap: 1 };
  var NAME = { y: TEXT.name };
  var FLOOR = 44;   /* where the brain ends in Broca and Wernicke */
  var CAPTION = { y: NAME.y + FLOOR + ROW.line };
  var PAGE = { w: cm(4.0), h: CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  var ACT = { write: { start: 0.1, dur: 1.2 }, hold: 1.5, run: { start: 1.6, step: 0.7 },
              fade: 0.3, end: 3.9 };
  var COPY = {
    steps: ['1', '2', '3'],
    name:    'First computers',
    caption: [{ t: 'Machine', cls: 'fig-accent-primary' }, { t: ' → runs the program' }],
    ariaLabel: 'A program as a recipe card: three numbered steps are written on it. Beside it a '
      + '1940s computer, a row of cabinets taller than the person next to it, then follows the '
      + 'steps on its own, one at a time, ticking each off, its lamps flickering, until it stops '
      + 'with its answer lit.'
  };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.hold }, { dur: ACT.end - ACT.hold }]);

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var card = { x: BLOCK.margin, y: BLOCK.top, w: CARD.w, h: BLOCK.h };
    var mx = card.x + card.w + BLOCK.gap;
    var rows = COPY.steps.map(function (s, i) { return card.y + CARD.first + i * CARD.pitch; });
    var w = CABINET.n * CABINET.w + PERSON.gap + PERSON.size;
    var x0 = mx + (PAGE.w - BLOCK.margin - mx - w) / 2;
    var cabinets = [], lamps = [];
    for (var c = 0; c < CABINET.n; c++) cabinets.push(x0 + c * CABINET.w);
    var lampsW = (LAMP.cols - 1) * LAMP.pitch;
    cabinets.forEach(function (x) {
      for (var j = 0; j < LAMP.rows; j++) {
        for (var i = 0; i < LAMP.cols; i++) {
          lamps.push({ x: x + (CABINET.w - lampsW) / 2 + i * LAMP.pitch, y: BLOCK.top + LAMP.top + j * LAMP.pitch });
        }
      }
    });
    _geo = {
      card: card, rows: rows, cabinets: cabinets, lamps: lamps,
      person: { x: x0 + CABINET.n * CABINET.w + PERSON.gap, y: BLOCK.top + BLOCK.h - PERSON.size },
      bar: { x0: card.x + CARD.barIn, x1: card.x + card.w - CARD.barOut },
      arrow: { x0: card.x + card.w + ARROW.clear, x1: mx - ARROW.clear, y: card.y + card.h / 2 }
    };
    return _geo;
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function hash(a, b) { var s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); }

  function state(t) {
    var n = COPY.steps.length, each = ACT.write.dur / n;
    var written = COPY.steps.map(function (s, i) { return clamp((t - ACT.write.start - i * each) / each); });
    var q = (t - ACT.run.start) / ACT.run.step;
    return { written: written, at: q < 0 ? -1 : Math.min(n, Math.floor(q)) };
  }

  function card(fig, g, s) {
    fig.rect(g.card.x, g.card.y, g.card.w, g.card.h,
      { radius: CARD.radius, fill: COLOR.paper, stroke: COLOR.line, width: LINE.outline });
    g.rows.forEach(function (y, i) {
      var w = s.written[i];
      if (w <= 0) return;
      if (s.at === i) {
        fig.rect(g.card.x + CARD.band, y - CARD.pitch / 2 + CARD.band / 2, g.card.w - 2 * CARD.band,
          CARD.pitch - CARD.band,
          { radius: CARD.radius, fill: TINT.live });
      }
      fig.text([COPY.steps[i]], { x: g.card.x + CARD.num, y: y + TEXT.label * 0.35, role: 'slideDetail' });
      fig.rect(g.bar.x0, y - CARD.bar / 2, (g.bar.x1 - g.bar.x0) * w, CARD.bar,
        { radius: CARD.bar / 2, fill: COLOR.writing });
      if (s.at > i) {
        var x = g.card.x + g.card.w - CARD.tick, m = CARD.mark;
        fig.path('M ' + r(x - m) + ',' + r(y) + ' L ' + r(x - m / 3) + ',' + r(y + m * 0.7)
          + ' L ' + r(x + m) + ',' + r(y - m * 0.8),
          { fill: 'none', stroke: COLOR.live, width: LINE.tick });
      }
    });
  }

  function machine(fig, g, s, frame) {
    var done = s.at >= COPY.steps.length, running = s.at >= 0 && !done;
    g.cabinets.forEach(function (x) {
      fig.rect(x, BLOCK.top, CABINET.w, BLOCK.h,
        { radius: CABINET.radius, fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    });
    g.lamps.forEach(function (l, i) {
      var lit = (running && hash(i, frame) < LAMP.lit) || (done && hash(i, -1) < LAMP.lit);
      fig.circle(l.x, l.y, LAMP.r, { fill: lit ? COLOR.live : COLOR.body, stroke: COLOR.line, width: LINE.outline });
    });
    var d = window.Diagram.create(PAGE.w, PAGE.h, { className: 'program-steps-icons' });
    d.node('person', { x: g.person.x, y: g.person.y, w: PERSON.size, h: PERSON.size, icon: 'person',
      appearance: window.Diagram.iconApp(COLOR.line, { person: true }) });
    d.edge({ x: g.arrow.x0, y: g.arrow.y }, { x: g.arrow.x1, y: g.arrow.y },
      { arrow: true, appearance: { color: COLOR.line, width: LINE.outline } });
    fig.place(d.render('program-steps-icons-' + frame), { x: 0, y: 0, w: PAGE.w });
  }

  function draw(fig, step) {
    var g = GEO(), t = PLAY.at(step).t, s = state(t);
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (fig) {
      card(fig, g, s);
      machine(fig, g, s, step);
    });
    var k = clamp((t - ACT.run.start) / ACT.fade);
    if (k > 0) {
      fig.raw('<g style="opacity:' + r(k) + '">');
      fig.text([COPY.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
      fig.raw('</g>');
    }
  }

  /* Figure · 4.0 × 2.4 cm · played, 2 presses · a program as a recipe card */
  window.ProgramStepsFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Program Steps', name: 'program-steps', className: 'program-steps-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
