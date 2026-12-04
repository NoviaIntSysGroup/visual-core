/* Compute and Data — figure composition modules.
   Four 4.0 × 2.62 cm cards, the width of Broca and Wernicke, for the history-of-AI timeline
   of what made neural networks work: the Perceptron (1958), LeNet-5 (1998), AlexNet (2012)
   and today's models. Each has the model's name on top, as Broca and Wernicke does, then the
   machine it ran on at left and the data it learned from at right, with a line for each under
   them. Machines are compute's hue, data the third hue.
   ComputeCaughtUpFigure sets them above their Model Skills cards, as on the slide. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;

  /* 2 · Canvas: PAGE follows the lines of text, at the end of 5. */

  /* 3 · Type --------------------------------------------------------------- */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };   /* each line's baseline below the floor, or the last */

  /* 4 · Colour ------------------------------------------------------------- */
  /* A machine is outlined in text colour with its running parts (lights, fans) in compute's
     hue; data is drawn in the third hue on soft tiles. */
  var COLOR = { line: 'var(--text)', body: 'var(--graphic-soft)', edge: 'var(--edges)',
                compute: 'var(--graphic-primary)', data: 'var(--graphic-tertiary)' };

  /* 5 · Layout knobs ------------------------------------------------------- */
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)' };
  /* The model's name's baseline on top. Every drawing stands on FLOOR, 41 pt under it,
     centred in its half of the card; the tallest, the racks, stays 4 pt clear of the name. */
  var NAME = { y: TEXT.name };
  var FLOOR = NAME.y + 41;
  var RADIUS = { box: 1.2, cell: 0.4 };
  var LIGHT = { r: 0.9 };
  /* 1958: a person beside three cabinets, two of them with tape reels. */
  var CABINET = { w: 10, h: 34, gap: 1.5, lightsY: 4.5, reelY: 13, reelR: 2.2, reelDx: 2.6 };
  var PERSON = { size: 15, gap: 2 };
  var LETTER = { cell: 3.4, gap: 5, overlap: 0.3 };   /* lit cells overlap, so no seams show */
  /* 1998: a monitor on a stand beside a tower; a grid of digit tiles. */
  var MONITOR = { w: 28, h: 20, stand: { w: 4, h: 4 }, base: 12 };
  var TOWER = { w: 10, h: 26, gap: 4, slots: [5, 8.5], slotPad: 2, lightY: 21 };
  var DIGIT = { cols: 4, tile: 10, gap: 1.5, baseline: 7.6 };
  /* 2012: two graphics cards stacked, each with two fans; a finer grid of photo tiles. */
  var GPU = { w: 44, h: 13, gap: 4, fanR: 4.4, fanDx: [14, 30], hubR: 1.1,
              bracket: { w: 2.2, over: 1.5 }, pins: { x: 8, w: 22, h: 1.6 } };
  var PHOTO = { cols: 6, rows: 4, tile: 6.6, gap: 1.1 };
  /* Today: two rows of racks, the back one offset up and right; a globe. */
  var RACK = { w: 10, h: 33, gap: 1.5, count: 4, back: { dx: 3.5, dy: -3.5 },
               slots: 6, slotTop: 4, slotStep: 4.6, slotPad: 1.8 };
  var GLOBE = { size: 34 };
  /* The compute and data lines under the drawing; the page is 4.0 cm wide, like the section 1
     cards, and ends under the last line. */
  var CAPTION = { lines: FLOOR + ROW.line };
  var PAGE = { w: cm(4.0), h: CAPTION.lines + ROW.line + TEXT.label / 3 };

  /* 6 · Content ------------------------------------------------------------ */
  /* The two letters as 5 × 7 bitmaps; the digits are the first twelve in MNIST. */
  var GLYPHS = [
    ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
    ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.']
  ];
  var DIGITS = '504192131435';
  var CARDS = {
    perceptron: {
      model: 'Perceptron',
      title: 'Perceptron Compute and Data', name: 'perceptron-scale',
      compute: [{ t: 'Room-sized', cls: 'fig-accent-primary' }, { t: ' computer' }],
      data: [{ t: 'A handful of', cls: 'fig-accent-tertiary' }, { t: ' letters' }],
      ariaLabel: 'The Perceptron, 1958: a room-sized computer, beside a person, learning '
        + 'from a handful of pictures of letters.'
    },
    lenet: {
      model: 'LeNet',
      title: 'LeNet Compute and Data', name: 'lenet-scale',
      compute: [{ t: 'One', cls: 'fig-accent-primary' }, { t: ' desktop computer' }],
      data: [{ t: '60,000', cls: 'fig-accent-tertiary' }, { t: ' digits' }],
      ariaLabel: 'LeNet-5, 1998: one desktop computer, learning from 60,000 handwritten digits.'
    },
    alexnet: {
      model: 'AlexNet',
      title: 'AlexNet Compute and Data', name: 'alexnet-scale',
      compute: [{ t: 'Two', cls: 'fig-accent-primary' }, { t: ' gaming GPUs' }],
      data: [{ t: '1.2 million', cls: 'fig-accent-tertiary' }, { t: ' photos' }],
      ariaLabel: 'AlexNet, 2012: two gaming graphics cards, learning from 1.2 million photos.'
    },
    frontier: {
      model: "Today's models",
      title: 'Frontier Model Compute and Data', name: 'frontier-scale',
      compute: [{ t: 'Halls full of', cls: 'fig-accent-primary' }, { t: ' GPUs' }],
      data: [{ t: 'Trillions of', cls: 'fig-accent-tertiary' }, { t: ' words' }],
      ariaLabel: "Today's models: halls full of GPU racks, learning from trillions of words "
        + 'taken from the internet.'
    }
  };

  /* 8 · Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    return _geo || (_geo = { left: PAGE.w / 4, right: PAGE.w * 3 / 4 });
  }

  /* 9 · Helpers → draw → export ------------------------------------------- */
  function box(fig, x, y, w, h) {
    fig.rect(x, y, w, h, { radius: RADIUS.box, fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
  }
  function light(fig, x, y) {
    fig.circle(x, y, LIGHT.r, { fill: COLOR.compute });
  }
  /* Icon nodes (`[icon, centre x, bottom y, size, colour, person?]`) on a diagram the card's
     size; `id` keeps each card's SVG ids apart. */
  function icons(fig, id, list) {
    var d = window.Diagram.create(PAGE.w, PAGE.h, { className: 'compute-data-icons' });
    list.forEach(function (n, i) {
      d.node('icon' + i, { x: n[1] - n[3] / 2, y: n[2] - n[3], w: n[3], h: n[3], icon: n[0],
        appearance: window.Diagram.iconApp(n[4], { person: n[5] }) });
    });
    fig.place(d.render('compute-data-' + id), { x: 0, y: 0, w: PAGE.w });
  }
  /* A grid of `cols` square tiles centred on x and standing on FLOOR; `each` draws one. */
  function grid(n, cols, tile, gap, cx, each) {
    var rows = Math.ceil(n / cols);
    var x0 = cx - (cols * tile + (cols - 1) * gap) / 2, y0 = FLOOR - rows * tile - (rows - 1) * gap;
    for (var i = 0; i < n; i++) each(x0 + (i % cols) * (tile + gap), y0 + Math.floor(i / cols) * (tile + gap), i);
  }
  function tile(fig, x, y, s) {
    fig.rect(x, y, s, s, { radius: RADIUS.box, fill: COLOR.body, stroke: COLOR.edge, width: LINE.detail });
  }

  function perceptron(fig, g) {
    var w = PERSON.size + PERSON.gap + 3 * CABINET.w + 2 * CABINET.gap, x0 = g.left - w / 2;
    var cx0 = x0 + PERSON.size + PERSON.gap, top = FLOOR - CABINET.h;
    for (var i = 0; i < 3; i++) {
      var x = cx0 + i * (CABINET.w + CABINET.gap);
      box(fig, x, top, CABINET.w, CABINET.h);
      [0.25, 0.5, 0.75].forEach(function (f) { light(fig, x + CABINET.w * f, top + CABINET.lightsY); });
      if (i) [-1, 1].forEach(function (s) {
        fig.circle(x + CABINET.w / 2 + s * CABINET.reelDx, top + CABINET.reelY, CABINET.reelR,
          { fill: COLOR.body, stroke: COLOR.line, width: LINE.detail });
      });
    }
    icons(fig, 'perceptron', [['person', x0 + PERSON.size / 2, FLOOR, PERSON.size, COLOR.line, true]]);
    var gw = 5 * LETTER.cell, gh = 7 * LETTER.cell, lx0 = g.right - (2 * gw + LETTER.gap) / 2;
    GLYPHS.forEach(function (rows, k) {
      var x = lx0 + k * (gw + LETTER.gap), y = FLOOR - gh;
      fig.rect(x, y, gw, gh, { radius: RADIUS.box, fill: COLOR.body, stroke: COLOR.edge, width: LINE.detail });
      rows.forEach(function (row, r) {
        row.split('').forEach(function (c, col) {
          if (c === '#') fig.rect(x + col * LETTER.cell, y + r * LETTER.cell, LETTER.cell + LETTER.overlap,
            LETTER.cell + LETTER.overlap, { fill: COLOR.data });
        });
      });
    });
  }

  function lenet(fig, g) {
    var w = MONITOR.w + TOWER.gap + TOWER.w, x0 = g.left - w / 2;
    var my = FLOOR - MONITOR.stand.h - MONITOR.h, mcx = x0 + MONITOR.w / 2;
    fig.rect(mcx - MONITOR.stand.w / 2, FLOOR - MONITOR.stand.h, MONITOR.stand.w, MONITOR.stand.h,
      { fill: COLOR.line });
    fig.rule(mcx - MONITOR.base / 2, FLOOR, mcx + MONITOR.base / 2, FLOOR, { stroke: COLOR.line, width: LINE.outline });
    box(fig, x0, my, MONITOR.w, MONITOR.h);
    var tx = x0 + MONITOR.w + TOWER.gap, ty = FLOOR - TOWER.h;
    box(fig, tx, ty, TOWER.w, TOWER.h);
    TOWER.slots.forEach(function (dy) {
      fig.rule(tx + TOWER.slotPad, ty + dy, tx + TOWER.w - TOWER.slotPad, ty + dy, { stroke: COLOR.line, width: LINE.detail });
    });
    light(fig, tx + TOWER.w / 2, ty + TOWER.lightY);
    grid(DIGITS.length, DIGIT.cols, DIGIT.tile, DIGIT.gap, g.right, function (x, y, i) {
      tile(fig, x, y, DIGIT.tile);
      fig.text([[{ t: DIGITS[i], cls: 'fig-accent-tertiary' }]],
        { x: x + DIGIT.tile / 2, y: y + DIGIT.baseline, role: 'slideDetail' });
    });
  }

  function alexnet(fig, g) {
    var x0 = g.left - GPU.w / 2;
    [FLOOR - GPU.h, FLOOR - 2 * GPU.h - GPU.gap].forEach(function (y) {
      fig.rect(x0 - GPU.bracket.w, y - GPU.bracket.over, GPU.bracket.w, GPU.h + 2 * GPU.bracket.over,
        { radius: RADIUS.cell, fill: COLOR.line });
      box(fig, x0, y, GPU.w, GPU.h);
      fig.rect(x0 + GPU.pins.x, y + GPU.h, GPU.pins.w, GPU.pins.h, { radius: RADIUS.cell, fill: COLOR.line });
      GPU.fanDx.forEach(function (dx) {
        fig.circle(x0 + dx, y + GPU.h / 2, GPU.fanR, { fill: COLOR.body, stroke: COLOR.line, width: LINE.detail });
        fig.circle(x0 + dx, y + GPU.h / 2, GPU.hubR, { fill: COLOR.compute });
      });
    });
    var t = PHOTO.tile;
    grid(PHOTO.cols * PHOTO.rows, PHOTO.cols, t, PHOTO.gap, g.right, function (x, y) {
      tile(fig, x, y, t);
      fig.path('M' + (x + t * 0.12) + ',' + (y + t * 0.85) + ' L' + (x + t * 0.45) + ',' + (y + t * 0.35)
        + ' L' + (x + t * 0.88) + ',' + (y + t * 0.85) + ' Z', { fill: COLOR.data });
      fig.circle(x + t * 0.72, y + t * 0.28, t * 0.12, { fill: COLOR.data });
    });
  }

  function frontier(fig, g) {
    var w = RACK.count * RACK.w + (RACK.count - 1) * RACK.gap + RACK.back.dx, x0 = g.left - w / 2;
    [RACK.back, { dx: 0, dy: 0 }].forEach(function (row, front) {
      for (var i = 0; i < RACK.count; i++) {
        var x = x0 + row.dx + i * (RACK.w + RACK.gap), y = FLOOR - RACK.h + row.dy;
        box(fig, x, y, RACK.w, RACK.h);
        if (front) for (var s = 0; s < RACK.slots; s++) {
          var sy = y + RACK.slotTop + s * RACK.slotStep;
          fig.rule(x + RACK.slotPad, sy, x + RACK.w - 2 * RACK.slotPad - LIGHT.r, sy, { stroke: COLOR.line, width: LINE.detail });
          light(fig, x + RACK.w - RACK.slotPad, sy);
        }
      }
    });
    icons(fig, 'frontier', [['globe', g.right, FLOOR, GLOBE.size, COLOR.data]]);
  }

  /* One card module: the model's name, its drawing, then the compute and data lines. */
  function card(key, drawing) {
    var c = CARDS[key];
    return {
      width: PAGE.w, height: PAGE.h,
      title: c.title, name: c.name, className: c.name + '-fig', ariaLabel: c.ariaLabel,
      draw: function (fig) {
        fig.text([c.model], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
        drawing(fig, GEO());
        [c.compute, c.data].forEach(function (line, i) {
          fig.text([line], { x: PAGE.w / 2, y: CAPTION.lines + i * ROW.line, role: 'slideDetail' });
        });
      }
    };
  }

  window.PerceptronScaleFigure = card('perceptron', perceptron);
  window.LenetScaleFigure = card('lenet', lenet);
  window.AlexnetScaleFigure = card('alexnet', alexnet);
  window.FrontierScaleFigure = card('frontier', frontier);
})();
