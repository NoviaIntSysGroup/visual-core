/* Boole: Logic as Algebra — figure module.
   Two statements, "rain" and "cold", joined by "and", become x · y, then 1 · 0 = 0, each row
   under the one it translates. Laid out and sized like Broca and Wernicke, so the timeline's
   figures match. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { body: 'var(--graphic-soft)', statement: 'var(--graphic-secondary)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)' };
  var COLUMN = { apart: 28 };
  var CHIP = { w: 23.5, h: 13, radius: 3.6, y: 6 };
  var BASELINE = { words: 15.6, letters: 30.5, numbers: 43 };
  var RESULT = { gap: 9 };
  var NAME = { y: TEXT.name };
  var FLOOR = 44;
  var CAPTION = { y: NAME.y + FLOOR + ROW.line };
  var PAGE = { w: cm(4.0), h: CAPTION.y + TEXT.label / 3 };

  /* 6 · Content */
  var COPY = {
    words: ['rain', 'and', 'cold'], letters: ['x', '·', 'y'], numbers: ['1', '·', '0'], result: '= 0',
    name:    'Boolean logic',
    algebra: [{ t: 'Logic', cls: 'fig-accent-secondary' }, { t: ' → algebra' }],
    ariaLabel: 'Two statements, rain and cold, joined by and. Each becomes a letter, and "and" '
      + 'becomes multiplication: x times y. True and false become 1 and 0: raining but not cold '
      + 'gives 1 times 0, which is 0, false.'
  };

  /* 7 · Steps */
  var STEP = [
    { letters: false, numbers: false, caption: false },
    { letters: true,  numbers: false, caption: false },
    { letters: true,  numbers: true,  caption: false },
    { letters: true,  numbers: true,  caption: true }
  ];

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var mid = PAGE.w / 2;
    _geo = { x: [mid - COLUMN.apart, mid, mid + COLUMN.apart], result: mid + COLUMN.apart + RESULT.gap };
    return _geo;
  }

  /* 9 · Helpers, draw, export */
  function row(fig, g, words, y, role) {
    words.forEach(function (w, i) { fig.text([w], { x: g.x[i], y: y, role: role }); });
  }

  function draw(fig, step) {
    var g = GEO(), s = STEP[step];
    fig.text([COPY.name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
    fig.nest({ x: 0, y: NAME.y }, function (fig) {
      [0, 2].forEach(function (i) {
        fig.rect(g.x[i] - CHIP.w / 2, CHIP.y, CHIP.w, CHIP.h,
          { radius: CHIP.radius, fill: COLOR.body, stroke: COLOR.statement, width: LINE.outline });
      });
      row(fig, g, COPY.words, BASELINE.words, 'slideDetail');
      if (s.letters) row(fig, g, COPY.letters, BASELINE.letters, 'slideBody');
      if (s.numbers) {
        row(fig, g, COPY.numbers, BASELINE.numbers, 'slideBody');
        fig.text([COPY.result],
          { x: g.result, y: BASELINE.numbers, role: 'slideBody', align: 'start' });
      }
    });
    if (s.caption) fig.text([COPY.algebra], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
  }

  /* Figure · 4.0 × 2.4 cm · stepped, 3 presses · rain and cold become letters joined by and */
  window.BooleLogicFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Boole: Logic as Algebra', name: 'boole-logic', className: 'boole-logic-fig',
    ariaLabel: COPY.ariaLabel,
    steps: STEP.length,
    draw: draw
  };
})();
