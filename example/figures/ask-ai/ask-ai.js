/* Ask AI — figure composition modules.
   Four 4.7 cm wide static figures, one per column of the What We Ask AI to Do slide. Each
   reads top-down: the prompt on a card headed "Prompt", an arrow, then what it has the AI do, drawn
   in its wave's hue (generative, agentic, physical as on the hype-words slide; what comes
   next in the text colour). Each card is as tall as its prompt and they share a bottom edge,
   like chat messages, so the arrows and drawings line up across the row. AskAiFigure sets
   the four side by side. */
(function () {
  /* 1 · Imports ------------------------------------------------------------ */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, D = window.Diagram;

  /* 2 · Canvas ------------------------------------------------------------- */
  var PAGE = { w: cm(4.7), margin: cm(0.2) };   /* height is derived: see GEO */
  var PAIR_GAP = cm(0.6);   /* between parts in the side-by-side figure */

  /* 3 · Type --------------------------------------------------------------- */
  var TEXT = { prompt: TYPE.slideBody.size, label: TYPE.slideDetail.size };
  var LEAD = TEXT.prompt * 1.2;     /* line advance on a prompt card */
  var MID = TEXT.label * 0.35;      /* baseline below a label line's middle */

  /* 4 · Colour ------------------------------------------------------------- */
  var COLOR = { gen: 'var(--graphic-tertiary)', agent: 'var(--graphic-secondary)',
                phys: 'var(--graphic-primary)', next: 'var(--text)',
                world: 'var(--edges)', card: 'var(--edges)', text: 'var(--text)', hint: 'var(--text-soft)',
                paper: 'var(--graphic-soft)' };

  /* 5 · Layout knobs ------------------------------------------------------- */
  var LINE = { detail: 'var(--line-width)', mark: 'var(--line-width-strong)' };
  var CARD = { pad: 5, head: 11, icon: 9, iconGap: 3 };   /* head: the "Prompt" row above the text */
  var FLOW = { gap: 15 };         /* card bottom to drawing top: the arrow's length */
  var ART = { h: 76 };               /* the drawing's height under the arrow */
  var LABEL_GAP = 9;                 /* shape edge to its label's middle */
  /* Generative: a long report becomes five bullet points. */
  var GEN = { w: 38, gap: 24, rule: { inset: 6, pitch: 6, short: 9 }, reportRows: 8, bullets: 5, dot: 1.2 };
  /* Agentic: the steps it plans, one icon box each, labelled at right. */
  var AGENT = { box: 18, icon: 14, gap: 11, labelGap: 6 };
  /* Physical: towers along a line, a drone flying it, two defects rated. */
  var PHYS = { span: 46, tower: { h: 46, base: 14, top: 3, arm: 20, armDrop: 4 }, sag: 7,
               fly: 14,              /* flight path above the tower tops */
               drone: { arm: 22, mast: 3, clear: 3,   /* mast: rotor above arm; clear: arm end to its path */
                        body: { w: 9, h: 5 }, rotor: { w: 9, h: 2 } },
               ring: 4.5 };
  /* What comes next: a grid map inside a loop that never ends; one fault flagged. */
  var NEXT = { loop: 33, opening: 32, net: { rx: 24, ry: 18 }, node: 3, ring: 6.5 };   /* opening: degrees left open at top and bottom */

  /* 6 · Content ------------------------------------------------------------ */
  var GRID = {   /* substations on the unit ellipse of NEXT.net, the lines between them, the one flagged */
    nodes: [[-0.85, -0.2], [-0.35, -0.8], [0.35, -0.65], [0.9, -0.05], [0.3, 0.1], [-0.3, 0.25], [0.15, 0.95]],
    links: [[0, 1], [1, 2], [2, 3], [1, 5], [0, 5], [5, 4], [4, 2], [4, 3], [4, 6], [5, 6]],
    flagged: 6
  };
  var PROMPT_HEAD = 'Prompt';   /* the row that names every card */
  var PARTS = {
    gen: { title: 'Generative AI', prompt: 'Summarize this maintenance report on the power grid in five bullet points.',
           labels: ['Report', 'Summary'],
           ariaLabel: 'Generative AI: asked to summarize a maintenance report, it turns one long report into five bullet points.' },
    agent: { title: 'Agentic AI', prompt: 'Find the failure risks in the grid data, rank them, and book an inspection.',
             steps: [{ icon: 'search', text: 'Search grid data' }, { icon: 'graph', text: 'Rank the risks' },
                     { icon: 'calendar', text: 'Book inspection' }],
             ariaLabel: 'Agentic AI: given a goal, it plans and carries out the steps: search the grid data, rank the risks, book an inspection.' },
    phys: { title: 'Physical AI', prompt: 'Fly drones along the power lines, find the defects, and rate how serious they are.',
            labels: ['Minor', 'Severe'],
            ariaLabel: 'Physical AI: a drone flies along a power line between towers and marks two defects, one minor and one severe.' },
    next: { title: 'What Comes Next', prompt: 'Keep a live picture of this regional grid and predict failures before they happen.',
            label: 'Fault ahead',
            ariaLabel: 'What comes next: a map of the regional grid kept up to date in a loop that never ends, with one fault flagged before it happens.' }
  };

  /* 8 · Derived ------------------------------------------------------------ */
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var m = PAGE.margin, room = PAGE.w - 2 * m;
    var lines = {};
    Object.keys(PARTS).forEach(function (k) { lines[k] = wrap(PARTS[k].prompt, room - 2 * CARD.pad); });
    var most = Math.max.apply(null, Object.keys(lines).map(function (k) { return lines[k].length; }));
    var cardBottom = m + 2 * CARD.pad + CARD.head + most * LEAD, artTop = cardBottom + FLOW.gap;
    return (_geo = {
      h: artTop + ART.h + m, lines: lines, cardBottom: cardBottom,
      art: { x: m, y: artTop, w: room, h: ART.h, cx: PAGE.w / 2, cy: artTop + ART.h / 2 }
    });
  }

  /* 9 · Helpers → draw → export ------------------------------------------- */
  function r(v) { return Math.round(v * 100) / 100; }
  function measure(t, size) {
    var ctx = document.createElement('canvas').getContext('2d');
    ctx.font = '400 ' + size + 'px ' + window.Config.figure.font;
    return ctx.measureText(t).width;
  }
  /* Greedy word wrap into lines no wider than w, at the prompt size. */
  function wrap(t, w) {
    return t.split(' ').reduce(function (out, word) {
      var last = out[out.length - 1], next = last ? last + ' ' + word : word;
      if (!last || measure(next, TEXT.prompt) <= w) out[out.length - 1] = next; else out.push(word);
      return out;
    }, ['']);
  }
  function label(fig, t, x, y, align) {
    fig.text([t], { x: x, y: y + MID, align: align, role: 'slideDetail' });
  }
  function diagram(key) {
    return D.create(PAGE.w, GEO().h, { className: 'ask-ai-diagram', ariaLabel: PARTS[key].ariaLabel,
      fontSize: TEXT.prompt, lineHeight: LEAD });
  }

  /* --- Generative: the report as a page of lines, an arrow, the five bullet points it writes. */
  function drawGen(fig, d, b) {
    var G = GEN, R = G.rule, x0 = b.cx - G.w - G.gap / 2, x1 = b.cx + G.gap / 2, cy = b.cy - LABEL_GAP / 2;
    function pageH(rows) { return 2 * R.inset + (rows - 1) * R.pitch; }
    var report = pageH(G.reportRows), summary = pageH(G.bullets);
    d.node('report', { x: x0, y: cy - report / 2, w: G.w, h: report, frame: true,
      appearance: { stroke: COLOR.world, fill: COLOR.paper } });
    d.node('summary', { x: x1, y: cy - summary / 2, w: G.w, h: summary, frame: true,
      appearance: { stroke: COLOR.gen, fill: COLOR.paper } });
    d.edge('report', 'summary', { arrow: true, appearance: { color: COLOR.gen } });
    fig.place(d.render('ask-ai-gen'), { x: 0, y: 0, w: PAGE.w });
    for (var k = 0; k < G.reportRows; k++) {
      var y = cy - report / 2 + R.inset + k * R.pitch;
      fig.rule(x0 + R.inset, y, x0 + G.w - R.inset - (k % 3 === 2 ? R.short : 0), y, { stroke: COLOR.world, width: LINE.mark });
    }
    for (k = 0; k < G.bullets; k++) {
      y = cy - summary / 2 + R.inset + k * R.pitch;
      fig.circle(x1 + R.inset, y, G.dot, { fill: COLOR.gen });
      fig.rule(x1 + R.inset + 4 * G.dot, y, x1 + G.w - R.inset - (k % 2 ? R.short : 0), y, { stroke: COLOR.gen, width: LINE.mark });
    }
    var ly = cy + report / 2 + LABEL_GAP;
    label(fig, PARTS.gen.labels[0], x0 + GEN.w / 2, ly);
    label(fig, PARTS.gen.labels[1], x1 + GEN.w / 2, ly);
  }

  /* --- Agentic: its own plan, a column of icon steps, each labelled at right. */
  function drawAgent(fig, d, b) {
    var A = AGENT, steps = PARTS.agent.steps, n = steps.length;
    var labelW = Math.max.apply(null, steps.map(function (s) { return measure(s.text, TEXT.label); }));
    var x = b.cx - (A.box + A.labelGap + labelW) / 2, top = b.cy - (n * A.box + (n - 1) * A.gap) / 2;
    steps.forEach(function (s, i) {
      var y = top + i * (A.box + A.gap), inset = (A.box - A.icon) / 2;
      d.node('s' + i, { x: x, y: y, w: A.box, h: A.box, frame: true, appearance: { stroke: COLOR.agent, fill: COLOR.paper } });
      d.node('s' + i + '-icon', { x: x + inset, y: y + inset, w: A.icon, h: A.icon, icon: s.icon,
        appearance: D.iconApp(COLOR.agent) });
      if (i) d.edge('s' + (i - 1), 's' + i, { arrow: true, appearance: { color: COLOR.agent } });
    });
    fig.place(d.render('ask-ai-agent'), { x: 0, y: 0, w: PAGE.w });
    steps.forEach(function (s, i) {
      label(fig, s.text, x + A.box + A.labelGap, top + i * (A.box + A.gap) + A.box / 2, 'start');
    });
  }

  /* --- Physical: three towers and the line between them, a drone flying it, two defects rated. */
  function drawPhys(fig, d, b) {
    var P = PHYS, T = P.tower, dr = P.drone, base = b.y + b.h, top = base - T.h, armY = top + T.armDrop;
    var xs = [-1, 0, 1].map(function (k) { return b.cx + k * P.span; });
    /* The drone over the first span; its path runs dashed along the line ahead of it. */
    var fy = top - P.fly, dx = (xs[0] + xs[1]) / 2;
    d.edge({ x: dx + dr.arm / 2 + dr.clear, y: fy }, { x: xs[2], y: fy }, { arrow: true, line: 'dashed',
      appearance: { color: COLOR.phys } });
    fig.place(d.render('ask-ai-phys'), { x: 0, y: 0, w: PAGE.w });
    fig.rule(b.x, base, b.x + b.w, base, { stroke: COLOR.world, width: LINE.detail });
    xs.forEach(function (x) {
      fig.path('M' + r(x - T.base / 2) + ' ' + base + ' L' + r(x - T.top / 2) + ' ' + top
        + ' L' + r(x + T.top / 2) + ' ' + top + ' L' + r(x + T.base / 2) + ' ' + base
        + ' M' + r(x - T.arm / 2) + ' ' + armY + ' L' + r(x + T.arm / 2) + ' ' + armY,
        { fill: 'none', stroke: COLOR.world, width: LINE.mark });
    });
    var mids = [];
    for (var i = 1; i < xs.length; i++) {
      var a = xs[i - 1] + T.arm / 2, z = xs[i] - T.arm / 2, mx = (a + z) / 2;
      fig.path('M' + r(a) + ' ' + armY + ' Q' + r(mx) + ' ' + r(armY + 2 * P.sag) + ' ' + r(z) + ' ' + armY,
        { fill: 'none', stroke: COLOR.world, width: LINE.detail });
      mids.push({ x: mx, y: armY + P.sag });
    }
    mids.forEach(function (p, k) {
      fig.circle(p.x, p.y, P.ring, { fill: 'none', stroke: COLOR.phys, width: LINE.mark });
      label(fig, PARTS.phys.labels[k], p.x, p.y + P.ring + LABEL_GAP);
    });
    fig.rule(dx - dr.arm / 2, fy, dx + dr.arm / 2, fy, { stroke: COLOR.phys, width: LINE.mark });
    fig.rect(dx - dr.body.w / 2, fy - dr.body.h / 2, dr.body.w, dr.body.h, { radius: dr.body.h / 2, fill: COLOR.phys });
    [-1, 1].forEach(function (s) {
      var x = dx + s * dr.arm / 2;
      fig.rect(x - dr.rotor.w / 2, fy - dr.mast - dr.rotor.h, dr.rotor.w, dr.rotor.h,
        { radius: dr.rotor.h / 2, fill: COLOR.phys });
      fig.rule(x, fy - dr.mast, x, fy, { stroke: COLOR.phys, width: LINE.mark });
    });
  }

  /* --- What comes next: the grid map, a loop round it that never ends, one fault flagged. */
  function drawNext(fig, d, b) {
    var N = NEXT, cy = b.y + N.loop;
    var pts = GRID.nodes.map(function (p) { return { x: b.cx + p[0] * N.net.rx, y: cy + p[1] * N.net.ry }; });
    pts.forEach(function (p, i) {
      d.node('n' + i, { shape: 'circle', frame: true, x: p.x - N.node, y: p.y - N.node, w: 2 * N.node, h: 2 * N.node,
        appearance: { stroke: COLOR.world, fill: COLOR.paper } });
    });
    GRID.links.forEach(function (l) {
      d.edge('n' + l[0], 'n' + l[1], { gap: 0, appearance: { color: COLOR.world, width: LINE.detail } });
    });
    /* Two arcs of one circle, each reaching `span` degrees either side of its side's middle. */
    function at(deg) { var a = deg * Math.PI / 180; return { x: b.cx + N.loop * Math.cos(a), y: cy + N.loop * Math.sin(a) }; }
    var span = (180 - N.opening) / 2, loop = { route: 'arc', bulge: N.loop * (1 - Math.cos(span * Math.PI / 180)),
      arrow: true, appearance: { color: COLOR.next } };
    d.edge(at(-span), at(span), loop);
    d.edge(at(180 - span), at(180 + span), loop);
    fig.place(d.render('ask-ai-next'), { x: 0, y: 0, w: PAGE.w });
    var f = pts[GRID.flagged];
    fig.circle(f.x, f.y, N.ring, { fill: 'none', stroke: COLOR.next, width: LINE.mark });
    label(fig, PARTS.next.label, b.cx, cy + N.loop + LABEL_GAP);
  }

  var ART_FN = { gen: drawGen, agent: drawAgent, phys: drawPhys, next: drawNext };
  /* One part: the prompt card under its "Prompt" row, the arrow down, then its drawing. */
  function drawPart(key, fig) {
    var g = GEO(), m = PAGE.margin, C = CARD, d = diagram(key);
    var h = 2 * C.pad + C.head + g.lines[key].length * LEAD, top = g.cardBottom - h, headY = top + C.pad + C.icon / 2;
    d.node('card', { x: m, y: top, w: g.art.w, h: h, frame: true,
      label: [{ lines: g.lines[key] }], align: 'start', valign: 'top',
      padding: { x: C.pad, top: C.pad + C.head, bottom: C.pad },
      appearance: { stroke: COLOR.card, fill: COLOR.paper, label: COLOR.text } });
    d.node('card-icon', { x: m + C.pad, y: headY - C.icon / 2, w: C.icon, h: C.icon, icon: 'chat',
      appearance: D.iconApp(COLOR.hint, { surface: COLOR.paper }) });
    var hx = m + C.pad + C.icon + C.iconGap;
    d.node('card-head', { x: hx, y: headY - C.icon / 2, w: g.art.w - (hx - m) - C.pad, h: C.icon,
      label: [{ lines: [PROMPT_HEAD], fontSize: TEXT.label }], align: 'start', padding: { x: 0, top: 0, bottom: 0 },
      appearance: { label: COLOR.hint } });
    d.edge('card.s', { x: g.art.cx, y: g.art.y }, { arrow: true });
    ART_FN[key](fig, d, g.art);
  }

  function module(key, global) {
    var p = PARTS[key];
    return (window[global] = {
      width: PAGE.w, get height() { return GEO().h; },   /* derived from the tallest prompt */
      title: p.title, name: 'ask-ai-' + key, className: 'ask-ai-' + key + '-fig', ariaLabel: p.ariaLabel,
      draw: function (fig) { drawPart(key, fig); }
    });
  }
  var LIST = [module('gen', 'AskAiGenerativeFigure'), module('agent', 'AskAiAgenticFigure'),
              module('phys', 'AskAiPhysicalFigure'), module('next', 'AskAiNextFigure')];

  window.AskAiFigure = {
    width: LIST.length * PAGE.w + (LIST.length - 1) * PAIR_GAP, get height() { return GEO().h; },
    title: 'What We Ask AI to Do', name: 'ask-ai', className: 'ask-ai-fig',
    ariaLabel: LIST.map(function (M) { return M.ariaLabel; }).join(' '),
    parts: LIST,
    draw: function (fig) {
      LIST.forEach(function (M, i) { fig.nestModule(M, { x: i * (PAGE.w + PAIR_GAP), y: 0 }); });
    }
  };
})();
