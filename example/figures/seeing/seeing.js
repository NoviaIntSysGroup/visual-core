/* Seeing — figure module.
   How a pear becomes the experience of a pear. Press 1: a beam of light from the pear crosses in
   the lens and lands upside down on the retina. Press 2: a close-up opens on the retina. As in a
   real one, the light passes the ganglion cells (RGCs) and bipolars first and is caught at the
   back, by rods and cones; the signal then runs back out through the layers, and only the RGCs
   send spikes, down the optic nerve. Press 3: the spikes reach the visual cortex, activity
   spreads from there through the brain, and ends in the pear being pictured.
   Light keeps one hue and the cells' activity another. Simplified: the retina's horizontal and
   amacrine cells and the relay in the thalamus are left out, rods share a ganglion cell with
   cones directly, and the wave stands for activity that in part runs in parallel and in loops.
   The pear is Microsoft's Fluent emoji (MIT licence), recoloured and
   turned upright, so that its flipped image lies square to the retina. A figure that continues
   from this one takes its `layout` and draws its parts: `pear`, `eyeball`, `closeup`, `name`,
   and a spiking nerve with `track` and `fibre`. The brain is the shared
   `BrainFigure` (figures/brain/), which must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, B = window.BrainFigure;
  var ease = window.Figure.ease, mix = window.Figure.mix;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: 180 };

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.3 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                light: 'var(--graphic-tertiary)', spike: 'var(--graphic-primary)', settled: 'var(--graphic-primary-tint)',
                lens: 'var(--graphic-neutral)', pear: 'var(--graphic-tertiary)', leaf: 'var(--graphic-secondary)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)', signal: 'var(--line-width-very-strong)' };

  /* 5 · Layout */
  var AXIS = { y: 78 };
  var NAME = { y: 12 };
  var CAPTION = { y: 166 };
  var PEAR = { x: 42, h: 50 };
  var EYE = { x: 152, r: 34, retina: 31, retinaSpan: 62, nerveAt: 40,
              cornea: { x: 29, y: 17, bulge: 18 }, iris: { x: 26, from: 7, to: 19 },
              lens: { x: 20, rx: 4.5, ry: 10 }, image: { x: 22 } };
  var SPOT = { r: 5 };
  var ZOOM = { x: 302, y: 78, w: 136, h: 110, radius: 8 };
  /* The retina's layers, from the panel's centre: x runs deeper into the eye's wall. */
  var LAYER = { nameY: -43, rgc: -35, bipolar: -4, receptor: 27, cells: 7 };
  var RGC = { r: 5, axonX: -61, axonGap: 9, bend: 9 };
  var BIPOLAR = { r: 3.4 };
  var RECEPTOR = { r: 2.7, neck: 5, outer: 17, rod: 3.6, cone: 6.6 };
  var BRAIN = { x: 500, scale: 2.9 };
  var NERVE = { y: 146, down: 60, up: 384, bend: 26, under: { cx: 500, cy: 520 }, end: { cx: 880, cy: 400 } };
  var CORTEX = { from: { cx: 900, cy: 400 }, reach: 1300, edge: 200, tail: 420 };
  var IDEA = { at: { cx: 445, cy: 245 }, h: 44 };
  var BEAM = { opacity: 0.28 };
  var SPIKE = { nerve: { w: 8.5, h: 10 }, fibre: { w: 6, h: 5 }, samples: 28 };

  /* 6 · Content */
  var ACT = {
    fade: 0.5,
    light: { start: 0.2, cross: 1.8, image: 0.7, end: 3.2 },
    zoom: { open: 0.9, first: 1.3, every: 1.5, relay: 0.25, fibre: 1.2, rise: 0.2, fall: 0.6, steady: 0.35 },
    nerve: { start: 2.6, travel: 3, end: 5.6 },
    see: { spread: 3.6, shape: 1.7, draw: 1.3, colour: 2.7, tint: 1.1, end: 4.6 }
  };
  /* The gaps between the nerve's spikes, in seconds. */
  var SPIKE_GAPS = [0.4, 0.3, 0.6, 0.32, 0.28, 0.7];
  /* The wiring: which rods and cones feed each bipolar, which bipolars feed each RGC, and when each
     rod or cone first catches light, in seconds. */
  var RECEPTORS = [{ kind: 'rod', at: 0 }, { kind: 'rod', at: 0.55 }, { kind: 'cone', at: 1 },
                   { kind: 'rod', at: 0.25 }, { kind: 'rod', at: 0.75 }, { kind: 'cone', at: 1.25 }];
  var BIPOLARS = [[0, 1], [2], [3, 4], [5]];
  var RGCS = [[0, 1], [2, 3]];
  /* Where on the pear the beam's edges start, from its centre, as fractions of its height: the tip
     of the leaf, and the bottom. */
  var EDGES = [{ x: -0.15, y: -0.49 }, { x: 0, y: 0.49 }];
  var ART = {
    box: { x: 7.9, y: -0.2, w: 19.2, h: 30.6 },
    leaf: 'M12.75 -0.2L8.33 -0.11C8.38 2.3 10.36 4.2 12.76 4.15L17.18 4.05C17.12 1.66 15.15 -0.24 12.75 -0.2Z',
    body: 'M22.85 9.66L22.84 9.39C22.78 6.32 20.24 3.89 17.17 3.95C14.11 4.01 11.67 6.55 11.74 9.62L11.75 9.89C11.78 11.62 11.2 13.32 10.11 14.67C8.66 16.47 7.9 18.71 7.94 21.01C8.05 26.31 12.43 30.51 17.73 30.41C23.02 30.3 27.23 25.92 27.12 20.62C27.08 18.32 26.21 16.11 24.69 14.37C23.54 13.07 22.89 11.4 22.85 9.66Z'
  };
  var COPY = {
    pear:   { name: 'A pear', lines: [[{ t: 'Light', cls: 'fig-accent-tertiary' }, { t: ' bounces off it' }]] },
    eye:    { name: 'Eye', lines: ['The lens throws an image', 'on the retina, upside down'] },
    retina: { name: 'Retina', lines: [[{ t: 'Rods and cones catch the ' }, { t: 'light', cls: 'fig-accent-tertiary' }, { t: ';' }],
                                      [{ t: 'ganglion cells (RGCs) send ' }, { t: 'spikes', cls: 'fig-accent-primary' }]] },
    layers: { rgc: 'RGCs', bipolar: 'Bipolars', receptor: 'Rods, cones' },
    brain:  { name: 'Brain', lines: ['Activity spreads from the visual cortex', 'until the brain pictures the pear'] },
    ariaLabel: 'Light from a pear enters an eye and forms an upside-down image on its retina. A '
      + 'close-up shows the three layers of the retina: light passes the ganglion cells and the '
      + 'bipolar cells and is caught by rods and cones at the back. Their signal returns through '
      + 'the bipolar cells to the ganglion cells, which send spikes down the optic nerve to the '
      + 'visual cortex. Activity spreads from there through the brain, and ends in an image of '
      + 'the pear.'
  };

  /* 7 · Steps */
  var PLAY = window.Figure.beats([{}, { dur: ACT.light.end }, { dur: ACT.nerve.end }, { dur: ACT.see.end }]);

  /* 8 · Derived */
  var T = { zoom: ACT.light.end, nerve: ACT.light.end + ACT.nerve.start };
  T.see = T.nerve + ACT.nerve.travel;
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var lens = { x: EYE.x - EYE.lens.x, y: AXIS.y };
    var brain = { x: BRAIN.x - B.width * BRAIN.scale / 2, y: AXIS.y - B.height * BRAIN.scale / 2 };
    var cells = wiring();
    function inBrain(p) { var q = B.at(p); return { x: brain.x + q.x * BRAIN.scale, y: brain.y + q.y * BRAIN.scale }; }
    var exit = polar(EYE, EYE.r, EYE.nerveAt), under = inBrain(NERVE.under), end = inBrain(NERVE.end);
    var down = { x: exit.x + NERVE.down, y: NERVE.y }, up = { x: NERVE.up, y: NERVE.y };
    _geo = {
      lens: lens, brain: brain,
      imageScale: (EYE.x + EYE.image.x - lens.x) / (lens.x - PEAR.x),
      spot: { x: EYE.x + EYE.retina, y: AXIS.y },
      edges: EDGES.map(function (k) {
        var from = { x: PEAR.x + k.x * PEAR.h, y: AXIS.y + k.y * PEAR.h };
        return { from: from, to: onRetina(from, lens) };
      }),
      nerve: track([exit].concat(
        curve(exit, polar(EYE, EYE.r + NERVE.bend, EYE.nerveAt), { x: down.x - NERVE.bend, y: down.y }, down),
        curve(up, { x: up.x + NERVE.bend, y: up.y }, { x: under.x - NERVE.bend, y: under.y }, under),
        curve(under, { x: under.x + NERVE.bend, y: under.y }, { x: end.x - NERVE.bend, y: end.y }, end))),
      cells: cells, idea: inBrain(IDEA.at)
    };
    return _geo;
  }

  /* Where every cell of the retina's close-up sits, from the panel's centre. A bipolar sits level
     with the middle of the cells that feed it, and so does an RGC. */
  function wiring() {
    var pitch = (ZOOM.h / 2 - LAYER.nameY - 2 * LAYER.cells) / RECEPTORS.length;
    function middle(list, of) { return list.reduce(function (sum, i) { return sum + of[i].y; }, 0) / list.length; }
    var receptors = RECEPTORS.map(function (c, i) {
      return { kind: c.kind, at: c.at, x: LAYER.receptor, y: LAYER.nameY + LAYER.cells + (i + 0.5) * pitch };
    });
    var bipolars = BIPOLARS.map(function (from) { return { x: LAYER.bipolar, y: middle(from, receptors), from: from }; });
    var rgcs = RGCS.map(function (from, i) {
      var y = middle(from, bipolars), x = RGC.axonX + i * RGC.axonGap, start = { x: LAYER.rgc - RGC.r, y: y };
      return { x: LAYER.rgc, y: y, from: from,
               axon: track(curve(start, { x: x, y: y }, { x: x, y: y }, { x: x, y: y + RGC.bend }).concat({ x: x, y: ZOOM.h / 2 })) };
    });
    return { receptors: receptors, bipolars: bipolars, rgcs: rgcs };
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function polar(c, rad, deg) {
    var a = deg * Math.PI / 180;
    return { x: c.x + rad * Math.cos(a), y: AXIS.y + rad * Math.sin(a) };
  }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }
  function curve(a, b, c, d) {
    var out = [];
    for (var i = 0; i <= 48; i++) {
      var t = i / 48, s = 1 - t;
      out.push({ x: s * s * s * a.x + 3 * s * s * t * b.x + 3 * s * t * t * c.x + t * t * t * d.x,
                 y: s * s * s * a.y + 3 * s * s * t * b.y + 3 * s * t * t * c.y + t * t * t * d.y });
    }
    return out;
  }
  /* Where the ray from `from` through the lens meets the retina. */
  function onRetina(from, lens) {
    var len = Math.hypot(lens.x - from.x, lens.y - from.y);
    var u = { x: (lens.x - from.x) / len, y: (lens.y - from.y) / len };
    var along = EYE.lens.x * u.x;
    var far = along + Math.sqrt(along * along + EYE.retina * EYE.retina - EYE.lens.x * EYE.lens.x);
    return { x: lens.x + u.x * far, y: lens.y + u.y * far };
  }
  /* A path that can be walked: its length, and the point and direction at a distance along it. */
  function track(pts) {
    var sum = [0];
    for (var i = 1; i < pts.length; i++) sum.push(sum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return {
      pts: pts, sum: sum, length: sum[sum.length - 1],
      at: function (s) {
        var i = 1;
        while (i < pts.length - 1 && s > sum[i]) i++;
        var len = sum[i] - sum[i - 1] || 1, k = (s - sum[i - 1]) / len, a = pts[i - 1], b = pts[i];
        return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), ux: (b.x - a.x) / len, uy: (b.y - a.y) / len };
      }
    };
  }
  /* The height of a spike at `x`, from -1 at its tail to 1 at its front: a rounded peak, and a
     shallow dip behind it. */
  function wave(x) {
    return Math.exp(-Math.pow((x - 0.1) / 0.27, 2)) - 0.28 * Math.exp(-Math.pow((x + 0.48) / 0.22, 2));
  }

  /* The points of a path from distance `a` to distance `b`. */
  function part(line, a, b) {
    return [line.at(a)].concat(line.pts.filter(function (p, i) { return line.sum[i] > a && line.sum[i] < b; }), line.at(b));
  }

  /* A nerve fibre, its line itself bent into a spike at each distance in `spikes`, furthest first. */
  function fibre(fig, line, spikes, size) {
    var end = line.length;
    function rest(from) {
      if (from < end) fig.path(polyline(part(line, from, end)), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    }
    spikes.forEach(function (d) {
      if (d <= 0 || d >= line.length) return;
      var up = line.at(d), pts = [];
      var tail = Math.max(0, d - size.w), front = Math.min(line.length, d + size.w);
      var h = size.h * ease(Math.min(d, line.length - d), 0, size.w);
      for (var i = 0; i <= SPIKE.samples; i++) {
        var s = mix(tail, front, i / SPIKE.samples), p = line.at(s), lift = h * wave((s - d) / size.w);
        pts.push({ x: p.x + up.uy * lift, y: p.y - up.ux * lift });
      }
      rest(front);
      fig.path(polyline(pts), { fill: 'none', stroke: COLOR.spike, width: LINE.signal });
      end = tail;
    });
    rest(0);
  }

  /* What `drawArt` draws in the pear's own units, centred on (x, y) and `h` tall. */
  function pearArt(fig, x, y, h, drawArt) {
    var s = h / ART.box.h;
    fig.nest({ x: x - (ART.box.x + ART.box.w / 2) * s, y: y - (ART.box.y + ART.box.h / 2) * s, scale: s }, drawArt);
  }
  function pear(fig, x, y, h) {
    pearArt(fig, x, y, h, function (f) {
      f.path(ART.body, { fill: COLOR.pear });
      f.path(ART.leaf, { fill: COLOR.leaf });
    });
  }

  function stage(fig, copy, x, t, at) {
    fig.fade(ease(t, at, ACT.fade), function () {
      fig.text(copy.lines, { x: x, y: CAPTION.y, role: 'slideDetail', lineHeight: ROW.line });
    });
  }
  function name(fig, copy, x) {
    fig.text([copy.name], { x: x, y: NAME.y, role: 'slideBody', weight: 700 });
  }

  /* The beam: both its edges run to the lens, cross there, and open out again to the retina. */
  function light(fig, g, t) {
    var k = ease(t, ACT.light.start, ACT.light.cross);
    if (k <= 0) return;
    var lensAt = (g.lens.x - PEAR.x) / (g.spot.x - PEAR.x);
    var near = clamp(k / lensAt), far = clamp((k - lensAt) / (1 - lensAt));
    function reach(from, to, u) { return { x: mix(from.x, to.x, u), y: mix(from.y, to.y, u) }; }
    function band(a, b, a2, b2) {
      fig.path(polyline([a, a2, b2, b]) + ' Z', { fill: COLOR.light, opacity: BEAM.opacity });
      fig.path(polyline([a, a2]) + ' ' + polyline([b, b2]), { fill: 'none', stroke: COLOR.light, width: LINE.detail });
    }
    var top = g.edges[0], bottom = g.edges[1];
    band(top.from, bottom.from, reach(top.from, g.lens, near), reach(bottom.from, g.lens, near));
    if (far > 0) band(g.lens, g.lens, reach(g.lens, top.to, far), reach(g.lens, bottom.to, far));
  }

  /* The eye without its image. */
  function eyeball(fig) {
    var c = EYE.cornea, x = EYE.x, y = AXIS.y, lensX = GEO().lens.x;
    fig.path('M ' + (x - c.x) + ',' + (y - c.y) + ' Q ' + (x - c.x - c.bulge) + ',' + y + ' ' + (x - c.x) + ',' + (y + c.y),
      { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    fig.circle(x, y, EYE.r, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    var from = polar(EYE, EYE.retina, -EYE.retinaSpan), to = polar(EYE, EYE.retina, EYE.retinaSpan);
    fig.path('M ' + r(from.x) + ',' + r(from.y) + ' A ' + EYE.retina + ',' + EYE.retina + ' 0 0 1 ' + r(to.x) + ',' + r(to.y),
      { fill: 'none', stroke: COLOR.spike, width: LINE.signal });
    [-1, 1].forEach(function (side) {
      fig.rule(x - EYE.iris.x, y + side * EYE.iris.from, x - EYE.iris.x, y + side * EYE.iris.to,
        { stroke: COLOR.line, width: LINE.signal });
    });
    var l = EYE.lens;
    fig.path('M ' + lensX + ',' + (y - l.ry) + ' A ' + l.rx + ',' + l.ry + ' 0 0 1 ' + lensX + ',' + (y + l.ry)
      + ' A ' + l.rx + ',' + l.ry + ' 0 0 1 ' + lensX + ',' + (y - l.ry) + ' Z',
      { fill: COLOR.lens, stroke: COLOR.quiet, width: LINE.detail });
  }

  function eye(fig, g, t) {
    var x = EYE.x, y = AXIS.y;
    eyeball(fig);
    fig.fade(ease(t, ACT.light.start + ACT.light.cross, ACT.light.image), function () {
      /* A negative scale turns the pear upside down, as the lens does. */
      fig.nest({ x: x + EYE.image.x, y: y, scale: -g.imageScale }, function (f) { pear(f, 0, 0, PEAR.h); });
    });
  }

  /* How brightly a cell glows, `since` seconds from its peak: it swells, then fades. */
  function glow(since) {
    return ease(since, -ACT.zoom.rise, ACT.zoom.rise) * (1 - ease(since, 0, ACT.zoom.fall));
  }

  /* The close-up of the retina, `since` seconds after it starts to open from `spot` to its place
     centred on `at`: its three layers, their activity, and the RGCs' spikes leaving downwards.
     In the dark, `night` is `{ level, from, hits }`: how dark it has become from 0 to 1, when the
     light began to fail, and when each rod that catches a photon does, by its place in the column.
     The cones fade out. The top RGC (ON) is silent until light reaches its rod, then fires; the
     other (OFF) fires until then, and stops. */
  function closeup(fig, spot, at, since, night) {
    var k = ease(since, 0, ACT.zoom.open);
    if (k <= 0) return;
    var w = mix(2 * SPOT.r, ZOOM.w, k), h = mix(2 * SPOT.r, ZOOM.h, k), rad = mix(SPOT.r, ZOOM.radius, k);
    var x = mix(spot.x, at.x, k) - w / 2, y = mix(spot.y, at.y, k) - h / 2;
    if (x > spot.x) {
      [-1, 1].forEach(function (side) {
        fig.rule(spot.x, spot.y + side * SPOT.r, x, y + h / 2 + side * (h / 2 - rad), { stroke: COLOR.quiet, width: LINE.detail });
      });
    }
    fig.circle(spot.x, spot.y, SPOT.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.rect(x, y, w, h, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline, radius: rad });
    fig.fade(ease(since, ACT.zoom.open, ACT.fade), function () {
      fig.nest(at, function (f) {
        var late = night && { level: night.level, from: night.from - ACT.zoom.first, hits: {} };
        if (late) Object.keys(night.hits).forEach(function (i) { late.hits[i] = night.hits[i] - ACT.zoom.first; });
        layers(f, GEO().cells, since - ACT.zoom.first, late);
      });
    });
  }

  /* The strongest glow among the light catches of the cells in `list`, `after` seconds later. In
     the dark the steady light's catches die away, and each rod in `night.hits` catches once. */
  function activity(cells, list, since, after, night) {
    return Math.max.apply(null, list.map(function (i) {
      var level = 0;
      for (var at = cells.receptors[i].at + after; at - ACT.zoom.rise < since; at += ACT.zoom.every) level = Math.max(level, glow(since - at));
      if (!night) return level;
      level *= 1 - night.level;
      return i in night.hits ? Math.max(level, ease(since - night.hits[i] - after, -ACT.zoom.rise, ACT.zoom.rise)) : level;
    }));
  }

  function layers(fig, cells, since, night) {
    var dark = night ? night.level : 0;
    function glows(list, after) { return activity(cells, list, since, after, night); }
    /* What belongs to the cones: it fades out as the light does. */
    function cone(from, drawIn) {
      if (from.some(function (i) { return cells.receptors[i].kind !== 'cone'; })) drawIn();
      else fig.fade(1 - 0.85 * dark, drawIn);
    }
    var relay = ACT.zoom.relay, back = LAYER.receptor + RECEPTOR.r + RECEPTOR.neck + RECEPTOR.outer;
    var top = LAYER.nameY + LAYER.cells, bottom = ZOOM.h / 2 - LAYER.cells, left = -ZOOM.w / 2;
    var lit = ease(since, -ACT.zoom.first / 2, ACT.zoom.first / 2);
    if (lit > 0 && dark < 1) fig.rect(left, top, (back - left) * lit, bottom - top, { fill: COLOR.light, opacity: BEAM.opacity * (1 - dark) });

    /* A cell's lines or body, with its active look faded in over the idle one. */
    function glowing(level, hue, drawIn) {
      drawIn(COLOR.line, COLOR.body);
      fig.fade(level, function () { drawIn(hue, hue); });
    }
    function link(from, to, level) {
      var mid = (from.x + to.x) / 2;
      glowing(level, COLOR.spike, function (stroke) {
        fig.path('M ' + r(from.x) + ',' + r(from.y) + ' C ' + r(mid) + ',' + r(from.y) + ' ' + r(mid) + ',' + r(to.y) + ' '
          + r(to.x) + ',' + r(to.y), { fill: 'none', stroke: stroke, width: LINE.outline });
      });
    }

    cells.receptors.forEach(function (c, i) {
      var hub = cells.bipolars.filter(function (b) { return b.from.indexOf(i) >= 0; })[0];
      cone([i], function () {
        link({ x: c.x - RECEPTOR.r, y: c.y }, { x: hub.x + BIPOLAR.r, y: hub.y }, glows([i], relay / 2));
        var x = c.x + RECEPTOR.r + RECEPTOR.neck;
        fig.rule(c.x, c.y, x, c.y, { stroke: COLOR.line, width: LINE.outline });
        glowing(glows([i], 0), COLOR.light, function (stroke, fill) {
          var paint = { fill: fill, stroke: COLOR.line, width: LINE.outline };
          if (c.kind === 'rod') fig.rect(x, c.y - RECEPTOR.rod / 2, RECEPTOR.outer, RECEPTOR.rod, Object.assign({ radius: 1 }, paint));
          else fig.path('M ' + r(x) + ',' + r(c.y - RECEPTOR.cone / 2) + ' L ' + r(back) + ',' + r(c.y - 0.6) + ' L ' + r(back) + ',' + r(c.y + 0.6)
            + ' L ' + r(x) + ',' + r(c.y + RECEPTOR.cone / 2) + ' Z', paint);
        });
        fig.circle(c.x, c.y, RECEPTOR.r, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
      });
    });
    cells.rgcs.forEach(function (c, n) {
      var feeds = [], spikes = [];
      function send(at) { if (at < since) spikes.push((since - at) / ACT.zoom.fibre * c.axon.length); }
      c.from.forEach(function (i) {
        var b = cells.bipolars[i];
        cone(b.from, function () {
          link({ x: b.x - BIPOLAR.r, y: b.y }, { x: c.x + RGC.r, y: c.y }, glows(b.from, relay * 1.5));
          glowing(glows(b.from, relay), COLOR.spike, function (stroke, fill) {
            fig.circle(b.x, b.y, BIPOLAR.r, { fill: fill, stroke: COLOR.line, width: LINE.outline });
          });
        });
        feeds = feeds.concat(b.from);
      });
      feeds.forEach(function (i) {
        for (var at = cells.receptors[i].at + 2 * relay; at < since; at += ACT.zoom.every) {
          if (!night || at < night.from) send(at);
        }
      });
      var level = glows(feeds, 2 * relay);
      if (night) {
        var photon = Math.min.apply(null, feeds.filter(function (i) { return i in night.hits; })
          .map(function (i) { return night.hits[i]; })) + 2 * relay;
        var on = n === 0, first = on ? photon : night.from, last = on ? since : Math.min(since, photon);
        for (var at = first; at < last; at += ACT.zoom.steady) send(at);
        level = on ? ease(since, photon, ACT.zoom.rise) : night.level * (1 - ease(since, photon, ACT.zoom.rise));
      }
      fibre(fig, c.axon, spikes.sort(function (a, b) { return b - a; }), SPIKE.fibre);
      glowing(level, COLOR.spike, function (stroke, fill) {
        fig.circle(c.x, c.y, RGC.r, { fill: fill, stroke: COLOR.line, width: LINE.outline });
      });
    });
    Object.keys(COPY.layers).forEach(function (key) {
      var x = key === 'receptor' ? (LAYER.receptor - RECEPTOR.r + back) / 2 : LAYER[key];
      fig.text([COPY.layers[key]], { x: x, y: LAYER.nameY, role: 'slideDetail' });
    });
  }

  /* The brain, with a wave of activity running out from the visual cortex: strongest at its front,
     settling behind it. The fill is a gradient in the units of the brain's art. */
  function brain(fig, g, t) {
    var place = { x: g.brain.x, y: g.brain.y, scale: BRAIN.scale }, since = t - T.see;
    if (since <= 0) { fig.nestModule(B.tinted([], BRAIN.scale), place); return; }
    var front = CORTEX.reach * ease(since, 0, ACT.see.spread), edge = Math.min(CORTEX.edge, front), rad = Math.max(1, front + edge);
    var id = 'seeing-wave-' + waves++;
    function stop(at, color) {
      return '<stop offset="' + Math.round(clamp(at) * 1e4) / 1e4 + '" style="stop-color:' + color + '"/>';
    }
    fig.raw('<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + CORTEX.from.cx + '" cy="' + CORTEX.from.cy
      + '" r="' + r(rad) + '">' + stop((front - CORTEX.tail) / rad, COLOR.settled) + stop(front / rad, COLOR.spike)
      + stop(1, COLOR.body) + '</radialGradient>');
    var fill = 'url(#' + id + ')';
    fig.nestModule(B.tinted([fill, fill, fill, fill], BRAIN.scale), place);
  }
  var waves = 0;

  function nerve(fig, g, t) {
    var spikes = [], speed = g.nerve.length / ACT.nerve.travel;
    for (var i = 0, at = T.nerve; at < t; at += SPIKE_GAPS[i++ % SPIKE_GAPS.length]) spikes.push((t - at) * speed);
    fibre(fig, g.nerve, spikes, SPIKE.nerve);
  }

  /* The pear as the brain pictures it: its shape is drawn, then its colour fills in. */
  function idea(fig, g, t) {
    var since = t - T.see, drawn = ease(since, ACT.see.shape, ACT.see.draw);
    if (drawn <= 0) return;
    fig.fade(ease(since, ACT.see.colour, ACT.see.tint), function () { pear(fig, g.idea.x, g.idea.y, IDEA.h); });
    pearArt(fig, g.idea.x, g.idea.y, IDEA.h, function (f) {
      [ART.body, ART.leaf].forEach(function (d) {
        f.raw('<path d="' + d + '" pathLength="1" style="fill:none;stroke:' + COLOR.line + ';stroke-width:calc('
          + LINE.signal + ' / ' + r(IDEA.h / ART.box.h) + ')' + (drawn < 1 ? ';stroke-dasharray:' + r(drawn) + ' 1' : '') + '"/>');
      });
    });
  }

  function draw(fig, step) {
    var g = GEO(), t = PLAY.at(step).t;
    name(fig, COPY.pear, PEAR.x);
    name(fig, COPY.eye, EYE.x);
    name(fig, COPY.brain, BRAIN.x);
    fig.fade(ease(t, T.zoom, ACT.fade), function () { name(fig, COPY.retina, ZOOM.x); });

    eye(fig, g, t);
    light(fig, g, t);
    pear(fig, PEAR.x, AXIS.y, PEAR.h);
    closeup(fig, g.spot, ZOOM, t - T.zoom);
    brain(fig, g, t);
    nerve(fig, g, t);
    idea(fig, g, t);

    stage(fig, COPY.pear, PEAR.x, t, ACT.light.start);
    stage(fig, COPY.eye, EYE.x, t, ACT.light.start + ACT.light.cross);
    stage(fig, COPY.retina, ZOOM.x, t, T.zoom + ACT.zoom.open);
    stage(fig, COPY.brain, BRAIN.x, t, T.see);
  }

  /* Figure · 20.8 × 6.4 cm · played, 3 presses · light from a pear becomes spikes, then an image in the brain */
  window.SeeingFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Seeing a Pear', name: 'seeing', className: 'seeing-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    pear: pear, eyeball: eyeball, track: track, fibre: fibre, closeup: closeup, name: name,
    /* Where its parts stand, for a figure that continues from this one: `lens` is how far the lens
       sits in front of the eye's middle, `nerve` where the close-up's nerve leaves its lower edge,
       from its centre. */
    layout: { axis: AXIS.y, pear: PEAR, nerveY: NERVE.y,
              eye: { x: EYE.x, lens: EYE.lens.x, retina: EYE.retina },
              zoom: { x: ZOOM.x, y: ZOOM.y, w: ZOOM.w, h: ZOOM.h, nerve: RGC.axonX + RGC.axonGap / 2 } },
    draw: draw
  };
})();
