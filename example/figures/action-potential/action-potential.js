/* Action Potential — figure module.
   Two cards that share one spike, and the pair side by side. `NerveImpulse` (Helmholtz and
   Bernstein): a stimulus sets off a pulse that takes time to run along a nerve, and as it
   passes the recording electrode its shape appears on that electrode's own screen, so that
   the trace is not read as a place along the nerve. `IonChannels` (Hodgkin and Huxley): in a
   patch of membrane sodium ions flow in and the trace rises, then potassium ions flow out and
   it falls. The spike is drawn from a formula, not from a recording. Both share their size and
   layout with the `Galvani` and `Penfield` cards. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm;
  var TYPE = window.Config.figure.type;
  var F = window.Figure, ease = F.ease, mix = F.mix;

  /* 3 · Type */
  var TEXT = { name: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var ROW = { line: TEXT.label * 1.25 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                signal: 'var(--graphic-primary)', glow: 'var(--graphic-primary-tint)' };

  /* 5 · Layout */
  var LINE = { outline: 'var(--line-width-strong)', detail: 'var(--line-width)',
               trace: 'var(--line-width-very-strong)' };
  var SCENE = { y: 6, h: 38 };
  var NAME = { y: TEXT.name };
  var CAPTION = { y: SCENE.y + SCENE.h + ROW.line };
  var PAGE = { w: cm(4.0), h: NAME.y + CAPTION.y + TEXT.label / 3 };
  var TRACE = { x: 12, w: PAGE.w - 24, base: 40, h: 14, samples: 90 };
  var NERVE = { x: 8, y: 13, h: 6, stim: 14, record: 80 };
  var SCREEN = { x: 54, y: 24, w: 52, h: 21, radius: 3, trace: { x: 58, w: 44, base: 39, h: 11 } };
  var SPARK = { r: 1.45, inner: 2.5, outer: 4.7, rays: 6 };
  var PULSE = { r: 2.4, glow: 4.8 };
  var MEMBRANE = { x: 8, y: 13, h: 7 };
  var CHANNEL = { w: 3.4, open: 5, h: 11 };
  var ION = { r: 1.7, from: 6, to: 25, spread: 3.2, at: [0, 0.18, 0.36] };
  var PAIR_GAP = cm(0.4);

  /* 6 · Content */
  var ACT = {
    impulse: { spark: 0.2, run: { start: 0.4, dur: 1.6 }, caption: 2.0, end: 2.5 },
    ions: { open: 0.3, flow: { start: 0.2, dur: 1.1 }, rise: { start: 0.5, dur: 0.9 }, end: 1.8 }
  };
  /* The share of the trace drawn when the pulse reaches the electrode, and at the peak. */
  var SPIKE = { onset: 0.22, peak: 0.4 };
  var CHANNELS = [{ x: 39, ion: 'Na⁺', dir: 1, hue: COLOR.signal }, { x: 75, ion: 'K⁺', dir: -1, hue: COLOR.line }];
  var COPY = {
    impulse: {
      name:    'Nerve Impulse',
      caption: [{ t: 'Spike', cls: 'fig-accent-primary' }, { t: ' → timed and traced' }],
      speed:   '≈ 30 m/s →',
      ariaLabel: 'A nerve is stimulated at one end. An electrical pulse takes time to run along '
        + 'it, about 30 metres per second, and as it passes an electrode a screen wired to it shows '
        + 'its shape: a brief spike.'
    },
    ions: {
      name:    'Ion channels',
      caption: [{ t: 'Ions', cls: 'fig-accent-primary' }, { t: ' cross → spike' }],
      ariaLabel: 'A patch of a nerve cell membrane with two channels. Sodium ions flow in '
        + 'through one and the voltage trace rises, then potassium ions flow out through the '
        + 'other and it falls again: together they make the spike.'
    }
  };

  /* 7 · Steps */
  var IMPULSE_PLAY = F.beats([{}, { dur: ACT.impulse.end }]);
  var IONS_PLAY = F.beats([{}, { dur: ACT.ions.end }, { dur: ACT.ions.end }]);
  var PAIR = { steps: IMPULSE_PLAY.steps + IONS_PLAY.steps - 1, first: IMPULSE_PLAY.steps - 1 };
  PAIR.holds = IMPULSE_PLAY.holds.concat(IONS_PLAY.holds.map(function (s) { return s + PAIR.first; }));

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }

  /* A sharp rise and fall, then a shallow dip below rest. */
  function spike(u) {
    return Math.exp(-Math.pow((u - SPIKE.peak) / 0.07, 2)) - 0.22 * Math.exp(-Math.pow((u - 0.62) / 0.1, 2));
  }

  function trace(fig, box, upTo) {
    fig.rule(box.x, box.base, box.x + box.w, box.base,
      { stroke: COLOR.quiet, width: LINE.detail, line: 'dashed' });
    if (upTo <= 0) return;
    var pts = [], n = Math.ceil(TRACE.samples * upTo);
    for (var i = 0; i <= n; i++) {
      var u = upTo * i / n;
      pts.push({ x: box.x + box.w * u, y: box.base - box.h * spike(u) });
    }
    fig.path(polyline(pts), { fill: 'none', stroke: COLOR.signal, width: LINE.trace });
  }

  function spark(fig, x, y) {
    fig.circle(x, y, SPARK.r, { fill: COLOR.signal });
    for (var i = 0; i < SPARK.rays; i++) {
      var a = 2 * Math.PI * (i + 0.5) / SPARK.rays, ux = Math.cos(a), uy = Math.sin(a);
      fig.rule(x + ux * SPARK.inner, y + uy * SPARK.inner, x + ux * SPARK.outer, y + uy * SPARK.outer,
        { stroke: COLOR.signal, width: LINE.outline });
    }
  }

  function impulse(fig, step) {
    var t = IMPULSE_PLAY.at(step).t, a = ACT.impulse;
    var run = Math.max(0, Math.min(1, (t - a.run.start) / a.run.dur));
    var mid = NERVE.y + NERVE.h / 2, end = PAGE.w - NERVE.x;
    /* The pulse moves at one speed, and the trace is time: both follow `run` linearly. */
    var reach = (NERVE.record - NERVE.stim) / (end - NERVE.stim);
    var drawn = run < reach ? SPIKE.onset * run / reach : mix(SPIKE.onset, 1, (run - reach) / (1 - reach));
    fig.rect(NERVE.x, NERVE.y, end - NERVE.x, NERVE.h,
      { radius: NERVE.h / 2, fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    fig.rule(NERVE.record, NERVE.y + NERVE.h, NERVE.record, SCREEN.y, { stroke: COLOR.line, width: LINE.outline });
    fig.circle(NERVE.record, NERVE.y + NERVE.h, 1.6, { fill: COLOR.line });
    fig.rect(SCREEN.x, SCREEN.y, SCREEN.w, SCREEN.h,
      { radius: SCREEN.radius, fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    if (t > a.spark) spark(fig, NERVE.stim, mid);
    if (run > 0 && run < 1) {
      var x = mix(NERVE.stim, end, run);
      fig.circle(x, mid, PULSE.glow, { fill: COLOR.glow });
      fig.circle(x, mid, PULSE.r, { fill: COLOR.signal });
    }
    trace(fig, SCREEN.trace, drawn);
    fig.fade(ease(t, a.caption, 0.3), function () {
      fig.text(COPY.impulse.speed, { x: SCREEN.x / 2, y: SCREEN.y + SCREEN.h / 2 + TEXT.label / 3, role: 'slideDetail' });
      fig.text([COPY.impulse.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
    });
  }

  function membrane(fig, open) {
    var x = MEMBRANE.x, y = MEMBRANE.y, edge = PAGE.w - MEMBRANE.x;
    var cuts = CHANNELS.map(function (c, i) {
      var half = mix(0, CHANNEL.open, open[i]) / 2;
      return { from: c.x - half - CHANNEL.w, to: c.x + half + CHANNEL.w, half: half, x: c.x };
    });
    [x].concat(cuts.map(function (c) { return c.to; })).forEach(function (from, i) {
      var to = i < cuts.length ? cuts[i].from : edge;
      fig.rect(from, y, to - from, MEMBRANE.h, { fill: COLOR.body, stroke: COLOR.line, width: LINE.detail });
    });
    cuts.forEach(function (c, i) {
      var top = y - (CHANNEL.h - MEMBRANE.h) / 2;
      [c.x - c.half - CHANNEL.w, c.x + c.half].forEach(function (px) {
        fig.rect(px, top, CHANNEL.w, CHANNEL.h, { radius: CHANNEL.w / 2, fill: open[i] ? COLOR.glow : COLOR.body,
          stroke: open[i] ? COLOR.signal : COLOR.line, width: LINE.outline });
      });
    });
  }

  /* Sodium starts outside, above, and potassium inside; each ends on the other side. */
  function ions(fig, c, k) {
    var from = c.dir > 0 ? ION.from : ION.to, to = c.dir > 0 ? ION.to : ION.from;
    ION.at.forEach(function (lag, i) {
      var u = ease(k, lag, 1 - ION.at[ION.at.length - 1]);
      var aside = (i - 1) * ION.spread * Math.abs(2 * u - 1);
      fig.circle(c.x + aside, mix(from, to, u), ION.r, { fill: c.hue });
    });
  }

  function channels(fig, step) {
    var p = IONS_PLAY.at(step), a = ACT.ions, span = a.end;
    var since = [p.t, p.t - span];
    var open = since.map(function (t, i) {
      var shut = i === 0 ? 1 - ease(since[1], 0, a.open) : 1;
      return ease(t, 0, a.open) * shut;
    });
    var rise = ease(since[0], a.rise.start, a.rise.dur), fall = ease(since[1], a.rise.start, a.rise.dur);
    membrane(fig, open);
    CHANNELS.forEach(function (c, i) {
      ions(fig, c, Math.max(0, Math.min(1, (since[i] - a.flow.start) / a.flow.dur)));
      fig.text(c.ion, { x: c.x + 17, y: MEMBRANE.y - 3, role: 'slideDetail' });
    });
    trace(fig, TRACE, mix(mix(0, SPIKE.peak, rise), 1, fall));
  }

  function ionCard(fig, step) {
    channels(fig, step);
    var p = IONS_PLAY.at(step), a = ACT.ions;
    fig.fade(ease(p.t - a.end, a.rise.start + a.rise.dur, 0.3), function () {
      fig.text([COPY.ions.caption], { x: PAGE.w / 2, y: CAPTION.y, role: 'slideDetail' });
    });
  }

  function card(key, title, name, play, scene) {
    return {
      width: PAGE.w, height: PAGE.h,
      title: title, name: name, className: name + '-fig',
      ariaLabel: COPY[key].ariaLabel,
      steps: play.steps, autoplay: play.autoplay, holds: play.holds,
      draw: function (fig, step) {
        fig.text([COPY[key].name], { x: PAGE.w / 2, y: NAME.y, role: 'slideBody' });
        fig.nest({ x: 0, y: NAME.y }, function (f) { scene(f, step); });
      }
    };
  }
  /* Figure · 4.0 × 2.4 cm · played, 1 press · a pulse runs along a nerve and is traced */
  var IMPULSE = window.NerveImpulseFigure = card('impulse', 'Helmholtz and Bernstein: Nerve Impulse',
    'nerve-impulse', IMPULSE_PLAY, impulse);
  /* Figure · 4.0 × 2.4 cm · played, 2 presses · ions cross a membrane and make a spike */
  var IONS = window.IonChannelsFigure = card('ions', 'Hodgkin and Huxley: Ion Channels',
    'ion-channels', IONS_PLAY, ionCard);
  /* The membrane and its trace without the card's name and caption, for figures that zoom in on it. */
  IONS.scene = { w: PAGE.w, h: SCENE.y + SCENE.h, draw: channels };

  function drawPair(fig, step) {
    var s = step == null ? PAIR.steps - 1 : step;
    fig.nestModule(IMPULSE, { x: 0, y: 0, step: Math.min(s, PAIR.first) });
    fig.nestModule(IONS, { x: PAGE.w + PAIR_GAP, y: 0, step: Math.max(0, s - PAIR.first) });
  }

  /* Figure · 8.4 × 2.4 cm · played, 3 presses · the impulse card beside the ion card */
  window.ActionPotentialFigure = {
    width: 2 * PAGE.w + PAIR_GAP, height: PAGE.h,
    title: 'Action Potential', name: 'action-potential', className: 'action-potential-fig',
    ariaLabel: IMPULSE.ariaLabel + ' ' + IONS.ariaLabel,
    parts: [IMPULSE, IONS],
    steps: PAIR.steps, autoplay: IMPULSE_PLAY.autoplay, holds: PAIR.holds,
    draw: drawPair
  };
})();
