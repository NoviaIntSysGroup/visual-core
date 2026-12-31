/* Brain Scanners — figure module.
   Four ways to measure brain activity, each as a scene with one and the same person: an
   electrode array on the cortex, magnified; an EEG cap; a MEG tank hung over a seated head; an
   fMRI scanner cut open. Under each, a trace shows what it records. For each scene one press fades
   it in and the next runs its recording, which then stays: spikes, two kinds of fast waves, and
   last the blood-oxygen response of fMRI, a single slow rise and fall. Whatever is blue is brain
   activity. The traces are illustrative, not data.
   The head is "Male human profile head sideview" from Openclipart (339651, CC0), with its hair
   smoothed away and a neck of its own. The tank follows the public-domain photo "NIMH MEG" on
   Commons. The brain is the shared `BrainFigure` (figures/brain/), which must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var B = window.BrainFigure;
  var mix = window.Figure.mix, ease = window.Figure.ease;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: 192 };

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.3 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', device: 'var(--graphic-soft)', shade: 'var(--graphic-neutral)',
                skin: 'var(--graphic-tertiary-tint)', clothes: 'var(--graphic-secondary)',
                activity: 'var(--graphic-primary)' };
  var LINE = { thin: 'var(--line-width)', outline: 'var(--line-width-strong)', bold: 'var(--line-width-very-strong)' };

  /* 5 · Layout: a scene's x runs from its centre line, its y from the top of its room */
  var NAME = { y: 11 };
  var ROOM = { y: 18, w: 138, h: 112 };
  var MONITOR = { gap: 3, h: 23, padX: 6, padY: 4, dot: 1.8, samples: 260 };
  var CAPTION = { gap: 12 };
  /* Where the head's art lands: its top left corner. Every head here has the same scale; a figure
     that borrows the person gives its pose a `scale` of its own. */
  var SCALE = 0.13;
  var POSE = {
    electrodes: { x: -66, y: 36 },
    meg:        { x: -31.9, y: 36 },
    eeg:        { x: -58, y: 36 },
    fmri:       { x: 57, y: 30.5 }
  };
  var LENS = { x: 36, y: 44, r: 32, spot: 6 };
  var NEEDLES = [{ x: -11, tip: 1 }, { x: 3, tip: -6 }, { x: 17, tip: 2 }];

  /* 6 · Content */
  var ACT = { show: 0.5, record: 4.5, spike: 0.035 };
  /* When each needle's neuron fires, as fractions of the recording. */
  var SPIKES = [
    [0.06, 0.09, 0.27, 0.45, 0.48, 0.51, 0.74, 0.92],
    [0.15, 0.34, 0.37, 0.58, 0.66, 0.69, 0.84, 0.985],
    [0.03, 0.22, 0.41, 0.62, 0.79, 0.81, 0.96]
  ];
  var COPY = {
    panels: [
      { key: 'electrodes', name: 'Electrodes', lines: ['Spikes of single neurons', 'One to hundreds of neurons · ms', 'Needs surgery or tissue slices'] },
      { key: 'eeg', name: 'EEG', lines: ['Voltage on the scalp', '10,000,000+ neurons · ms', 'Cheap and portable'] },
      { key: 'meg', name: 'MEG', lines: ['Magnetic fields', '2,000,000+ neurons · ms', 'Shielded room'] },
      { key: 'fmri', name: 'fMRI', lines: ['Blood oxygen', '500,000+ neurons · seconds', 'Large scanner'] }
    ],
    ariaLabel: 'Four ways to measure brain activity. Needles pushed into the brain record the spikes '
      + 'of single neurons. A person wears an EEG cap, whose electrodes record voltage, and sits with '
      + 'their head inside a MEG tank, whose sensors record magnetic fields; both give fast '
      + 'waves. Lying in an fMRI scanner, their blood oxygen rises and falls slowly over seconds.'
  };

  /* The head, facing left, in its art's own units, and where the middle of the
     brain sits in it: the temporal lobe ends level with the ear, the cerebellum behind it. */
  var HEAD = {
    outline: 'M432,498 C392,470 367,438 363,392 C360,350 360,322 376.2,299.8 '
      + 'C388.1,286.7 442.6,186.6 420.5,129.2 C398.3,71.8 347.8,25.1 281,11.6 C214.2,-1.9 176.8,19 176.8,19 '
      + 'C120,34 82,66 66,125 c-3.6,16-6.6,19.7-5.3,33.6s7.8,29.1,7,36.9c-0.8,7.8-33.6,42.6-33.2,50.4'
      + 'c0.4,7.8,21.7,14.8,19.7,23c-2.1,8.2-7.8,26.7-3.3,30.3c4.5,3.7,6.7,3.8,6.7,3.8s-8.6,0.9-7.7,6.9'
      + 's10.4,8,9.5,18.4s-9.7,34.9,5.4,40.2s67.2,18.5,96.4,10.3C176,404 182,450 204,498',
    face: ['M78,170 q14,-10 30,-4', 'M78,201 q11,8 21,0', 'M57,303 q12,3 22,-3'],
    ear: 'M250,232 C246,204 286,200 286,232 C286,256 268,262 266,280 C262,292 248,286 251,272 Z',
    brain: { x: 245, y: 150, scale: 5.7, turn: 8 }
  };
  /* A shirt seen from the side, open at the bottom: `foot` is where its room ends. The collar
     sits higher on the nape than on the throat, and the back slopes away behind it. */
  var COLLAR = 'M183,494 C240,514 340,502 407,458';
  function shirt(foot) {
    return 'M118,' + foot + ' C122,540 148,500 184,476 C236,498 332,486 394,440 C452,470 496,520 512,' + foot;
  }

  /* The tank, helmet and sensors share the skull's centre, (0, `y`). */
  var MEG = {
    y: 60,
    lid: { y: 15, w: 114, h: 8 },
    tank: 'M-46,9 L-49,17 H49 L46,9 Z',
    sheen: 'M30,9 L33,17 H49 L46,9 Z',
    helmet: 'M-46,20 V44 C-46,52 -45,57 -43,62 L-28,60 A28,28 0 1 1 18,81.5 L28,92.5 C39,84 46,72 46,56 V20 Z',
    sensors: { count: 12, reach: 34, from: 184, to: 402 },
    chair: 'M29,112 V101 q0,-4 4,-4 h7 q4,0 4,4 V112',
    rings: { count: 3, reach: 22, rate: 3 },
    /* The source runs along the top of the brain, front to back and home: angles about (0, `y`). */
    source: { rx: 15, ry: 12, from: 220, to: 320, r: 3, spread: 28 }
  };
  /* The cap, in the head's units. */
  var CAP = {
    outline: 'M64,122 C78,64 112,24 174,9 C214,-8 270,-6 284,2 C354,16 408,66 430,125 C450,178 420,244 392,288 '
      + 'C352,284 318,262 306,236 C292,200 262,186 232,184 C170,180 110,160 64,122 Z',
    seam: 'M232,184 C228,110 224,60 226,-4',
    electrodes: [[104, 116], [140, 66], [160, 134], [196, 30], [208, 92], [218, 156], [262, 50], [270, 118], [284, 176],
                 [326, 44], [332, 104], [340, 168], [346, 234], [386, 96], [398, 160], [390, 226]],
    r: 17,
    lift: 15
  };
  var AMP = { x: 24, y: 10, w: 34, h: 26, pole: 4, foot: 26 };
  var MRI = {
    shell: 'M-24,9 H53 Q64,9 64,20 V98 Q64,109 53,109 H-24 Z',
    face: { x: -24, y: 59, rx: 13, ry: 50 }, bore: { x: -25, y: 63, rx: 8.5, ry: 32 },
    window: { x: -9, y: 28, w: 69, h: 67, radius: 7 },
    coils: { x: -4, step: 5.9, count: 10, w: 5.9, h: 8, y: [14.5, 98] },
    table: { y: 86, h: 4.5 },
    body: 'M-69,46 C-58,41 -46,38.5 -36,38.5 C-28,38.5 -22,39.5 -17,41.5 Q-16.2,64 -18.5,86 H-69',
    /* The same body where the window shows it, from the shoulders to the collar. */
    shoulders: 'M-9,44.5 C-5,46 -2,48.8 0.3,52.7 C-4.6,57 -5.4,71.6 0.8,79.5 C0,83.5 -2.5,86 -6.5,86 H-9',
    collar: 'M-1.6,52 C-7,57.3 -7.5,72.4 -1,81.2',
    sleeve: 'M-17,57 C-26,55 -36,55 -45,56.5 L-44,78 C-35,79 -26,79 -17.6,77.5',
    arm: 'M-69,60.5 C-60,59 -52,58.5 -44,59 V75.5 C-52,76 -60,76 -69,75'
  };
  /* Active voxels on the brain, by column and row, with how strongly each responds. */
  var VOXEL = { x: 22.2, y: 2.6, size: 4.07, cells: [
    [0, 1, 0.5], [1, 0, 0.6], [1, 1, 1], [1, 2, 0.9], [2, 0, 0.8], [2, 1, 1], [2, 2, 1], [2, 3, 0.6], [3, 1, 0.9], [3, 2, 0.8],
    [3, 3, 0.5], [-5, 3, 0.5], [-4, 2, 0.5], [-4, 3, 1], [-4, 4, 0.8], [-3, 3, 0.9], [-3, 4, 1], [-2, 4, 0.6], [5, 5, 0.6], [6, 5, 0.9], [6, 6, 0.6]
  ] };

  /* How often the electrodes of EEG swell over the recording. */
  var SWELLS = 2;

  /* 7 · Steps */
  var SCENE_TIME = ACT.show + ACT.record;
  var PLAY = window.Figure.beats(COPY.panels.reduce(function (beats) {
    return beats.concat({ dur: ACT.show }, { dur: ACT.record });
  }, [{}]));

  /* 8 · Derived */
  var COL = (PAGE.w - ROOM.w) / (COPY.panels.length - 1);
  var SCREEN_Y = ROOM.y + ROOM.h + MONITOR.gap;
  var CAPTION_Y = SCREEN_Y + MONITOR.h + CAPTION.gap;

  /* Each signal over the recording, from -1 to 1. */
  var WAVE = {
    meg: function (u) { return 0.6 * Math.sin(u * 48) + 0.3 * Math.sin(u * 101 + 1); },
    eeg: function (u) { return 0.45 * Math.sin(u * 56 + 2) + 0.3 * Math.sin(u * 137) + 0.2 * Math.sin(u * 243 + 1); },
    fmri: function (u) { return -0.85 + 1.75 * oxygen(u); }
  };
  function oxygen(u) { return Math.exp(-Math.pow((u - 0.7) / 0.27, 2)); }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }

  function shape(fig, d, fill, width) { fig.path(d, { fill: fill, stroke: COLOR.line, width: width || LINE.outline }); }
  function line(fig, d, stroke, width) { fig.path(d, { fill: 'none', stroke: stroke, width: width }); }
  function box(fig, x, y, w, h, radius, fill) {
    fig.rect(x, y, w, h, { radius: radius, fill: fill, stroke: COLOR.line, width: LINE.outline });
  }
  function ellipse(e) {
    return 'M' + (e.x - e.rx) + ',' + e.y + ' a' + e.rx + ',' + e.ry + ' 0 1 1 ' + 2 * e.rx + ',0 a'
      + e.rx + ',' + e.ry + ' 0 1 1 ' + -2 * e.rx + ',0 Z';
  }

  /* How brightly one sensor glows, from 0 to 1: a slow swell that reaches it `lag` radians late. */
  function glow(u, lag) { return u > 0 ? 0.5 + 0.4 * Math.sin(u * SWELLS * 2 * Math.PI - lag) : 0; }

  /* How recently a needle's neuron fired, from 1 at the spike to 0. */
  function firing(row, u) {
    if (u <= 0) return 0;
    return SPIKES[row].reduce(function (max, at) {
      return u >= at ? Math.max(max, 1 - (u - at) / ACT.spike) : max;
    }, 0);
  }

  /* The nest scales strokes too, so they are divided back by it. */
  function unscaled(token, scale) { return 'calc(' + token + ' / ' + scale + ')'; }

  function brain(fig, art, activity) {
    var b = HEAD.brain;
    fig.raw('<g transform="translate(' + b.x + ' ' + b.y + ') rotate(' + b.turn + ')">');
    fig.nest({ x: -B.width / 2 * b.scale, y: -B.height / 2 * b.scale, scale: b.scale }, function (f) {
      f.nestModule(art, { x: 0, y: 0 });
      if (activity) activity(f);
    });
    fig.raw('</g>');
  }

  /* `o.brain` is the brain figure to draw in the head, if it shows; `o.foot` is where
     the shirt ends, and `o.clothes` its colour if not the usual one. */
  function person(fig, pose, o) {
    var scale = pose.scale || SCALE;
    fig.nest({ x: pose.x, y: pose.y, scale: scale }, function (f) {
      var outline = unscaled(LINE.outline, scale);
      shape(f, HEAD.outline, COLOR.skin, outline);
      HEAD.face.forEach(function (d) { line(f, d, COLOR.line, outline); });
      if (o.brain) brain(f, o.brain, o.activity);
      else shape(f, HEAD.ear, COLOR.skin, outline);
      if (o.foot) {
        shape(f, shirt(r((o.foot - pose.y) / scale)), o.clothes || COLOR.clothes, outline);
        line(f, COLLAR, COLOR.line, unscaled(LINE.thin, scale));
      }
      if (o.wear) o.wear(f, outline);
    });
  }

  /* A point of the brain's art, on a head in this pose. */
  function onBrain(pose, mark) {
    var p = B.at(mark), b = HEAD.brain, a = b.turn * Math.PI / 180;
    var x = (p.x - B.width / 2) * b.scale, y = (p.y - B.height / 2) * b.scale, scale = pose.scale || SCALE;
    return { x: pose.x + (b.x + x * Math.cos(a) - y * Math.sin(a)) * scale,
             y: pose.y + (b.y + x * Math.sin(a) + y * Math.cos(a)) * scale };
  }

  function neuron(fig, x, y, k) {
    [false, true].forEach(function (lit) {
      fig.fade(lit ? Math.min(1, 3 * k) : 1, function () {
        var hue = lit ? COLOR.activity : COLOR.quiet;
        line(fig, 'M' + x + ',' + y + ' v-13 l-4,-5 M' + x + ',' + (y - 13) + ' l4,-5 M' + x + ',' + (y - 8) + ' l5,-4 M'
          + (x - 2) + ',' + (y + 2) + ' l-6,4 M' + (x + 2) + ',' + (y + 2) + ' l6,4 M' + x + ',' + y + ' v11', hue, LINE.bold);
        fig.path('M' + x + ',' + (y - 6) + ' L' + (x + 4.6) + ',' + (y + 3) + ' Q' + x + ',' + (y + 5) + ' ' + (x - 4.6) + ',' + (y + 3) + ' Z',
          { fill: hue, stroke: hue, width: LINE.bold });
      });
    });
    fig.fade(k, function () { fig.circle(x, y, mix(13, 5, k), { fill: 'none', stroke: COLOR.activity, width: LINE.outline }); });
  }

  var SCENE = {
    electrodes: function (fig, u) {
      var pose = POSE.electrodes, spot = onBrain(pose, B.landmarks.motor);
      var plug = { x: spot.x + 7, y: pose.y + 1 };
      person(fig, pose, { brain: B, foot: ROOM.h });
      line(fig, 'M' + r(plug.x) + ',' + r(plug.y - 4) + ' C' + r(plug.x + 1) + ',12 ' + r(plug.x + 16) + ',8 ' + r(plug.x + 34)
        + ',9 S' + (ROOM.w / 2 - 18) + ',14 ' + ROOM.w / 2 + ',9', COLOR.quiet, LINE.outline);
      line(fig, 'M' + r(plug.x) + ',' + r(plug.y) + ' L' + r(spot.x) + ',' + r(spot.y), COLOR.quiet, LINE.outline);
      box(fig, plug.x - 3, plug.y - 4, 6, 4.5, 1.2, COLOR.shade);

      /* The two sight lines touch both circles at right angles to the line between them. */
      var d = Math.atan2(LENS.y - spot.y, LENS.x - spot.x) - Math.PI / 2;
      [1, -1].forEach(function (side) {
        fig.rule(spot.x + side * LENS.spot * Math.cos(d), spot.y + side * LENS.spot * Math.sin(d),
          LENS.x + side * LENS.r * Math.cos(d), LENS.y + side * LENS.r * Math.sin(d), { stroke: COLOR.line, width: LINE.thin });
      });
      fig.circle(spot.x, spot.y, LENS.spot, { fill: COLOR.device, stroke: COLOR.line, width: LINE.outline });
      box(fig, spot.x - 3.5, spot.y - 3, 7, 2, 0.5, COLOR.shade);
      [-2.2, 0, 2.2].forEach(function (x) {
        fig.rule(spot.x + x, spot.y - 1, spot.x + x, spot.y + 3.4, { stroke: COLOR.line, width: LINE.thin });
      });

      fig.circle(LENS.x, LENS.y, LENS.r, { fill: COLOR.device, stroke: COLOR.line, width: LINE.bold });
      fig.nest({ x: LENS.x, y: LENS.y }, function (f) {
        NEEDLES.forEach(function (n, i) {
          var k = firing(i, u);
          neuron(f, n.x - 5, n.tip + 9, k);
          shape(f, 'M' + (n.x - 1.7) + ',-19 L' + n.x + ',' + n.tip + ' L' + (n.x + 1.7) + ',-19 Z', COLOR.shade);
          f.circle(n.x, n.tip, 1.6 + k, { fill: k ? COLOR.activity : COLOR.line });
        });
        box(f, -21, -23.5, 42, 5, 1.5, COLOR.shade);
      });
    },

    meg: function (fig, u) {
      var m = MEG, n = m.sensors, src = m.source;
      var at = mix(src.from, src.to, (1 - Math.cos(u * 2 * Math.PI)) / 2);
      var sx = src.rx * Math.cos(at * Math.PI / 180), sy = m.y + src.ry * Math.sin(at * Math.PI / 180);
      shape(fig, m.chair, COLOR.shade);
      person(fig, POSE.meg, { brain: B, foot: ROOM.h });
      if (u > 0) for (var i = 0; i < m.rings.count; i++) {
        var k = (u * m.rings.rate + i / m.rings.count) % 1;
        fig.fade((1 - k * k) * ease(k, 0, 0.2), function () {
          fig.circle(sx, sy, src.r + k * m.rings.reach, { fill: 'none', stroke: COLOR.activity, width: LINE.bold });
        });
      }
      if (u > 0) fig.circle(sx, sy, src.r, { fill: COLOR.activity, stroke: COLOR.line, width: LINE.outline });
      shape(fig, m.helmet, COLOR.device);
      shape(fig, m.tank, COLOR.device);
      fig.path(m.sheen, { fill: COLOR.shade });
      line(fig, m.tank, COLOR.line, LINE.outline);
      box(fig, -m.lid.w / 2, m.lid.y, m.lid.w, m.lid.h, 4, COLOR.device);
      for (var j = 0; j < n.count; j++) {
        var deg = mix(n.from, n.to, j / (n.count - 1)), a = deg * Math.PI / 180;
        sensor(fig, n.reach * Math.cos(a), m.y + n.reach * Math.sin(a), 2.7,
          u > 0 ? Math.exp(-Math.pow((deg - at) / src.spread, 2)) : 0);
      }
    },

    eeg: function (fig, u) {
      var pose = POSE.eeg;
      var mid = AMP.x + AMP.w / 2;
      box(fig, mid - AMP.pole / 2, AMP.y + AMP.h, AMP.pole, ROOM.h - AMP.y - AMP.h - 4, 0, COLOR.shade);
      box(fig, mid - AMP.foot / 2, ROOM.h - 6, AMP.foot, 4, 2, COLOR.shade);
      person(fig, pose, { foot: ROOM.h, wear: function (f, outline) {
        shape(f, CAP.outline, COLOR.device, outline);
        line(f, CAP.seam, COLOR.shade, outline);
      } });
      var spots = CAP.electrodes.map(function (p) { return { x: pose.x + p[0] * SCALE, y: pose.y + p[1] * SCALE }; });
      spots.forEach(function (p, i) {
        var y = AMP.y + AMP.h * (0.2 + 0.6 * i / (spots.length - 1));
        line(fig, 'M' + r(p.x) + ',' + r(p.y) + ' C' + r(mix(p.x, AMP.x, 0.3)) + ',' + r(p.y - CAP.lift) + ' '
          + r(mix(p.x, AMP.x, 0.6)) + ',' + r(y) + ' ' + AMP.x + ',' + r(y), COLOR.quiet, LINE.outline);
      });
      spots.forEach(function (p, i) { sensor(fig, p.x, p.y, CAP.r * SCALE, glow(u, CAP.electrodes[i][0] / 100)); });
      box(fig, AMP.x, AMP.y, AMP.w, AMP.h, 3, COLOR.shade);
      [0, 1, 2, 3].forEach(function (i) {
        fig.circle(mid + (i - 1.5) * 6.5, AMP.y + AMP.h / 2, 1.9, { fill: u > 0 && i === 1 ? COLOR.activity : COLOR.device });
      });
    },

    fmri: function (fig, u) {
      var t = MRI.table, w = MRI.window, c = MRI.coils, pose = POSE.fmri;
      shape(fig, MRI.shell, COLOR.device);
      shape(fig, ellipse(MRI.face), COLOR.shade);
      shape(fig, ellipse(MRI.bore), COLOR.quiet);
      shape(fig, 'M-60,' + ROOM.h + ' V' + (t.y + t.h) + ' h16 V' + ROOM.h, COLOR.shade);
      shape(fig, 'M' + -ROOM.w / 2 + ',' + t.y + ' H-17.5 v' + t.h + ' H' + -ROOM.w / 2, COLOR.device);
      shape(fig, MRI.body, COLOR.clothes);
      shape(fig, MRI.arm, COLOR.skin);
      shape(fig, MRI.sleeve, COLOR.clothes);

      c.y.forEach(function (y) {
        for (var i = 0; i < c.count; i++) box(fig, c.x + i * c.step, y, c.w, c.h, 1.5, COLOR.shade);
      });
      box(fig, w.x, w.y, w.w, w.h, w.radius, COLOR.device);
      fig.rect(w.x, t.y, w.w - 4, t.h - 1, { fill: COLOR.device, stroke: COLOR.line, width: LINE.outline });
      fig.raw('<g transform="translate(' + pose.x + ' ' + pose.y + ') rotate(90)">');
      person(fig, { x: 0, y: 0 }, { brain: B, activity: function (f) {
        VOXEL.cells.forEach(function (v) {
          f.fade(Math.min(1, 1.5 * v[2] * oxygen(u)) * (u > 0), function () {
            f.rect(VOXEL.x + v[0] * VOXEL.size, VOXEL.y + v[1] * VOXEL.size, VOXEL.size, VOXEL.size, { fill: COLOR.activity });
          });
        });
      } });
      fig.raw('</g>');
      shape(fig, MRI.shoulders, COLOR.clothes);
      line(fig, MRI.collar, COLOR.line, LINE.thin);
      fig.rect(w.x, w.y, w.w, w.h, { radius: w.radius, fill: 'none', stroke: COLOR.line, width: LINE.outline });
    }
  };

  /* A ring with a core that lights up with `k`, from 0 to 1. */
  function sensor(fig, x, y, radius, k) {
    fig.circle(x, y, radius, { fill: COLOR.device, stroke: COLOR.line, width: LINE.outline });
    fig.circle(x, y, radius * 0.5, { fill: COLOR.quiet });
    fig.fade(k, function () { fig.circle(x, y, radius, { fill: COLOR.activity, stroke: COLOR.line, width: LINE.outline }); });
  }

  /* The part of the signal recorded by `u`, under its scene. */
  function monitor(fig, key, u) {
    var left = -ROOM.w / 2 + MONITOR.padX, w = ROOM.w - 2 * MONITOR.padX, h = MONITOR.h - 2 * MONITOR.padY;
    if (key === 'electrodes') {
      var row = h / SPIKES.length;
      SPIKES.forEach(function (times, i) {
        var y = MONITOR.padY + i * row;
        fig.rule(left, y + row - 1, left + w, y + row - 1, { stroke: COLOR.shade, width: LINE.thin });
        times.forEach(function (at) {
          if (at <= u) fig.rule(left + at * w, y, left + at * w, y + row - 1, { stroke: COLOR.activity, width: LINE.bold });
        });
      });
      return;
    }
    fig.rule(left, MONITOR.h / 2, left + w, MONITOR.h / 2, { stroke: COLOR.shade, width: LINE.thin });
    if (u <= 0) return;
    var n = Math.max(1, Math.round(u * MONITOR.samples)), d = '', y;
    for (var i = 0; i <= n; i++) {
      y = MONITOR.h / 2 - WAVE[key](u * i / n) * h / 2;
      d += (i ? 'L' : 'M') + r(left + u * i / n * w) + ',' + r(y);
    }
    line(fig, d, COLOR.activity, LINE.bold);
    fig.circle(left + u * w, y, MONITOR.dot, { fill: COLOR.line });
  }

  function draw(fig, step) {
    var t = PLAY.at(step === undefined ? PLAY.steps - 1 : step).t;
    COPY.panels.forEach(function (panel, i) {
      var cx = ROOM.w / 2 + COL * i, own = t - i * SCENE_TIME;
      var u = Math.max(0, Math.min(1, (own - ACT.show) / ACT.record));
      fig.fade(ease(own, 0, ACT.show), function () {
        fig.text([panel.name], { x: cx, y: NAME.y, role: 'slideBody', weight: 700 });
        fig.nest({ x: cx, y: ROOM.y }, function (f) { SCENE[panel.key](f, u); });
        fig.nest({ x: cx, y: SCREEN_Y }, function (f) { monitor(f, panel.key, u); });
        fig.text(panel.lines, { x: cx, y: CAPTION_Y, role: 'slideDetail', lineHeight: ROW.line });
      });
    });
  }

  /* Figure · 20.8 × 6.8 cm · played, 8 presses · four brain scanners in use, with what each records */
  window.BrainScannersFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Measuring Brain Activity', name: 'brain-scanners', className: 'brain-scanners-fig',
    ariaLabel: COPY.ariaLabel, person: person, onBrain: onBrain, brainScale: HEAD.brain.scale,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
