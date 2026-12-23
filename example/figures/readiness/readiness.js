/* Readiness — figure module.
   The nine Technology Readiness Levels as a rising stair, from a discovery to a product, with
   who mostly works where. Press 1 marks level 1, where this research stands. The two ranges are
   rough. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, D = window.Diagram;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: cm(6.4), margin: cm(0.4) };

  /* 3 · Type */
  var TEXT = { label: TYPE.slideBody.size };
  var ROW = { label: TEXT.label * 1.3 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', here: 'var(--graphic-primary)' };
  var TINT = { here: 'var(--graphic-primary-tint)' };
  var LINE = { detail: 'var(--line-width)' };

  /* 5 · Layout */
  var STAIR = { levels: 9, gap: 6, base: 128, low: 28, rise: 10 };
  var WHO = { y: 138, text: 153 };

  /* 6 · Content */
  var COPY = {
    here: 'Our research is here',
    start: 'A new material is discovered',
    end: 'A solar panel, 10–20 years later',
    who: [{ name: 'Mostly universities', from: 1, to: 4 }, { name: 'Mostly companies', from: 6, to: 9 }],
    ariaLabel: 'Nine Technology Readiness Levels rise like a stair, from a new material being '
      + 'discovered at level 1 to a new solar panel 10 to 20 years later at level 9. Universities '
      + 'mostly work on the lower levels and companies on the higher ones. Our research is at level 1.'
  };

  /* 7 · Steps */
  var STEP = [{ here: false }, { here: true }];

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var w = (PAGE.w - 2 * PAGE.margin - (STAIR.levels - 1) * STAIR.gap) / STAIR.levels;
    return (_geo = { w: w, pitch: w + STAIR.gap });
  }

  /* 9 · Helpers, draw, export */
  function draw(fig, step) {
    var g = GEO(), here = STEP[step].here;
    var d = D.create(PAGE.w, PAGE.h, { fontSize: TEXT.label, lineHeight: ROW.label });
    for (var i = 0; i < STAIR.levels; i++) {
      d.node('l' + i, { anchor: 'sw', at: { x: PAGE.margin + i * g.pitch, y: STAIR.base },
        w: g.w, h: STAIR.low + i * STAIR.rise, frame: true, label: String(i + 1),
        appearance: here && i === 0 ? { stroke: COLOR.here, fill: TINT.here } : undefined });
    }
    fig.place(d.render('readiness'), { x: 0, y: 0, w: PAGE.w });
    COPY.who.forEach(function (who) {
      var from = PAGE.margin + (who.from - 1) * g.pitch, to = PAGE.margin + who.to * g.pitch - STAIR.gap;
      fig.rule(from, WHO.y, to, WHO.y, { stroke: COLOR.line, width: LINE.detail });
      fig.text(who.name, { x: (from + to) / 2, y: WHO.text, role: 'slideBody' });
    });
    fig.text(COPY.start, { x: PAGE.margin, y: WHO.text + ROW.label + 4, role: 'slideBody', align: 'start', weight: 700 });
    fig.text(COPY.end, { x: PAGE.w - PAGE.margin, y: WHO.text + ROW.label + 4, role: 'slideBody', align: 'end',
      weight: 700 });
    if (here) fig.text(COPY.here, { x: PAGE.margin, y: STAIR.base - STAIR.low - 2 * STAIR.rise, role: 'slideBody',
      align: 'start', weight: 700, fill: COLOR.here });
  }

  /* Figure · 20.8 × 6.4 cm · stepped, 1 press · nine readiness levels, from discovery to product */
  window.ReadinessFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Readiness Levels', name: 'readiness', className: 'readiness-fig',
    ariaLabel: COPY.ariaLabel,
    steps: STEP.length, draw: draw
  };
})();
