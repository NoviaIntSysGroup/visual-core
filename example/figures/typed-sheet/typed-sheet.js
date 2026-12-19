/* Typed Sheet — figure modules.
   A typed text drawn as a sheet of old paper on a second one set askew; each press draws a
   marker stroke over one phrase. The type is monospace, so lines and highlights are placed by
   character count. The grain, stains and shadow are SVG filters: an import into PowerPoint or
   Illustrator drops them and keeps the flat sheet. Two sheets share it: the 1955 Dartmouth
   proposal and Sutton's 2019 Bitter Lesson. TypedSheetFigure sets them side by side. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type;

  /* 2 · Canvas */
  var PAGE = { w: cm(10.1), margin: cm(0.3), gap: cm(0.6) };

  /* 3 · Type */
  var TEXT = { head: TYPE.slideDetail.size, body: TYPE.slideBody.size };
  var ROW  = { head: TEXT.head * 1.3, body: TEXT.body * 1.3 };
  var ADVANCE = 0.6;   /* a monospace character's width, × its size */

  /* 4 · Colour */
  var COLOR = { paper: 'var(--paper)', wear: 'var(--text)', marker: 'var(--graphic-tertiary)' };

  /* 5 · Layout */
  var SHEET = { side: cm(0.6), top: cm(0.3), pad: cm(0.55), wobble: 0.25, step: 12, tilt: -3 };
  var WEAR = { grain: 0.08, stain: 0.08, edge: 0.1, from: 0.55 };
  var SHADOW = { dx: 1, dy: 2, blur: 2.5, alpha: 0.3 };
  var RULE = { char: '=' };
  var GAP = { byline: cm(0.25), text: cm(0.35) };
  var INK = { shift: 0.35, light: 0.12, fade: 0.75 };
  var MARKER = { rise: 0.8, h: 1.05, over: 1.5, slant: 1.2, wobble: 0.35, tilt: 1.2, alpha: 0.75 };

  /* 6 · Content */
  var ACT = { cps: 40 };
  var COPY = {
    dartmouth: {
      title: 'A PROPOSAL FOR THE DARTMOUTH SUMMER RESEARCH PROJECT ON ARTIFICIAL INTELLIGENCE',
      byline: ['McCarthy, Minsky, Rochester, Shannon', 'August 31, 1955'],
      text: '… on the basis of the conjecture that every aspect of learning or any other feature '
        + 'of intelligence can in principle be so precisely described that a machine can be made to '
        + 'simulate it. …',
      highlights: [
        { kind: 'title', phrase: 'ARTIFICIAL INTELLIGENCE' },
        { kind: 'text', phrase: 'every aspect of learning or any other feature of intelligence' },
        { kind: 'text', phrase: 'a machine can be made to simulate it' }
      ],
      ariaLabel: 'A typed letter: the 1955 proposal for the Dartmouth summer research project on '
        + 'artificial intelligence, by McCarthy, Minsky, Rochester and Shannon. It reads: on the '
        + 'basis of the conjecture that every aspect of learning or any other feature of '
        + 'intelligence can in principle be so precisely described that a machine can be made to '
        + 'simulate it. Artificial intelligence and both halves of the quote are highlighted.'
    },
    bitter: {
      title: 'The Bitter Lesson',
      byline: ['Rich Sutton', 'March 13, 2019'],
      text: 'The biggest lesson that can be read from 70 years of AI research is that general '
        + 'methods that leverage computation are ultimately the most effective, and by a large '
        + 'margin. …',
      highlights: [
        { kind: 'text', phrase: '70 years of AI research' },
        { kind: 'text', phrase: 'general methods that leverage computation' }
      ],
      ariaLabel: 'A typed sheet: The Bitter Lesson, by Rich Sutton, March 13, 2019. It reads: the '
        + 'biggest lesson that can be read from 70 years of AI research is that general methods '
        + 'that leverage computation are ultimately the most effective, and by a large margin. '
        + 'The 70 years of AI research and the general methods that leverage computation are '
        + 'highlighted.'
    }
  };

  /* 7 · Steps */
  function play(c) {
    return window.Figure.beats([{ marked: 0 }].concat(c.highlights.map(function (h, i) {
      return { dur: h.phrase.length / ACT.cps, marked: i + 1 };
    })));
  }

  /* 8 · Derived */
  function geo(c) {
    var sheet = { x: SHEET.side, y: SHEET.top, w: PAGE.w - 2 * SHEET.side };
    var inner = sheet.w - 2 * SHEET.pad, lines = [];
    function push(kind, text, size, from, y) {
      var x = sheet.x + SHEET.pad + (kind === 'text' ? 0 : (inner - text.length * size * ADVANCE) / 2);
      lines.push({ kind: kind, text: text, size: size, from: from, x: x, y: y });
    }
    function block(kind, text, size, rowH, top) {
      var cols = Math.floor(inner / (size * ADVANCE)), rows = wrap(text, cols);
      while (kind !== 'text' && wrap(text, cols - 1).length === rows.length) rows = wrap(text, --cols);
      rows.forEach(function (l, i) { push(kind, l.text, size, l.from, top + i * rowH); });
      return top + (rows.length - 1) * rowH;
    }
    var y = block('title', c.title, TEXT.head, ROW.head, sheet.y + SHEET.pad + TEXT.head);
    y += ROW.head;
    push('rule', RULE.char.repeat(Math.floor(inner / (TEXT.head * ADVANCE))), TEXT.head, 0, y);
    y = block('byline', c.byline[0], TEXT.head, ROW.head, y + GAP.byline + ROW.head);
    y = block('byline', c.byline[1], TEXT.head, ROW.head, y + ROW.head);
    y = block('text', c.text, TEXT.body, ROW.body, y + GAP.text + ROW.body);
    sheet.h = y + SHEET.pad - sheet.y;
    return { sheet: sheet, outline: outline(sheet), inner: inner, lines: lines, h: sheet.y + sheet.h + PAGE.margin };
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 1000) / 1000; }
  function hash(a) { var s = Math.sin(a * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  function wrap(text, cols) {
    var out = [], cur = '', from = 0, pos = 0;
    text.split(' ').forEach(function (w) {
      if (cur && (cur + ' ' + w).length > cols) { out.push({ text: cur, from: from }); cur = w; from = pos; }
      else cur = cur ? cur + ' ' + w : w;
      pos += w.length + 1;
    });
    out.push({ text: cur, from: from });
    return out;
  }

  function outline(s) {
    var corners = [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.h], [s.x, s.y + s.h]], pts = [], n = 0;
    corners.forEach(function (a, i) {
      var b = corners[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(len / SHEET.step);
      var nx = (a[1] - b[1]) / len, ny = (b[0] - a[0]) / len;
      for (var j = 0; j < k; j++, n++) {
        var u = j / k, off = j ? (hash(n + 0.5) - 0.5) * 2 * SHEET.wobble : 0;
        pts.push([a[0] + (b[0] - a[0]) * u + nx * off, a[1] + (b[1] - a[1]) * u + ny * off]);
      }
    });
    return pts.map(function (p, i) { return (i ? ' L ' : 'M ') + r(p[0]) + ',' + r(p[1]); }).join('') + ' Z';
  }

  function defs(fig, id) {
    function noise(n, freq, octaves, seed, strength) {
      return '<feTurbulence type="fractalNoise" baseFrequency="' + freq + '" numOctaves="' + octaves + '" seed="' + seed + '"/>'
        + '<feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ' + r(2.5 * strength) + ' 0 0 0 ' + r(-strength) + '" result="' + n + 'a"/>'
        + '<feFlood style="flood-color:' + COLOR.wear + '"/><feComposite operator="in" in2="' + n + 'a" result="' + n + '"/>';
    }
    fig.raw('<defs>'
      + '<filter id="' + id + '-shadow" x="-10%" y="-10%" width="120%" height="120%">'
      + '<feGaussianBlur stdDeviation="' + SHADOW.blur + '"/></filter>'
      + '<filter id="' + id + '-paper" x="0" y="0" width="1" height="1">'
      + noise('grain', 0.9, 2, 3, WEAR.grain) + noise('stain', 0.02, 3, 7, WEAR.stain)
      + '<feMerge result="wear"><feMergeNode in="stain"/><feMergeNode in="grain"/></feMerge>'
      + '<feComposite in="wear" in2="SourceGraphic" operator="in" result="kept"/>'
      + '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="kept"/></feMerge></filter>'
      + '<radialGradient id="' + id + '-rim" r="0.75">'
      + '<stop offset="' + WEAR.from + '" style="stop-color:' + COLOR.wear + ';stop-opacity:0"/>'
      + '<stop offset="1" style="stop-color:' + COLOR.wear + ';stop-opacity:' + WEAR.edge + '"/></radialGradient>'
      + '</defs>');
  }

  function sheet(fig, g, id, deg) {
    var s = g.sheet, d = g.outline;
    fig.raw('<g transform="rotate(' + deg + ' ' + r(s.x + s.w / 2) + ' ' + r(s.y + s.h / 2) + ')">'
      + '<g transform="translate(' + SHADOW.dx + ' ' + SHADOW.dy + ')" filter="url(#' + id + '-shadow)">');
    fig.path(d, { fill: COLOR.wear, opacity: SHADOW.alpha });
    fig.raw('</g><g filter="url(#' + id + '-paper)">');
    fig.path(d, { fill: COLOR.paper });
    fig.raw('</g>');
    fig.path(d, { fill: 'url(#' + id + '-rim)' });
    fig.raw('</g>');
  }

  function stroke(fig, g, li, x0, x1) {
    var l = g.lines[li], c = l.size * ADVANCE, top = l.y - MARKER.rise * l.size;
    var xs = [x0];
    for (var x = l.x + Math.ceil((x0 - l.x) / c) * c; x < x1; x += c) if (x > x0) xs.push(x);
    xs.push(x1);
    function y(x, edge) {
      var col = Math.round((x - l.x) / c);
      return top - MARKER.tilt * (x - l.x) / g.inner + edge * MARKER.h * l.size
        + (hash(li * 997 + col * 2 + edge) - 0.5) * 2 * MARKER.wobble;
    }
    var d = xs.map(function (x, i) { return (i ? ' L ' : 'M ') + r(x + MARKER.slant) + ',' + r(y(x, 0)); }).join('')
      + xs.slice().reverse().map(function (x) { return ' L ' + r(x - MARKER.slant) + ',' + r(y(x, 1)); }).join('') + ' Z';
    fig.path(d, { fill: COLOR.marker, opacity: MARKER.alpha });
  }

  function highlight(fig, g, c, h, k) {
    var text = h.kind === 'title' ? c.title : c.text;
    var start = text.indexOf(h.phrase), end = start + h.phrase.length, left = h.phrase.length * k;
    g.lines.forEach(function (l, li) {
      if (l.kind !== h.kind || left <= 0) return;
      var a = Math.max(start, l.from), b = Math.min(end, l.from + l.text.length);
      if (b <= a) return;
      var n = Math.min(b - a, left), w = l.size * ADVANCE, x0 = l.x + (a - l.from) * w - MARKER.over;
      left -= n;
      stroke(fig, g, li, x0, x0 + n * w + MARKER.over * (n < b - a ? 1 : 2));
    });
  }

  function letters(fig, g) {
    function pass(light) {
      var n = 0;
      g.lines.forEach(function (l) {
        var c = l.size * ADVANCE;
        for (var j = 0; j < l.text.length; j++, n++) {
          if (l.text[j] === ' ' || (hash(3 * n) < INK.light) !== light) continue;
          fig.text([l.text[j]], { x: l.x + j * c + (hash(3 * n + 1) - 0.5) * 2 * INK.shift,
            y: l.y + (hash(3 * n + 2) - 0.5) * 2 * INK.shift, align: 'start', size: l.size,
            role: l.kind === 'text' ? 'slideBody' : 'slideDetail', weight: l.kind === 'title' ? 700 : 400,
            cls: 'typed-sheet-type' });
        }
      });
    }
    pass(false);
    fig.fade(INK.fade, function () { pass(true); });
  }

  function sheetFigure(c, title, name) {
    var PLAY = play(c), _g;
    function g() { return _g || (_g = geo(c)); }
    return {
      width: PAGE.w,
      get height() { return g().h; },
      title: title, name: name, className: 'typed-sheet-fig',
      ariaLabel: c.ariaLabel,
      steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
      draw: function (fig, step) {
        var p = PLAY.at(step), done = p.from.marked;
        defs(fig, name);
        sheet(fig, g(), name, SHEET.tilt);
        sheet(fig, g(), name, 0);
        c.highlights.slice(0, done).forEach(function (h) { highlight(fig, g(), c, h, 1); });
        highlight(fig, g(), c, c.highlights[done], p.u / p.to.dur);
        letters(fig, g());
      }
    };
  }

  var PARTS = [
    /* Figure · 10.1 × 7.0 cm · played, 3 presses · the 1955 Dartmouth proposal, typed */
    window.DartmouthLetterFigure = sheetFigure(COPY.dartmouth, 'Dartmouth Letter', 'dartmouth-letter'),
    /* Figure · 10.1 × 6.6 cm · played, 2 presses · The Bitter Lesson as a typed sheet */
    window.BitterLessonFigure = sheetFigure(COPY.bitter, 'Bitter Lesson', 'bitter-lesson')
  ];

  /* Figure · 20.8 × 7.0 cm · still · the two typed sheets side by side */
  window.TypedSheetFigure = {
    width: PARTS.length * PAGE.w + (PARTS.length - 1) * PAGE.gap,
    get height() { return Math.max.apply(null, PARTS.map(function (M) { return M.height; })); },
    title: 'Typed Sheets', name: 'typed-sheet', className: 'typed-sheet-fig',
    ariaLabel: PARTS.map(function (M) { return M.ariaLabel; }).join(' '),
    parts: PARTS,
    draw: function (fig) {
      PARTS.forEach(function (M, i) { fig.nestModule(M, { x: i * (PAGE.w + PAGE.gap), y: 0, step: M.steps - 1 }); });
    }
  };
})();
