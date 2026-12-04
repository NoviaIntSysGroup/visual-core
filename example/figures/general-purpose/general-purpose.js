/* General Purpose — figure composition modules.
   Two 10.1 cm wide played figures, as tall as Before's rows need, for the two columns of the
   One Model, Many Tasks slide, on one row pitch and one row timing so they rhyme. Every row reads
   input → model → answer, and data waits left of its model, named beside it, then slides
   in, so it needs no room of its own. Before: one press per small model, which
   takes in its own data, learns one task, and answers its own input. After: one press for the
   one model taking in one big pile, then one per prompt card, wired to it by buses.
   The boxes, networks and links are diagram-kit nodes and edges. Data, and what goes in, are
   in the third hue, the trained model and its answers in the first, as on Model Skills.
   GeneralPurposeFigure sets the two side by side. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, F = window.Figure, D = window.Diagram;

  /* 2 · Canvas ------------------------------------------------------------- */
  var PAGE = { w: cm(10.1), margin: cm(0.3) };   /* height is derived: see GEO */
  var PAIR_GAP = cm(0.6);   /* between the two in the side-by-side figure */

  /* 3 · Type --------------------------------------------------------------- */
  var TEXT = { label: TYPE.slideBody.size };
  var MID = TEXT.label * 0.35;   /* baseline below a line's middle */
  var LEAD = TEXT.label * 1.2;   /* line advance in a two-line label */

  /* 4 · Colour ------------------------------------------------------------- */
  var COLOR = { body: 'var(--graphic-soft)', edge: 'var(--edges)',
                model: 'var(--graphic-primary)', data: 'var(--graphic-tertiary)' };
  var TINT = { model: 'var(--graphic-primary-tint)', data: 'var(--graphic-tertiary-tint)' };
  var ACCENT = { model: 'fig-accent-primary', data: 'fig-accent-tertiary' };

  /* 5 · Layout knobs ------------------------------------------------------- */
  var LINE = { detail: 'var(--line-width)', mark: 'var(--line-width-strong)' };
  var GAP = D.defaults.gap;    /* where a link stops short of a box; a data label short of its pile */
  var PULSE = { r: 2.5 };
  var SLIDE = 12;              /* how far an input travels in */
  /* Before: inputs at left, a small model per row, its answer at right, its name under it.
     Both figures span the page between PAGE.margin margins; the links take the width left over,
     and a phrase box or card is as wide as its words. */
  var NARROW = { pitch: 56, labelGap: 10,   /* pitch: row to row, shared by After; labelGap: net edge to its name's middle */
                 net: { w: 44, h: 30, layers: [2, 3, 2], node: 3 },
                 stack: { w: 14, h: 14, step: 2.5, sheets: 3 } };
  var ITEM = { photo: 26, mail: { w: 30, h: 20 }, phrase: { h: 18, pad: 5 } };
  var WAIT = 8;   /* between a waiting data pile and its model */
  /* After: prompt cards at left on Before's rows, so the answers line up across the pair, one
     model on the middle row, answers at right; the buses run halfway along each link. */
  var WIDE = { net: { size: 64, layers: [3, 4, 4, 3], node: 3.4 },
               stack: { w: 28, h: 20, step: 3, sheets: 4 } };
  var CARD = { h: 20, pad: 4, photo: 13, mail: { w: 16, h: 11 }, picRadius: 2 };   /* picRadius: the kit's corner is too round at this size */

  /* 6 · Content ------------------------------------------------------------ */
  /* The three tasks: what goes in, its answer, and the narrow model and the data it learns from. */
  var TASKS = [
    { item: 'photo', prompt: 'What is this?', answer: 'mountain', model: 'Image classifier', data: ['Labelled', 'photos'] },
    { item: 'mail', prompt: 'Is this spam?', answer: 'spam', model: 'Spam filter', data: ['Sorted', 'emails'] },
    { item: 'phrase', phrase: 'Thank you', prompt: 'In Finnish: Thank you', answer: 'Kiitos', model: 'Translator',
      data: ['Translated', 'sentences'] }
  ];
  var COPY = {
    pile: ['Text and images', 'from the web'],
    model: ['Vision', 'language', 'model'],
    before: { ariaLabel: 'One at a time, three small models each learn one task from their own data: '
      + 'labelled photos, sorted emails, translated sentences. Each then answers only its own kind of input.' },
    after: { ariaLabel: 'One vision-language model learns once from text and images from the web. Prompts that say '
      + 'what to do then make it name a photo, spot spam and translate.' }
  };

  /* 7 · Steps -------------------------------------------------------------- */
  /* Training, in seconds from its start: the data shows left of the model, waits, slides in,
     the model lights. A row's run: the input arrives, the pulse, the answer. Before's row starts
     its run RUN into its press, once its model is trained; After's prompt starts it at once. */
  var TRAIN_ACT = { show: 0.3, wait: 1.0, enter: 0.5, light: 1.3, lit: 0.4 };
  var ROW_ACT = { show: 0.5, pulse: 1.2 };
  var RUN = 1.8;                                      /* when a row's input arrives, once training is done */
  var PRESS = { prompt: 2 * ROW_ACT.show + ROW_ACT.pulse, train: RUN };
  PRESS.row = RUN + PRESS.prompt;
  /* Before: one press per model. After: one press for the model to learn, then one per prompt. */
  function each(dur) { return TASKS.map(function () { return { dur: dur }; }); }
  var BEFORE_PLAY = F.beats([{}].concat(each(PRESS.row)));
  var AFTER_PLAY = F.beats([{}, { dur: PRESS.train }].concat(each(PRESS.prompt)));

  /* 8 · Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var m = PAGE.margin, room = PAGE.w - 2 * m, last = TASKS.length - 1, P = NARROW.pitch;
    /* Before sets the height: its first model at the top margin, its last model's name at the bottom. */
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
      h: h, mid: top + last * P / 2,   /* mid: the middle row, where After's model sits */
      rows: TASKS.map(function (_, i) { return top + i * P; }),
      phraseW: phraseW, cardW: cardW,
      narrow: { cx: nCx, answerX: nCx + NARROW.net.w / 2 + nLink },
      wide: { cx: wCx, answerX: wCx + WIDE.net.size / 2 + wLink,
              busIn: m + cardW + wLink / 2, busOut: wCx + WIDE.net.size / 2 + wLink / 2 }
    });
  }

  /* 9 · Helpers → draw → export ------------------------------------------- */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  /* One line, or several (an array), centred on y. */
  function label(fig, t, x, y, cls, align) {
    var lines = [].concat(t);
    fig.text(lines.map(function (l) { return cls ? [{ t: l, cls: cls }] : l; }),
      { x: x, y: y + MID - (lines.length - 1) * LEAD / 2, align: align, role: 'slideBody', lineHeight: LEAD });
  }
  /* A line's width in the figure font, plain or as an accent draws it (bold italic). */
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
  /* A dot k of the way along the path a → b → c…, by length, faded in and out at its ends. */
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
  /* How far a row is through a run starting at `s`: the input arriving, the pulse, the answer. */
  function row(t, s) {
    return { come: F.ease(t, s, ROW_ACT.show), go: clamp((t - s - ROW_ACT.show) / ROW_ACT.pulse),
             answer: F.ease(t, s + ROW_ACT.show + ROW_ACT.pulse, ROW_ACT.show) };
  }

  /* --- The pictures that go in a box: a photo's mountain and sun, an email's flap. */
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
  /* The bare item a narrow model takes in, as node `name` with its left edge at x. */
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
  /* The prompt card as node `name`: its framed picture, if any, then the words saying what to do. */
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

  /* --- The models: a network of `layers`, fitted in w × h, centred on (cx, cy), grey until
     trained and then in the model hue, faded in by `lit`. */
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
  /* A pile of data sheets centred on (cx, cy); returns its half width. */
  function stack(fig, cx, cy, s) {
    var w = s.w + (s.sheets - 1) * s.step, h = s.h + (s.sheets - 1) * s.step, x = cx - w / 2, y = cy - h / 2;
    for (var k = s.sheets - 1; k >= 0; k--) fig.rect(x + k * s.step, y + k * s.step, s.w, s.h,
      { radius: D.defaults.radius / 2, fill: TINT.data, stroke: COLOR.data, width: LINE.detail });
    return w / 2;
  }
  /* Training `t` seconds in: the named data shows WAIT left of the model at (cx, cy), `half`
     wide each side, waits, and slides into it. Returns how lit the model is. */
  function train(fig, t, cx, cy, s, half, name) {
    var a = TRAIN_ACT, show = F.ease(t, 0, a.show), enter = F.ease(t, a.wait, a.enter);
    var away = half + WAIT + (s.w + (s.sheets - 1) * s.step) / 2;
    if (show > 0 && enter < 1) fig.fade(show * (1 - enter), function () {
      var x = F.mix(cx - away, cx, enter), pile = stack(fig, x, cy, s);
      label(fig, name, x - pile - GAP, cy, ACCENT.data, 'end');
    });
    return F.ease(t, a.light, a.lit);
  }

  /* --- Before: one press per small model; it learns from its own data, then runs. */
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
        var right = d.cross('in.e', 'in.e').x;
        pulse(fig, [{ x: right + GAP, y: y }, { x: p.cx - half - GAP, y: y },
          { x: p.cx + half + GAP, y: y }, answer], ro.go);
      });
      fig.fade(ro.answer, function () { label(fig, task.answer, p.answerX, y, ACCENT.model, 'start'); });
    });
  }

  /* --- After: the one model learns from one pile; then every task arrives as a prompt card,
     its bus merging into the model and fanning out to its answer. */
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
    fig.fade(lit, function () {   /* its name under it, top line where a narrow model's name sits */
      label(fig, COPY.model, w.cx, g.mid + half + NARROW.labelGap + (COPY.model.length - 1) * LEAD / 2);
    });
  }

  function module(key, title, play, draw) {
    return {
      width: PAGE.w, get height() { return GEO().h; },   /* derived from Before's rows */
      title: title, name: 'general-purpose-' + key, className: 'general-purpose-' + key + '-fig',
      ariaLabel: COPY[key].ariaLabel,
      steps: play.steps, autoplay: play.autoplay, holds: play.holds,
      draw: draw
    };
  }
  var BEFORE = window.GeneralPurposeBeforeFigure = module('before', 'Narrow Models', BEFORE_PLAY, drawBefore);
  var AFTER = window.GeneralPurposeAfterFigure = module('after', 'Foundation Model', AFTER_PLAY, drawAfter);

  window.GeneralPurposeFigure = {
    width: 2 * PAGE.w + PAIR_GAP, get height() { return GEO().h; },
    title: 'General Purpose', name: 'general-purpose', className: 'general-purpose-fig',
    ariaLabel: BEFORE.ariaLabel + ' ' + AFTER.ariaLabel,
    parts: [BEFORE, AFTER],
    draw: function (fig) {
      fig.nestModule(BEFORE, { x: 0, y: 0, step: BEFORE.steps - 1 });
      fig.nestModule(AFTER, { x: PAGE.w + PAIR_GAP, y: 0, step: AFTER.steps - 1 });
    }
  };
})();
