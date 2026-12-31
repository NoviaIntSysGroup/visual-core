/* Charts: data charts as SVG strings, for slides and figures alike.
   Exposes window.Charts: render(spec) for the kinds scatter, line and legend,
   returning { svg, width, height } in points; defaults. */
(function () {
  var DEFAULTS = {
    width: 400,
    height: 220,
    font: 'Arial, Helvetica, "Liberation Sans", sans-serif',
    fontSize: 10,
    lineHeight: 1.4,
    tick: 4,
    gap: 4,
    titleGap: 8,
    dot: 4,
    dotMax: 8,
    diamond: 5,
    lineKey: 16,
    yTicks: 4
  };

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var HUES = ['primary', 'secondary', 'tertiary'];
  var SERIES_MAX = HUES.length;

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

  var MARKERS = {
    circle: function (cls, x, y, r) {
      return '<circle class="' + cls + '" cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"/>';
    },
    diamond: function (cls, x, y) {
      var d = DEFAULTS.diamond;
      return '<path class="' + cls + '" d="M' + n(x) + ' ' + n(y - d) + 'L' + n(x + d) + ' ' + n(y)
        + 'L' + n(x) + ' ' + n(y + d) + 'L' + n(x - d) + ' ' + n(y) + 'Z"/>';
    },
    line: function (cls, x, y, r) {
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
    return [axis.title, axis.unit && '(' + axis.unit + ')'].filter(Boolean).join(' ');
  }

  function month(s) {
    var p = String(s).split('-');
    return Number(p[0]) * 12 + Number(p[1]) - 1 + (p[2] ? (Number(p[2]) - 1) / 31 : 0);
  }

  function hueIndex(hue, kind) {
    var i = HUES.indexOf(hue);
    if (i < 0) throw new Error('Charts.' + kind + ': unknown hue "' + hue + '" (' + HUES.join(', ') + ')');
    return i;
  }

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

  function axes(spec, t, keys, fit) {
    var xs = spec.x || {}, ys = spec.y || {};
    var W = spec.width || DEFAULTS.width, H = spec.height || DEFAULTS.height;
    var row = t.size * DEFAULTS.lineHeight;
    var x0 = month(xs.from), x1 = month(xs.to);
    var y0 = ys.min || 0, y1 = ys.max == null ? 100 : ys.max, unit = ys.unit || '';

    var yAxis = ys.axis !== false;
    var yTicks = !yAxis ? [y0] : ys.ticks ? ys.ticks.slice() : [];
    if (yAxis && !ys.ticks) for (var i = 0; i <= DEFAULTS.yTicks; i++) yTicks.push(y0 + (y1 - y0) * i / DEFAULTS.yTicks);
    var yearly = xs.ticks === 'year', yearStart = xs.ticks === 'year-start';
    var xTicks = [], xLabels = [];
    for (var m = x0; m <= x1; m++) if (m % (yearly || yearStart ? 12 : 3) === 0) xTicks.push(m);
    if (yearStart) {
      xLabels = xTicks.map(function (mo) { return { at: mo, text: mo / 12 }; });
    } else if (yearly) {
      for (var yr = Math.floor(x0 / 12); yr <= Math.floor((x1 - 1) / 12); yr++) {
        xLabels.push({ at: (Math.max(x0, yr * 12) + Math.min(x1, yr * 12 + 12)) / 2, text: yr });
      }
    } else {
      xLabels = xTicks.map(function (mo) { return { at: mo, text: MONTHS[mo % 12] + ' ' + Math.floor(mo / 12) }; });
    }

    var left = !yAxis ? 0 : Math.max.apply(null, yTicks.map(function (v) { return textWidth(v + unit, t); }))
      + DEFAULTS.gap + DEFAULTS.tick;
    var keyed = keys.length > 1 && spec.legend !== false, side = keyed && spec.legend === 'side';
    var key = keyed ? legendRow(keys, t, side) : null;
    var marks = xs.marks || [], inside = xs.markLabels === 'inside';
    var markRow = inside ? 0 : 2 * DEFAULTS.titleGap + row + DEFAULTS.gap;
    var top = ((keyed && !side) || yAxis ? row + DEFAULTS.titleGap : 0) + (marks.length ? markRow : 0);
    var bottom = H - (DEFAULTS.tick + DEFAULTS.gap + row + (xs.title ? DEFAULTS.titleGap + row : 0));
    var right = side ? W - key.width - 2 * DEFAULTS.titleGap : W;
    // A date label is centred on its date, so one near either end needs half its width there.
    var first = xLabels[0], last = xLabels[xLabels.length - 1];
    if (first) left = Math.max(left, textWidth(first.text, t) / 2 - (W - left) * (first.at - x0) / (x1 - x0));
    if (last && last.at > x0) {
      right = Math.min(right, left + (W - textWidth(last.text, t) / 2 - left) * (x1 - x0) / (last.at - x0));
    }
    var plotW = fit ? fit(left, right) : right - left;
    function px(mo) { return left + plotW * (mo - x0) / (x1 - x0); }
    function py(v) { return bottom - (bottom - top) * (v - y0) / (y1 - y0); }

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

    var events = marks.map(function (mk, k) {
      var x = px(month(mk.x)), toLeft = mk.labelPos === 'left';
      var y = inside ? top : top - DEFAULTS.gap - row;
      var cls = mk.hue ? ' class="chart-event-' + hueIndex(mk.hue, spec.kind) + '"' : '';
      return '<g data-mark="' + k + '"' + cls + '>' + line(x, y, x, bottom, 'chart-mark')
        + text(x + (toLeft ? -DEFAULTS.gap : DEFAULTS.gap), y + row / 2, mk.label, '', toLeft ? 'end' : 'start', t) + '</g>';
    }).join('');

    var titles = (yAxis ? text(0, row / 2, axisTitle(ys), '', 'start', t) : '')
      + (xs.title ? text(left + plotW / 2, H - row / 2, axisTitle(xs), '', 'middle', t) : '');

    var legend = !keyed ? '' : '<g transform="translate(' + n(W - key.width) + ' '
      + n(side ? (top + bottom - key.height) / 2 : 0) + ')">' + key.body + '</g>';
    return { px: px, py: py, W: W, H: H, body: grid + events + titles + legend,
      plot: { x: left, y: top, w: plotW, h: bottom - top } };
  }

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

    var aria = spec.ariaLabel || 'Scatter chart of ' + (axisTitle(ys) || 'values') + ' against ' + (xs.title ? axisTitle(xs) : 'date') + '. '
      + series.map(function (s) {
        return s.label + ': ' + (s.points || []).map(function (p) { return (p.label ? p.label + ' ' : '') + p.x + ' ' + p.y + unit; }).join(', ');
      }).join('. ');
    return { svg: svg(a.W, a.H, aria, a.body + marks), width: a.W, height: a.H };
  }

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
    // A stroke spills past its path, so only the top clips at the plot's edge
    var p = a.plot, g = DEFAULTS.gap, id = 'chart-clip-' + ++clipCount;
    lines = '<clipPath id="' + id + '"><rect x="' + n(p.x - g) + '" y="' + n(p.y) + '" width="' + n(p.w + 2 * g)
      + '" height="' + n(p.h + g) + '"/></clipPath>'
      + '<g clip-path="url(#' + id + ')">' + lines + '</g>';
    var aria = spec.ariaLabel || 'Line chart of ' + (axisTitle(spec.y || {}) || 'values') + ' by month from ' + spec.x.from + '. '
      + series.map(function (s) { return s.label + ': ' + s.values.join(unit + ', ') + unit; }).join('. ');
    return { svg: svg(a.W, a.H, aria, a.body + lines), width: a.W, height: a.H };
  }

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

  function legend(spec) {
    var t = type(), items = spec.items || [];
    var key = legendRow(items, t), H = key.height;
    var names = items.map(function (it) { return typeof it === 'string' ? it : it.label; });
    return { svg: svg(key.width, H, spec.ariaLabel || 'Legend: ' + names.join(', '), key.body), width: key.width, height: H };
  }

  var KINDS = { scatter: scatter, line: lineChart, legend: legend };

  function render(spec) {
    var build = KINDS[spec.kind];
    if (!build) throw new Error('Charts: unknown kind "' + spec.kind + '" (' + Object.keys(KINDS).join(', ') + ')');
    return build(spec);
  }

  window.Charts = { defaults: DEFAULTS, render: render };
})();
