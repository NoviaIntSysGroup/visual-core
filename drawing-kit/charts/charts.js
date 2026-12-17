/* Data charts as SVG strings, for slides and figures alike. A sibling of the
   diagram kit: marks are placed by scales from data, not by named nodes.
   Works standalone from Charts.defaults; picks up config.js and theme.css
   when they are loaded. Exposes window.Charts. */
(function () {
  /* Kit defaults, in points. config.js, when loaded, supplies font and size. */
  var DEFAULTS = {
    width: 400,          // scatter and line canvas
    height: 220,
    font: 'Arial, Helvetica, "Liberation Sans", sans-serif',
    fontSize: 10,
    lineHeight: 1.4,     // text row height, as a multiple of fontSize
    tick: 4,             // axis tick length
    gap: 4,              // tick -> tick label, mark -> its label
    titleGap: 8,         // tick labels -> axis title, top row -> plot
    dot: 4,              // scatter dot radius, and legend dots
    dotMax: 8,           // radius of the largest dot when points carry a `size`
    diamond: 5,          // half-diagonal of a fixed-size diamond: a default dot's area
    lineKey: 16,         // length of a line series' legend stroke
    yTicks: 4            // value-axis divisions
  };

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var HUES = ['primary', 'secondary', 'tertiary'];   // a series' `hue`, by name
  var SERIES_MAX = HUES.length;    // one per category hue; more is a different chart

  function type() {
    var f = window.Config && window.Config.figure;
    return {
      font: (f && f.font) || DEFAULTS.font,
      size: (f && f.type && f.type.slideBody && f.type.slideBody.size) || DEFAULTS.fontSize
    };
  }

  var ctx;
  function textWidth(s, t) {
    ctx = ctx || document.createElement('canvas').getContext('2d');
    ctx.font = t.size + 'px ' + t.font;
    return ctx.measureText(String(s).replace(/<[^>]*>/g, '')).width;
  }

  function n(v) { return Math.round(v * 100) / 100; }

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function text(x, y, s, cls, anchor, t) {
    return '<text' + (cls ? ' class="' + cls + '"' : '') + ' x="' + n(x) + '" y="' + n(y) + '" font-size="' + t.size + '"'
      + ' text-anchor="' + (anchor || 'start') + '" dominant-baseline="central">' + s + '</text>';
  }

  function line(x1, y1, x2, y2, cls) {
    return '<line class="' + cls + '" x1="' + n(x1) + '" y1="' + n(y1) + '" x2="' + n(x2) + '" y2="' + n(y2) + '"/>';
  }

  /* A series' marker: a circle of radius r, or a `diamond` of fixed size whatever
     the point's `size`, for a series whose sizes would swamp the plot. */
  var MARKERS = {
    circle: function (cls, x, y, r) {
      return '<circle class="' + cls + '" cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"/>';
    },
    diamond: function (cls, x, y) {
      var d = DEFAULTS.diamond;
      return '<path class="' + cls + '" d="M' + n(x) + ' ' + n(y - d) + 'L' + n(x + d) + ' ' + n(y)
        + 'L' + n(x) + ' ' + n(y + d) + 'L' + n(x - d) + ' ' + n(y) + 'Z"/>';
    },
    line: function (cls, x, y, r) {   // a line series' legend key: a short stroke
      return '<path class="chart-line ' + cls + '" d="M' + n(x - r) + ' ' + n(y) + 'H' + n(x + r) + '"/>';
    }
  };
  function marker(name, kind) {
    if (!MARKERS[name || 'circle']) throw new Error('Charts.' + kind + ': unknown marker "' + name + '"');
    return name || 'circle';
  }
  function markerRadius(name, r) {
    return name === 'diamond' ? DEFAULTS.diamond : name === 'line' ? DEFAULTS.lineKey / 2 : r;
  }

  function svg(w, h, aria, body) {
    return '<svg class="chart" width="' + n(w) + '" height="' + n(h) + '"'
      + ' viewBox="0 0 ' + n(w) + ' ' + n(h) + '" xmlns="http://www.w3.org/2000/svg"'
      + ' role="img" aria-label="' + esc(aria) + '"'
      + ' style="--viewbox-width:' + n(w) + 'px;width:' + n(w) + 'px;height:auto">'
      + body + '</svg>';
  }

  function axisTitle(axis) {
    return axis.title + (axis.unit ? ' (' + axis.unit + ')' : '');
  }

  /* "YYYY-MM" or "YYYY-MM-DD" -> a month count, so dates space evenly on x. */
  function month(s) {
    var p = String(s).split('-');
    return Number(p[0]) * 12 + Number(p[1]) - 1 + (p[2] ? (Number(p[2]) - 1) / 31 : 0);
  }

  function hueIndex(hue, kind) {
    var i = HUES.indexOf(hue);
    if (i < 0) throw new Error('Charts.' + kind + ': unknown hue "' + hue + '" (' + HUES.join(', ') + ')');
    return i;
  }

  /* The class each series is drawn in: its named `hue`, or else the next category
     hue in order that no series names, skipping `muted` series, which are drawn in
     the quiet neutral as context. A series with `variantOf` takes the hue of the
     series it names, listed before or after it, plus `chart-variant`. */
  function seriesClasses(list, kind) {
    var hue = 0, next = 0, byLabel = {}, named = list.map(function (s) { return s.hue; });
    list.forEach(function (s) {
      if (s.variantOf) return;
      if (s.muted) { byLabel[s.label] = 'chart-series-muted'; return; }
      while (!s.hue && named.indexOf(HUES[next]) >= 0) next++;
      byLabel[s.label] = 'chart-series-' + (s.hue ? hueIndex(s.hue, kind) : next++);
      hue++;
    });
    var cls = list.map(function (s) {
      if (!s.variantOf) return byLabel[s.label];
      if (!byLabel[s.variantOf]) throw new Error('Charts.' + kind + ': no series "' + s.variantOf + '" for "' + s.label + '"');
      return byLabel[s.variantOf] + ' chart-variant';
    });
    if (hue > SERIES_MAX) throw new Error('Charts.' + kind + ': at most ' + SERIES_MAX + ' coloured series');
    return cls;
  }

  /* ---- axes ----------------------------------------------------------------
     The frame scatter and line share: dates on x, values on y, gridlines, dated
     `x.marks`, axis titles, and the legend of `keys` on the top row. `fit(left, W)` returns the
     plot width when marks need room past the plot's right edge.
     Returns { px, py, W, H, body }. */
  function axes(spec, t, keys, fit) {
    var xs = spec.x || {}, ys = spec.y || {};
    var W = spec.width || DEFAULTS.width, H = spec.height || DEFAULTS.height;
    var row = t.size * DEFAULTS.lineHeight;
    var x0 = month(xs.from), x1 = month(xs.to);
    var y0 = ys.min || 0, y1 = ys.max == null ? 100 : ys.max, unit = ys.unit || '';

    // y ticks: `y.ticks` lists them, else min..max in DEFAULTS.yTicks steps.
    // `y.axis: false` hides the y axis, its ticks, title and gridlines; the baseline stays.
    var yAxis = ys.axis !== false;
    var yTicks = !yAxis ? [y0] : ys.ticks ? ys.ticks.slice() : [];
    if (yAxis && !ys.ticks) for (var i = 0; i <= DEFAULTS.yTicks; i++) yTicks.push(y0 + (y1 - y0) * i / DEFAULTS.yTicks);
    // x ticks: every quarter, labelled at the tick; `ticks: 'year'`, a tick at
    // each new year and the year centred over its stretch of the axis; or
    // `ticks: 'year-start'`, a tick at each new year labelled with that year.
    var yearly = xs.ticks === 'year', yearStart = xs.ticks === 'year-start';
    var xTicks = [], xLabels = [];
    for (var m = x0; m <= x1; m++) if (m % (yearly || yearStart ? 12 : 3) === 0) xTicks.push(m);
    if (yearStart) {
      xLabels = xTicks.map(function (mo) { return { at: mo, text: mo / 12 }; });
    } else if (yearly) {
      for (var yr = Math.floor(x0 / 12); yr <= Math.floor(x1 / 12); yr++) {
        xLabels.push({ at: (Math.max(x0, yr * 12) + Math.min(x1, yr * 12 + 12)) / 2, text: yr });
      }
    } else {
      xLabels = xTicks.map(function (mo) { return { at: mo, text: MONTHS[mo % 12] + ' ' + Math.floor(mo / 12) }; });
    }

    // Plot box: left clears the y tick labels; the right edge is the canvas's,
    // unless `fit` narrows it.
    var left = !yAxis ? 0 : Math.max.apply(null, yTicks.map(function (v) { return textWidth(v + unit, t); }))
      + DEFAULTS.gap + DEFAULTS.tick;
    // The legend keys two or more series, unless `legend: false` leaves it to a
    // shared `legend` chart: on the top row, or with `legend: 'side'` stacked
    // right of the plot. The top row is dropped when neither it nor a y title needs it.
    var keyed = keys.length > 1 && spec.legend !== false, side = keyed && spec.legend === 'side';
    var key = keyed ? legendRow(keys, t, side) : null;
    var marks = xs.marks || [];
    var markRow = 2 * DEFAULTS.titleGap + row + DEFAULTS.gap;   // air above the event names, a gap below
    var top = ((keyed && !side) || yAxis ? row + DEFAULTS.titleGap : 0) + (marks.length ? markRow : 0);
    var bottom = H - (DEFAULTS.tick + DEFAULTS.gap + row + (xs.title ? DEFAULTS.titleGap + row : 0));
    var right = side ? W - key.width - 2 * DEFAULTS.titleGap : W;
    var plotW = fit ? fit(left, right) : right - left;
    function px(mo) { return left + plotW * (mo - x0) / (x1 - x0); }
    function py(v) { return bottom - (bottom - top) * (v - y0) / (y1 - y0); }

    // Gridlines at the y ticks, unless `y.grid` is false; the baseline stays.
    var grid = yTicks.map(function (v) {
      var rule = v === y0 ? line(left, py(v), left + plotW, py(v), 'chart-axis')
        : ys.grid === false ? '' : line(left, py(v), left + plotW, py(v), 'chart-grid');
      return rule + (!yAxis ? '' : line(left - DEFAULTS.tick, py(v), left, py(v), 'chart-axis')
        + text(left - DEFAULTS.tick - DEFAULTS.gap, py(v), v + unit, 'chart-tick', 'end', t));
    }).join('') + xTicks.map(function (mo) {
      return line(px(mo), bottom, px(mo), bottom + DEFAULTS.tick, 'chart-axis');
    }).join('') + xLabels.map(function (l) {
      return text(px(l.at), bottom + DEFAULTS.tick + DEFAULTS.gap + row / 2, l.text, 'chart-tick', 'middle', t);
    }).join('') + (yAxis ? line(left, top, left, bottom, 'chart-axis') : '');

    // Dated events: a rule across the plot, named in a row of their own above
    // it, right of the rule unless `labelPos: 'left'`. A `hue` colours both and dots the rule.
    // Each carries `data-mark`, its index.
    var events = marks.map(function (mk, k) {
      var x = px(month(mk.x)), toLeft = mk.labelPos === 'left';
      var y = top - DEFAULTS.gap - row;
      var cls = mk.hue ? ' class="chart-event-' + hueIndex(mk.hue, spec.kind) + '"' : '';
      return '<g data-mark="' + k + '"' + cls + '>' + line(x, y, x, bottom, 'chart-mark')
        + text(x + (toLeft ? -DEFAULTS.gap : DEFAULTS.gap), y + row / 2, mk.label, '', toLeft ? 'end' : 'start', t) + '</g>';
    }).join('');

    var titles = (yAxis ? text(0, row / 2, axisTitle(ys), '', 'start', t) : '')
      + (xs.title ? text(left + plotW / 2, H - row / 2, axisTitle(xs), '', 'middle', t) : '');

    // Legend: right-aligned on the top row, or at the right edge centred on the plot.
    var legend = !keyed ? '' : '<g transform="translate(' + n(W - key.width) + ' '
      + n(side ? (top + bottom - key.height) / 2 : 0) + ')">' + key.body + '</g>';
    return { px: px, py: py, W: W, H: H, body: grid + events + titles + legend,
      plot: { x: left, y: top, w: plotW, h: bottom - top } };
  }

  /* ---- scatter -------------------------------------------------------------
     Dates on x, values on y. `muted` series are grey; `size` sets dot area,
     except in a series with `marker: 'diamond'`, drawn at one fixed size.
     `labels: false` keeps point labels in the aria label only, off the plot.
     spec: { x: { title, from, to, ticks }, size: { max }, labels,
       y: { title, unit, min, max, ticks, grid },
       series: [{ label, hue, muted, marker, points: [{ label, labelPos, x, y, size }] }] } */
  function scatter(spec) {
    var t = type(), xs = spec.x || {}, ys = spec.y || {}, series = spec.series || [];
    var classes = seriesClasses(series, 'scatter');
    var row = t.size * DEFAULTS.lineHeight;
    var x0 = month(xs.from), x1 = month(xs.to), unit = ys.unit || '';
    var points = [];
    series.forEach(function (s, k) {
      (s.points || []).forEach(function (p) {
        points.push({ p: p, cls: classes[k], muted: !!s.muted, marker: marker(s.marker, 'scatter'),
          fx: (month(p.x) - x0) / (x1 - x0) });
      });
    });
    var sizeMax = (spec.size && spec.size.max)
      || Math.max.apply(null, points.map(function (q) { return q.marker === 'circle' && q.p.size || 0; }));
    points.forEach(function (q) {
      q.r = markerRadius(q.marker, q.p.size ? DEFAULTS.dotMax * Math.sqrt(q.p.size / sizeMax) : DEFAULTS.dot);
    });
    var labelled = spec.labels !== false;

    // The widest plot that still keeps every mark, and its right-hand label, on the canvas.
    var a = axes(spec, t, series, function (left, W) {
      var plotW = W - left;
      points.forEach(function (q) {
        if (!q.fx) return;
        var right = labelled && !q.muted && q.p.label && (q.p.labelPos || 'right') === 'right';
        var room = W - left - q.r - (right ? DEFAULTS.gap + textWidth(q.p.label, t) : 0);
        plotW = Math.min(plotW, room / q.fx);
      });
      return plotW;
    });
    var px = a.px, py = a.py;

    var LABEL = {
      right: function (x, y, off) { return [x + off, y, 'start']; },
      left:  function (x, y, off) { return [x - off, y, 'end']; },
      above: function (x, y, off) { return [x, y - off - row / 2, 'middle']; },
      below: function (x, y, off) { return [x, y + off + row / 2, 'middle']; }
    };
    function mark(q) {
      var x = px(month(q.p.x)), y = py(Number(q.p.y));
      var at = (LABEL[q.p.labelPos] || LABEL.right)(x, y, q.r + DEFAULTS.gap);
      return MARKERS[q.marker](q.cls, x, y, q.r)
        + (labelled && q.p.label && !q.muted ? text(at[0], at[1], q.p.label, '', at[2], t) : '');
    }
    var marks = points.filter(function (q) { return q.muted; })
      .concat(points.filter(function (q) { return !q.muted; }))
      .map(mark).join('');

    var aria = spec.ariaLabel || 'Scatter chart of ' + axisTitle(ys) + ' against ' + (xs.title ? axisTitle(xs) : 'date') + '. '
      + series.map(function (s) {
        return s.label + ': ' + (s.points || []).map(function (p) { return (p.label ? p.label + ' ' : '') + p.x + ' ' + p.y + unit; }).join(', ');
      }).join('. ');
    return { svg: svg(a.W, a.H, aria, a.body + marks), width: a.W, height: a.H };
  }

  /* ---- line ----------------------------------------------------------------
     One value per month from `x.from`, joined into one line per series. A series
     with `variantOf` is drawn dashed in the hue of the series it names: a
     variant of the same thing, such as another wording of one search term.
     Lines are clipped to the plot, so `y.max` below the data zooms in on the start.
     spec: { x: { title, from, to, ticks }, y: { title, unit, min, max, ticks, grid },
       series: [{ label, hue, variantOf, values }] } */
  var clipCount = 0;
  function lineChart(spec) {
    var t = type(), series = spec.series || [], unit = (spec.y && spec.y.unit) || '';
    var classes = seriesClasses(series, 'line');
    var keys = series.map(function (s) { return { label: s.label, hue: s.hue, variantOf: s.variantOf, marker: 'line' }; });
    var a = axes(spec, t, keys);
    var x0 = month(spec.x.from);
    var lines = series.map(function (s, k) {
      var d = s.values.map(function (v, i) { return (i ? 'L' : 'M') + n(a.px(x0 + i)) + ' ' + n(a.py(v)); }).join('');
      return '<path class="chart-line ' + classes[k] + '" data-series="' + k + '" d="' + d + '"/>';
    }).join('');
    // Clip at the top only; the other sides keep room for a line's full stroke.
    var p = a.plot, g = DEFAULTS.gap, id = 'chart-clip-' + ++clipCount;
    lines = '<clipPath id="' + id + '"><rect x="' + n(p.x - g) + '" y="' + n(p.y) + '" width="' + n(p.w + 2 * g)
      + '" height="' + n(p.h + g) + '"/></clipPath>'
      + '<g clip-path="url(#' + id + ')">' + lines + '</g>';
    var aria = spec.ariaLabel || 'Line chart of ' + axisTitle(spec.y || {}) + ' by month from ' + spec.x.from + '. '
      + series.map(function (s) { return s.label + ': ' + s.values.join(unit + ', ') + unit; }).join('. ');
    return { svg: svg(a.W, a.H, aria, a.body + lines), width: a.W, height: a.H };
  }

  /* Marker + label entries from (0, 0), hued and shaped like the series they
     key: in one text row, or `stacked` one per row. `items` are series, or
     labels. Each entry, like each line, carries `data-series`, its series' index.
     Returns { body, width, height }. */
  function legendRow(items, t, stacked) {
    items = items.map(function (it) { return typeof it === 'string' ? { label: it } : it; });
    var classes = seriesClasses(items, 'legend');
    var row = t.size * DEFAULTS.lineHeight, x = 0, y = row / 2, width = 0, space = DEFAULTS.titleGap * 2;
    var body = items.map(function (it, k) {
      var m = marker(it.marker, 'legend'), r = markerRadius(m, DEFAULTS.dot);
      var w = 2 * r + DEFAULTS.gap + textWidth(it.label, t);
      var entry = '<g data-series="' + k + '">' + MARKERS[m](classes[k], x + r, y, r)
        + text(x + 2 * r + DEFAULTS.gap, y, it.label, '', 'start', t) + '</g>';
      if (stacked) { y += row; width = Math.max(width, w); } else { x += w + space; width = x - space; }
      return entry;
    }).join('');
    return { body: body, width: Math.max(0, width), height: stacked ? items.length * row : row };
  }

  /* ---- legend --------------------------------------------------------------
     The series key on its own, for several charts that share one: their series
     in the same order, each drawn with `legend: false`.
     spec: { items: [label | { label, hue, muted, marker }] } */
  function legend(spec) {
    var t = type(), items = spec.items || [];
    var key = legendRow(items, t), H = key.height;
    var names = items.map(function (it) { return typeof it === 'string' ? it : it.label; });
    return { svg: svg(key.width, H, spec.ariaLabel || 'Legend: ' + names.join(', '), key.body), width: key.width, height: H };
  }

  /* One entry per chart kind; adding a kind is an entry here and its builder. */
  var KINDS = { scatter: scatter, line: lineChart, legend: legend };

  /* Draws `spec` by its `kind`. Returns { svg, width, height } in points. */
  function render(spec) {
    var build = KINDS[spec.kind];
    if (!build) throw new Error('Charts: unknown kind "' + spec.kind + '" (' + Object.keys(KINDS).join(', ') + ')');
    return build(spec);
  }

  window.Charts = { defaults: DEFAULTS, render: render };
})();
