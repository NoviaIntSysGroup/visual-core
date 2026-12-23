/* Widening — figure module.
   The narrowing of section 2 run backwards: the one question that got an answer, then each wider
   question around it, up to the big one. Only the first is lit. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, D = window.Diagram;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: cm(6.4), margin: cm(0.4) };

  /* 3 · Type */
  var TEXT = { label: TYPE.slideBody.size };
  var ROW = { label: TEXT.label * 1.3 };

  /* 4 · Colour */
  var COLOR = { answered: 'var(--graphic-primary)' };
  var TINT = { answered: 'var(--graphic-primary-tint)' };

  /* 5 · Layout */
  var BOX = { w: 118, low: 56, rise: 34 };

  /* 6 · Content */
  var COPY = {
    questions: [
      ['A faint light:', 'ON cells tell'],
      ['One patch of', 'the retina,', 'in the dark'],
      ['All that', 'you see'],
      ['All that you', 'experience']
    ],
    ariaLabel: 'Four boxes of growing size. The smallest is answered: ON cells tell the brain of a '
      + 'faint light. Still open are one patch of the retina in the dark, all that you see, and all '
      + 'that you experience.'
  };

  /* 7 · Steps */
  var STEP = [{ shown: 1 }, { shown: 2 }, { shown: 3 }, { shown: 4 }];

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var n = COPY.questions.length;
    return (_geo = { gap: (PAGE.w - 2 * PAGE.margin - n * BOX.w) / (n - 1) });
  }

  /* 9 · Helpers, draw, export */
  function draw(fig, step) {
    var g = GEO();
    var d = D.create(PAGE.w, PAGE.h, { fontSize: TEXT.label, lineHeight: ROW.label });
    COPY.questions.slice(0, STEP[step].shown).forEach(function (lines, i) {
      var x = PAGE.margin + i * (BOX.w + g.gap);
      d.node('q' + i, { at: { x: x, y: PAGE.h / 2 }, anchor: 'w', w: BOX.w, h: BOX.low + i * BOX.rise,
        frame: true, label: [{ lines: lines }],
        appearance: i ? undefined : { stroke: COLOR.answered, fill: TINT.answered } });
      if (i) d.edge('q' + (i - 1), 'q' + i, { arrow: true });
    });
    fig.place(d.render('widening'), { x: 0, y: 0, w: PAGE.w });
  }

  /* Figure · 20.8 × 6.4 cm · stepped, 3 presses · from the one answered question back to the big one */
  window.WideningFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Back to the Big Question', name: 'widening', className: 'widening-fig',
    ariaLabel: COPY.ariaLabel,
    steps: STEP.length, draw: draw
  };
})();
