/* Dartmouth to Today — figure composition module.
   Width and height from content, 8 steps. The seven problems of the 1955 Dartmouth proposal,
   in the proposal's order and plain words, each linked by an arrow to what it is called today,
   with a one-line gloss for a lay reader. Each press links the next row. Rows about machines
   take compute's hue, as on the Compute and Data Caught Up slide; rows about the mind take the
   mind's hue. Chips, boxes and arrows are diagram-kit nodes and edges. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, D = window.Diagram;

  /* 2 · Canvas: its size follows the rows and the widest labels, in 8. */
  var PAGE = { pad: 1 };   /* room for the outer boxes' strokes */

  /* 3 · Type --------------------------------------------------------------- */
  var TEXT = { label: TYPE.slideBody.size, chip: TYPE.slideDetail.size };

  /* 4 · Colour ------------------------------------------------------------- */
  var COLOR = { machine: 'var(--graphic-primary)', mind: 'var(--graphic-secondary)',
                onFill: 'var(--background-plain)' };
  var TINT  = { machine: 'var(--graphic-primary-tint)', mind: 'var(--graphic-secondary-tint)' };

  /* 5 · Layout knobs ------------------------------------------------------- */
  var BOX = { padX: 6, padY: 5 };          /* text inset in a box */
  var CHIP = { d: 15, gap: 6 };            /* the number's circle, and its gap to the text */
  var LINK = { w: cm(1.4) };               /* the arrow's run between the columns */
  var ROW = { gap: 6 };                    /* between rows */
  var HEAD = { gap: 9 };                   /* column heading's baseline above the first box */

  /* 6 · Content ------------------------------------------------------------ */
  /* In the proposal's order; `kind` is the row's hue: machines or the mind. */
  var ROWS = [
    { kind: 'machine', then: 'Computers able to simulate any machine',
      name: 'GPUs and AI chips', gloss: 'hardware built to run AI' },
    { kind: 'mind', then: 'Thinking as words handled by rules',
      name: 'Large language models', gloss: 'AI that reads and writes' },
    { kind: 'mind', then: 'Networks of simple artificial neurons',
      name: 'Neural networks', gloss: 'the engine inside AI today' },
    { kind: 'machine', then: 'How much computation a problem needs',
      name: 'Scaling laws', gloss: 'more compute, predictably better AI' },
    { kind: 'mind', then: 'A machine that improves itself',
      name: 'Machine learning', gloss: 'learning from examples' },
    { kind: 'mind', then: 'Concepts formed from sensory data',
      name: 'Embeddings', gloss: 'meaning turned into numbers' },
    { kind: 'mind', then: 'A dose of randomness for creativity',
      name: 'Generative AI', gloss: 'AI that makes text and images' }
  ];
  var COPY = {
    then: 'Dartmouth proposal, 1955', now: 'Today',
    ariaLabel: 'The seven problems of the 1955 Dartmouth proposal, in order, each linked to its '
      + 'name today: computers to GPUs and AI chips, language to large language models, neuron '
      + 'networks to neural networks, the size of a calculation to scaling laws, self-improvement '
      + 'to machine learning, abstractions to embeddings, and randomness and creativity to '
      + 'generative AI.'
  };

  /* 7 · Steps -------------------------------------------------------------- */
  /* One record per step: how many rows are linked to today. */
  var STEP = [0, 1, 2, 3, 4, 5, 6, 7].map(function (n) { return { linked: n }; });

  /* 8 · Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    function widest(f) { return Math.max.apply(null, ROWS.map(f)); }
    var boxH = TEXT.label + 2 * BOX.padY;
    var thenX = PAGE.pad + CHIP.d + CHIP.gap;
    var thenW = widest(function (r) { return textWidth(r.then, 400); }) + 2 * BOX.padX;
    var nowX = thenX + thenW + LINK.w;
    var nowW = widest(function (r) { return textWidth(r.name + ': ', 700) + textWidth(r.gloss, 400); })
      + 2 * BOX.padX;
    var top = TEXT.label + HEAD.gap;
    var cy = ROWS.map(function (r, i) { return top + i * (boxH + ROW.gap) + boxH / 2; });
    return (_geo = { cy: cy, boxH: boxH, headY: TEXT.label, thenX: thenX, thenW: thenW,
                     nowX: nowX, nowW: nowW, w: nowX + nowW + PAGE.pad,
                     h: top + ROWS.length * boxH + (ROWS.length - 1) * ROW.gap + PAGE.pad });
  }

  /* 9 · Helpers → draw → export ------------------------------------------- */
  function textWidth(t, weight) {
    var ctx = document.createElement('canvas').getContext('2d');
    ctx.font = weight + ' ' + TEXT.label + 'px ' + window.Config.figure.font;
    return ctx.measureText(t).width;
  }
  function box(d, name, x, w, cy, line, appearance) {
    d.node(name, { x: x, y: cy - GEO().boxH / 2, w: w, h: GEO().boxH, frame: !!appearance,
      label: [{ lines: [line] }], align: 'start', valign: 'center',
      padding: { x: BOX.padX, top: BOX.padY, bottom: BOX.padY }, appearance: appearance });
  }

  function draw(fig, step) {
    var g = GEO(), linked = STEP[step].linked;
    var d = D.create(g.w, g.h, { className: 'dartmouth-today-diagram',
      ariaLabel: COPY.ariaLabel, fontSize: TEXT.label, lineHeight: TEXT.label });
    ROWS.forEach(function (r, i) {
      var hue = COLOR[r.kind];
      d.node('chip-' + i, { shape: 'circle', frame: true, x: PAGE.pad, y: g.cy[i] - CHIP.d / 2,
        w: CHIP.d, h: CHIP.d, valign: 'center', padding: 0,
        appearance: { fill: hue, stroke: hue, label: COLOR.onFill },
        label: [{ lines: [D.bold(String(i + 1))], fontSize: TEXT.chip, lineHeight: TEXT.chip }] });
      box(d, 'then-' + i, g.thenX, g.thenW, g.cy[i], r.then);
      if (i >= linked) return;
      box(d, 'now-' + i, g.nowX, g.nowW, g.cy[i], D.bold(r.name + ':') + ' ' + r.gloss,
        { stroke: hue, fill: TINT[r.kind] });
      d.edge('then-' + i + '.e', 'now-' + i + '.w', { arrow: true });
    });
    fig.place(d.render('dartmouth-today-' + step), { x: 0, y: 0, w: g.w });
    fig.text(COPY.then, { x: g.thenX, y: g.headY, align: 'start', role: 'slideBody', weight: 700 });
    fig.text(COPY.now, { x: g.nowX, y: g.headY, align: 'start', role: 'slideBody', weight: 700 });
  }

  window.DartmouthTodayFigure = {
    get width() { return GEO().w; },    /* derived from the widest labels */
    get height() { return GEO().h; },   /* derived from the rows */
    title: 'Dartmouth to Today', name: 'dartmouth-today', className: 'dartmouth-today-fig',
    ariaLabel: COPY.ariaLabel,
    steps: STEP.length,
    draw: draw
  };
})();
