/* Model Skills — figure composition modules.
   Four 4.0 × 2.0 cm played cards, the width of the Compute and Data cards they sit under on the
   history-of-AI timeline: what each model could do. A line saying it, then a short run on one
   press: the Perceptron names A's and B's shown one at a time; LeNet reads four handwritten digits; AlexNet names a photo; today's model answers a
   question word by word. What goes in is data, in the third hue; what the model answers is in
   compute's hue. ComputeCaughtUpFigure sets them under their Compute and Data cards. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, F = window.Figure;

  /* 2 · Canvas: PAGE follows the caption and the area, at the end of 5. */

  /* 3 · Type --------------------------------------------------------------- */
  var TEXT = { label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };   /* a line's baseline below the last */
  var MID = TEXT.label * 0.35;            /* baseline below a line's middle */

  /* 4 · Colour ------------------------------------------------------------- */
  var COLOR = { body: 'var(--graphic-soft)', edge: 'var(--edges)',
                model: 'var(--graphic-primary)', data: 'var(--graphic-tertiary)',
                tint: 'var(--graphic-primary-tint)' };
  var ACCENT = { model: 'fig-accent-primary', data: 'fig-accent-tertiary' };

  /* 5 · Layout knobs ------------------------------------------------------- */
  var LINE = { detail: 'var(--line-width)', mark: 'var(--line-width-strong)', ink: 'var(--line-width-very-strong)' };
  var RADIUS = { box: 1.2 };
  /* The caption heads the card, nearest the axis; the drawing area runs under it. */
  var AREA = { gap: 4, h: 48 };
  var CAPTION = { y: TEXT.label };
  var PAGE = { w: cm(4.0), h: CAPTION.y + AREA.gap + AREA.h };

  /* 1958: a letter shown on a tile, an arrow, and the two answers it can give, stacked. */
  var TRIAL = { cell: 3.4, pad: 2, arrow: 14, head: 3, gap: 5, answer: 13, answerGap: 2 };
  /* 1998: four handwritten digits on tiles, read in turn. */
  var DIGIT = { tile: 20, gap: 5, inset: 0.18, reader: 2 };
  /* 2012: a photo, and the model's three guesses with a bar for each. */
  var PHOTO = { size: 32, gap: 5, labelW: 35, barGap: 3, barW: 30, barH: 4, row: 11 };
  /* Today: a question bubble at right, the reply at left. */
  var BUBBLE = { pad: 3, gap: 4, q: { w: 84 }, a: { w: 108 }, dot: 1.2, dotGap: 4 };

  /* 6 · Content ------------------------------------------------------------ */
  /* The card's two letters as 5 × 7 bitmaps, and another way of writing each (a, b); the
     letters it is shown, in turn. */
  var GLYPHS = {
    A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
    a: ['..#..', '.#.#.', '#...#', '#...#', '#####', '#...#', '#...#'],
    b: ['###..', '#..#.', '#..#.', '####.', '#...#', '#...#', '####.']
  };
  var SHOWN = ['A', 'B', 'b', 'a'];
  /* Handwritten digits as strokes in a unit box, and what the model reads. */
  var STROKES = {
    5: 'M.72 .12 L.34 .15 L.28 .46 Q.5 .38 .68 .5 Q.82 .68 .6 .85 Q.42 .95 .24 .82',
    0: 'M.56 .12 Q.22 .15 .24 .58 Q.28 .92 .5 .88 Q.78 .82 .76 .42 Q.74 .1 .52 .14',
    4: 'M.42 .12 Q.3 .4 .2 .62 L.82 .56 M.66 .28 Q.64 .6 .6 .92',
    1: 'M.36 .3 Q.5 .2 .58 .1 Q.54 .5 .5 .9'
  };
  var READ = '5041';
  var GUESSES = [['mountain', 0.82], ['volcano', 0.12], ['valley', 0.06]];
  var CHAT = { q: 'Why is the sky blue?', a: [['Air', 'scatters', 'blue', 'light'], ['more', 'than', 'red', 'light.']] };
  var CARDS = {
    perceptron: {
      title: 'Perceptron Skill', name: 'perceptron-skill', caption: 'Learns to tell A from B',
      ariaLabel: 'The Perceptron tells A from B: shown one letter after another, it names each one.'
    },
    lenet: {
      title: 'LeNet Skill', name: 'lenet-skill', caption: 'Reads handwritten digits',
      ariaLabel: 'LeNet reads four handwritten digits, 5, 0, 4 and 1, one after the other.'
    },
    alexnet: {
      title: 'AlexNet Skill', name: 'alexnet-skill', caption: 'Names what a photo shows',
      ariaLabel: 'AlexNet looks at a photo of a mountain and guesses mountain, far ahead of volcano and valley.'
    },
    frontier: {
      title: 'Frontier Model Skill', name: 'frontier-skill', caption: 'Answers questions in words',
      ariaLabel: "Today's models answer a question in words: asked why the sky is blue, one writes "
        + 'that air scatters blue light more than red light.'
    }
  };

  /* 7 · Steps -------------------------------------------------------------- */
  /* Each card plays one run on one press; ACT holds its seconds. */
  var ACT = {
    perceptron: { lead: 0.2, each: 1.4, answer: 0.6, end: 5.8 },
    lenet: { lead: 0.3, each: 0.6, move: 0.3, show: 0.2, end: 3.2 },
    alexnet: { scan: { start: 0.3, dur: 0.8 }, bars: { start: 1.1, dur: 0.8 }, pick: { start: 1.9, dur: 0.3 }, end: 2.6 },
    frontier: { dots: { start: 0.2, dur: 0.7 }, word: 0.18, end: 2.8 }
  };

  /* 8 · Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    return _geo || (_geo = { top: CAPTION.y + AREA.gap, cx: PAGE.w / 2 });
  }

  /* 9 · Helpers → draw → export ------------------------------------------- */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function tile(fig, x, y, w, h) {
    fig.rect(x, y, w, h, { radius: RADIUS.box, fill: COLOR.body, stroke: COLOR.edge, width: LINE.detail });
  }

  /* One letter at a time on the tile; a moment later its answer lights. */
  function perceptron(fig, t, g) {
    var a = ACT.perceptron, s = TRIAL;
    var tw = 5 * s.cell + 2 * s.pad, th = 7 * s.cell + 2 * s.pad, ah = 2 * s.answer + s.answerGap;
    var x0 = g.cx - (tw + 2 * s.gap + s.arrow + s.answer) / 2;
    var y0 = (AREA.h - ah) / 2, my = y0 + ah / 2;
    var i = Math.max(0, Math.min(SHOWN.length - 1, Math.floor((t - a.lead) / a.each)));
    var shown = SHOWN[i], lit = t >= a.lead + i * a.each + a.answer ? shown.toUpperCase() : null;
    tile(fig, x0, my - th / 2, tw, th);
    GLYPHS[shown].forEach(function (row, r) {
      row.split('').forEach(function (c, col) {
        if (c === '#') fig.rect(x0 + s.pad + col * s.cell, my - th / 2 + s.pad + r * s.cell, s.cell + 0.3, s.cell + 0.3,
          { fill: COLOR.data });
      });
    });
    var ax = x0 + tw + s.gap, bx = ax + s.arrow + s.gap;
    fig.rule(ax, my, ax + s.arrow, my, { stroke: COLOR.edge, width: LINE.mark });
    fig.path('M' + r(ax + s.arrow - s.head) + ' ' + r(my - s.head) + ' L' + r(ax + s.arrow) + ' ' + r(my)
      + ' L' + r(ax + s.arrow - s.head) + ' ' + r(my + s.head), { fill: 'none', stroke: COLOR.edge, width: LINE.mark });
    ['A', 'B'].forEach(function (L, k) {
      var y = y0 + k * (s.answer + s.answerGap), on = lit === L;
      fig.rect(bx, y, s.answer, s.answer, { radius: RADIUS.box, fill: on ? COLOR.tint : COLOR.body,
        stroke: on ? COLOR.model : COLOR.edge, width: on ? LINE.mark : LINE.detail });
      fig.text([on ? [{ t: L, cls: ACCENT.model }] : L], { x: bx + s.answer / 2, y: y + s.answer / 2 + MID, role: 'slideDetail' });
    });
  }

  /* Four digit tiles; a reader frame moves from one to the next, and each reading appears
     under its tile as the frame arrives. */
  function lenet(fig, t, g) {
    var a = ACT.lenet, n = READ.length, s = DIGIT.tile;
    var x0 = g.cx - (n * s + (n - 1) * DIGIT.gap) / 2;
    var y0 = (AREA.h - s - ROW.line) / 2;
    function tx(i) { return x0 + i * (s + DIGIT.gap); }
    READ.split('').forEach(function (d, i) {
      var x = tx(i), w = s * (1 - 2 * DIGIT.inset), ox = x + s * DIGIT.inset, oy = y0 + s * DIGIT.inset;
      tile(fig, x, y0, s, s);
      fig.path(STROKES[d].replace(/([\d.]+) ([\d.]+)/g, function (m, u, v) {
        return r(ox + u * w) + ' ' + r(oy + v * w);
      }), { fill: 'none', stroke: COLOR.data, width: LINE.ink });
      var arrive = a.lead + i * a.each + a.move;
      fig.fade(clamp((t - arrive) / a.show), function () {
        fig.text([[{ t: d, cls: ACCENT.model }]], { x: x + s / 2, y: y0 + s + ROW.line, role: 'slideDetail' });
      });
    });
    var last = a.lead + (n - 1) * a.each + a.move + a.show;
    var on = clamp((t - a.lead) / a.show) * (1 - clamp((t - last) / a.show));
    var x = tx(0);
    for (var i = 1; i < n; i++) x = F.mix(x, tx(i), F.ease(t, a.lead + i * a.each, a.move));
    if (on > 0) fig.fade(on, function () {
      fig.rect(x - DIGIT.reader, y0 - DIGIT.reader, s + 2 * DIGIT.reader, s + 2 * DIGIT.reader,
        { radius: RADIUS.box, fill: 'none', stroke: COLOR.model, width: LINE.mark });
    });
  }

  /* A photo, a scan line across it, then a bar growing for each guess; the top guess takes
     the model's colour. */
  function alexnet(fig, t, g) {
    var a = ACT.alexnet, p = PHOTO.size;
    var x0 = g.cx - (p + PHOTO.gap + PHOTO.labelW + PHOTO.barGap + PHOTO.barW) / 2, y0 = (AREA.h - p) / 2;
    tile(fig, x0, y0, p, p);
    fig.path('M' + r(x0 + p * 0.12) + ' ' + r(y0 + p * 0.85) + ' L' + r(x0 + p * 0.45) + ' ' + r(y0 + p * 0.35)
      + ' L' + r(x0 + p * 0.88) + ' ' + r(y0 + p * 0.85) + ' Z', { fill: COLOR.data });
    fig.circle(x0 + p * 0.72, y0 + p * 0.28, p * 0.12, { fill: COLOR.data });
    var scan = F.ease(t, a.scan.start, a.scan.dur);
    if (scan > 0 && scan < 1) fig.rule(x0 + p * scan, y0, x0 + p * scan, y0 + p, { stroke: COLOR.model, width: LINE.ink });
    var grow = F.ease(t, a.bars.start, a.bars.dur), pick = F.ease(t, a.pick.start, a.pick.dur);
    var lx = x0 + p + PHOTO.gap, bx = lx + PHOTO.labelW + PHOTO.barGap, my = y0 + p / 2;
    GUESSES.forEach(function (gs, i) {
      var y = my + (i - 1) * PHOTO.row;
      fig.fade(i ? 1 : 1 - pick, function () {
        fig.text([gs[0]], { x: lx, y: y + MID, align: 'start', role: 'slideDetail' });
      });
      if (!i) fig.fade(pick, function () {
        fig.text([[{ t: gs[0], cls: ACCENT.model }]], { x: lx, y: y + MID, align: 'start', role: 'slideDetail' });
      });
      fig.rect(bx, y - PHOTO.barH / 2, PHOTO.barW, PHOTO.barH, { radius: RADIUS.box, fill: COLOR.body, stroke: COLOR.edge, width: LINE.detail });
      if (grow > 0) fig.rect(bx, y - PHOTO.barH / 2, PHOTO.barW * gs[1] * grow, PHOTO.barH, { radius: RADIUS.box, fill: COLOR.model });
    });
  }

  /* The question at right; three dots while the model thinks, then the reply bubble, its
     words arriving one at a time. */
  function frontier(fig, t, g) {
    var a = ACT.frontier, b = BUBBLE, lines = CHAT.a.length;
    var qh = ROW.line + 2 * b.pad, ah = lines * ROW.line + 2 * b.pad;
    var y0 = (AREA.h - qh - b.gap - ah) / 2, ax = g.cx - b.a.w / 2, qx = ax + b.a.w - b.q.w;
    tile(fig, qx, y0, b.q.w, qh);
    fig.text([[{ t: CHAT.q, cls: ACCENT.data }]], { x: qx + b.q.w / 2, y: y0 + qh / 2 + MID, role: 'slideDetail' });
    var ay = y0 + qh + b.gap, think = t - a.dots.start;
    var said = Math.floor((t - a.dots.start - a.dots.dur) / a.word) + 1;
    if (think >= 0 && said <= 0) [0, 1, 2].forEach(function (i) {
      fig.fade(0.35 + 0.65 * Math.abs(Math.sin((think * 2.5 - i * 0.3) * Math.PI)), function () {
        fig.circle(ax + b.pad + b.dot + i * b.dotGap, ay + ah / 2, b.dot, { fill: COLOR.model });
      });
    });
    if (said <= 0) return;
    tile(fig, ax, ay, b.a.w, ah);
    var left = said;
    CHAT.a.forEach(function (words, i) {
      var shown = words.slice(0, Math.max(0, left));
      left -= words.length;
      if (shown.length) fig.text([[{ t: shown.join(' '), cls: ACCENT.model }]],
        { x: ax + b.pad, y: ay + b.pad + i * ROW.line + TEXT.label * 0.85, align: 'start', role: 'slideDetail' });
    });
  }

  /* One card module: its caption, then its drawing area, played on one press. */
  function card(key, drawing) {
    var c = CARDS[key], PLAY = F.beats([{}, { dur: ACT[key].end }]);
    return {
      width: PAGE.w, height: PAGE.h,
      title: c.title, name: c.name, className: c.name + '-fig', ariaLabel: c.ariaLabel,
      steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
      draw: function (fig, step) {
        var g = GEO(), t = PLAY.at(step).t;
        fig.text([c.caption], { x: g.cx, y: CAPTION.y, role: 'slideDetail' });
        fig.nest({ x: 0, y: g.top }, function (f) { drawing(f, t, g); });
      }
    };
  }

  window.PerceptronSkillFigure = card('perceptron', perceptron);
  window.LenetSkillFigure = card('lenet', lenet);
  window.AlexnetSkillFigure = card('alexnet', alexnet);
  window.FrontierSkillFigure = card('frontier', frontier);
})();
