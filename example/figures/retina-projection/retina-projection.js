/* Retina projection — figure module.
   Continues `SeeingFigure`: the same pear, eye and retina close-up, in the same places. Press 1:
   light from the pear crosses in the lens and lands on the retina, as an upside-down image.
   Press 2: the pear rises and its image slides down. Press 3: it sinks and the image slides up.
   Press 4: the view splits into patches, each
   mapped to its own patch of retina, and the middle one is picked out. Press 5: that patch of
   retina opens into the close-up, and its nerve splits into the roughly 40 channels that report
   on the patch, one per type of RGC, where the brain stood before.
   The eye is a schematic one: every ray is a straight line through the centre of the lens,
   which is what sets where an image lands, and leaves out the bending at the cornea. The
   spikes are illustrative, not recordings. `SeeingFigure` (figures/seeing/) must load first.

   `NightVisionFigure` opens on the last frame above and takes things away. Press 1: the light
   goes, and the cones drop out. Press 2: all but a few channels go: the ON ones are silent and
   the OFF ones fire all the time. Press 3: a faint light comes on in the picked patch and stays:
   the ON channels start firing and the OFF channels stop. Simplified: rods feed the ganglion
   cells here directly, where a real eye passes their signal through further cells, and the four
   channels stand for "a few". */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var ease = window.Figure.ease, mix = window.Figure.mix;
  var S = window.SeeingFigure;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: 180 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', light: 'var(--graphic-tertiary)',
                settled: 'var(--graphic-primary-tint)' };
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)',
               lit: 'var(--line-width-very-strong)' };

  /* 5 · Layout */
  /* The pear's width to its height, and how far it moves up and down. */
  var ITEM = { aspect: 0.63, travel: 32, gap: 3 };
  /* How many patches the view splits into, how wide they are, and the one picked out, counted
     from the top. */
  var PATCH = { count: 5, w: 40, picked: 2, tick: 4 };
  var BEAM = { opacity: 0.28 };
  /* Two columns of RGCs and their axons, fed by the nerve through the bar at their left. */
  var CHANNELS = { x: 466, y: 27, row: 6.6, column: 39, rows: 20, soma: 2.4, axon: 33, bus: 6, bend: 10 };
  var SPIKES = { channel: { w: 4, h: 3.5 }, nerve: { w: 8.5, h: 9 }, speed: 0.45, every: 55, sparse: 140 };
  /* In the dark: how much of the view's and a gone channel's look goes, the channels that stay,
     the light that comes on in the picked patch (how much darkness it lifts there, when it
     reaches the retina, in seconds into the third press, and how long it takes to get there),
     and the rods that catch it. */
  var NIGHT = { dim: 0.85, silent: 0.85, on: [23, 27], off: [32, 36], label: 5, every: 0.3, speed: 40,
                lift: 0.7, arrive: 0.9, travel: 0.7, rods: [1, 3], foot: 152 };

  /* 6 · Content */
  var ACT = { light: { start: 0.1, dur: 1.1 }, image: { start: 1.1, dur: 0.4 }, start: 0.1,
              clear: 0.5, split: { start: 0.9, dur: 0.4 }, pick: { start: 1.5, dur: 0.9 },
              nerve: 2.2, channel: { start: 2.7, every: 0.04 }, fade: 0.3 };
  var COPY = {
    pear: { name: 'A pear' },
    eye: { name: 'Eye' },
    retina: { name: 'Retina' },
    channels: { name: 'About 40 channels' },
    ariaLabel: 'A pear in front of an eye. Light from the pear crosses in the lens and forms an '
      + 'upside-down image on the retina, which moves down when the pear rises and up when it '
      + 'sinks. Then the view is split into patches, each seen by its own patch of the retina, and '
      + 'the middle pair is highlighted. A close-up of that patch of retina shows its rods and '
      + 'cones, bipolar cells and ganglion cells, whose nerve splits into about 40 channels, one for '
      + 'each type of ganglion cell, each sending its own spikes.'
  };
  var DARK = {
    channels: { name: 'A few channels' },
    on: 'ON', off: 'OFF', light: 'Light on', dusk: 1.8, few: 1.6,
    ariaLabel: 'The same pear, eye and retina in near darkness. The view goes dark and the cones '
      + 'drop out of the retina\'s circuit. Of about 40 channels only a few stay: the ON channels '
      + 'silent, the OFF channels firing. A faint light then comes on in one patch of the view: the '
      + 'ON channels start sending spikes and the OFF channels stop.'
  };
  /* The darkness figure's beats. */
  var DUSK = [{}, { dur: 2.6 }, { dur: 2.2 }, { dur: 3.5 }];
  var NIGHTFALL = window.Figure.beats(DUSK);

  /* 7 · Steps */
  /* `at` is the pear's height, from 1 at the top to -1 at the bottom. */
  var BEAT = [{ at: 0 }, { at: 0, dur: 1.6 }, { at: 1, dur: 1.8 }, { at: -1, dur: 2.6 }, { at: 0, dur: 2.6 }, { at: 0, dur: 5.5 }];
  var PLAY = window.Figure.beats(BEAT);

  /* 8 · Derived */
  function seconds(beat) { return BEAT.slice(1, beat + 1).reduce(function (sum, b) { return sum + b.dur; }, 0); }
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var at = S.layout, eye = { x: at.eye.x, y: at.axis };
    var top = at.axis - ITEM.travel - at.pear.h / 2;
    _geo = {
      pear: at.pear, eye: eye, retina: at.eye.retina, zoom: at.zoom, nerveY: at.nerveY,
      lens: { x: eye.x - at.eye.lens, y: eye.y },
      patch: { top: top, h: (at.axis - top) * 2 / PATCH.count },
      /* When the view splits, and when the close-up opens, in seconds. */
      split: seconds(3), open: seconds(4)
    };
    return _geo;
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function xy(p) { return r(p.x) + ',' + r(p.y); }

  /* Where light from `p` lands: on along the line through the lens, to the retina. */
  function project(p) {
    var g = GEO(), len = Math.hypot(g.lens.x - p.x, g.lens.y - p.y);
    var ux = (g.lens.x - p.x) / len, uy = (g.lens.y - p.y) / len;
    var along = (g.lens.x - g.eye.x) * ux + (g.lens.y - g.eye.y) * uy, off = g.lens.x - g.eye.x;
    var far = -along + Math.sqrt(along * along - off * off + g.retina * g.retina);
    return { x: g.lens.x + ux * far, y: g.lens.y + uy * far };
  }

  /* The beam from the two points `ends` through the lens, `reach` of the way to the retina. */
  function beam(fig, ends, reach) {
    if (reach <= 0) return;
    var g = GEO(), hits = ends.map(project);
    var lensAt = (g.lens.x - ends[0].x) / (hits[0].x - ends[0].x);
    var sides = ends.map(function (from, i) {
      if (reach <= lensAt) return [from, mix(from, g.lens, reach / lensAt)];
      return [from, g.lens, mix(g.lens, hits[i], (reach - lensAt) / (1 - lensAt))];
    });
    fig.path('M ' + sides[0].map(xy).join(' L ') + ' L ' + sides[1].slice().reverse().map(xy).join(' L ') + ' Z',
      { fill: COLOR.light, opacity: BEAM.opacity });
    sides.forEach(function (pts) {
      fig.path('M ' + pts.map(xy).join(' L '), { fill: 'none', stroke: COLOR.light, width: LINE.detail });
    });
  }

  /* The pear at height `at`, its light `reach` of the way to the retina, and its image. */
  function sight(fig, at, reach, image, item) {
    var g = GEO(), h = g.pear.h, y = g.eye.y - at * ITEM.travel;
    var ends = [{ x: g.pear.x, y: y - h / 2 }, { x: g.pear.x, y: y + h / 2 }], hits = ends.map(project);
    beam(fig, ends, reach);
    if (item) S.pear(fig, g.pear.x, y, h);

    fig.fade(image, function () {
      var scale = Math.hypot(hits[0].x - hits[1].x, hits[0].y - hits[1].y) / h;
      var inward = h * ITEM.aspect * scale / 2 + ITEM.gap;
      /* A negative scale turns the pear upside down, as the lens does. */
      fig.nest({ x: (hits[0].x + hits[1].x) / 2 - inward, y: (hits[0].y + hits[1].y) / 2, scale: -scale },
        function (f) { S.pear(f, 0, 0, h); });
    });
  }

  function patchEdge(i) { var g = GEO(); return { x: g.pear.x, y: g.patch.top + i * g.patch.h }; }

  /* `since` seconds into the split: the pear returns to the middle, the view becomes a column of
     patches, their borders are carried on to the retina, and light runs from the picked one. As
     `dark` grows to 1 the view goes black and the beam goes out; `night` is how far the light
     that then comes on in the picked patch has got, from 0 to 1. */
  function view(fig, since, dark, night) {
    var g = GEO(), back = ease(since, 0, ACT.split.start);
    var split = ease(since, ACT.split.start, ACT.split.dur);
    var left = g.pear.x - PATCH.w / 2, picked = patchEdge(PATCH.picked).y;

    var ends = [patchEdge(PATCH.picked), patchEdge(PATCH.picked + 1)];
    fig.fade(1 - (dark || 0), function () { beam(fig, ends, ease(since, ACT.pick.start, ACT.pick.dur)); });
    if (night) beam(fig, ends, night);
    fig.fade(split, function () {
      fig.rect(left, picked, PATCH.w, g.patch.h, { fill: COLOR.light, opacity: BEAM.opacity });
    });
    S.pear(fig, g.pear.x, g.eye.y - mix(BEAT[3].at, 0, back) * ITEM.travel, g.pear.h);
    function black(i, count, opacity) {
      fig.rect(left, patchEdge(i).y, PATCH.w, count * g.patch.h, { fill: COLOR.line, opacity: opacity });
    }
    if (dark) {
      black(0, PATCH.picked, NIGHT.dim * dark);
      black(PATCH.picked, 1, NIGHT.dim * dark * (1 - NIGHT.lift * (night || 0)));
      black(PATCH.picked + 1, PATCH.count - PATCH.picked - 1, NIGHT.dim * dark);
    }
    fig.fade(split, function () {
      for (var i = 0; i < PATCH.count; i++) {
        fig.rect(left, patchEdge(i).y, PATCH.w, g.patch.h, { fill: 'none', stroke: COLOR.quiet, width: LINE.detail });
      }
      fig.rect(left, picked, PATCH.w, g.patch.h, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
      for (var j = 0; j <= PATCH.count; j++) {
        var at = project(patchEdge(j)), dx = (at.x - g.eye.x) / g.retina, dy = (at.y - g.eye.y) / g.retina;
        fig.rule(at.x - dx * PATCH.tick, at.y - dy * PATCH.tick, at.x + dx * PATCH.tick, at.y + dy * PATCH.tick,
          { stroke: COLOR.line, width: LINE.detail });
      }
    });
  }

  /* The nerve from the close-up's lower edge to the channels, with its spikes. */
  function nerve(fig, since, every) {
    var g = GEO(), x = g.zoom.x + g.zoom.nerve, y = g.nerveY, bend = CHANNELS.bend;
    var pts = [{ x: x, y: g.zoom.y + g.zoom.h / 2 }];
    for (var i = 0; i <= 8; i++) {
      var t = i / 8;
      pts.push({ x: x + bend * t * t, y: y - bend * (1 - t) * (1 - t) });
    }
    pts.push({ x: CHANNELS.x - CHANNELS.bus, y: y });
    var line = S.track(pts), spikes = [];
    for (var d = since * SPIKES.speed * line.length; d > 0; d -= every || SPIKES.every) spikes.push(d);
    S.fibre(fig, line, spikes, SPIKES.nerve);
  }

  function channelAt(i) {
    return { x: CHANNELS.x + Math.floor(i / CHANNELS.rows) * CHANNELS.column + CHANNELS.soma,
             y: CHANNELS.y + (i % CHANNELS.rows) * CHANNELS.row };
  }

  /* An RGC at `at` and its axon, with a spike each distance in `spikes` along it. */
  function cell(fig, at, spikes) {
    var line = S.track([at, { x: at.x + CHANNELS.axon, y: at.y }]);
    S.fibre(fig, line, spikes, SPIKES.channel);
    fig.circle(at.x, at.y, CHANNELS.soma, { fill: COLOR.settled, stroke: COLOR.line, width: LINE.detail });
  }

  /* Channel `i` in daylight: its one spike runs at a pace and place of its own. */
  function channel(fig, i, since) {
    var v = Math.sin((i + 1) * 12.9898) * 43758.5453, own = v - Math.floor(v);
    cell(fig, channelAt(i), [(since * SPIKES.speed * (0.7 + own) + own * 7) % 1 * CHANNELS.axon]);
  }

  /* The bar that shares the nerve out among the channels. */
  function bus(fig) {
    var x = CHANNELS.x - CHANNELS.bus;
    fig.rule(x, CHANNELS.y, x, Math.max(GEO().nerveY, CHANNELS.y + (CHANNELS.rows - 1) * CHANNELS.row),
      { stroke: COLOR.line, width: LINE.outline });
  }

  function spot() { var g = GEO(); return { x: g.eye.x + g.retina, y: g.eye.y }; }

  /* `since` seconds into the close-up: it opens from the picked patch of retina, then its nerve
     runs out and splits into the channels. */
  function channels(fig, since) {
    var g = GEO();
    fig.fade(ease(since, 0, ACT.fade), function () { S.name(fig, COPY.retina, g.zoom.x); });
    S.closeup(fig, spot(), g.zoom, since);
    fig.fade(ease(since, ACT.nerve, ACT.fade), function () { nerve(fig, since - ACT.nerve); });
    fig.fade(ease(since, ACT.channel.start, ACT.fade), function () {
      bus(fig);
      S.name(fig, COPY.channels, CHANNELS.x + CHANNELS.column);
    });
    function appear(i) {
      fig.fade(ease(since, ACT.channel.start + i * ACT.channel.every, ACT.fade), function () { channel(fig, i, since); });
    }
    for (var i = 0; i < 2 * CHANNELS.rows; i++) appear(i);
  }

  function draw(fig, step) {
    var p = PLAY.at(step), g = GEO(), since = p.t - g.split;
    S.name(fig, COPY.pear, g.pear.x);
    S.name(fig, COPY.eye, g.eye.x);
    S.eyeball(fig);
    if (since <= 0) {
      var arriving = p.i <= 1;
      sight(fig, mix(p.from.at, p.to.at, ease(p.u, ACT.start, p.to.dur - ACT.start)),
        arriving ? ease(p.u, ACT.light.start, ACT.light.dur) : 1,
        arriving ? ease(p.u, ACT.image.start, ACT.image.dur) : 1, true);
      return;
    }
    var clear = ease(since, 0, ACT.clear);
    if (clear < 1) fig.fade(1 - clear, function () { sight(fig, BEAT[3].at, 1, 1, false); });
    view(fig, since);
    if (p.t > g.open) channels(fig, p.t - g.open);
  }

  /* A steady train of spikes on a channel, those sent from `first` to `last`, seen at `t`. */
  function steady(t, first, last) {
    var spikes = [];
    for (var at = first; at < Math.min(t, last); at += NIGHT.every) spikes.push((t - at) * NIGHT.speed);
    return spikes.filter(function (d) { return d < CHANNELS.axon; });
  }

  /* The channels as the light goes: `few` from 0, all of them, to 1, only those that stay. An ON
     channel starts firing at `hit`, an OFF channel stops. */
  function nightChannels(fig, t, clock, few, hit) {
    function one(i) {
      var at = channelAt(i), on = NIGHT.on.indexOf(i) >= 0, off = NIGHT.off.indexOf(i) >= 0;
      if (few < 1) fig.fade(1 - few, function () { channel(fig, i, clock); });
      if (few > 0) fig.fade(on || off ? few : few * (1 - NIGHT.silent), function () {
        cell(fig, at, on ? steady(t, hit, Infinity) : off ? steady(t, 0, hit) : []);
      });
      if (on || off) fig.fade(few, function () {
        fig.text(on ? DARK.on : DARK.off, { x: at.x + CHANNELS.axon + NIGHT.label, y: at.y + 4,
          role: 'slideDetail', align: 'start', weight: 700 });
      });
    }
    for (var i = 0; i < 2 * CHANNELS.rows; i++) one(i);
  }

  function drawNight(fig, step) {
    var t = NIGHTFALL.at(step).t, g = GEO();
    var second = DUSK[1].dur, third = second + DUSK[2].dur;
    var dark = ease(t, 0.2, DARK.dusk), few = ease(t, second + 0.2, DARK.few);
    var clock = seconds(5) - g.open + t, hits = {}, lit = third + NIGHT.arrive;
    var reach = ease(t, lit - NIGHT.travel, NIGHT.travel);
    NIGHT.rods.forEach(function (rod) { hits[rod] = clock - t + lit; });

    S.name(fig, COPY.pear, g.pear.x);
    S.name(fig, COPY.eye, g.eye.x);
    S.name(fig, COPY.retina, g.zoom.x);
    fig.fade(1 - few, function () { S.name(fig, COPY.channels, CHANNELS.x + CHANNELS.column); });
    fig.fade(few, function () { S.name(fig, DARK.channels, CHANNELS.x + CHANNELS.column); });
    S.eyeball(fig);
    view(fig, g.open, dark, reach);
    fig.fade(reach, function () {
      fig.text(DARK.light, { x: g.pear.x, y: NIGHT.foot, role: 'slideDetail', weight: 700 });
    });
    S.closeup(fig, spot(), g.zoom, clock, { level: dark, from: clock - t + 0.2, hits: hits });
    if (few < 1) fig.fade(1 - few, function () { nerve(fig, clock - ACT.nerve); });
    if (few > 0) fig.fade(few, function () { nerve(fig, clock - ACT.nerve, SPIKES.sparse); });
    bus(fig);
    nightChannels(fig, t, clock, few, lit);
  }

  /* Figure · 20.8 × 6.4 cm · played, 3 presses · in near darkness a few channels remain: when a light comes on ON cells fire and OFF cells stop */
  window.NightVisionFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Night Vision', name: 'night-vision', className: 'retina-projection-fig',
    ariaLabel: DARK.ariaLabel,
    steps: NIGHTFALL.steps, autoplay: NIGHTFALL.autoplay, holds: NIGHTFALL.holds,
    draw: drawNight
  };

  /* Figure · 20.8 × 6.4 cm · played, 5 presses · a pear's image on the retina, one patch of it, and the 40 channels of RGCs reporting it */
  window.RetinaProjectionFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Retina Projection', name: 'retina-projection', className: 'retina-projection-fig',
    ariaLabel: COPY.ariaLabel,
    steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds,
    draw: draw
  };
})();
