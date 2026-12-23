/* Experiment — figure module.
   The results of the faint-light experiment in two stepped figures; its design is
   `NarrowTargetFigure` (figures/narrowing/). `RetinaResultFigure` and `BehaviourResultFigure`
   share one bar chart, how many times less sensitive the defective mice are, which the second
   figure completes: the mouse lost as much as its ON cells. The maze is the six-armed water maze
   of Smeds et al. (2019), seen from above; the patch clamp is schematic. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: cm(6.4) };

  /* 3 · Type */
  var TEXT = { label: TYPE.slideBody.size };
  var ROW = { label: TEXT.label * 1.3 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', on: 'var(--graphic-primary)',
                off: 'var(--graphic-secondary)', mouse: 'var(--edges)',
                light: 'var(--graphic-tertiary)' };
  var TINT = { on: 'var(--graphic-primary-tint)', off: 'var(--graphic-secondary-tint)',
               mouse: 'var(--graphic-neutral)' };
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)' };

  /* 5 · Layout */
  var CHART = { x: 370, top: 40, row: 44, bar: 20, label: 62, unit: 11.5, value: 8 };
  var CLAMP = { x: 40, w: 270, top: 112, h: 42, cells: { on: 115, off: 235 }, cell: 13,
                tip: 6, reach: 72, lean: 42, glass: 5 };
  var MAZE = { x: 170, y: 101, r: 70, half: 11, platform: 14 };

  /* 6 · Content */
  var COPY = {
    chart: 'Times less sensitive with the defect',
    bars: [
      { key: 'on', name: 'ON cells', times: 10 },
      { key: 'off', name: 'OFF cells', times: 3 },
      { key: 'mouse', name: 'The mouse', times: 10 }
    ],
    unknown: '?',
    clamp: 'Patch clamp: one cell at a time',
    on: 'ON', off: 'OFF',
    maze: 'A water maze: swim to the light',
    ariaLabel: {
      retina: 'A patch clamp records from one ON cell and one OFF cell in a retina. With the defect, '
        + 'ON cells are 10 times less sensitive and OFF cells 3 times. The mouse is not yet known.',
      behaviour: 'A water maze with six arms, one lit, where a mouse swims to the light. With the '
        + 'defect the mouse is 10 times less sensitive, as its ON cells are, not its OFF cells.'
    }
  };

  /* 7 · Steps */
  var RESULT = [{ found: false }, { found: true }];

  /* 9 · Helpers, draw, export */
  /* The bars found so far, the first `found` of them; the rest of the first `rows` as unknown. */
  function chart(fig, found, rows) {
    var x = CHART.x + CHART.label;
    fig.text(COPY.chart, { x: CHART.x, y: CHART.top - 18, role: 'slideBody', align: 'start', weight: 700 });
    fig.rule(x, CHART.top - 4, x, CHART.top + COPY.bars.length * CHART.row - 16,
      { stroke: COLOR.line, width: LINE.detail });
    COPY.bars.slice(0, rows).forEach(function (bar, i) {
      var y = CHART.top + i * CHART.row, base = y + CHART.bar / 2 + TEXT.label * 0.35;
      var w = i < found ? bar.times * CHART.unit : 0;
      fig.text(bar.name, { x: x - CHART.value, y: base, role: 'slideBody', align: 'end' });
      if (w) fig.rect(x, y, w, CHART.bar, { fill: TINT[bar.key], stroke: COLOR[bar.key], width: LINE.outline });
      fig.text(w ? bar.times + '×' : COPY.unknown,
        { x: x + w + CHART.value, y: base, role: 'slideBody', align: 'start', weight: 700 });
    });
  }

  /* A cell in the retina with a glass pipette on it, leaning to the side `lean`. */
  function clamped(fig, x, lean, hue, name) {
    var y = CLAMP.top + CLAMP.h / 2, tip = { x: x + lean * CLAMP.tip, y: y - CLAMP.cell + 3 };
    var end = { x: tip.x + lean * CLAMP.lean, y: tip.y - CLAMP.reach };
    fig.circle(x, y, CLAMP.cell, { fill: TINT[hue], stroke: COLOR[hue], width: LINE.outline });
    fig.path('M ' + tip.x + ',' + tip.y + ' L ' + (end.x - CLAMP.glass) + ',' + end.y
      + ' L ' + (end.x + CLAMP.glass) + ',' + end.y + ' Z',
      { fill: 'none', stroke: COLOR.line, width: LINE.detail });
    fig.text(name, { x: x, y: CLAMP.top + CLAMP.h + ROW.label, role: 'slideBody', weight: 700 });
  }

  function drawRetina(fig, step) {
    fig.text(COPY.clamp, { x: MAZE.x, y: CHART.top - 18, role: 'slideBody', weight: 700 });
    fig.rect(CLAMP.x, CLAMP.top, CLAMP.w, CLAMP.h, { radius: 8, fill: 'none', stroke: COLOR.quiet, width: LINE.outline });
    clamped(fig, CLAMP.cells.on, -1, 'on', COPY.on);
    clamped(fig, CLAMP.cells.off, 1, 'off', COPY.off);
    chart(fig, RESULT[step].found ? 2 : 0, 3);
  }

  /* The six arms as one outline: each arm's end, and the corner it shares with the next. */
  function mazePath() {
    var pts = [];
    function at(deg, along, across) {
      var a = deg * Math.PI / 180;
      pts.push((MAZE.x + Math.cos(a) * along - Math.sin(a) * across).toFixed(2) + ','
        + (MAZE.y + Math.sin(a) * along + Math.cos(a) * across).toFixed(2));
    }
    for (var k = 0; k < 6; k++) {
      var deg = -90 + k * 60;
      at(deg, MAZE.r, -MAZE.half);
      at(deg, MAZE.r, MAZE.half);
      at(deg + 30, 2 * MAZE.half, 0);
    }
    return 'M ' + pts.join(' L ') + ' Z';
  }

  /* A mouse seen from above, its nose up, centred on (x, y). */
  function mouse(fig, x, y) {
    var look = { fill: TINT.mouse, stroke: COLOR.line, width: LINE.detail };
    fig.path('M ' + x + ',' + (y + 9) + ' q 7,6 0,11 q -5,4 0,8', { fill: 'none', stroke: COLOR.line, width: LINE.detail });
    fig.path('M ' + x + ',' + (y - 15) + ' C ' + (x + 9) + ',' + (y - 4) + ' ' + (x + 9) + ',' + (y + 10) + ' ' + x + ',' + (y + 10)
      + ' C ' + (x - 9) + ',' + (y + 10) + ' ' + (x - 9) + ',' + (y - 4) + ' ' + x + ',' + (y - 15) + ' Z', look);
    fig.circle(x - 5, y - 7, 3, look);
    fig.circle(x + 5, y - 7, 3, look);
  }

  function drawBehaviour(fig, step) {
    var found = RESULT[step].found, end = MAZE.y - MAZE.r;
    fig.text(COPY.maze, { x: MAZE.x, y: CHART.top - 18, role: 'slideBody', weight: 700 });
    fig.path(mazePath(), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.rect(MAZE.x - MAZE.half, end, 2 * MAZE.half, 5, { fill: COLOR.light });
    fig.rect(MAZE.x - MAZE.platform / 2, end + 8, MAZE.platform, MAZE.platform,
      { fill: 'none', stroke: COLOR.quiet, width: LINE.detail, line: 'dashed' });
    mouse(fig, MAZE.x, found ? end + 22 : MAZE.y);
    chart(fig, found ? 3 : 2, 3);
  }

  function module(key, title, steps, draw) {
    return { width: PAGE.w, height: PAGE.h, title: title, name: 'experiment-' + key,
             className: 'experiment-fig', ariaLabel: COPY.ariaLabel[key], steps: steps, draw: draw };
  }

  /* Figure · 20.8 × 6.4 cm · stepped, 1 press · patch clamp on ON and OFF cells, and how much each lost */
  window.RetinaResultFigure = module('retina', 'What the Retina Lost', RESULT.length, drawRetina);

  /* Figure · 20.8 × 6.4 cm · stepped, 1 press · a mouse in a water maze lost as much as its ON cells */
  window.BehaviourResultFigure = module('behaviour', 'What the Mouse Lost', RESULT.length, drawBehaviour);

  var PARTS = [window.RetinaResultFigure, window.BehaviourResultFigure];
  /* Figure · 20.8 × 12.8 cm · still · the two results of the experiment */
  window.ExperimentFigure = {
    width: PAGE.w, height: PARTS.length * PAGE.h,
    title: 'The Experiment', name: 'experiment', className: 'experiment-fig',
    ariaLabel: PARTS.map(function (p) { return p.ariaLabel; }).join(' '),
    parts: PARTS,
    draw: function (fig) {
      PARTS.forEach(function (part, i) { fig.nestModule(part, { x: 0, y: i * PAGE.h, step: part.steps - 1 }); });
    }
  };
})();
