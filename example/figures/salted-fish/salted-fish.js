/* Salted fish — figure module.
   Why very fresh fish can quiver under salt, as one zoom from the kitchen to the membrane, one
   place per press. The fillet: salt falls on it and it quivers, and a crystal shows that salt is
   sodium and chloride. A close-up: striped muscle cells, still alive, with both between them. A patch of one cell's membrane: the
   Hodgkin and Huxley scene of the `IonChannels` card, where sodium flows in, then potassium out.
   Load the action potential figures first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type;
  var F = window.Figure, ease = F.ease, IONS = window.IonChannelsFigure;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: 186 };

  /* 3 · Type: names and captions are body text, and labels in a drawing are detail */
  var ROW = { line: TYPE.slideBody.size * 1.2 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)', gap: 'var(--background)',
                sodium: 'var(--graphic-primary)', chloride: 'var(--graphic-neutral)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)' };

  /* 5 · Layout */
  var NAME = { y: 12, who: 24 };
  var CAPTION = { y: 169 };
  /* The middles of the three places, with even gaps between their drawings, which share the height
     from 35 to 150. */
  var PLACE = { fish: 94, cells: 301, ions: 503 };

  /* The outline is half the height at each share of the length: a rounded cut, then the tail and its fin. */
  var FILLET = { x: 6, y: 94, w: 176, h: 56, bands: 10, banded: 0.82, bend: 7, notch: 7, round: 0.1, samples: 80,
                 outline: [[0, 0.84], [0.14, 0.95], [0.3, 1], [0.5, 0.86], [0.7, 0.54], [0.86, 0.24], [0.9, 0.24], [1, 0.62]] };
  var QUIVER = { height: 3.2, waves: 2.5, speed: 13 };
  var MARK = { gap: 5, h: 7, bulge: 3, apart: 4, at: [0.3, 0.72] };
  var SHAKER = { x: 58, y: 64, w: 17, h: 26, cap: 6, tilt: 140 };
  var CRYSTAL = { x: 102, y: 51, pitch: 6, r: 2.6, rows: 4, keyGap: 10, keyRow: 12 };
  var GRAIN = { size: 1.9, fall: 0.55 };

  var RING = { r: 5 };
  var CLOSE = { x: 301, y: 92, r: 57 };
  var FIBRE = { h: 25, gap: 9, stripe: 5 };
  var ION = { r: 1.7, pitch: 8 };
  /* The patch is enlarged until its small text is as large as the headings. */
  var PATCH = { y: 98, padX: 8, padY: 12, radius: 4, nameUp: 6, voltage: { x: 127, y: 48 } };

  /* 6 · Content */
  /* Where grains land, as shares of the fillet's length, and when each starts to fall. */
  var GRAINS = [[0.5, 0], [0.38, 0.08], [0.6, 0.14], [0.45, 0.22], [0.31, 0.3], [0.54, 0.34], [0.68, 0.4], [0.41, 0.48], [0.63, 0.54], [0.35, 0.6], [0.48, 0.66], [0.57, 0.72]];
  var COPY = {
    fish:  { name: 'Try It: Salt on Fish', who: 'Only works when very fresh', lines: ['No brain, no heartbeat,', 'yet the flesh can quiver'] },
    cells: { name: 'The Cells Live On', who: 'For a while after death', lines: ['The muscle cells still react', 'to the salt around them'] },
    ions:  { name: 'Ions Make a Spike', who: 'Hodgkin and Huxley, 1952, in squid', lines: ['Sodium (Na⁺) rushes in,', 'then potassium (K⁺) out'] },
    salt: 'Salt', sodium: 'Sodium', chloride: 'Chloride',
    membrane: 'One cell’s membrane', voltage: [{ t: 'Voltage', cls: 'fig-accent-primary' }],
    ariaLabel: 'Three pictures, each a close-up of the one before. Salt falls on a very fresh fish fillet, and '
      + 'the flesh quivers; the salt is made of sodium and chloride. In the flesh are striped muscle cells that are still alive, with the salt\'s sodium '
      + 'and chloride between them. In the membrane of one cell, channels open: sodium ions flow in and the voltage rises, then '
      + 'potassium ions flow out and it falls, which makes a spike.'
  };

  /* 7 · Steps: the salt, the close-up, then the patch, which plays on into its own two beats */
  var ACT = { salt: { dur: 3 }, quiver: { start: 1, rise: 0.4 }, still: 0.5, show: { dur: 0.6 } };
  var ZOOM = F.beats([{}, { dur: ACT.salt.dur }, { dur: ACT.show.dur }, { dur: ACT.show.dur }]);
  var PLAY = { first: ZOOM.steps - 1, steps: ZOOM.steps + IONS.steps - 1 };
  PLAY.holds = ZOOM.holds.concat(IONS.holds.slice(1).map(function (s) { return s + PLAY.first; }));

  /* 8 · Derived */
  var SCALE = TYPE.slideBody.size / TYPE.slideDetail.size;
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var w = IONS.scene.w * SCALE, h = IONS.scene.h * SCALE;
    return (_geo = {
      patch: { x: PLACE.ions - w / 2, y: PATCH.y - h / 2, w: w, h: h },
      fishRing: { x: FILLET.x + FILLET.w * 0.8, y: FILLET.y + FILLET.h * 0.5 },
      cellRing: { x: CLOSE.x + CLOSE.r * 0.6, y: CLOSE.y - FIBRE.h / 2 }
    });
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }
  function label(fig, text, x, y, weight) {
    fig.text(text, { x: x, y: y, role: 'slideBody', weight: weight, lineHeight: ROW.line });
  }
  function detail(fig, text, x, y, align, weight) {
    fig.text(text, { x: x, y: y, role: 'slideDetail', align: align, weight: weight });
  }
  function heading(fig, copy, x) {
    label(fig, copy.name, x, NAME.y, 700);
    detail(fig, copy.who, x, NAME.who);
  }
  /* A ring on the larger picture, and the lines that open it into the close-up at its right. */
  function opens(fig, ring, top, bottom) {
    var thin = { stroke: COLOR.quiet, width: LINE.detail };
    fig.rule(ring.x, ring.y - RING.r, top.x, top.y, thin);
    fig.rule(ring.x, ring.y + RING.r, bottom.x, bottom.y, thin);
    fig.circle(ring.x, ring.y, RING.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
  }

  /* How far the flesh is lifted at the share `u` of its length: nothing at its ends. */
  function lift(u, t, strength) {
    return strength * QUIVER.height * Math.sin(Math.PI * u) * Math.sin(2 * Math.PI * QUIVER.waves * u - QUIVER.speed * t);
  }
  function halfHeight(u) {
    var o = FILLET.outline, i = 1;
    while (i < o.length - 1 && u > o[i][0]) i++;
    var from = o[i - 1], to = o[i], before = o[Math.max(0, i - 2)], after = o[Math.min(o.length - 1, i + 1)];
    var w = to[0] - from[0], k = (u - from[0]) / w;
    var a = (to[1] - before[1]) / (to[0] - before[0]) * w;
    var b = (after[1] - from[1]) / (after[0] - from[0]) * w;
    var cut = u < FILLET.round ? Math.sqrt(1 - Math.pow(1 - u / FILLET.round, 2)) : 1;
    return cut * FILLET.h / 2 * (from[1] + k * (a + k * (3 * (to[1] - from[1]) - 2 * a - b + k * (a + b - 2 * (to[1] - from[1])))));
  }
  /* The fillet's edge at `u`, from the cut to the tail: `side` -1 is the top, 1 the bottom. */
  function edge(u, side, t, strength) {
    return { x: FILLET.x + FILLET.w * u, y: FILLET.y + FILLET.h / 2 + side * halfHeight(u) - (side < 0 ? lift(u, t, strength) : 0) };
  }
  function drawFillet(fig, t, strength) {
    var top = [], bottom = [], n = FILLET.samples;
    for (var i = 0; i <= n; i++) {
      /* Closer together towards the cut, where the edge turns fastest. */
      var along = Math.pow(i / n, 2);
      top.push(edge(along, -1, t, strength));
      bottom.unshift(edge(along, 1, t, strength));
    }
    var notch = { x: FILLET.x + FILLET.w - FILLET.notch, y: FILLET.y + FILLET.h / 2 };
    fig.path(polyline(top.concat(notch, bottom)) + ' Z', { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    /* The sheets of muscle in a fish's side, folded like a W. */
    for (var b = 1; b <= FILLET.bands; b++) {
      var u = FILLET.banded * b / FILLET.bands, a = edge(u, -1, t, strength), c = edge(u, 1, t, strength), h = c.y - a.y;
      var bend = FILLET.bend * h / FILLET.h;
      fig.path(polyline([a, { x: a.x + bend, y: a.y + h / 4 }, { x: a.x - bend, y: a.y + h / 2 }, { x: a.x + bend, y: a.y + h * 3 / 4 }, c]),
        { fill: 'none', stroke: COLOR.quiet, width: LINE.detail });
    }
  }
  function drawShaker(fig) {
    var S = SHAKER, a = S.tilt * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    function at(x, y) { return { x: S.x + x * c - y * s, y: S.y + x * s + y * c }; }
    var half = S.w / 2, neck = half * 0.75;
    fig.path(polyline([at(-neck, 0), at(neck, 0), at(half, S.h), at(-half, S.h)]) + ' Z', { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    fig.path(polyline([at(-neck, 0), at(-neck * 0.7, -S.cap), at(neck * 0.7, -S.cap), at(neck, 0)]) + ' Z', { fill: COLOR.line, stroke: COLOR.line, width: LINE.outline });
  }
  function grain(fig, x, y) {
    fig.rect(x - GRAIN.size / 2, y - GRAIN.size / 2, GRAIN.size, GRAIN.size, { fill: COLOR.quiet });
  }
  function ion(fig, x, y, radius, isSodium) {
    fig.circle(x, y, radius, { fill: isSodium ? COLOR.sodium : COLOR.chloride, stroke: COLOR.quiet, width: LINE.detail });
  }
  function drawCrystal(fig) {
    var C = CRYSTAL, side = (C.rows - 1) * C.pitch, keyX = C.x + side + C.keyGap;
    for (var row = 0; row < C.rows; row++) {
      for (var col = 0; col < C.rows; col++) ion(fig, C.x + col * C.pitch, C.y + row * C.pitch, C.r, (row + col) % 2 === 0);
    }
    [COPY.sodium, COPY.chloride].forEach(function (name, i) {
      var y = C.y + side / 2 + (i - 0.5) * C.keyRow;
      ion(fig, keyX, y, C.r, i === 0);
      detail(fig, name, keyX + 2 * C.r, y + TYPE.slideDetail.size * 0.35, 'start');
    });
    detail(fig, COPY.salt, C.x + side / 2, C.y - C.keyGap + C.r, 'middle', 700);
  }

  function drawFish(fig, t) {
    var end = ACT.salt.dur, q = ACT.quiver;
    var strength = ease(t, q.start, q.rise) * (1 - ease(t, end - ACT.still, ACT.still));
    drawFillet(fig, t, strength);
    if (t > 0) {
      GRAINS.forEach(function (g) {
        var k = Math.min(1, (t - g[1]) / GRAIN.fall), land = edge(g[0], -1, t, strength);
        if (k <= 0) return;
        var from = { x: SHAKER.x + SHAKER.cap / 2, y: SHAKER.y + SHAKER.cap };
        grain(fig, F.mix(from.x, land.x, k), F.mix(from.y, land.y - GRAIN.size / 2, k * k));
      });
    }
    drawShaker(fig);
    drawCrystal(fig);
    fig.fade(ease(t, q.start, q.rise), function () {
      label(fig, COPY.fish.lines, PLACE.fish, CAPTION.y);
      MARK.at.forEach(function (u, side) {
        [0, 1].forEach(function (i) {
          var p = edge(u, -1, 0, 0), dir = side ? 1 : -1, x = p.x + dir * i * MARK.apart, y = p.y - MARK.gap;
          fig.path('M ' + r(x) + ',' + r(y - MARK.h) + ' q ' + r(dir * MARK.bulge) + ',' + r(MARK.h / 2) + ' 0,' + r(MARK.h),
            { fill: 'none', stroke: COLOR.line, width: LINE.outline });
        });
      });
    });
  }

  /* The half width of the close-up `y` from its middle. */
  function chord(y) { return Math.sqrt(Math.max(0, CLOSE.r * CLOSE.r - y * y)); }
  function drawCells(fig) {
    var C = CLOSE, pitch = FIBRE.h + FIBRE.gap, ring = GEO().fishRing;
    opens(fig, ring, { x: C.x - C.r * 0.5, y: C.y - chord(C.r * 0.5) }, { x: C.x - C.r * 0.5, y: C.y + chord(C.r * 0.5) });
    fig.circle(C.x, C.y, C.r, { fill: COLOR.gap });
    [-1, 0, 1].forEach(function (i) {
      var a = Math.max(-C.r, i * pitch - FIBRE.h / 2), b = Math.min(C.r, i * pitch + FIBRE.h / 2), wa = chord(a), wb = chord(b);
      var arc = ' A ' + C.r + ',' + C.r + ' 0 0 1 ';
      fig.path('M ' + r(C.x - wa) + ',' + r(C.y + a) + ' L ' + r(C.x + wa) + ',' + r(C.y + a) + arc + r(C.x + wb) + ',' + r(C.y + b)
        + ' L ' + r(C.x - wb) + ',' + r(C.y + b) + arc + r(C.x - wa) + ',' + r(C.y + a) + ' Z', { fill: COLOR.body });
      for (var x = -C.r + FIBRE.stripe; x < C.r; x += FIBRE.stripe) {
        var reach = chord(x), from = Math.max(a, -reach), to = Math.min(b, reach);
        if (to > from) fig.rule(C.x + x, C.y + from, C.x + x, C.y + to, { stroke: COLOR.quiet, width: LINE.detail });
      }
      [[a, wa], [b, wb]].forEach(function (e) {
        fig.rule(C.x - e[1], C.y + e[0], C.x + e[1], C.y + e[0], { stroke: COLOR.line, width: LINE.outline });
      });
    });
    [-1, 1].forEach(function (side) {
      var y = side * pitch / 2, n = Math.floor((chord(y) - ION.r * 2) / ION.pitch);
      for (var i = -n; i <= n; i++) ion(fig, C.x + i * ION.pitch, C.y + y, ION.r, i % 2 === 0);
    });
    fig.circle(C.x, C.y, C.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
  }

  function drawPatch(fig, step) {
    var p = GEO().patch, x = p.x - PATCH.padX, y = p.y - PATCH.padY, h = p.h + 2 * PATCH.padY;
    opens(fig, GEO().cellRing, { x: x, y: y + PATCH.radius }, { x: x, y: y + h - PATCH.radius });
    fig.rect(x, y, p.w + 2 * PATCH.padX, h, { radius: PATCH.radius, fill: COLOR.gap, stroke: COLOR.line, width: LINE.outline });
    fig.nest({ x: p.x, y: p.y, scale: SCALE }, function (f) { IONS.scene.draw(f, step); });
    detail(fig, COPY.membrane, PLACE.ions, y - PATCH.nameUp, 'middle', 700);
    label(fig, [COPY.voltage], p.x + PATCH.voltage.x, p.y + PATCH.voltage.y);
  }

  function draw(fig, step) {
    var p = ZOOM.at(Math.min(step, PLAY.first)), salted = ZOOM.ends[1], shown = ZOOM.ends[2];
    drawFish(fig, Math.min(p.t, salted));
    heading(fig, COPY.fish, PLACE.fish);
    fig.fade(ease(p.t, salted, ACT.show.dur), function () {
      drawCells(fig);
      heading(fig, COPY.cells, PLACE.cells);
      label(fig, COPY.cells.lines, PLACE.cells, CAPTION.y);
    });
    fig.fade(ease(p.t, shown, ACT.show.dur), function () {
      drawPatch(fig, Math.max(0, step - PLAY.first));
      heading(fig, COPY.ions, PLACE.ions);
      label(fig, COPY.ions.lines, PLACE.ions, CAPTION.y);
    });
  }

  /* Figure · 20.8 × 6.6 cm · played, 4 presses · salt makes fresh fish quiver, as its muscle cells still fire */
  window.SaltedFishFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Salted Fish', name: 'salted-fish', className: 'salted-fish-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: ZOOM.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
