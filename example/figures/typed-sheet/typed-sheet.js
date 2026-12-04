/* Typed Sheet — figure composition modules.
   10.1 cm wide, height from content, played on one press per highlight. A typed text drawn as
   a sheet of old paper on a second one set askew: slightly uneven edges, a fine grain and faint
   stains, darker towards the edges, each lifted by a soft shadow. Its title over a typed rule,
   the byline, then the quote; each letter struck a little off its place, some lighter. Each
   press draws a marker stroke over one phrase, at a steady pen speed. The type is monospace,
   so lines and highlights are placed by character count. The grain, stains and shadow are SVG
   filters: an import into PowerPoint or Illustrator drops them and keeps the flat sheet.
   Two sheets share it: the 1955 Dartmouth proposal and Sutton's 2019 Bitter Lesson.
   TypedSheetFigure sets them side by side. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm, TYPE = window.Config.figure.type;

  /* 2 · Canvas ------------------------------------------------------------- */
  /* The width of a two-column slide's column; `margin` below the sheet, room for its shadow;
     `gap` between the sheets in the side-by-side figure. */
  var PAGE = { w: cm(10.1), margin: cm(0.3), gap: cm(0.6) };

  /* 3 · Type --------------------------------------------------------------- */
  var TEXT = { head: TYPE.slideDetail.size, body: TYPE.slideBody.size };
  var ROW  = { head: TEXT.head * 1.3, body: TEXT.body * 1.3 };
  var ADVANCE = 0.6;   /* a monospace character's width, × its size */

  /* 4 · Colour ------------------------------------------------------------- */
  /* `wear` is the grain, stains, edge darkening and shadow, each at its own strength. */
  var COLOR = { paper: 'var(--paper)', wear: 'var(--text)', marker: 'var(--graphic-tertiary)' };

  /* 5 · Layout knobs ------------------------------------------------------- */
  /* The sheet, `side` in from the frame's sides and `top` below its top; its text `pad` in
     from its edges. Its edges stray up to `wobble` from straight, every `step` along them.
     The sheet behind is turned `tilt` degrees about the same centre. */
  var SHEET = { side: cm(0.6), top: cm(0.3), pad: cm(0.55), wobble: 0.25, step: 12, tilt: -3 };
  /* The paper's wear: `grain` and `stain` the strongest each gets, `edge` the darkening at
     the rim, `from` how far out from the centre it starts (0 → 1). */
  var WEAR = { grain: 0.08, stain: 0.08, edge: 0.1, from: 0.55 };
  /* The shadow: offset `dx`, `dy`, blurred `blur`, at `alpha`. */
  var SHADOW = { dx: 1, dy: 2, blur: 2.5, alpha: 0.3 };
  var RULE = { char: '=' };   /* the title's rule, typed across the text's width */
  var GAP = { byline: cm(0.25), text: cm(0.35) };   /* below the rule, and above the quote */
  /* Each letter lands up to `shift` off its place each way, and `light` of them struck
     lighter, at `fade`. */
  var INK = { shift: 0.35, light: 0.12, fade: 0.75 };
  /* A marker stroke behind a line's text, from `rise` × size above its baseline, `h` × size
     tall, overhanging the text by `over` at each end. Its chisel ends lean `slant` each way,
     its edges stray up to `wobble`, it climbs `tilt` across the text's width, and it is laid
     on at `alpha`. */
  var MARKER = { rise: 0.8, h: 1.05, over: 1.5, slant: 1.2, wobble: 0.35, tilt: 1.2, alpha: 0.75 };

  /* 6 · Content ------------------------------------------------------------ */
  /* The marker moves `cps` characters a second. Each sheet's highlights are its marked
     phrases, and the block each is in. */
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

  /* 7 · Steps -------------------------------------------------------------- */
  /* The plain sheet, then one press per highlight, drawing it over as long as its phrase
     takes the marker; `marked` highlights are done once the beat has played. */
  function play(c) {
    return window.Figure.beats([{ marked: 0 }].concat(c.highlights.map(function (h, i) {
      return { dur: h.phrase.length / ACT.cps, marked: i + 1 };
    })));
  }

  /* 8 · Derived ------------------------------------------------------------ */
  /* A sheet's frame, its uneven outline, the text's width, and the lines: each line's text
     and size, where it starts in its block's text (`from`), and its baseline start. The sheet
     ends `pad` below the last line. */
  function geo(c) {
    var sheet = { x: SHEET.side, y: SHEET.top, w: PAGE.w - 2 * SHEET.side };
    var inner = sheet.w - 2 * SHEET.pad, lines = [];
    function push(kind, text, size, from, y) {
      var x = sheet.x + SHEET.pad + (kind === 'text' ? 0 : (inner - text.length * size * ADVANCE) / 2);
      lines.push({ kind: kind, text: text, size: size, from: from, x: x, y: y });
    }
    /* A centred block wraps as narrow as its line count allows, so its lines balance. */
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

  /* 9 · Helpers → draw → export -------------------------------------------- */
  function r(v) { return Math.round(v * 1000) / 1000; }
  /* A fixed pseudo-random number in [0, 1) for each number: how a letter, stroke or edge lands. */
  function hash(a) { var s = Math.sin(a * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

  /* Words of `text` greedily filled into lines of at most `cols` characters, each line with
     the index in `text` where it starts. */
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

  /* The sheet's outline, clockwise from its top-left corner: each edge sampled every `step`,
     each sample strayed off the straight line by a fixed amount across it. */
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

  /* The filters and gradient the sheet is painted with, their ids starting `id`: a soft
     shadow; the paper's grain and stains, as noise turned into the wear colour's alpha, kept
     inside the sheet; and its rim darkening. */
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

  /* One sheet turned `deg` about the sheet's centre: its shadow, the paper with its grain and
     stains, then the darker rim. */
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

  /* One marker stroke on line `li` from x0 to x1: a parallelogram for the chisel tip, its
     edges straying by a fixed amount at each character, climbing across the text's width. */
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

  /* One highlight behind its phrase, drawn `k` (0 → 1) of the way along it, line by line
     through its block; a line's stroke overhangs its end only once it reaches it. */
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

  /* Every letter, each a little off its place; the lightly struck ones drawn faded, together. */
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

  /* One sheet's module, from its copy; `name` also prefixes its filter ids. */
  function sheetFigure(c, title, name) {
    var PLAY = play(c), _g;
    function g() { return _g || (_g = geo(c)); }
    return {
      width: PAGE.w,
      get height() { return g().h; },   /* derived from the typed lines */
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
    window.DartmouthLetterFigure = sheetFigure(COPY.dartmouth, 'Dartmouth Letter', 'dartmouth-letter'),
    window.BitterLessonFigure = sheetFigure(COPY.bitter, 'Bitter Lesson', 'bitter-lesson')
  ];

  /* The two side by side, top-aligned, each on its last frame. */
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
