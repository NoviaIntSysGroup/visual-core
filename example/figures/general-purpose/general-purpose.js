/* General Purpose — figure modules.
   Two played figures for the two columns of the One Model, Many Tasks slide, on one row pitch
   and one row timing so they rhyme. Every row reads input → model → answer; data waits left of
   its model, then slides in, so it needs no room of its own. Before: one small model per task,
   each learning from its own data. After: one model learns from one big pile, then answers
   every prompt card through buses. GeneralPurposeFigure sets the two either side of a 2020
   mark on a time arrow, so the change reads as a shift in time: before plays, the after side
   fades in past the mark, then plays. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, F = window.Figure, D = window.Diagram;

  /* 2 · Canvas */
  var PAGE = { w: cm(10.1), margin: cm(0.3) };
  var PAIR_GAP = cm(0.6);

  /* 3 · Type */
  var TEXT = { label: TYPE.slideBody.size };
  var MID = TEXT.label * 0.35;
  var LEAD = TEXT.label * 1.2;

  /* 4 · Colour */
  var COLOR = { body: 'var(--graphic-soft)', edge: 'var(--edges)',
                model: 'var(--graphic-primary)', data: 'var(--graphic-tertiary)' };
  var TINT = { model: 'var(--graphic-primary-tint)', data: 'var(--graphic-tertiary-tint)' };
  var ACCENT = { model: 'fig-accent-primary', data: 'fig-accent-tertiary' };

  /* 5 · Layout */
  var LINE = { detail: 'var(--line-width)', mark: 'var(--line-width-strong)' };
  var GAP = D.defaults.gap;
  var PULSE = { r: 2.5 };
  var SLIDE = 12;
  var NARROW = { pitch: 56, labelGap: 10,
                 net: { w: 44, h: 30, layers: [2, 3, 2], node: 3 },
                 stack: { w: 14, h: 14, step: 2.5, sheets: 3 } };
  var ITEM = { photo: 26, mail: { w: 30, h: 20 }, phrase: { h: 18, pad: 5 } };
  var WAIT = 8;
  var WIDE = { net: { size: 64, layers: [3, 4, 4, 3], node: 3.4 },
               stack: { w: 28, h: 20, step: 3, sheets: 4 } };
  var CARD = { h: 20, pad: 4, photo: 13, mail: { w: 16, h: 11 }, picRadius: 2 };
  var AXIS = { gap: 8, tick: 3 };

  /* 6 · Content */
  var TASKS = [
    { item: 'photo', prompt: 'What is this?', answer: 'mountain', model: 'Image classifier', data: ['Labelled', 'photos'] },
    { item: 'mail', prompt: 'Is this spam?', answer: 'spam', model: 'Spam filter', data: ['Sorted', 'emails'] },
    { item: 'phrase', phrase: 'Thank you', prompt: 'In Finnish: Thank you', answer: 'Kiitos', model: 'Translator',
      data: ['Translated', 'sentences'] }
  ];
  var COPY = {
    pile: ['Text and images', 'from the web'],
    shift: '2020',
    model: ['Vision', 'language', 'model'],
    before: { ariaLabel: 'One at a time, three small models each learn one task from their own data: '
      + 'labelled photos, sorted emails, translated sentences. Each then answers only its own kind of input.' },
    after: { ariaLabel: 'One vision-language model learns once from text and images from the web. Prompts that say '
      + 'what to do then make it name a photo, spot spam and translate.' }
  };

  /* 7 · Steps */
  var TRAIN_ACT = { show: 0.3, wait: 1.0, enter: 0.5, light: 1.3, lit: 0.4 };
  var ROW_ACT = { show: 0.5, pulse: 1.2 };
  var RUN = 1.8;
  var PRESS = { prompt: 2 * ROW_ACT.show + ROW_ACT.pulse, train: RUN };
  PRESS.row = RUN + PRESS.prompt;
  function each(dur) { return TASKS.map(function () { return { dur: dur }; }); }
  var BEFORE_PLAY = F.beats([{}].concat(each(PRESS.row)));
  var AFTER_PLAY = F.beats([{}, { dur: PRESS.train }].concat(each(PRESS.prompt)));
  var CROSS = 1.0;
  var PAIR = { cross: BEFORE_PLAY.steps - 1, crossFrames: Math.round(CROSS * 1000 / BEFORE_PLAY.autoplay) };
  PAIR.steps = PAIR.cross + PAIR.crossFrames + AFTER_PLAY.steps;
  PAIR.holds = BEFORE_PLAY.holds.concat([PAIR.cross],
    AFTER_PLAY.holds.map(function (h) { return h + PAIR.cross + PAIR.crossFrames; }));

  /* 8 · Derived */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var m = PAGE.margin, room = PAGE.w - 2 * m, last = TASKS.length - 1, P = NARROW.pitch;
    var top = m + NARROW.net.h / 2;
    var h = top + last * P + NARROW.net.h / 2 + NARROW.labelGap + MID + m;
    function widest(f) { return Math.max.apply(null, TASKS.map(f)); }
    var answerW = widest(function (t) { return textWidth(t.answer, true); });
    var phraseW = widest(function (t) { return t.phrase ? textWidth(t.phrase) + 2 * ITEM.phrase.pad : 0; });
    var cardW = widest(function (t) { return cardInset(t) + textWidth(t.prompt) + CARD.pad; });
    var itemW = Math.max(ITEM.photo, ITEM.mail.w, phraseW);
    var nLink = (room - itemW - NARROW.net.w - answerW) / 2, wLink = (room - cardW - WIDE.net.size - answerW) / 2;
    var nCx = m + itemW + nLink + NARROW.net.w / 2, wCx = m + cardW + wLink + WIDE.net.size / 2;
    return (_geo = {
      h: h, mid: top + last * P / 2,
      rows: TASKS.map(function (_, i) { return top + i * P; }),
      phraseW: phraseW, cardW: cardW,
      narrow: { cx: nCx, answerX: nCx + NARROW.net.w / 2 + nLink },
      wide: { cx: wCx, answerX: wCx + WIDE.net.size / 2 + wLink,
              busIn: m + cardW + wLink / 2, busOut: wCx + WIDE.net.size / 2 + wLink / 2 }
    });
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function label(fig, t, x, y, cls, align) {
    var lines = [].concat(t);
    fig.text(lines.map(function (l) { return cls ? [{ t: l, cls: cls }] : l; }),
      { x: x, y: y + MID - (lines.length - 1) * LEAD / 2, align: align, role: 'slideBody', lineHeight: LEAD });
  }
  function textWidth(t, accent) {
    var ctx = document.createElement('canvas').getContext('2d');
    ctx.font = (accent ? 'italic 700 ' : '400 ') + TEXT.label + 'px ' + window.Config.figure.font;
    return ctx.measureText(t).width;
  }
  function diagram() {
    return D.create(PAGE.w, GEO().h, { className: 'general-purpose-diagram', fontSize: TEXT.label });
  }
  function place(fig, d, id) {
    fig.place(d.render('general-purpose-' + id), { x: 0, y: 0, w: PAGE.w });
  }
  function pulse(fig, pts, k) {
    if (k <= 0 || k >= 1) return;
    var lens = pts.slice(1).map(function (p, i) { return Math.hypot(p.x - pts[i].x, p.y - pts[i].y); });
    var s = k * lens.reduce(function (a, b) { return a + b; }, 0), i = 0;
    while (i < lens.length - 1 && s > lens[i]) s -= lens[i++];
    fig.fade(Math.min(1, 6 * k, 6 * (1 - k)), function () {
      var p = F.mix(pts[i], pts[i + 1], lens[i] ? s / lens[i] : 0);
      fig.circle(p.x, p.y, PULSE.r, { fill: COLOR.model });
    });
  }
  function row(t, s) {
    return { come: F.ease(t, s, ROW_ACT.show), go: clamp((t - s - ROW_ACT.show) / ROW_ACT.pulse),
             answer: F.ease(t, s + ROW_ACT.show + ROW_ACT.pulse, ROW_ACT.show) };
  }

  function photo(fig, x, cy, p) {
    var y = cy - p / 2;
    fig.path('M' + r(x + p * 0.12) + ' ' + r(y + p * 0.85) + ' L' + r(x + p * 0.45) + ' ' + r(y + p * 0.35)
      + ' L' + r(x + p * 0.88) + ' ' + r(y + p * 0.85) + ' Z', { fill: COLOR.data });
    fig.circle(x + p * 0.72, y + p * 0.28, p * 0.12, { fill: COLOR.data });
  }
  function mail(fig, x, cy, m) {
    var y = cy - m.h / 2;
    fig.path('M' + r(x) + ' ' + r(y) + ' L' + r(x + m.w / 2) + ' ' + r(y + m.h * 0.55) + ' L' + r(x + m.w) + ' ' + r(y),
      { fill: 'none', stroke: COLOR.data, width: LINE.mark });
  }
  function item(d, task, name, x, cy) {
    if (task.item === 'photo') return d.node(name, { x: x, y: cy - ITEM.photo / 2, w: ITEM.photo, h: ITEM.photo, frame: true });
    if (task.item === 'mail') return d.node(name, { x: x, y: cy - ITEM.mail.h / 2, w: ITEM.mail.w, h: ITEM.mail.h, frame: true });
    var h = ITEM.phrase.h;
    d.node(name, { x: x, y: cy - h / 2, w: GEO().phraseW, h: h, frame: true, label: task.phrase,
      appearance: { label: COLOR.data } });
  }
  function itemPicture(fig, task, x, cy) {
    if (task.item === 'photo') photo(fig, x, cy, ITEM.photo);
    if (task.item === 'mail') mail(fig, x, cy, ITEM.mail);
  }
  function cardPic(task) {
    return task.item === 'photo' ? { w: CARD.photo, h: CARD.photo } : task.item === 'mail' ? CARD.mail : null;
  }
  function cardInset(task) {
    var pic = cardPic(task);
    return CARD.pad + (pic ? pic.w + CARD.pad : 0);
  }
  function card(d, task, name, x, cy) {
    var pic = cardPic(task);
    d.node(name, { x: x, y: cy - CARD.h / 2, w: GEO().cardW, h: CARD.h, frame: true,
      label: [{ lines: [task.prompt] }], align: 'start',
      padding: { x: cardInset(task), top: 0, bottom: 0 },
      appearance: { stroke: COLOR.data, fill: TINT.data, label: COLOR.data } });
    if (pic) d.node(name + '-pic', { x: x + CARD.pad, y: cy - pic.h / 2, w: pic.w, h: pic.h, frame: true,
      radius: CARD.picRadius });
  }
  function cardPicture(fig, task, x, cy) {
    if (task.item === 'photo') photo(fig, x + CARD.pad, cy, CARD.photo);
    if (task.item === 'mail') mail(fig, x + CARD.pad, cy, CARD.mail);
  }

  function net(fig, id, cx, cy, w, h, layers, node, lit) {
    var tall = Math.max.apply(null, layers);
    function paint(key, stroke, fill) {
      var d = diagram();
      layers.forEach(function (n, l) {
        for (var k = 0; k < n; k++) d.node(l + '-' + k, { shape: 'circle', frame: true, w: 2 * node, h: 2 * node,
          x: cx - w / 2 + l * (w - 2 * node) / (layers.length - 1),
          y: cy - node + (k - (n - 1) / 2) * (h - 2 * node) / (tall - 1),
          appearance: { stroke: stroke, fill: fill } });
        if (l) for (var a = 0; a < layers[l - 1]; a++) for (var b = 0; b < n; b++)
          d.edge((l - 1) + '-' + a, l + '-' + b, { gap: 0, appearance: { color: stroke, width: LINE.detail } });
      });
      place(fig, d, id + '-' + key);
    }
    if (lit < 1) paint('idle', COLOR.edge, COLOR.body);
    if (lit > 0) fig.fade(lit, function () { paint('lit', COLOR.model, TINT.model); });
  }
  function stack(fig, cx, cy, s) {
    var w = s.w + (s.sheets - 1) * s.step, h = s.h + (s.sheets - 1) * s.step, x = cx - w / 2, y = cy - h / 2;
    for (var k = s.sheets - 1; k >= 0; k--) fig.rect(x + k * s.step, y + k * s.step, s.w, s.h,
      { radius: D.defaults.radius / 2, fill: TINT.data, stroke: COLOR.data, width: LINE.detail });
    return w / 2;
  }
  function train(fig, t, cx, cy, s, half, name) {
    var a = TRAIN_ACT, show = F.ease(t, 0, a.show), enter = F.ease(t, a.wait, a.enter);
    var away = half + WAIT + (s.w + (s.sheets - 1) * s.step) / 2;
    if (show > 0 && enter < 1) fig.fade(show * (1 - enter), function () {
      var x = F.mix(cx - away, cx, enter), pile = stack(fig, x, cy, s);
      label(fig, name, x - pile - GAP, cy, ACCENT.data, 'end');
    });
    return F.ease(t, a.light, a.lit);
  }

  function drawBefore(fig, step) {
    var g = GEO(), p = g.narrow, t = BEFORE_PLAY.at(step).t, n = NARROW.net, half = n.w / 2;
    TASKS.forEach(function (task, i) {
      var y = g.rows[i], local = t - i * PRESS.row, ro = row(local, RUN), id = 'before-' + i;
      var lit = train(fig, local, p.cx, y, NARROW.stack, half, task.data);
      net(fig, id, p.cx, y, n.w, n.h, n.layers, n.node, lit);
      fig.fade(lit, function () { label(fig, task.model, p.cx, y + n.h / 2 + NARROW.labelGap); });
      if (ro.come <= 0) return;
      fig.fade(ro.come, function () {
        var x = F.mix(PAGE.margin - SLIDE, PAGE.margin, ro.come), d = diagram(), answer = { x: p.answerX - GAP, y: y };
        item(d, task, 'in', x, y);
        d.node('model', { x: p.cx - half, y: y - n.h / 2, w: n.w, h: n.h });
        d.edge('in.e', 'model.w', { arrow: true });
        d.edge('model.e', answer, { arrow: true });
        place(fig, d, id + '-wires');
        itemPicture(fig, task, x, y);
        var right = d.at('in.e').x;
        pulse(fig, [{ x: right + GAP, y: y }, { x: p.cx - half - GAP, y: y },
          { x: p.cx + half + GAP, y: y }, answer], ro.go);
      });
      fig.fade(ro.answer, function () { label(fig, task.answer, p.answerX, y, ACCENT.model, 'start'); });
    });
  }

  function drawAfter(fig, step) {
    var g = GEO(), w = g.wide, t = AFTER_PLAY.at(step).t, n = WIDE.net, half = n.size / 2;
    var lit = train(fig, t, w.cx, g.mid, WIDE.stack, half, COPY.pile);
    TASKS.forEach(function (task, i) {
      var y = g.rows[i], ro = row(t, PRESS.train + i * PRESS.prompt);
      if (ro.come <= 0) return;
      fig.fade(ro.come, function () {
        var x = F.mix(PAGE.margin - SLIDE, PAGE.margin, ro.come), d = diagram(), answer = { x: w.answerX - GAP, y: y };
        card(d, task, 'card', x, y);
        d.node('model', { x: w.cx - half, y: g.mid - half, w: n.size, h: n.size });
        d.edge('card.e', 'model.w', { route: 'hvh', mid: w.busIn, arrow: true });
        d.edge('model.e', answer, { route: 'hvh', mid: w.busOut, arrow: true });
        place(fig, d, 'after-' + i + '-wires');
        cardPicture(fig, task, x, y);
        pulse(fig, [{ x: x + g.cardW + GAP, y: y }, { x: w.busIn, y: y }, { x: w.busIn, y: g.mid },
          { x: w.cx - half - GAP, y: g.mid }, { x: w.cx + half + GAP, y: g.mid },
          { x: w.busOut, y: g.mid }, { x: w.busOut, y: y }, answer], ro.go);
      });
      fig.fade(ro.answer, function () { label(fig, task.answer, w.answerX, y, ACCENT.model, 'start'); });
    });
    net(fig, 'after', w.cx, g.mid, n.size, n.size, n.layers, n.node, lit);
    fig.fade(lit, function () {
      label(fig, COPY.model, w.cx, g.mid + half + NARROW.labelGap + (COPY.model.length - 1) * LEAD / 2);
    });
  }

  function module(key, title, play, draw) {
    return {
      width: PAGE.w, get height() { return GEO().h; },
      title: title, name: 'general-purpose-' + key, className: 'general-purpose-' + key + '-fig',
      ariaLabel: COPY[key].ariaLabel,
      steps: play.steps, autoplay: play.autoplay, holds: play.holds,
      draw: draw
    };
  }
  var BEFORE = window.GeneralPurposeBeforeFigure = module('before', 'Narrow Models', BEFORE_PLAY, drawBefore);
  var AFTER = window.GeneralPurposeAfterFigure = module('after', 'Foundation Models', AFTER_PLAY, drawAfter);

  function band() {
    var m = PAGE.margin, axisY = m + LEAD + AXIS.gap;
    return { labelY: m + LEAD / 2, axisY: axisY, top: axisY + AXIS.gap, w: 2 * PAGE.w + PAIR_GAP,
             tickX: PAGE.w + PAIR_GAP / 2, afterX: PAGE.w + PAIR_GAP };
  }
  function eraLabel(fig, text, x) { label(fig, text, x, band().labelY, 'fig-bold'); }
  function drawPair(fig, step) {
    var b = band(), last = PAIR.steps - 1, s = step == null ? last : step;
    var cross = clamp((s - PAIR.cross) / PAIR.crossFrames), afterStep = s - PAIR.cross - PAIR.crossFrames;
    var d = D.create(b.w, b.top + GEO().h, { className: 'general-purpose-diagram', fontSize: TEXT.label });
    d.node('tick', { shape: 'circle', frame: true, at: { x: b.tickX, y: b.axisY }, w: 2 * AXIS.tick, h: 2 * AXIS.tick,
      appearance: { stroke: COLOR.edge, fill: COLOR.edge } });
    d.edge({ x: PAGE.margin, y: b.axisY }, 'tick');
    d.edge('tick', { x: b.w - PAGE.margin, y: b.axisY }, { arrow: true });
    d.edge('tick', { x: b.tickX, y: b.top + GEO().h - PAGE.margin },
      { line: 'dashed', appearance: { color: COLOR.edge, width: LINE.detail } });
    fig.place(d.render('general-purpose-axis'), { x: 0, y: 0, w: b.w });
    eraLabel(fig, COPY.shift, b.tickX);
    eraLabel(fig, BEFORE.title, PAGE.w / 2);
    fig.nestModule(BEFORE, { x: 0, y: b.top, step: Math.min(s, PAIR.cross) });
    fig.fade(F.ease(cross, 0, 1), function () {
      eraLabel(fig, AFTER.title, b.afterX + PAGE.w / 2);
      fig.nestModule(AFTER, { x: b.afterX, y: b.top, step: Math.max(0, afterStep) });
    });
  }

  /* Figure · 20.8 × 7.4 cm · played, 8 presses · a time arrow splits narrow models before 2020 from one model after */
  window.GeneralPurposeFigure = {
    width: 2 * PAGE.w + PAIR_GAP, get height() { return band().top + GEO().h; },
    title: 'General Purpose', name: 'general-purpose', className: 'general-purpose-fig',
    ariaLabel: 'A time arrow with a mark at 2020. Before it: ' + BEFORE.ariaLabel + ' After it: ' + AFTER.ariaLabel,
    parts: [BEFORE, AFTER],
    steps: PAIR.steps, autoplay: BEFORE_PLAY.autoplay, holds: PAIR.holds,
    draw: drawPair
  };
})();
