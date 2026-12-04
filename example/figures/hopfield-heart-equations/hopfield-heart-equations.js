/* Hopfield Heart Equations — figure composition modules.
   Three played 6.5 × 3.3 cm figures, one per equation: one heart, the links of one neuron
   (green where it shares a value with the stored heart, yellow where it differs) and a key
   beside it. Each press goes from the heart and its key alone through one colour of link at a
   time, its links flying out from the neuron (in to it, from the voting pixels, in the update
   figure, whose neuron reads ? until it turns), the other faded, counting as they land; the key
   stays, its rows of the other colour faded. HopfieldHeartEquationsFigure sets the three side
   by side. */
(function () {
  /* ---- Imports ----------------------------------------------------------- */
  var cm   = window.Units.cm;
  var TYPE = window.Config.figure.type;

  /* ---- Canvas + placement spacings --------------------------------------- */
  /* A three-column slide's column fits 6.5 cm at the deck's 1.5× import (279.5 pt). */
  var PAGE = {
    w: cm(6.5),
    h: cm(3.3),
    gap: cm(0.6)   /* between the three in the side-by-side figure */
  };

  /* ---- Type --------------------------------------------------------------- */
  var TEXT = { label: TYPE.slideBody.size };

  /* ---- Colour ------------------------------------------------------------- */
  var COLOR = {
    on: 'var(--accent-strong)', onText: 'var(--background-plain)', off: 'var(--graphic-soft)', line: 'var(--edges)', hub: 'var(--text)',
    same: 'var(--graphic-secondary)', differ: 'var(--graphic-tertiary)'
  };
  var FADE = 35;   /* percent of its colour a faded link keeps; the key's faded text in the figure's CSS keeps the same */

  /* ---- Layout knobs ------------------------------------------------------- */
  var LINE   = { link: 'var(--line-width-very-strong)', hub: 'var(--line-width-very-strong)', keyHub: 'var(--line-width-strong)' };   /* hub, keyHub: the focus neuron's outline in the grid and in the key */
  var GRID   = { x: cm(0.175), pitch: cm(0.55), pixel: cm(0.45), top: cm(0.15), radius: cm(0.04) };
  var LINK   = { bow: cm(0.2) };   /* bow: curve on a link that would run through a pixel */
  /* The count under the grid, written piece by piece because SVG collapses a run of spaces: pieces `gap` apart, then the conclusion. */
  var CAPTION = { y: cm(3.15), gap: cm(1.1), conclusion: cm(2.3), numberGap: cm(0.1), verdictWord: cm(2.4) };   /* verdictWord: room for `neuron turns` before its box */
  /* The key, to the right of the grid: four rows `y`, green first, boxes `cell`, then per figure what follows the first box. */
  var KEY = {
    x: cm(3.5), y: [cm(0.75), cm(1.25), cm(1.75), cm(2.25)], cell: cm(0.3),
    link: cm(0.25), pairGap: cm(0.2), gap: cm(0.15), word: cm(0.95), equals: cm(0.4)
  };
  var PAIR_W = 2 * KEY.cell + KEY.link;
  var KEY_TEXT_X = KEY.x + 2 * PAIR_W + KEY.pairGap + KEY.gap;   /* where text after the two pairs starts */

  /* ---- Content ------------------------------------------------------------ */
  /* One string per row; X is on, a dot is off. The heart is the state figure's. */
  var COPY = {
    stored: ['.X.X.', 'XXXXX', 'XXXXX', '.XXX.', '..X..'],
    hub: { row: 1, col: 1 },
    wrong: [[0, 0], [2, 3], [3, 0], [4, 2]],   /* pixels flipped in the clashing state */
    weight: { title: 'Hopfield Heart Weight', name: 'hopfield-heart-weight', caption: 'one stored image',
      /* A row is a pair of pixels (1 blue, 0 white) and their link, then the link alone standing for w, then its value. */
      legend: [
        { kind: 'same', pair: '11', text: '= 1' }, { kind: 'same', pair: '00', text: '= 1' },
        { kind: 'differ', pair: '10', text: '= −1' }, { kind: 'differ', pair: '01', text: '= −1' }
      ],
      ariaLabel: 'A heart of five by five pixels with one neuron marked. Its links to the other pixels are shown one colour at a time: green to the pixels that have its value in the stored heart, then yellow to those that have the other value.' },
    energy: { title: 'Hopfield Heart Energy', name: 'hopfield-heart-energy', conclusions: { stored: 'low energy', damaged: 'high energy' },
      /* A pair is right when its pixels agree with its link: one colour on green, two on yellow. Green rows first;
         a row shows both ways to be equal, or both ways to differ. */
      key: [
        { kind: 'same',   pairs: ['11', '00'], text: '✓ +1' }, { kind: 'same',   pairs: ['10', '01'], text: '× −1' },
        { kind: 'differ', pairs: ['10', '01'], text: '✓ +1' }, { kind: 'differ', pairs: ['11', '00'], text: '× −1' }
      ],
      ariaLabel: 'The heart and then the same heart with some pixels flipped, with the links of one neuron shown one colour at a time. Each pixel is marked with a tick where it agrees with its link and a cross where it does not; the heart is all ticks, the damaged one mostly crosses.' },
    update: { title: 'Hopfield Heart Update', name: 'hopfield-heart-update', word: 'vote', verdict: 'neuron turns',
      /* A neighbour and its link give a vote, the neuron (?) being a blue or white box. Green rows first. */
      key: [
        { kind: 'same',   pixel: '1', vote: '1' }, { kind: 'same',   pixel: '0', vote: '0' },
        { kind: 'differ', pixel: '1', vote: '0' }, { kind: 'differ', pixel: '0', vote: '1' }
      ],
      ariaLabel: 'The marked neuron is off in a damaged heart. The votes of its green links and then of its yellow links are shown, most of them for on, and then the neuron is on.' }
  };

  /* ---- Beats --------------------------------------------------------------
     One record per press: the state shown, and the links drawn: a colour ('same' is green, 'differ'
     yellow), as 'full' or 'faded' in `looks`. A press that brings a colour in flies its links out from the neuron over `fly`
     seconds, the longest taking all of it; any other press switches at once, in `cut` (one frame). */
  var ACT = { fly: 0.5, cut: 0.04 };
  COPY.weight.beats = [
    { looks: {} }, { looks: { same: 'full' } },
    { looks: { same: 'faded', differ: 'full' } }, { looks: { same: 'faded', differ: 'faded' } }
  ];
  COPY.energy.beats = ['stored', 'damaged'].reduce(function (beats, state) {
    return beats.concat(state === 'damaged' ? [{ state: state, looks: {} }] : [], [
      { state: state, looks: { same: 'full' } },
      { state: state, looks: { same: 'faded', differ: 'full' } },
      { state: state, looks: { same: 'faded', differ: 'faded' }, conclude: true }
    ]);
  }, [{ state: 'stored', looks: {} }]);   /* then the pixels and the key alone, to explain the key first */
  COPY.update.beats = [
    { state: 'damaged', looks: {} },   /* the pixels and the key alone, to explain the voting first */
    { state: 'damaged', looks: { same: 'full' } },
    { state: 'damaged', looks: { same: 'faded', differ: 'full' } },
    { state: 'fixed',   looks: { same: 'faded', differ: 'faded' }, conclude: true }
  ];

  /* Whether the press from beat `a` to `b` brings links of `kind` in. */
  function flies(a, b, kind) {
    return !!(b.looks && b.looks[kind] === 'full' && !(a.looks && a.looks[kind]));
  }
  [COPY.weight, COPY.energy, COPY.update].forEach(function (m) {
    m.beats.forEach(function (b, i) {
      if (i) b.dur = flies(m.beats[i - 1], b, 'same') || flies(m.beats[i - 1], b, 'differ') ? ACT.fly : ACT.cut;
    });
    m.play = window.Figure.beats(m.beats);
  });

  /* ---- Derived geometry --------------------------------------------------- */
  /* far: the longest link, from the neuron to the farthest pixel's centre */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var far = 0;
    for (var r = 0; r < 5; r++) for (var c = 0; c < 5; c++) far = Math.max(far, linkLength(r, c));
    return (_geo = { size: 4 * GRID.pitch + GRID.pixel, far: far });
  }

  /* ---- Helpers ------------------------------------------------------------ */
  function isOn(rows, r, c) { return rows[r].charAt(c) === 'X'; }

  /* The stored heart with the given pixels flipped, as rows. */
  function flipped(rows, pixels) {
    return rows.map(function (row, r) {
      return row.split('').map(function (ch, c) {
        var hit = pixels.some(function (p) { return p[0] === r && p[1] === c; });
        return hit ? (ch === 'X' ? '.' : 'X') : ch;
      }).join('');
    });
  }

  /* The heart of a state: stored, damaged (with the neuron wrong too), or fixed (the neuron right again). */
  function stateRows(state) {
    var hub = [COPY.hub.row, COPY.hub.col];
    if (state === 'stored') return COPY.stored;
    return flipped(COPY.stored, state === 'damaged' ? COPY.wrong.concat([hub]) : COPY.wrong);
  }

  function greatestDivisor(a, b) { return b ? greatestDivisor(b, a % b) : a; }

  /* Whether a pixel agrees with its link: its value matches the neuron's where the link is green, differs where it is yellow. */
  function agrees(rows, r, c) {
    return (isOn(rows, r, c) === isOn(rows, COPY.hub.row, COPY.hub.col)) === (linkKind(r, c) === 'same');
  }

  /* How many pixels agree and how many do not, among those whose link colour is in `looks`. */
  function tally(rows, looks) {
    var right = 0, wrong = 0;
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        if ((r === COPY.hub.row && c === COPY.hub.col) || !looks[linkKind(r, c)]) continue;
        if (agrees(rows, r, c)) right++; else wrong++;
      }
    }
    return { right: right, wrong: wrong };
  }

  /* How many neighbours vote on and how many off through the links in `looks`: a green link passes its pixel's value on, a yellow one flips it. */
  function votes(rows, looks) {
    var on = 0, off = 0;
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        if ((r === COPY.hub.row && c === COPY.hub.col) || !looks[linkKind(r, c)]) continue;
        if (isOn(rows, r, c) === (linkKind(r, c) === 'same')) on++; else off++;
      }
    }
    return { on: on, off: off };
  }

  /* A link colour at full strength, or faded into transparency. */
  function linkColor(kind, look) {
    return look === 'faded' ? 'color-mix(in srgb, ' + COLOR[kind] + ' ' + FADE + '%, transparent)' : COLOR[kind];
  }

  /* A pixel's link colour: green when the stored heart gives it and the neuron one value, yellow when two. */
  function linkKind(r, c) {
    return isOn(COPY.stored, r, c) === isOn(COPY.stored, COPY.hub.row, COPY.hub.col) ? 'same' : 'differ';
  }

  /* The middle of a pixel, so a link runs from centre to centre over the pixels. */
  function centre(r, c) {
    return { x: GRID.x + c * GRID.pitch + GRID.pixel / 2, y: GRID.top + r * GRID.pitch + GRID.pixel / 2 };
  }

  function linkLength(r, c) {
    var a = centre(COPY.hub.row, COPY.hub.col), b = centre(r, c);
    return Math.hypot(b.x - a.x, b.y - a.y);
  }

  /* What frame `step` of module `m` shows: `s`, the beat shown (the next one from the first frame after its press);
     `landed`, the beat whose counts are shown (the next one once its links are all in); and reach(r, c), how much of a
     pixel's link is drawn, 0 → 1, as its colour flies out at one pace for every link. */
  function frameOf(m, step) {
    var now = m.play.at(step), s = now.u > 0 ? now.to : now.from;
    return {
      s: s,
      landed: now.u >= now.to.dur ? now.to : now.from,
      reach: function (r, c) {
        if (s === now.from || !flies(now.from, now.to, linkKind(r, c))) return 1;
        return window.Figure.ease(now.u, 0, ACT.fly * linkLength(r, c) / GEO().far);
      }
    };
  }

  /* The link from the neuron at `a` to `b`, drawn `k` of its way along the path it ends on: straight, or bowed by `bow`
     to the left of travel as the kit bows a positive bulge, so a growing arc traces its own final circle. */
  function link(d, a, b, bow, k, look) {
    if (k <= 0) return;
    if (!bow) { d.edge(a, window.Figure.mix(a, b, k), look); return; }
    var dx = b.x - a.x, dy = b.y - a.y, chord = Math.hypot(dx, dy);
    var radius = (chord * chord / 4 + bow * bow) / (2 * bow), half = Math.asin(chord / (2 * radius));
    var turn = half * (1 - k), along = 2 * radius * Math.sin(k * half);
    var ux = dx / chord, uy = dy / chord, cos = Math.cos(turn), sin = Math.sin(turn);
    var end = { x: a.x + along * (ux * cos + uy * sin), y: a.y + along * (uy * cos - ux * sin) };
    look.route = 'arc'; look.bulge = radius * (1 - Math.cos(k * half));
    d.edge(a, end, look);
  }

  function newDiagram(m) {
    return window.Diagram.create(PAGE.w, PAGE.h, { className: 'hopfield-heart-equations', ariaLabel: m.ariaLabel, fontSize: TEXT.label });
  }

  function box(d, id, x, y, on, label, faded) {
    d.node(id, {
      x: x, y: y - KEY.cell / 2, w: KEY.cell, h: KEY.cell, frame: true, radius: GRID.radius, label: label,
      appearance: { fill: on ? COLOR.on : COLOR.off, stroke: label ? COLOR.hub : (on ? COLOR.on : COLOR.line), strokeWidth: label ? LINE.keyHub : undefined, label: on ? COLOR.onText : COLOR.hub, opacity: faded ? FADE / 100 : 1 }
    });
  }

  /* Pairs of boxes side by side on row `y`, each pair joined by a link of `kind`; `id` keeps the nodes apart. */
  function keyPairs(d, kind, pairs, id, y, faded) {
    pairs.forEach(function (pixels, k) {
      var x = KEY.x + k * (PAIR_W + KEY.pairGap);
      box(d, id + k + 'a', x, y, pixels.charAt(0) === '1', undefined, faded);
      box(d, id + k + 'b', x + KEY.cell + KEY.link, y, pixels.charAt(1) === '1', undefined, faded);
      keyEdge(d, kind, x + KEY.cell, y, KEY.link, faded);
    });
  }

  function keyEdge(d, kind, x, y, length, faded) {
    d.edge({ x: x, y: y }, { x: x + length, y: y }, { gap: 0, appearance: { color: linkColor(kind, faded ? 'faded' : 'full'), width: LINE.link } });
  }

  /* Whether a key row is faded: while a colour of link is shown in full, the rows of the other colour are. */
  function rowFaded(kind, looks) {
    var shown = looks.same === 'full' || looks.differ === 'full';
    return shown && looks[kind] !== 'full';
  }

  function keyText(fig, text, x, y, faded) {
    fig.text(text, { x: x, y: y, align: 'start', role: 'slideBody', cls: faded ? 'hopfield-heart-faded' : '' });
  }

  /* One state: the neuron's links as `looks` gives them, each `reach(r, c)` of its way out (or in, from the pixel, with
     `vote.inward`), then the pixels, each marked when `marked` and its link has reached it; the neuron reads `vote.hubLabel`. */
  function heart(d, rows, looks, marked, reach, vote) {
    var hub = COPY.hub, inward = vote && vote.inward;
    for (var r = 0; r < 5; r++) {
      for (var c = 0; c < 5; c++) {
        if ((r === hub.row && c === hub.col) || !looks[linkKind(r, c)]) continue;
        var look = { gap: 0, appearance: { color: linkColor(linkKind(r, c), looks[linkKind(r, c)]), width: LINE.link } };
        var bow = greatestDivisor(Math.abs(r - hub.row), Math.abs(c - hub.col)) > 1 ? LINK.bow : 0;
        if (inward) link(d, centre(r, c), centre(hub.row, hub.col), -bow, reach(r, c), look);
        else link(d, centre(hub.row, hub.col), centre(r, c), bow, reach(r, c), look);
      }
    }
    for (r = 0; r < 5; r++) {
      for (c = 0; c < 5; c++) {
        var on = isOn(rows, r, c), isHub = r === hub.row && c === hub.col;
        var shown = marked && !isHub && looks[linkKind(r, c)] && reach(r, c) >= 1;
        var right = agrees(rows, r, c);
        d.node('p-' + r + '-' + c, {
          x: GRID.x + c * GRID.pitch, y: GRID.top + r * GRID.pitch, w: GRID.pixel, h: GRID.pixel, frame: true, radius: GRID.radius,
          label: isHub ? (vote && vote.hubLabel) : shown ? (right ? '✓' : '×') : undefined,
          appearance: { label: on ? COLOR.onText : COLOR.hub, fill: on ? COLOR.on : COLOR.off, stroke: isHub ? COLOR.hub : (on ? COLOR.on : COLOR.line), strokeWidth: isHub ? LINE.hub : undefined }
        });
      }
    }
  }

  function caption(fig, text) {
    fig.text(text, { x: GRID.x + GEO().size / 2, y: CAPTION.y, role: 'slideBody' });
  }

  /* ---- Draw --------------------------------------------------------------- */
  function drawWeight(fig, step) {
    var m = COPY.weight, f = frameOf(m, step), looks = f.s.looks;
    var d = newDiagram(m);
    heart(d, COPY.stored, looks, false, f.reach);
    var edgeX = KEY.x + PAIR_W + KEY.gap;
    m.legend.forEach(function (row, i) {
      var faded = rowFaded(row.kind, looks);
      keyPairs(d, row.kind, [row.pair], 'k' + i, KEY.y[i], faded);
      keyEdge(d, row.kind, edgeX, KEY.y[i], KEY.link, faded);
    });
    fig.place(d.render(m.name + '-' + step), { x: 0, y: 0, w: PAGE.w });
    caption(fig, m.caption);
    m.legend.forEach(function (row, i) {
      keyText(fig, row.text, edgeX + KEY.link + KEY.gap, KEY.y[i] + TEXT.label / 3, rowFaded(row.kind, looks));
    });
  }

  function drawEnergy(fig, step) {
    var m = COPY.energy, f = frameOf(m, step), s = f.s;
    var d = newDiagram(m);
    var rows = stateRows(s.state), counts = tally(rows, f.landed.looks || {});
    heart(d, rows, s.looks, true, f.reach);
    m.key.forEach(function (row, i) {
      keyPairs(d, row.kind, row.pairs, 'k' + i, KEY.y[i], rowFaded(row.kind, s.looks));
    });
    fig.place(d.render(m.name + '-' + step), { x: 0, y: 0, w: PAGE.w });
    if (counts.right + counts.wrong) {
      ['✓ ' + counts.right, '× ' + counts.wrong].forEach(function (text, i) {
        fig.text(text, { x: GRID.x + i * CAPTION.gap, y: CAPTION.y, align: 'start', role: 'slideBody' });
      });
    }
    if (s.conclude) fig.text(m.conclusions[s.state], { x: GRID.x + CAPTION.conclusion, y: CAPTION.y, align: 'start', role: 'slideBody' });
    m.key.forEach(function (row, i) {
      keyText(fig, row.text, KEY_TEXT_X, KEY.y[i] + TEXT.label / 3, rowFaded(row.kind, s.looks));
    });
  }

  /* The key reads: a neighbour box and its edge, `vote`, the neuron ?, `=`, and the vote's box. */
  function drawUpdate(fig, step) {
    var m = COPY.update, f = frameOf(m, step), s = f.s;
    var d = newDiagram(m);
    var counts = votes(stateRows('damaged'), f.landed.looks || {}), countY = CAPTION.y - TEXT.label / 3;
    heart(d, stateRows(s.state), s.looks, false, f.reach, { inward: true, hubLabel: s.conclude ? undefined : '?' });
    var counted = counts.on + counts.off > 0;
    if (counted) [true, false].forEach(function (on, i) { box(d, 'c' + i, GRID.x + i * CAPTION.gap, countY, on); });
    var verdictX = GRID.x + CAPTION.conclusion;
    if (s.conclude) {
      box(d, 'vr', verdictX + CAPTION.verdictWord, countY, true);
    }
    var wordX = KEY.x + KEY.cell + KEY.link + KEY.gap, queryX = wordX + KEY.word + KEY.gap;
    m.key.forEach(function (row, i) {
      var faded = rowFaded(row.kind, s.looks);
      box(d, 'n' + i, KEY.x, KEY.y[i], row.pixel === '1', undefined, faded);
      keyEdge(d, row.kind, KEY.x + KEY.cell, KEY.y[i], KEY.link, faded);
      box(d, 'q' + i, queryX, KEY.y[i], false, '?', faded);
      box(d, 'r' + i, queryX + KEY.cell + KEY.equals, KEY.y[i], row.vote === '1', undefined, faded);
    });
    fig.place(d.render(m.name + '-' + step), { x: 0, y: 0, w: PAGE.w });
    if (counted) [counts.on, counts.off].forEach(function (count, i) {
      fig.text(String(count), { x: GRID.x + i * CAPTION.gap + KEY.cell + CAPTION.numberGap, y: CAPTION.y, align: 'start', role: 'slideBody' });
    });
    if (s.conclude) fig.text(m.verdict, { x: verdictX, y: CAPTION.y, align: 'start', role: 'slideBody' });
    m.key.forEach(function (row, i) {
      var y = KEY.y[i] + TEXT.label / 3;
      var faded = rowFaded(row.kind, s.looks);
      keyText(fig, m.word, wordX, y, faded);
      fig.text('=', { x: queryX + KEY.cell + KEY.equals / 2, y: y, role: 'slideBody', cls: faded ? 'hopfield-heart-faded' : '' });
    });
  }

  function figureModule(m, draw) {
    return {
      width: PAGE.w, height: PAGE.h, title: m.title, name: m.name, className: m.name + '-fig',
      ariaLabel: m.ariaLabel, steps: m.play.steps, autoplay: m.play.autoplay, holds: m.play.holds, draw: draw
    };
  }

  var PARTS = [
    window.HopfieldHeartWeightFigure = figureModule(COPY.weight, drawWeight),
    window.HopfieldHeartEnergyFigure = figureModule(COPY.energy, drawEnergy),
    window.HopfieldHeartUpdateFigure = figureModule(COPY.update, drawUpdate)
  ];

  /* The three side by side, as on their slide, each on its last frame. */
  window.HopfieldHeartEquationsFigure = {
    width: PARTS.length * PAGE.w + (PARTS.length - 1) * PAGE.gap, height: PAGE.h,
    title: 'Hopfield Heart Equations', name: 'hopfield-heart-equations', className: 'hopfield-heart-equations-fig',
    ariaLabel: PARTS.map(function (M) { return M.ariaLabel; }).join(' '),
    parts: PARTS,
    draw: function (fig) {
      PARTS.forEach(function (M, i) {
        fig.nestModule(M, { x: i * (PAGE.w + PAGE.gap), y: 0, step: M.steps - 1 });
      });
    }
  };
})();
