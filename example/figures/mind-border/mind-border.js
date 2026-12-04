/* Mind Border — figure composition module.
   20.8 cm wide, height from content, 6.4 s played on four presses. The shared brain
   (figures/brain/, which must load first) under a row of mental abilities, each an icon over its name in an outlined bubble, with one
   border across the row: left of it is matter, wired to the brain, which a machine could be
   built to do; right of it is a non-physical mind, unwired. Press 1: Descartes' border grows
   down, the colours spread out from it, wires grow up to the matter side and the brackets
   draw out over each side. Each later press glides the border one bubble right; the bubble it
   crosses takes matter's colour and its wire, then flashes. Captions fade in turn. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, B = window.BrainFigure;

  /* 2 · Canvas ------------------------------------------------------------- */
  var PAGE = { w: cm(20.8), margin: cm(0.3) };

  /* 3 · Type --------------------------------------------------------------- */
  var TEXT = { body: TYPE.slideBody.size };
  var ROW  = { body: TEXT.body * 1.3 };

  /* 4 · Colour ------------------------------------------------------------- */
  var COLOR = { physical: 'var(--graphic-primary)', mind: 'var(--graphic-secondary)', idle: 'var(--edges)',
                body: 'var(--graphic-soft)', border: 'var(--text-soft)', bracket: 'var(--text-soft)' };

  /* 5 · Layout knobs ------------------------------------------------------- */
  var BOX = {
    gap:     cm(0.25),
    radius:  cm(0.3),
    pad:     cm(0.25),   /* bubble edge -> icon top, and name bottom -> bubble edge */
    icon:    cm(0.9),
    iconGap: cm(0.15)    /* icon bottom -> name top */
  };
  var MARK = {
    overhang:   cm(0.15),  /* how far the border reaches past the bubbles */
    labelGap:   cm(0.2),   /* bracket label baseline -> bracket line */
    bracketGap: cm(0.3),   /* bracket line -> bubble top */
    tick:       cm(0.15),  /* how far a bracket's ends turn down */
    inset:      cm(0.1)    /* bracket end -> its side's outer bubble edge, and either side of the border */
  };
  var WIRE = { drop: cm(0.45) };   /* bubble bottom -> bus, and bus -> brain top */
  var CAPTION = { gap: cm(0.35) }; /* brain bottom -> caption's first line top */
  var LINE = { box: 'var(--line-width-strong)', border: 'var(--line-width-very-strong)',
               bracket: 'var(--line-width-strong)' };
  /* A crossed bubble's flash: its fill's peak opacity. */
  var FLASH = { peak: 0.35 };

  /* 6 · Content ------------------------------------------------------------ */
  /* Seconds within a beat; each press plays one beat of `beat`. The old caption fades out over
     `out`, then the new one in over `in`. Press 1: the border `drop`s, the colours `spread`
     and the `brackets` draw. Later presses: the border `glide`s, and the crossed bubble
     flashes over `flash`. */
  var ACT = { beat: 1.6, out: 0.25, in: 0.25,
              drop: { start: 0.3, dur: 0.5 }, spread: { start: 0.7, dur: 0.8 }, brackets: { start: 0.9, dur: 0.6 },
              glide: { start: 0.25, dur: 0.8 }, flash: 0.5 };
  var COPY = {
    abilities: [
      { name: 'Moving',      icon: 'moving' },
      { name: 'Sensing',     icon: 'sensing' },
      { name: 'Remembering', icon: 'remembering' },
      { name: 'Learning',    icon: 'learning' },
      { name: 'Reasoning',   icon: 'reasoning' },
      { name: 'Conversing',  icon: 'chat' },
      { name: 'Being aware', icon: 'being-aware' }
    ],
    sides: {
      physical: [{ t: 'Matter', cls: 'fig-accent-primary' }, { t: ' → could be built' }],
      mind:     [{ t: 'Mind', cls: 'fig-accent-secondary' }, { t: ' → cannot be built' }]
    },
    ariaLabel: 'A brain under seven mental abilities in a row, from moving to being aware, with a border marking which of them are physical; only those are wired to the brain.'
  };

  /* 7 · Steps -------------------------------------------------------------- */
  /* One state per hold. `border` is how many abilities, from the left, count as matter; null
     before any answer. Each press plays from one state to the next. */
  var BEAT = [
    { border: null, caption: 'Which of these does the brain do, and which need a mind?' },
    { border: 3, caption: 'Descartes, 1637: the brain moves, senses and remembers; reasoning needs a soul.' },
    { border: 4, caption: 'Others drew the border further right: learning could be the brain too.' },
    { border: 5, caption: 'Further right still: so could reasoning.' },
    { border: 6, caption: 'Hobbes, 1651: all thinking is motion in the body.' }
  ];
  /* Each press plays one beat. */
  BEAT.slice(1).forEach(function (b) { b.dur = ACT.beat; });
  var PLAY = window.Figure.beats(BEAT);

  /* 8 · Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var n = COPY.abilities.length;
    var boxW = (PAGE.w - 2 * PAGE.margin - (n - 1) * BOX.gap) / n;
    var sideY = PAGE.margin + TEXT.body;
    var bracketY = sideY + MARK.labelGap;
    var boxTop = bracketY + MARK.bracketGap;
    var boxH = 2 * BOX.pad + BOX.icon + BOX.iconGap + ROW.body;
    var busY = boxTop + boxH + WIRE.drop;
    var brainTop = busY + WIRE.drop;
    var captionY = brainTop + B.height + CAPTION.gap + TEXT.body;
    _geo = {
      boxW: boxW, boxH: boxH, boxTop: boxTop, sideY: sideY, bracketY: bracketY,
      borderTop: boxTop - MARK.overhang, borderBottom: boxTop + boxH + MARK.overhang,
      iconTop: boxTop + BOX.pad, nameY: boxTop + BOX.pad + BOX.icon + BOX.iconGap + TEXT.body,
      busY: busY, brain: { x: PAGE.w / 2 - B.width / 2, y: brainTop }, captionY: captionY,
      h: captionY + ROW.body - TEXT.body + PAGE.margin,
      boxX: function (i) { return PAGE.margin + i * (boxW + BOX.gap); },
      borderX: function (i) { return PAGE.margin + i * (boxW + BOX.gap) - BOX.gap / 2; }
    };
    return _geo;
  }

  /* 9 · Helpers → draw → export -------------------------------------------- */
  function r(v) { return Math.round(v * 1000) / 1000; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  /* Bubble i's wire, `k` of the way grown: up from the brain's top to the bus, along it, then up
     into the bubble. A wire shorter than the stem draws nothing; wires share the stem and bus. */
  function wire(d, i, k) {
    var g = GEO(), top = { x: PAGE.w / 2, y: g.brain.y }, cx = g.boxX(i) + g.boxW / 2;
    var stem = top.y - g.busY, run = Math.abs(cx - top.x), rise = g.busY - (g.boxTop + g.boxH);
    var len = k * (stem + run + rise), turn = { x: top.x, y: g.busY };
    if (len <= stem) return;
    if (len <= stem + run) {
      d.edge(top, { x: top.x + Math.sign(cx - top.x) * (len - stem), y: g.busY }, { via: [turn] });
    } else {
      d.edge(top, { x: cx, y: g.busY - (len - stem - run) }, { via: [turn, { x: cx, y: g.busY }] });
    }
  }

  /* The brain, its wires to the first `done` bubbles grown, and those up to `upTo` `k` of the way. */
  function brain(fig, done, upTo, k, id) {
    var g = GEO(), d = window.Diagram.create(PAGE.w, g.h, { className: 'mind-border-wires' });
    for (var i = 0; i < upTo; i++) wire(d, i, i < done ? 1 : k);
    fig.place(d.render(id), { x: 0, y: 0, w: PAGE.w });
    fig.nestModule(B, { x: g.brain.x, y: g.brain.y });
  }

  /* Every bubble outlined and every icon in one side's colour, shown only between x0 and x1. */
  function layer(fig, kind, x0, x1, id) {
    var g = GEO();
    if (x1 - x0 <= 0) return;
    var d = window.Diagram.create(PAGE.w, g.h, { className: 'mind-border-icons', ariaLabel: COPY.ariaLabel });
    fig.raw('<clipPath id="' + id + '-clip"><rect x="' + r(x0) + '" y="0" width="' + r(x1 - x0)
      + '" height="' + r(g.h) + '"/></clipPath><g clip-path="url(#' + id + '-clip)">');
    COPY.abilities.forEach(function (a, i) {
      var x = g.boxX(i);
      fig.rect(x, g.boxTop, g.boxW, g.boxH, { fill: COLOR.body, stroke: COLOR[kind], width: LINE.box, radius: BOX.radius });
      d.node('ability-' + i, {
        x: x + g.boxW / 2 - BOX.icon / 2, y: g.iconTop, w: BOX.icon, h: BOX.icon, icon: a.icon,
        appearance: window.Diagram.iconApp(COLOR[kind], { surface: COLOR.body })
      });
    });
    fig.place(d.render(id), { x: 0, y: 0, w: PAGE.w });
    fig.raw('</g>');
  }

  /* A bracket over the bubbles from x0 to x1, its ends turned down, its label aligned to `at`,
     the row's outer edge on its side (`align` start: the left; end: the right), so a
     one-bubble side still fits it and the labels stay apart while the brackets draw out. */
  function bracket(fig, x0, x1, label, alpha, align, at) {
    var g = GEO(), y = g.bracketY;
    fig.path('M' + r(x0) + ' ' + r(y + MARK.tick) + ' V' + r(y) + ' H' + r(x1) + ' V' + r(y + MARK.tick), {
      fill: 'none', stroke: COLOR.bracket, width: LINE.bracket
    });
    fig.fade(alpha, function () { fig.text([label], { x: at, y: g.sideY, role: 'slideBody', align: align }); });
  }

  /* Bubble i's flash once the border has crossed it, `since` seconds ago: its hue, fading out. */
  function flash(fig, i, since) {
    var g = GEO(), glow = 1 - clamp(since / ACT.flash);
    if (glow > 0) fig.rect(g.boxX(i), g.boxTop, g.boxW, g.boxH, { fill: COLOR.physical, opacity: r(FLASH.peak * glow), radius: BOX.radius });
  }

  /* The frame falls in the beat from state `from` to `to`, u seconds in. The first beat grows
     the border and spreads the colours out from it; later ones glide it and flash the bubble. */
  function draw(fig, step) {
    var g = GEO(), id = 'mind-border-' + step;
    var now = PLAY.at(step), u = now.u, from = now.from, to = now.to;
    var first = from.border === null, x, lo, hi, grow, drop = 1, brackets = 1;
    if (first) {
      x = g.borderX(to.border);
      var spread = window.Figure.ease(u, ACT.spread.start, ACT.spread.dur);
      lo = x * (1 - spread); hi = x + (PAGE.w - x) * spread;
      drop = window.Figure.ease(u, ACT.drop.start, ACT.drop.dur);
      brackets = window.Figure.ease(u, ACT.brackets.start, ACT.brackets.dur);
      grow = spread;
    } else {
      var glide = window.Figure.ease(u, ACT.glide.start, ACT.glide.dur);
      x = g.borderX(from.border) + (g.borderX(to.border) - g.borderX(from.border)) * glide;
      lo = 0; hi = PAGE.w;
      grow = glide;
    }
    brain(fig, from.border || 0, to.border || 0, grow, id + '-wires');
    layer(fig, 'idle', 0, lo, id + '-idle-l');
    layer(fig, 'physical', lo, x, id + '-physical');
    layer(fig, 'mind', x, hi, id + '-mind');
    layer(fig, 'idle', hi, PAGE.w, id + '-idle-r');
    COPY.abilities.forEach(function (a, k) {
      fig.text([a.name], { x: g.boxX(k) + g.boxW / 2, y: g.nameY, role: 'slideBody' });
    });
    if (!first) {
      var since = u - ACT.glide.start - ACT.glide.dur;
      if (since >= 0) flash(fig, from.border, since);
    }
    if (drop > 0) fig.rule(x, g.borderTop, x, g.borderTop + (g.borderBottom - g.borderTop) * drop, { stroke: COLOR.border, width: LINE.border });
    if (brackets > 0) {
      var left = PAGE.margin + MARK.inset, right = PAGE.w - PAGE.margin - MARK.inset;
      var inL = x - MARK.inset, inR = x + MARK.inset;
      bracket(fig, inL - (inL - left) * brackets, inL, COPY.sides.physical, brackets, 'start', left);
      bracket(fig, inR, inR + (right - inR) * brackets, COPY.sides.mind, brackets, 'end', right);
    }
    var out = 1 - clamp(u / ACT.out), into = clamp((u - ACT.out) / ACT.in);
    fig.fade(out, function () { fig.text([from.caption], { x: PAGE.w / 2, y: g.captionY, role: 'slideBody' }); });
    fig.fade(into, function () { fig.text([to.caption], { x: PAGE.w / 2, y: g.captionY, role: 'slideBody' }); });
  }

  window.MindBorderFigure = {
    width: PAGE.w,
    get height() { return GEO().h; },   /* derived from the rows */
    title: 'Mind Border', name: 'mind-border', className: 'mind-border-fig', ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
