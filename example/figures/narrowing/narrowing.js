/* Narrowing — figure module.
   Section 2 of the neuroscience deck, drawn as one
   scene with four fixed places: the view, the eye, its retina and what comes out. Three figures
   play it, each opening where the one before ended and taking something away.
   Seeing: light from a tree lands upside down on the retina, a close-up shows the retina's
   layers, and the spikes reach the brain. The close-up lays the image's colour over its rods and
   cones, to show that they are what it lands on. The optic nerve is a bundle with a lane for each
   patch of the view, to show how little of it the close-up is. Every lane carries spikes until a patch is
   picked, and only that patch's lane after: a drawn path from the close-up into the
   nerve reads as a separate channel. In the close-up each group of rods and cones in turn lights up, and the signal runs
   through the bipolars to its RGCs, which send the spikes. Patch: the tree moves and its image moves over the
   retina, which is why every part of the retina should treat light alike and one patch can stand
   for all. The view, the retina and the nerve split into the same patches, one is picked and
   lit in all three, its patch of retina opens into the close-up, and the nerve splits into the several tens of channels
   that report on it, one per type of RGC. Night: the tree goes dark, all but a few channels go,
   and a light steps on in the picked patch: the ON channels start firing and the OFF ones stop.
   The eye is a schematic one: every ray is a straight line through the centre of the lens.
   By day the cones drive two cone bipolars, ON and OFF. In the dark only the rod pathway is left:
   rods, rod bipolar, AII amacrine cell, which passes the signal to the ON cone bipolar's axon
   (through a gap junction) and silences the OFF one's. That way is drawn only as the dark falls,
   so that daylight shows the cones' alone.
   Target, in section 3, enlarges the night's close-up and sends its ON and OFF axons to the brain:
   the rods' way splits at the AII, and a defect in its link to the ON side weakens that branch alone.
   Simplified: the retina's horizontal cells, its other amacrine cells and the relay in the
   thalamus are left out, rods stay quiet by day, the two channels stand for "a few", and the
   spikes are illustrative, not recordings. Light keeps one hue and the cells' activity another, and
   the tree takes the hue of experience only where the brain pictures it.
   The tree is Microsoft's Fluent emoji (MIT licence), recoloured. The brain is the shared
   `BrainFigure` (figures/brain/), which must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, B = window.BrainFigure;
  var ease = window.Figure.ease, mix = window.Figure.mix;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: 180 };

  /* 3 · Type */
  var ROW = { line: window.Config.figure.type.slideDetail.size * 1.3 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                light: 'var(--graphic-tertiary)', spike: 'var(--graphic-primary)', settled: 'var(--graphic-primary-tint)',
                lens: 'var(--graphic-neutral)', retina: 'var(--text-soft)', patch: 'var(--graphic-neutral)',
                crown: 'var(--edges)', trunk: 'var(--text-soft)', pictured: 'var(--graphic-secondary)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)', signal: 'var(--line-width-very-strong)' };

  /* 5 · Layout: the four places, then their parts */
  var AXIS = { y: 78 };
  var NAME = { y: 12 };
  var CAPTION = { y: 166 };
  /* `travel` is how far the tree moves up and down in the view. */
  var VIEW = { x: 42, w: 76, h: 120, tree: 52, travel: 32, patches: 5, picked: 2, lit: 0.75 };
  var EYE = { x: 152, r: 34, retina: 31, retinaSpan: 62, nerveAt: 40,
              cornea: { x: 29, y: 17, bulge: 18 }, iris: { x: 26, from: 7, to: 19 },
              lens: { x: 20, rx: 4.5, ry: 10 }, image: { gap: 3 },
              /* The patches' regions of the retina, from the eye's centre. */
              region: { in: 23, out: 31 } };
  var SPOT = { r: 5 };
  var ZOOM = { x: 302, y: 78, w: 136, h: 104, radius: 8 };
  var OUT = { x: 500 };
  /* The retina's layers, from the panel's centre: x runs deeper into the eye's wall. */
  var LAYER = { nameY: -43, rgc: -32,aii: -11, bipolar: 4, receptor: 27, cells: 7,
                bipolarName: -2 };
  /* `lean` is how far each RGC sits below its cone bipolar, whose axon runs level to `fork` and
     splits there. The AII reaches that axon at `junction`, and stops `bar.gap` short where it
     silences it. */
  var RGC = { r: 5, axonX: -64, axonGap: 4.4, bend: 9, fork: -17, lean: [-1, 11, -11, 1, 0, 0] };
  var AII = { junction: -15.5, bar: { gap: 2.5, half: 3 } };
  /* A cone bipolar sits level with its cone; those shown by day only, at `dayY`. */
  var BIPOLAR = { r: 3.4, dayY: [-3.5, 12.5] };
  var RECEPTOR = { r: 2.7, neck: 5, outer: 17, rod: 3.6, cone: 6.6 };
  var BRAIN = { scale: 2.9 };
  /* The optic nerve: a sheath `half` thick on each side of its middle, holding `strands`. The
     close-up's axons run in it at `own`, and branch off to the channels before `branch`. */
  var NERVE = { y: 147, down: 60, up: 384, bend: 26, under: { cx: 500, cy: 520 }, end: { cx: 880, cy: 400 },
                /* One lane for each patch of the view, with a strand down its middle; the close-up's
                   axons all run on the middle lane's. */
                half: 12, own: [0, 0, 0, 0],
                /* How strongly the picked patch's region shows. */
                lit: 0.55,
                branch: 16, stop: 548, label: 173,
                /* The fibres of other patches: points between one spike and the next. */
                gap: 230,
                /* Where no brain is drawn it runs on as it is; before the brain it narrows, over
                   `narrow` to the share `taper` of its width. */
                taper: 0.35, narrow: 70 };
  var CORTEX = { from: { cx: 900, cy: 400 }, reach: 1300, edge: 200, tail: 420 };
  var IDEA = { at: { cx: 445, cy: 245 }, h: 44 };
  /* A column of RGCs and their axons, fed by the nerve through the bar at their left. */
  var CHANNELS = { x: 460, y: 27, row: 8.8, rows: 12, soma: 3, axon: 60, bus: 6, label: 5 };
  /* The image of the tree, or of the light step, on the close-up's rods and cones. */
  var SHEET = { from: 4, past: 6, opacity: 0.6 };
  /* The light over time, under the view. */
  var TRACE = { low: 158, high: 146, label: 174 };
  var BEAM = { opacity: 0.28 };
  /* `speed` is in channel lengths a second, `pace` in points a second along the nerve. */
  var SPIKE = { strand: { w: 5, h: 2.5 }, fibre: { w: 6, h: 5 }, channel: { w: 4, h: 3.5 }, samples: 28,
                speed: 0.45, pace: 200 };
  /* In the dark: how black the view gets, how much of a gone channel's look goes, the channels
     that stay, when the light reaches the retina (seconds into the second press), how long it
     takes to get there, and the rods that catch it. */
  var NIGHT = { dim: 0.88, silent: 0.85, speed: 40,
                arrive: 0.9, travel: 0.7, rods: [1, 3] };

  /* The close-up enlarged, its two axons on their way to the brain, and the mark on the branch to
     weaken, which is placed in the close-up's own units. */
  var TARGET = { panel: { x: 170, y: 84, scale: 1.2 }, lines: { off: 155, on: 165 }, bend: 8,
                 label: { x: 330, off: 151, on: 177 }, cell: { x: -36, below: 13 },
                 mark: { y: -7, r: 5, tick: 2, text: 5, row: 9 }, ask: 40,
                 /* The moment shown, in seconds after the light: the signal is on its way from the AII. */
                 since: 23.75, weak: 0.25, sparse: 3 };

  /* 6 · Content */
  var ACT = {
    fade: 0.5,
    light: { start: 0.2, cross: 1.8, image: 0.7, end: 3.2 },
    zoom: { open: 0.9, first: 1.3, fibre: 1.2, rise: 0.2, fall: 0.6, steady: 0.35 },
    /* A wave through the close-up, in seconds: one group of rods and cones every half `cycle`, a
       `hop` from each layer to the next, `run` of it spent on the link between them, and two
       spikes `twin` apart. */
    /* By day each RGC fires its own `lag` after the signal reaches it. */
    signal: { cycle: 2.2, hop: 0.75, lead: 0.15, run: 0.55, trail: 0.4, twin: 0.25,
              lag: [0, 0.55, 0.2, 0.75, 0.9, 0.4] },
    nerve: { travel: 2.4, end: 6.4 },
    /* How long one slide's figure takes to clear what the next no longer shows. */
    leave: 0.8,
    see: { spread: 3.6, shape: 1.7, draw: 1.3, colour: 2.7, tint: 1.1, end: 4.6 },
    /* The tree goes back to the middle, the view splits, and light runs from the picked patch. */
    pick: { back: 0.6, split: { start: 0.7, dur: 0.4 }, start: 1.2, dur: 0.9 },
    channels: { start: 0.5, every: 0.08 }
  };
  /* The wiring: the rods and cones, which of them feed each bipolar, and the bipolar of each RGC.
     The first `NIGHT_BIPOLARS` (ON cone, rod, OFF cone) are still there in the dark; the rest, a
     further ON and OFF that rods contact directly too, show by day only, as do all RGCs but
     `NIGHT_RGCS`, one ON and one OFF. A cone bipolar's first entry is its cone. The rod bipolar reaches no RGC itself: the AII passes its
     signal on to the cone bipolars' axons. */
  var RECEPTORS = ['cone', 'rod', 'rod', 'rod', 'rod', 'cone'];
  var BIPOLARS = [[0], [1, 2, 3, 4], [5], [0, 1, 2], [5, 3, 4]];
  var NIGHT_BIPOLARS = 3, ROD_BIPOLAR = 1;
  var RGCS = [0, 0, 2, 2, 3, 4];
  var NIGHT_RGCS = [0, 2];
  var ART = {
    box: { x: 5, y: 2, w: 23, h: 28 },
    trunk: 'M18 24.48H14V30.02H18Z',
    crown: 'M25.9 15.2C26.28 14.44 26.5 13.58 26.5 12.67C26.5 9.76 24.31 7.37 21.5 7.04V7C21.5 4.24 19.26 2 16.5 2C13.74 2 11.5 4.24 11.5 7V7.04C8.68 7.37 6.5 9.76 6.5 12.67C6.5 13.58 6.72 14.44 7.1 15.2C5.84 16.14 5 17.63 5 19.32C5 22.16 7.32 24.48 10.16 24.48H22.84C25.68 24.48 28 22.16 28 19.32C28 17.63 27.16 16.14 25.9 15.2Z'
  };
  var COPY = {
    tree:   { name: 'A Tree', lines: [[{ t: 'Light', cls: 'fig-accent-tertiary' }, { t: ' bounces off it' }]] },
    eye:    { name: 'Eye', lines: ['The eye focuses an image', 'on the retina, upside down'] },
    retina: { name: 'Retina', lines: [[{ t: 'Rods and cones catch the ' }, { t: 'light', cls: 'fig-accent-tertiary' }, { t: ';' }],
                                      [{ t: 'ganglion cells (RGCs) send ' }, { t: 'spikes', cls: 'fig-accent-primary' }]] },
    brain:  { name: 'Brain', lines: ['Activity spreads from the visual cortex', 'until the brain pictures the tree'] },
    layers: { rgc: 'RGCs', bipolar: 'Bipolars', receptor: 'Rods, cones' },
    nerve: 'Your optic nerve: about a million fibres',
    channels: 'Tens of Channels', few: 'A Few Channels', dark: 'In the Dark', on: 'ON', off: 'OFF', step: 'Light step',
    weaken: ['Weaken', 'this link'], ask: '?',
    /* What some channels report, by their place; the ON and OFF ones are what the dark leaves. */
    named: { 1: 'Colour', 3: 'ON', 6: 'Moving', 8: 'OFF', 11: 'Looming' },
    ariaLabel: {
      seeing: 'Light from a tree enters an eye and forms an upside-down image on its retina. A close-up '
        + 'shows the retina\'s rods and cones, bipolar cells and ganglion cells, which send spikes down '
        + 'the optic nerve. Activity spreads through the brain, and ends in an image of the tree.',
      patch: 'The tree moves up in the view and its image on the retina moves down, then the other '
        + 'way round: where a thing is decides which part of the retina sees it. The view is then '
        + 'split into patches and the middle one is picked out, with its own patch of the retina. A '
        + 'close-up of that patch opens, the tree\'s image on its rods and cones. Its axons are a few '
        + 'among the million in the optic nerve, and split off into several tens of channels, one for each '
        + 'type of ganglion cell, each sending its own spikes: among them ON, OFF, colour, moving and looming.',
      night: 'The view goes dark, the tree is gone and the cones drop out, leaving the rods\' way: rod '
        + 'bipolar, AII amacrine cell, and from there onto the ganglion cells. Only a few channels stay: '
        + 'the ON channels silent, the OFF channels firing. A light then steps on in one patch of the '
        + 'view: the ON channels start sending spikes and the OFF channels stop. The colour, moving and '
        + 'looming channels are gone.',
      target: 'The close-up of the retina in the dark, enlarged. The rods\' signal runs through the rod '
        + 'bipolar to the AII amacrine cell and splits into an ON and an OFF branch, whose ganglion cells '
        + 'both reach the brain. The link from the AII to the ON branch is then marked and weakened: the '
        + 'ON cell sends fewer spikes, and the OFF branch is left as it was.',
      all: 'Four stages of one scene: seeing a tree, looking at one patch of it, a light stepping on '
        + 'in that patch in the dark, and one branch of the retina\'s circuit weakened.'
    }
  };

  /* 7 · Steps */
  var BEATS = {
    seeing: [{}, { dur: ACT.light.end }, { dur: ACT.nerve.end }, { dur: ACT.see.end }],
    /* `at` is the tree's height, from 1 at the top to -1 at the bottom, and `move` how long it
       takes to get there when that is not the whole beat. */
    patch:  [{ at: 0 }, { at: 1, dur: 1.8 }, { at: -1, dur: 2.6 }, { at: 0, dur: 3, move: ACT.pick.back },
             { at: 0, dur: 2.2 }, { at: 0, dur: 3.6 }],
    night:  [{}, { dur: 2.6 }, { dur: 7 }]
  };
  var PLAY = { seeing: window.Figure.beats(BEATS.seeing), patch: window.Figure.beats(BEATS.patch),
               night: window.Figure.beats(BEATS.night) };
  var TARGET_STEP = [{ weak: false }, { weak: true }];

  /* 8 · Derived */
  /* The brain lights when the first spikes reach it. */
  var T = { zoom: ACT.light.end, see: ACT.light.end + ACT.nerve.end };
  /* From light on a cone, or on a rod, to spikes from the RGC: the rod's way has the AII in it. */
  var SIGNAL = 2 * ACT.signal.hop, ROD_SIGNAL = 3 * ACT.signal.hop;
  /* When the patch figure's view splits, its close-up opens and its channels grow, and how long
     the close-up has been open when it ends. */
  T.split = BEATS.patch[1].dur + BEATS.patch[2].dur;
  T.open = T.split + BEATS.patch[3].dur;
  T.channels = T.open + BEATS.patch[4].dur;
  T.held = BEATS.patch[4].dur + BEATS.patch[5].dur;
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var lens = { x: EYE.x - EYE.lens.x, y: AXIS.y };
    var view = { left: VIEW.x - VIEW.w / 2, top: AXIS.y - VIEW.h / 2, patch: VIEW.h / VIEW.patches };
    var exit = polar(EYE.r, EYE.nerveAt), under = inBrain(NERVE.under), end = inBrain(NERVE.end);
    var down = { x: exit.x + NERVE.down, y: NERVE.y }, up = { x: NERVE.up, y: NERVE.y };
    var leaves = curve(exit, polar(EYE.r + NERVE.bend, EYE.nerveAt), { x: down.x - NERVE.bend, y: down.y }, down);
    _geo = {
      lens: lens, view: view, brain: brainAt(),
      spot: { x: EYE.x + EYE.retina, y: AXIS.y },
      /* `nerve` runs into the brain; `cable` is the same nerve where no brain is drawn. */
      nerve: track(leaves.concat(
        curve(up, { x: up.x + NERVE.bend, y: up.y }, { x: under.x - NERVE.bend, y: under.y }, under),
        curve(under, { x: under.x + NERVE.bend, y: under.y }, { x: end.x - NERVE.bend, y: end.y }, end).slice(1))),
      cable: track(leaves.concat({ x: NERVE.stop, y: NERVE.y })),
      cells: wiring(), idea: inBrain(IDEA.at)
    };
    var bar = CHANNELS.x - CHANNELS.bus, cable = _geo.cable;
    _geo.reach = cable.sum[cable.sum.length - 2] + bar - down.x;
    return _geo;
  }

  function brainAt() {
    return { x: OUT.x - B.width * BRAIN.scale / 2, y: AXIS.y - B.height * BRAIN.scale / 2 };
  }
  /* A point of the brain's art, on the page. */
  function inBrain(p) {
    var at = brainAt(), q = B.at(p);
    return { x: at.x + q.x * BRAIN.scale, y: at.y + q.y * BRAIN.scale };
  }

  /* Where every cell of the retina's close-up sits, from the panel's centre. A bipolar sits level
     with the middle of the cells that feed it, and so does an RGC. */
  function wiring() {
    var pitch = (ZOOM.h / 2 - LAYER.nameY - 2 * LAYER.cells) / RECEPTORS.length;
    function middle(list, of) { return list.reduce(function (sum, i) { return sum + of[i].y; }, 0) / list.length; }
    var receptors = RECEPTORS.map(function (c, i) {
      return { kind: c, x: LAYER.receptor, y: LAYER.nameY + LAYER.cells + (i + 0.5) * pitch };
    });
    var bipolars = BIPOLARS.map(function (from, i) {
      var day = i >= NIGHT_BIPOLARS;
      return { x: LAYER.bipolar, y: day ? BIPOLAR.dayY[i - NIGHT_BIPOLARS] : middle(from, receptors), from: from, day: day };
    });
    var ys = RGCS.map(function (b, i) { return bipolars[b].y + RGC.lean[i]; });
    var rgcs = RGCS.map(function (b, i) {
      /* Axons stand in the order of their cells, top to bottom, so that none cross. */
      var y = ys[i], rank = ys.filter(function (other) { return other < y; }).length;
      var x = RGC.axonX + rank * RGC.axonGap, start = { x: LAYER.rgc - RGC.r, y: y };
      return { x: LAYER.rgc, y: y, bipolar: b, day: NIGHT_RGCS.indexOf(i) < 0,
               axon: track(curve(start, { x: x, y: y }, { x: x, y: y }, { x: x, y: y + RGC.bend })
                 .concat({ x: x, y: ZOOM.h / 2 })) };
    });
    var aii = { x: LAYER.aii, y: bipolars[ROD_BIPOLAR].y };
    return { receptors: receptors, bipolars: bipolars, rgcs: rgcs, aii: aii };
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function polar(rad, deg) {
    var a = deg * Math.PI / 180;
    return { x: EYE.x + rad * Math.cos(a), y: AXIS.y + rad * Math.sin(a) };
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
  function fibre(fig, line, spikes, size, quiet) {
    var end = line.length;
    function rest(from) {
      if (from < end) fig.path(polyline(part(line, from, end)),
        { fill: 'none', stroke: quiet ? COLOR.quiet : COLOR.line, width: quiet ? LINE.detail : LINE.outline });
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

  /* What `drawArt` draws in the tree's own units, centred on (x, y) and `h` tall. */
  function treeArt(fig, x, y, h, drawArt) {
    var s = h / ART.box.h;
    fig.nest({ x: x - (ART.box.x + ART.box.w / 2) * s, y: y - (ART.box.y + ART.box.h / 2) * s, scale: s }, drawArt);
  }
  function tree(fig, x, y, h, crown, trunk) {
    treeArt(fig, x, y, h, function (f) {
      f.path(ART.trunk, { fill: trunk || COLOR.trunk });
      f.path(ART.crown, { fill: crown || COLOR.crown });
    });
  }

  /* Where light from `p` lands: on along the line through the lens, to the retina. */
  function project(p) {
    var lens = GEO().lens, len = Math.hypot(lens.x - p.x, lens.y - p.y);
    var ux = (lens.x - p.x) / len, uy = (lens.y - p.y) / len, along = EYE.lens.x * ux;
    var far = along + Math.sqrt(along * along + EYE.retina * EYE.retina - EYE.lens.x * EYE.lens.x);
    return { x: lens.x + ux * far, y: lens.y + uy * far };
  }

  /* The beam from the view's points at heights `ys`, crossing in the lens, `k` of the way to the
     retina. */
  function beam(fig, ys, k) {
    if (k <= 0) return;
    var lens = GEO().lens;
    var ends = ys.map(function (y) { return { x: VIEW.x, y: y }; }), hits = ends.map(project);
    var lensAt = (lens.x - VIEW.x) / (hits[0].x - VIEW.x);
    var sides = ends.map(function (from, i) {
      if (k <= lensAt) return [from, mix(from, lens, k / lensAt)];
      return [from, lens, mix(lens, hits[i], (k - lensAt) / (1 - lensAt))];
    });
    fig.path(polyline(sides[0].concat(sides[1].slice().reverse())) + ' Z', { fill: COLOR.light, opacity: BEAM.opacity });
    sides.forEach(function (pts) { fig.path(polyline(pts), { fill: 'none', stroke: COLOR.light, width: LINE.detail }); });
  }
  /* The tree's middle and its two ends, at height `at`. */
  function treeY(at) { return AXIS.y - at * VIEW.travel; }
  function treeEnds(at) { return [treeY(at) - VIEW.tree / 2, treeY(at) + VIEW.tree / 2]; }
  function patchTop(i) { return GEO().view.top + i * GEO().view.patch; }
  function patchEnds() { return [patchTop(VIEW.picked), patchTop(VIEW.picked + 1)]; }

  /* The view: a panel holding the tree at height `at`. `split` cuts it into patches, `dark` blacks
     it out and the tree with it, and `lit` is the light that steps on in the picked patch, all
     three from 0 to 1. */
  function view(fig, at, split, dark, lit) {
    var v = GEO().view;
    fig.fade(1 - dark, function () { tree(fig, VIEW.x, treeY(at), VIEW.tree); });
    if (dark > 0) fig.rect(v.left, v.top, VIEW.w, VIEW.h, { fill: COLOR.line, opacity: NIGHT.dim * dark });
    if (lit > 0) fig.rect(v.left, patchTop(VIEW.picked), VIEW.w, v.patch, { fill: COLOR.light, opacity: VIEW.lit * lit });
    fig.rect(v.left, v.top, VIEW.w, VIEW.h, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.fade(split, function () {
      for (var i = 1; i < VIEW.patches; i++) {
        fig.rule(v.left, patchTop(i), v.left + VIEW.w, patchTop(i), { stroke: COLOR.quiet, width: LINE.detail });
      }
      fig.rect(v.left, patchTop(VIEW.picked), VIEW.w, v.patch, { fill: 'none', stroke: COLOR.light, width: LINE.signal });
    });
  }

  /* Where on the retina the view's height `y` lands, in degrees from the eye's centre. */
  function lands(y) {
    var hit = project({ x: VIEW.x, y: y });
    return Math.atan2(hit.y - AXIS.y, hit.x - EYE.x) * 180 / Math.PI;
  }
  /* The points of the retina's arc of radius `rad` from angle `a` to angle `b`. */
  function arc(rad, a, b) {
    var pts = [];
    for (var i = 0; i <= 8; i++) pts.push(polar(rad, mix(a, b, i / 8)));
    return pts;
  }
  /* The retina split as the view is, one region for each patch. */
  function regions(fig) {
    var paint = { fill: 'none', stroke: COLOR.line, width: LINE.detail }, region = EYE.region;
    for (var i = 0; i < VIEW.patches; i++) {
      var a = lands(patchTop(i)), b = lands(patchTop(i + 1));
      fig.path(polyline(arc(region.out, a, b).concat(arc(region.in, b, a))) + ' Z', paint);
    }
  }

  /* The eye without its image. */
  function eyeball(fig) {
    var c = EYE.cornea, x = EYE.x, y = AXIS.y, lensX = GEO().lens.x;
    fig.path('M ' + (x - c.x) + ',' + (y - c.y) + ' Q ' + (x - c.x - c.bulge) + ',' + y + ' ' + (x - c.x) + ',' + (y + c.y),
      { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    fig.circle(x, y, EYE.r, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    var from = polar(EYE.retina, -EYE.retinaSpan), to = polar(EYE.retina, EYE.retinaSpan);
    fig.path('M ' + r(from.x) + ',' + r(from.y) + ' A ' + EYE.retina + ',' + EYE.retina + ' 0 0 1 ' + r(to.x) + ',' + r(to.y),
      { fill: 'none', stroke: COLOR.retina, width: LINE.signal });
    [-1, 1].forEach(function (side) {
      fig.rule(x - EYE.iris.x, y + side * EYE.iris.from, x - EYE.iris.x, y + side * EYE.iris.to,
        { stroke: COLOR.line, width: LINE.signal });
    });
    var l = EYE.lens;
    fig.path('M ' + lensX + ',' + (y - l.ry) + ' A ' + l.rx + ',' + l.ry + ' 0 0 1 ' + lensX + ',' + (y + l.ry)
      + ' A ' + l.rx + ',' + l.ry + ' 0 0 1 ' + lensX + ',' + (y - l.ry) + ' Z',
      { fill: COLOR.lens, stroke: COLOR.quiet, width: LINE.detail });
  }

  /* The upside-down tree on the retina: a negative scale turns it over, as the lens does. */
  function image(fig, at) {
    var hits = treeEnds(at).map(function (y) { return project({ x: VIEW.x, y: y }); });
    var scale = Math.hypot(hits[0].x - hits[1].x, hits[0].y - hits[1].y) / VIEW.tree;
    var inward = VIEW.tree * ART.box.w / ART.box.h * scale / 2 + EYE.image.gap;
    fig.nest({ x: (hits[0].x + hits[1].x) / 2 - inward, y: (hits[0].y + hits[1].y) / 2, scale: -scale },
      function (f) { tree(f, 0, 0, VIEW.tree, COLOR.light, COLOR.light); });
  }

  /* How brightly a cell glows, `since` seconds from its peak: it swells, then fades. */
  function glow(since) {
    return ease(since, -ACT.zoom.rise, ACT.zoom.rise) * (1 - ease(since, 0, ACT.zoom.fall));
  }

  /* The close-up of the retina, `since` seconds after it starts to open from the retina's middle.
     In the dark, `night` is `{ level, from, hits }`: how dark it has become from 0 to 1, when the
     light began to fail, and when each rod that catches a photon does, by its place in the column.
     The cones fade out. The top RGC (ON) is silent until light reaches its rod, then fires; the
     other (OFF) fires until then, and stops. */
  function closeup(fig, since, night) {
    var k = ease(since, 0, ACT.zoom.open);
    if (k <= 0) return;
    var spot = GEO().spot;
    var w = mix(2 * SPOT.r, ZOOM.w, k), h = mix(2 * SPOT.r, ZOOM.h, k), rad = mix(SPOT.r, ZOOM.radius, k);
    var x = mix(spot.x, ZOOM.x, k) - w / 2, y = mix(spot.y, ZOOM.y, k) - h / 2;
    if (x > spot.x) {
      [-1, 1].forEach(function (side) {
        fig.rule(spot.x, spot.y + side * SPOT.r, x, y + h / 2 + side * (h / 2 - rad), { stroke: COLOR.quiet, width: LINE.detail });
      });
    }
    fig.circle(spot.x, spot.y, SPOT.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.rect(x, y, w, h, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline, radius: rad });
    var grown = Math.min(w / ZOOM.w, h / ZOOM.h);
    fig.fade(k, function () {
      fig.nest({ x: x + w / 2, y: y + h / 2, scale: grown },
        function (f) { layers(f, GEO().cells, since - ACT.zoom.first, late(night)); });
    });
  }

  /* `night` in the close-up's own time, which starts once it has opened. */
  function late(night) {
    if (!night) return night;
    var hits = {};
    Object.keys(night.hits).forEach(function (i) { hits[i] = night.hits[i] - ACT.zoom.first; });
    return { level: night.level, from: night.from - ACT.zoom.first, hits: hits };
  }
  /* When rod or cone `i` has caught light by `since`. In daylight the cones do, the ON and OFF one
     in turn; the rods, saturated then, stay quiet until one in `night.hits` is hit, and over again
     from then. */
  function catches(cells, i, since, night) {
    var cycle = ACT.signal.cycle, out = [], at;
    if (cells.receptors[i].kind === 'cone') {
      var turn = i === cells.bipolars[cells.rgcs[0].bipolar].from[0] ? 0 : cycle / 2;
      for (at = turn; at - ACT.zoom.rise < since; at += cycle) if (!night || at < night.from) out.push(at);
    } else if (night && i in night.hits) {
      for (at = night.hits[i]; at - ACT.zoom.rise < since; at += cycle) out.push(at);
    }
    return out;
  }
  /* An RGC is ON or OFF as the cone bipolar that feeds it is; the ON ones are fed by the top cone. */
  function isOn(cells, n) { return cells.bipolars[cells.rgcs[n].bipolar].from[0] === 0; }
  /* When RGC `n` has sent its spikes by `since`. In the dark an ON one is silent until the signal
     from the rods arrives, then fires, more sparsely if `night.weak`; an OFF one fires until then,
     and stops. */
  function fires(cells, n, since, night) {
    var out = [], S = ACT.signal, at;
    for (at = (isOn(cells, n) ? 0 : S.cycle / 2) + SIGNAL + S.lag[n]; at < Math.min(since, night ? night.from : since); at += S.cycle) {
      [at, at + S.twin].forEach(function (s) { if (s < since) out.push(s); });
    }
    if (night) {
      var photon = firstHit(night) + ROD_SIGNAL;
      var on = isOn(cells, n), first = on ? photon : night.from, last = on ? since : Math.min(since, photon);
      var every = ACT.zoom.steady * (on && night.weak ? TARGET.sparse : 1);
      for (at = first; at < last; at += every) out.push(at);
    }
    return out;
  }

  function firstHit(night) {
    return Math.min.apply(null, Object.keys(night.hits).map(function (i) { return night.hits[i]; }));
  }

  function layers(fig, cells, since, night) {
    var dark = night ? night.level : 0;
    function all(list) {
      return list.reduce(function (out, i) { return out.concat(catches(cells, i, since, night)); }, []);
    }
    function glows(list, after) {
      return all(list).reduce(function (level, at) { return Math.max(level, glow(since - at - after)); }, 0);
    }
    /* What belongs to the cones' way alone: it fades out as the light does. The axons of the cone
       bipolars the AII uses stay; the others go altogether, with their RGCs. */
    function cone(kind, drawIn) {
      if (kind === 'cone') fig.fade(1 - 0.85 * dark, drawIn);
      else drawIn();
    }
    function whileThere(b, drawIn) {
      if (b.day) fig.fade(1 - dark, drawIn);
      else drawIn();
    }
    /* A cone bipolar's body and the links into it. */
    function dimmed(b, drawIn) {
      if (b.day) whileThere(b, drawIn);
      else cone('cone', drawIn);
    }
    /* What belongs to the rods' way alone, from their links to the AII: it fades in as the light goes. */
    function rodWay(drawIn) { fig.fade(dark, drawIn); }
    var S = ACT.signal, back =LAYER.receptor + RECEPTOR.r + RECEPTOR.neck + RECEPTOR.outer;
    var top = LAYER.nameY + LAYER.cells, bottom = ZOOM.h / 2 - LAYER.cells, left = -ZOOM.w / 2;
    var lit = ease(since, -ACT.zoom.first / 2, ACT.zoom.first / 2);
    /* The image on the rods and cones: the tree's light, and in the dark the light step's. */
    var sheet = LAYER.receptor + RECEPTOR.r + RECEPTOR.neck + SHEET.from;
    function falls(color, level) {
      if (level > 0) fig.rect(sheet, top, back + SHEET.past - sheet, bottom - top, { fill: color, opacity: SHEET.opacity * level, radius: 3 });
    }
    falls(COLOR.light, lit * (1 - dark));
    falls(COLOR.light, night ? ease(since, firstHit(night), ACT.zoom.rise) : 0);

    /* A cell's lines or body, with its active look faded in over the idle one. */
    function glowing(level, hue, drawIn) {
      drawIn(COLOR.line, COLOR.body);
      fig.fade(level, function () { drawIn(hue, hue); });
    }
    function between(a, b) {
      var mid = (a.x + b.x) / 2;
      return track(curve(a, { x: mid, y: a.y }, { x: mid, y: b.y }, b));
    }
    /* A link from the cells fed by `list`, and the signal running along it `after` seconds after
       each catch. */
    function link(line, list, after) {
      fig.path(polyline(line.pts), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
      all(list).forEach(function (at) {
        var p = (since - at - after - S.lead) / S.run;
        if (p <= 0 || p >= 1 + S.trail) return;
        fig.path(polyline(part(line, Math.max(0, p - S.trail) * line.length, Math.min(1, p) * line.length)),
          { fill: 'none', stroke: COLOR.spike, width: LINE.signal });
      });
    }

    var rod = cells.bipolars[ROD_BIPOLAR], aii = cells.aii;
    cells.bipolars.forEach(function (b) {
      b.from.forEach(function (i) {
        var c = cells.receptors[i];
        function feed() { link(between({ x: c.x - RECEPTOR.r, y: c.y }, { x: b.x + BIPOLAR.r, y: b.y }), [i], 0); }
        if (b === rod) rodWay(feed);
        else dimmed(b, feed);
      });
    });
    cells.receptors.forEach(function (c, i) {
      cone(c.kind, function () {
        var x = c.x + RECEPTOR.r + RECEPTOR.neck;
        var level = night && i in night.hits
          ? Math.max(glows([i], 0), ease(since - night.hits[i], -ACT.zoom.rise, ACT.zoom.rise)) : glows([i], 0);
        /* The whole cell turns as the light on it becomes a signal. */
        glowing(level, COLOR.spike, function (stroke, fill) {
          var paint = { fill: fill, stroke: COLOR.line, width: LINE.outline };
          fig.rule(c.x, c.y, x, c.y, { stroke: stroke, width: LINE.outline });
          if (c.kind === 'rod') fig.rect(x, c.y - RECEPTOR.rod / 2, RECEPTOR.outer, RECEPTOR.rod, Object.assign({ radius: 1 }, paint));
          else fig.path('M ' + r(x) + ',' + r(c.y - RECEPTOR.cone / 2) + ' L ' + r(back) + ',' + r(c.y - 0.6) + ' L ' + r(back) + ',' + r(c.y + 0.6)
            + ' L ' + r(x) + ',' + r(c.y + RECEPTOR.cone / 2) + ' Z', paint);
          fig.circle(c.x, c.y, RECEPTOR.r, paint);
        });
      });
    });
    function soma(at, level) {
      glowing(level, COLOR.spike, function (stroke, fill) {
        fig.circle(at.x, at.y, BIPOLAR.r, { fill: fill, stroke: COLOR.line, width: LINE.outline });
      });
    }
    var rods = rod.from, from = { x: aii.x - BIPOLAR.r, y: aii.y };
    /* Each RGC's link from its cone bipolar, and the AII's two branches onto the bipolars' axons: it
       passes the rods' signal on to the ON one, and silences the OFF one. */
    cells.rgcs.forEach(function (c, n) {
      var b = cells.bipolars[c.bipolar];
      var start = { x: b.x - BIPOLAR.r, y: b.y };
      var axon = track([start].concat(between({ x: RGC.fork, y: b.y }, { x: c.x + RGC.r, y: c.y }).pts));
      var s = start.x - AII.junction, onto = axon.at(s), corner = { x: onto.x, y: aii.y };
      whileThere(c, function () { link(axon, b.from, S.hop); });
      if (!c.day) rodWay(function () {
        if (isOn(cells, n)) {
          fig.fade(night.weak ? TARGET.weak : 1, function () {
            link(track(curve(from, corner, corner, onto).concat(part(axon, s, axon.length))), rods, 2 * S.hop);
          });
        } else {
          var end = { x: onto.x, y: onto.y + (aii.y < onto.y ? -AII.bar.gap : AII.bar.gap) };
          link(track(curve(from, corner, corner, end)), rods, 2 * S.hop);
          fig.rule(end.x - AII.bar.half, end.y, end.x + AII.bar.half, end.y, { stroke: COLOR.line, width: LINE.outline });
        }
      });
    });
    cells.bipolars.forEach(function (b) {
      if (b !== rod) dimmed(b, function () { soma(b, glows(b.from, S.hop)); });
    });
    rodWay(function () {
      link(between({ x: rod.x - BIPOLAR.r, y: rod.y }, { x: aii.x + BIPOLAR.r, y: aii.y }), rods, S.hop);
      soma(rod, glows(rods, S.hop));
      soma(aii, glows(rods, 2 * S.hop));
    });
    cells.rgcs.forEach(function (c, n) {
      var b = cells.bipolars[c.bipolar], level = glows(b.from, SIGNAL + ACT.signal.lag[n]);
      if (night) {
        var photon = firstHit(night) + ROD_SIGNAL;
        var after = ease(since, photon, ACT.zoom.rise);
        level = mix(level, isOn(cells, n) ? after * (night.weak ? TARGET.weak : 1) : 1 - after, night.level);
      }
      whileThere(c, function () {
        fibre(fig, c.axon, fires(cells, n, since, night).map(function (at) {
          return (since - at) / ACT.zoom.fibre * c.axon.length;
        }).sort(function (a, z) { return z - a; }), SPIKE.fibre);
        glowing(level, COLOR.spike, function (stroke, fill) {
          fig.circle(c.x, c.y, RGC.r, { fill: fill, stroke: COLOR.line, width: LINE.outline });
        });
      });
    });
    Object.keys(COPY.layers).forEach(function (key) {
      var x = key === 'receptor' ? (LAYER.receptor - RECEPTOR.r + back) / 2 : key === 'bipolar' ? LAYER.bipolarName : LAYER[key];
      fig.text([COPY.layers[key]], { x: x, y: LAYER.nameY, role: 'slideDetail' });
    });
  }

  /* The brain, with a wave of activity running out from the visual cortex: strongest at its front,
     settling behind it. The fill is a gradient in the units of the brain's art. */
  function brain(fig, t) {
    var g = GEO(), place = { x: g.brain.x, y: g.brain.y, scale: BRAIN.scale }, since = t - T.see;
    if (since <= 0) { fig.nestModule(B.tinted([], BRAIN.scale), place); return; }
    var front = CORTEX.reach * ease(since, 0, ACT.see.spread), edge = Math.min(CORTEX.edge, front), rad = Math.max(1, front + edge);
    var id = 'narrowing-wave-' + waves++;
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

  /* The share of its width the nerve has at `p`, on its way into the brain. */
  function width(p) { return mix(1, NERVE.taper, ease(p.x, NERVE.up, NERVE.narrow)); }
  function full() { return 1; }
  /* The optic nerve along `line`: a sheath full of axons, `wide` giving its share of the full
     width at each point. */
  function opticNerve(fig, line, wide) {
    function at(off) { return beside(line, function (p) { return off * wide(p); }); }
    var left = at(-NERVE.half).pts, right = at(NERVE.half).pts;
    fig.path(polyline(left.concat(right.slice().reverse())) + ' Z', { fill: COLOR.body });
    [left, right].forEach(function (side) {
      fig.path(polyline(side), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    });
    strands(fig, line, wide);
  }
  /* How wide a lane is, and where the strands of each run. */
  function lane() { return 2 * NERVE.half / VIEW.patches; }
  function offsets() {
    var out = [];
    for (var i = 0; i < VIEW.patches; i++) {
      out.push((i - (VIEW.patches - 1) / 2) * lane());
    }
    return out;
  }
  function strands(fig, line, wide) {
    offsets().forEach(function (off) {
      fig.path(polyline(beside(line, function (p) { return off * wide(p); }).pts),
        { fill: 'none', stroke: COLOR.quiet, width: LINE.detail });
    });
  }
  /* The line `off(p)` to the side of `line` at each of its points `p`. */
  function beside(line, off) {
    return track(line.pts.map(function (p, i) {
      var a = line.at(Math.max(0, line.sum[i] - 1)), b = line.at(Math.min(line.length, line.sum[i] + 1));
      var len = Math.hypot(b.x - a.x, b.y - a.y) || 1, o = off(p);
      return { x: p.x - (b.y - a.y) / len * o, y: p.y + (b.x - a.x) / len * o };
    }));
  }
  /* The close-up's axons as fibres of the nerve, `since` seconds after it starts to open, from
     the eye to where the nerve ends, in the brain if `intoBrain`. Their spikes are the RGCs',
     which set out from the eye as they leave the close-up and travel at `speed`. From `branch`, 0 to 1, they also turn
     up to the channels. */
  function ownAxons(fig, since, night, speed, branch, intoBrain) {
    NERVE.own.forEach(function (off, i) {
      var y = NERVE.y + off;
      var line = beside(intoBrain ? GEO().nerve : GEO().cable,
        intoBrain ? function (p) { return off * width(p); } : function () { return off; });
      var s = since - ACT.zoom.first;
      var spikes = fires(GEO().cells, i, s, late(night)).map(function (sent) { return (s - sent - ACT.zoom.fibre) * speed; })
        .sort(function (a, b) { return b - a; });
      /* A cell gone in the dark leaves a plain strand. */
      fig.fade(night && GEO().cells.rgcs[i].day ? 1 - night.level : 1, function () {
        fibre(fig, line, spikes, SPIKE.strand, true);
      });
      var bus = CHANNELS.x - CHANNELS.bus, turn = { x: bus, y: y };
      fig.fade(branch || 0, function () {
        fig.path(polyline(curve({ x: bus - NERVE.branch, y: y }, turn, turn, { x: bus, y: channelAt(CHANNELS.rows - 1).y })),
          { fill: 'none', stroke: COLOR.quiet, width: LINE.detail });
      });
    });
  }
  /* The borders between the nerve's lanes, one for each patch. */
  function lanes(fig) {
    for (var i = 1; i < VIEW.patches; i++) {
      var off = i * lane() - NERVE.half;
      fig.path(polyline(beside(GEO().cable, function () { return off; }).pts),
        { fill: 'none', stroke: COLOR.line, width: LINE.detail });
    }
  }
  /* The picked patch's region of the retina and its lane in the nerve, lit as in the view. */
  function picked(fig, level) {
    fig.fade(level, function () {
      var a = lands(patchTop(VIEW.picked)), b = lands(patchTop(VIEW.picked + 1));
      var paint = { fill: COLOR.light, stroke: COLOR.light, width: LINE.outline, opacity: NERVE.lit };
      fig.path(polyline(arc(EYE.region.out, a, b).concat(arc(EYE.region.in, b, a))) + ' Z', paint);
      var edges = [-1, 1].map(function (side) {
        return beside(GEO().cable, function () { return side * lane() / 2; }).pts;
      });
      fig.path(polyline(edges[0].concat(edges[1].slice().reverse())) + ' Z', paint);
      strands(fig, GEO().cable, full);
    });
  }
  /* The spikes of the whole retina along `line`, `clock` seconds after the first set out: `rest`
     shows those outside the picked patch's lane, and `middle` those in it, until the close-up's
     own take over there. */
  function others(fig, line, wide, clock, rest, middle) {
    offsets().forEach(function (off, i) {
      var level = Math.abs(off) < lane() / 2 ? middle : rest;
      if (level <= 0) return;
      var reached = clock * SPIKE.pace, spikes = [];
      var first = ((reached + i * 67) % NERVE.gap + NERVE.gap) % NERVE.gap;
      for (var d = first; d < Math.min(line.length, reached); d += NERVE.gap) spikes.unshift(d);
      var path = beside(line, function (p) { return off * wide(p); });
      fig.fade(level, function () { fibre(fig, path, spikes, SPIKE.strand, true); });
    });
  }
  /* The nerve as the patch and night figures show it. */
  function cable(fig) {
    opticNerve(fig, GEO().cable, full);
  }
  function nerveName(fig) {
    fig.text([COPY.nerve], { x: ZOOM.x, y: NERVE.label, role: 'slideDetail' });
  }

  /* The tree as the brain pictures it: its shape is drawn, then its colour fills in. */
  function idea(fig, t) {
    var at = GEO().idea, since = t - T.see, drawn = ease(since, ACT.see.shape, ACT.see.draw);
    if (drawn <= 0) return;
    fig.fade(ease(since, ACT.see.colour, ACT.see.tint), function () { tree(fig, at.x, at.y, IDEA.h, COLOR.pictured); });
    treeArt(fig, at.x, at.y, IDEA.h, function (f) {
      [ART.crown, ART.trunk].forEach(function (d) {
        f.raw('<path d="' + d + '" pathLength="1" style="fill:none;stroke:' + COLOR.line + ';stroke-width:calc('
          + LINE.signal + ' / ' + r(IDEA.h / ART.box.h) + ')' + (drawn < 1 ? ';stroke-dasharray:' + r(drawn) + ' 1' : '') + '"/>');
      });
    });
  }

  function channelAt(i) {
    return { x: CHANNELS.x + CHANNELS.soma, y: CHANNELS.y + i * CHANNELS.row };
  }
  /* An RGC at `at` and its axon, with a spike each distance in `spikes` along it. */
  function cell(fig, at, spikes) {
    fibre(fig, track([at, { x: at.x + CHANNELS.axon, y: at.y }]), spikes, SPIKE.channel);
    fig.circle(at.x, at.y, CHANNELS.soma, { fill: COLOR.settled, stroke: COLOR.line, width: LINE.detail });
  }
  /* Channel `i` in daylight: its one spike runs at a pace and place of its own. */
  function channel(fig, i, since) {
    var v = Math.sin((i + 1) * 12.9898) * 43758.5453, own = v - Math.floor(v);
    cell(fig, channelAt(i), [(since * SPIKE.speed * (0.7 + own) + own * 7) % 1 * CHANNELS.axon]);
  }
  /* The name beside channel `i`, if it has one. */
  function reports(fig, i) {
    var at = channelAt(i);
    if (COPY.named[i]) fig.text([COPY.named[i]], { x: at.x + CHANNELS.axon + CHANNELS.label, y: at.y + 4,
      role: 'slideDetail', align: 'start', weight: 700 });
  }
  /* The bar that shares the nerve out among the channels. */
  function bus(fig) {
    var x = CHANNELS.x - CHANNELS.bus;
    fig.rule(x, CHANNELS.y, x, channelAt(CHANNELS.rows - 1).y,
      { stroke: COLOR.line, width: LINE.outline });
  }

  function name(fig, text, x) {
    fig.text([text], { x: x, y: NAME.y, role: 'slideBody', weight: 700 });
  }
  function caption(fig, copy, x, t, at) {
    fig.fade(ease(t, at, ACT.fade), function () {
      fig.text(copy.lines, { x: x, y: CAPTION.y, role: 'slideDetail', lineHeight: ROW.line });
    });
  }

  function drawSeeing(fig, step) {
    var t = PLAY.seeing.at(step).t;
    name(fig, COPY.tree.name, VIEW.x);
    name(fig, COPY.eye.name, EYE.x);

    brain(fig, t);
    opticNerve(fig, GEO().nerve, width);
    others(fig, GEO().nerve, width, t - T.zoom, 1, 0);
    eyeball(fig);
    fig.fade(ease(t, ACT.light.start + ACT.light.cross, ACT.light.image), function () { image(fig, 0); });
    beam(fig, treeEnds(0), ease(t, ACT.light.start, ACT.light.cross));
    view(fig, 0, 0, 0, 0);
    seen(fig, t);

    caption(fig, COPY.tree, VIEW.x, t, ACT.light.start);
    caption(fig, COPY.eye, EYE.x, t, ACT.light.start + ACT.light.cross);
  }

  /* What only the first figure shows: the next one opens on it and fades it out. */
  function seen(fig, t) {
    fig.fade(ease(t, T.zoom, ACT.fade), function () { name(fig, COPY.retina.name, ZOOM.x); });
    name(fig, COPY.brain.name, OUT.x);
    closeup(fig, t - T.zoom);
    fig.fade(ease(t, T.zoom + ACT.zoom.open, ACT.fade), function () {
      ownAxons(fig, t - T.zoom, null, GEO().nerve.length / ACT.nerve.travel, 0, true);
    });
    idea(fig, t);
    caption(fig, COPY.retina, ZOOM.x, t, T.zoom + ACT.zoom.open);
    caption(fig, COPY.brain, OUT.x, t, T.see);
  }

  function drawPatch(fig, step) {
    var p = PLAY.patch.at(step), t = p.t;
    var at = mix(p.from.at, p.to.at, ease(p.u, 0.1, p.to.move || p.to.dur - 0.1));
    var split = ease(t, T.split + ACT.pick.split.start, ACT.pick.split.dur);
    var since = t - T.open, grown = t - T.channels;
    var left = ease(t, 0, ACT.leave), end = BEATS.seeing.reduce(function (sum, b) { return sum + (b.dur || 0); }, 0);
    name(fig, COPY.tree.name, VIEW.x);
    name(fig, COPY.eye.name, EYE.x);

    /* Spikes carry on from the first figure's; all but the picked lane's stop as it is picked. */
    var clock = end - T.zoom + t, rest = 1 - ease(t, T.split + ACT.pick.start, ACT.pick.dur);
    var middle = 1 - ease(since, ACT.zoom.first + SIGNAL, ACT.zoom.fibre);
    fig.fade(1 - left, function () {
      brain(fig, end);
      opticNerve(fig, GEO().nerve, width);
      others(fig, GEO().nerve, width, clock, 1, 0);
    });
    fig.fade(left, function () {
      cable(fig);
      others(fig, GEO().cable, full, clock, rest, middle);
    });
    fig.fade(clamp(2 * left - 1), function () { nerveName(fig); });
    eyeball(fig);
    fig.fade(split, function () { lanes(fig); });
    picked(fig, ease(t, T.split + ACT.pick.start, ACT.pick.dur));
    if (left < 1) fig.fade(clamp(1 - 2 * left), function () { seen(fig, end); });
    image(fig, at);
    fig.fade(1 - split, function () { beam(fig, treeEnds(at), 1); });
    beam(fig, patchEnds(), ease(t, T.split + ACT.pick.start, ACT.pick.dur));
    view(fig, at, split, 0, 0);
    fig.fade(split, function () { regions(fig); });
    if (since <= 0) return;

    fig.fade(ease(since, 0, ACT.fade), function () { name(fig, COPY.retina.name, ZOOM.x); });
    closeup(fig, since);
    fig.fade(ease(since, ACT.zoom.open, ACT.fade), function () {
      ownAxons(fig, since, null, SPIKE.pace, ease(grown, 0, ACT.fade));
    });
    if (grown <= 0) return;
    fig.fade(ease(grown, ACT.channels.start, ACT.fade), function () {
      bus(fig);
      name(fig, COPY.channels, OUT.x);
    });
    function appear(i) {
      fig.fade(ease(grown, ACT.channels.start + i * ACT.channels.every, ACT.fade), function () {
        channel(fig, i, since);
        reports(fig, i);
      });
    }
    for (var i = 0; i < CHANNELS.rows; i++) appear(i);
  }

  /* One name gives way to another as `k` goes from 0 to 1, the first gone before the second shows. */
  function rename(fig, from, to, x, k) {
    fig.fade(clamp(1 - 2 * k), function () { name(fig, from, x); });
    fig.fade(clamp(2 * k - 1), function () { name(fig, to, x); });
  }

  /* A steady train of spikes on a channel, those sent from `first` to `last`, seen at `t`. */
  function steady(t, first, last) {
    var spikes = [];
    for (var at = first; at < Math.min(t, last); at += ACT.zoom.steady) spikes.push((t - at) * NIGHT.speed);
    return spikes.filter(function (d) { return d < CHANNELS.axon; });
  }

  /* The channels as the light goes: `few` from 0, all of them, to 1, only those that stay. An ON
     channel starts firing at `hit`, an OFF channel stops. */
  function nightChannels(fig, t, clock, few, hit) {
    function one(i) {
      var at = channelAt(i), on = COPY.named[i] === COPY.on, off = COPY.named[i] === COPY.off;
      if (!on && !off) fig.fade(1 - few * NIGHT.silent, function () { channel(fig, i, clock); });
      else {
        if (few < 1) fig.fade(1 - few, function () { channel(fig, i, clock); });
        if (few > 0) fig.fade(few, function () { cell(fig, at, on ? steady(t, hit, Infinity) : steady(t, 0, hit)); });
      }
      /* The names of what is gone go with their channels. */
      fig.fade(on || off ? 1 : 1 - few * NIGHT.silent, function () { reports(fig, i); });
    }
    for (var i = 0; i < CHANNELS.rows; i++) one(i);
  }

  /* The light in the picked patch over time: low, then up at `up`, from 0 to 1, and on. */
  function trace(fig, up) {
    var left = GEO().view.left, mid = VIEW.x, right = left + VIEW.w;
    var pts = [{ x: left, y: TRACE.low }, { x: mid, y: TRACE.low }];
    if (up > 0) pts.push({ x: mid, y: TRACE.high }, { x: mix(mid, right, up), y: TRACE.high });
    fig.path(polyline(pts), { fill: 'none', stroke: COLOR.light, width: LINE.signal });
    fig.text([COPY.step], { x: VIEW.x, y: TRACE.label, role: 'slideDetail' });
  }

  function drawNight(fig, step) {
    var t = PLAY.night.at(step).t, beats = BEATS.night;
    var second = beats[1].dur;
    var dark = ease(t, 0.2, 1.8);
    var lit = second + NIGHT.arrive, on = lit - NIGHT.travel;
    var clock = T.held + t, hits = {};
    NIGHT.rods.forEach(function (rod) { hits[rod] = T.held + lit; });

    rename(fig, COPY.tree.name, COPY.dark, VIEW.x, dark);
    name(fig, COPY.eye.name, EYE.x);
    name(fig, COPY.retina.name, ZOOM.x);
    rename(fig, COPY.channels, COPY.few, OUT.x, dark);

    cable(fig);
    nerveName(fig);
    eyeball(fig);
    lanes(fig);
    picked(fig, 1);
    fig.fade(1 - dark, function () {
      image(fig, 0);
      beam(fig, patchEnds(), 1);
    });
    view(fig, 0, 1, dark, ease(t, on, 0.15));
    beam(fig, patchEnds(), ease(t, on, NIGHT.travel));
    regions(fig);
    fig.fade(ease(t, second, ACT.fade), function () { trace(fig, ease(t, on, 1)); });
    var night = { level: dark, from: T.held + 0.2, hits: hits };
    closeup(fig, clock, night);
    ownAxons(fig, clock, night, SPIKE.pace, 1);
    bus(fig);
    /* A channel answers when its cell's spikes have come along the nerve. */
    nightChannels(fig, t, clock, dark, lit + ROD_SIGNAL + ACT.zoom.fibre + GEO().reach / SPIKE.pace);
  }

  /* The axon of RGC `n` from the enlarged close-up into the brain, along the line at height `y`. */
  function toBrain(n, y) {
    var P = TARGET.panel, x = P.x + GEO().cells.rgcs[n].axon.pts.slice(-1)[0].x * P.scale;
    var bottom = P.y + ZOOM.h / 2 * P.scale, corner = { x: x, y: y }, run = { x: NERVE.up, y: y };
    var under = inBrain(NERVE.under), end = inBrain(NERVE.end), off = y - (TARGET.lines.on + TARGET.lines.off) / 2;
    under.y += off * NERVE.taper; end.y += off * NERVE.taper;
    return track([{ x: x, y: bottom }].concat(
      curve({ x: x, y: y - TARGET.bend }, corner, corner, { x: x + TARGET.bend, y: y }),
      curve(run, { x: run.x + NERVE.bend, y: y }, { x: under.x - NERVE.bend, y: under.y }, under),
      curve(under, { x: under.x + NERVE.bend, y: under.y }, { x: end.x - NERVE.bend, y: end.y }, end).slice(1)));
  }

  function drawTarget(fig, step) {
    var P = TARGET.panel, M = TARGET.mark, cells = GEO().cells, since = TARGET.since;
    var night = { level: 1, from: 0, hits: {}, weak: TARGET_STEP[step].weak };
    NIGHT.rods.forEach(function (rod) { night.hits[rod] = 0; });
    name(fig, COPY.retina.name, P.x);
    name(fig, COPY.brain.name, OUT.x);
    fig.nestModule(B.tinted([], BRAIN.scale), { x: GEO().brain.x, y: GEO().brain.y, scale: BRAIN.scale });
    fig.text([COPY.ask], { x: OUT.x, y: AXIS.y, size: TARGET.ask, weight: 700 });

    fig.rect(P.x - ZOOM.w / 2 * P.scale, P.y - ZOOM.h / 2 * P.scale, ZOOM.w * P.scale, ZOOM.h * P.scale,
      { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline, radius: ZOOM.radius });
    fig.nest({ x: P.x, y: P.y, scale: P.scale }, function (f) {
      layers(f, cells, since, night);
      NIGHT_RGCS.forEach(function (n) {
        f.text([isOn(cells, n) ? COPY.on : COPY.off], { x: TARGET.cell.x, y: cells.rgcs[n].y + TARGET.cell.below,
          role: 'slideDetail', weight: 700 });
      });
      if (!night.weak) return;
      var x = AII.junction;
      f.circle(x, M.y, M.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (to) {
        f.rule(x + to[0] * (M.r - M.tick), M.y + to[1] * (M.r - M.tick), x + to[0] * (M.r + M.tick), M.y + to[1] * (M.r + M.tick),
          { stroke: COLOR.line, width: LINE.outline });
      });
      f.text(COPY.weaken, { x: x - M.r - M.text, y: M.y + 2, role: 'slideDetail', align: 'end', lineHeight: M.row });
    });

    NIGHT_RGCS.forEach(function (n) {
      var key = isOn(cells, n) ? 'on' : 'off';
      fibre(fig, toBrain(n, TARGET.lines[key]), fires(cells, n, since, night).map(function (sent) {
        return (since - sent - ACT.zoom.fibre) * SPIKE.pace;
      }).sort(function (a, b) { return b - a; }), SPIKE.fibre);
      fig.text([COPY[key]], { x: TARGET.label.x, y: TARGET.label[key], role: 'slideDetail', weight: 700 });
    });
  }

  function exportFigure(key, title, draw) {
    return { width: PAGE.w, height: PAGE.h, title: title, name: 'narrowing-' + key, className: 'narrowing-fig',
             ariaLabel: COPY.ariaLabel[key], steps: PLAY[key].steps, autoplay: PLAY[key].autoplay,
             holds: PLAY[key].holds, draw: draw };
  }

  /* Figure · 20.8 × 6.4 cm · played, 3 presses · light from a tree becomes spikes, then an image in the brain */
  window.NarrowSeeingFigure = exportFigure('seeing', 'Seeing a Tree', drawSeeing);

  /* Figure · 20.8 × 6.4 cm · played, 5 presses · a moving tree's image on the retina, one patch of it, and that patch's tens of channels */
  window.NarrowPatchFigure = exportFigure('patch', 'One Patch', drawPatch);

  /* Figure · 20.8 × 6.4 cm · played, 2 presses · in the dark a light steps on in one patch: ON cells fire and OFF cells stop */
  window.NarrowNightFigure = exportFigure('night', 'A Light Step', drawNight);

  /* Figure · 20.8 × 6.4 cm · stepped, 1 press · the retina's circuit in the dark, and its ON branch weakened */
  window.NarrowTargetFigure = {
    width: PAGE.w, height: PAGE.h, title: 'Weaken One Branch', name: 'narrowing-target', className: 'narrowing-fig',
    ariaLabel: COPY.ariaLabel.target, steps: TARGET_STEP.length, draw: drawTarget
  };

  /* The tree the scene looks at, for the figure that leads up to it. */
  window.NarrowSeeingFigure.tree = tree;

  var PARTS = [window.NarrowSeeingFigure, window.NarrowPatchFigure, window.NarrowNightFigure,
               window.NarrowTargetFigure];
  /* Figure · 20.8 × 25.4 cm · still · the four stages of the narrowing scene, to play one at a time */
  window.NarrowingFigure = {
    width: PAGE.w, height: PARTS.length * PAGE.h,
    title: 'Narrowing', name: 'narrowing', className: 'narrowing-fig',
    ariaLabel: COPY.ariaLabel.all,
    parts: PARTS,
    draw: function (fig) {
      PARTS.forEach(function (P, i) { fig.nestModule(P, { x: 0, y: i * PAGE.h, step: P.steps - 1 }); });
    }
  };
})();
