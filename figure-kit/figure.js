/* Figure: composes drawings and native SVG text into one <svg> in points, and exports
   it as SVG, PNG or PDF. Exposes window.Figure: create(w, h, opts), mount(opts),
   mountModule(M, opts), preload, imagesOf, imageSize, svgText, play, ease, mix, beats,
   presses. */
(function () {
  var PT_PER_CM = 72 / 2.54;

  function cfg() { return (window.Config && window.Config.figure) || {}; }
  function figureFont() { return cfg().font; }
  function roleSpec(role) {
    var type = cfg().type || {};
    return (role && type[role]) || {};
  }

  if (!(window.Config && window.Config.figure && window.Config.figure.type)) {
    console.error('[figure] config.js must be loaded before figure.js — text sizing will be wrong');
  }

  function r(n) { return Math.round(n * 100) / 100; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  var _mctx;
  function mctx() {
    if (!_mctx) _mctx = document.createElement('canvas').getContext('2d');
    return _mctx;
  }
  function wrapText(text, maxW, fontPx) {
    var ctx = mctx();
    ctx.font = '400 ' + fontPx + 'px ' + figureFont();
    var words = String(text).split(/\s+/), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? cur + ' ' + words[i] : words[i];
      if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = words[i]; }
      else cur = test;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function lineHtml(line) {
    if (typeof line === 'string') return esc(line);
    return line.map(function (seg) {
      return '<tspan' + (seg.cls ? ' class="' + seg.cls + '"' : '') + '>' + esc(seg.t) + '</tspan>';
    }).join('');
  }

  var FADED = 0.25;

  function create(W, H, opts) {
    opts = opts || {};
    var parts = [];
    var api;
    var framed = false;

    function background(fill, radius) {
      var rx = radius ? ' rx="' + r(radius) + '"' : '';
      parts.push('<rect x="0" y="0" width="' + r(W) + '" height="' + r(H) + '"' + rx + ' fill="' + (fill || 'var(--background)') + '"/>');
      return api;
    }

    function place(svgStr, o) {
      o = o || {};
      var m = /viewBox="([-\d.\s]+)"/.exec(svgStr);
      var vbW = 1, vbH = 1;
      if (m) { var vb = m[1].trim().split(/\s+/).map(Number); vbW = vb[2]; vbH = vb[3]; }
      var w = o.w, h = o.h != null ? o.h : w * vbH / vbW;
      var sx = w / vbW, sy = h / vbH;
      parts.push('<g transform="translate(' + r(o.x) + ' ' + r(o.y) + ') scale(' + r(sx) + ' ' + r(sy) + ')">' + svgStr + '</g>');
      return api;
    }

    function text(content, o) {
      o = o || {};
      if (o.role && !(cfg().type || {})[o.role]) console.warn('figure.text(): unknown role "' + o.role + '"');
      var spec = roleSpec(o.role);
      var size = o.size != null ? o.size : spec.size != null ? spec.size : roleSpec('body').size;
      var weight = o.weight != null ? o.weight : spec.weight;
      var style = o.style != null ? o.style : spec.style;
      var lh = o.lineHeight || size * 1.3;
      var anchor = o.align === 'start' ? 'start' : o.align === 'end' ? 'end' : 'middle';
      var cls = [o.role ? 'fig-' + o.role : '', o.cls || ''].join(' ').trim();
      var css = 'font-size:' + size + 'px'
        + (weight != null ? ';font-weight:' + weight : '')
        + (style ? ';font-style:' + style : '')
        + (o.fill != null ? ';fill:' + o.fill : '');
      var lines;
      if (typeof content === 'string') lines = (o.wrap && o.w) ? wrapText(content, o.w, size) : [content];
      else lines = content;
      var t = '<text class="' + cls + '" text-anchor="' + anchor + '" x="' + r(o.x) + '" y="' + r(o.y) + '" style="' + css + '">';
      for (var i = 0; i < lines.length; i++) {
        t += '<tspan x="' + r(o.x) + '" dy="' + (i === 0 ? 0 : r(lh)) + '">' + lineHtml(lines[i]) + '</tspan>';
      }
      return parts.push(t + '</text>'), api;
    }

    function math(tex, o) {
      var size = o.size != null ? o.size : roleSpec('body').size;
      var g = window.Tex.render(tex, { unitsPerEm: size });
      var x = o.align === 'start' ? o.x : o.align === 'end' ? o.x - g.w : o.x - g.w / 2;
      var cls = ('fig-math ' + (o.cls || '')).trim();
      var at = 'class="' + cls + '" x="' + r(x) + '" y="' + r(o.y + g.depth - g.h) + '"';
      return parts.push(g.svg.replace('class="tex-svg"', at)), api;
    }

    function clsAttr(base, o) {
      var cls = [base, o.line && 'line-' + o.line, o.cls].filter(Boolean).join(' ').trim();
      return cls ? ' class="' + cls + '"' : '';
    }

    function paint(o) {
      var st = [];
      if (o.fill != null) st.push('fill:' + o.fill);
      if (o.stroke != null) st.push('stroke:' + o.stroke);
      if (o.width != null) st.push('stroke-width:' + o.width);
      if (o.opacity != null) st.push('opacity:' + o.opacity);
      return st.length ? ' style="' + st.join(';') + '"' : '';
    }

    function rule(x1, y1, x2, y2, o) {
      o = o || {};
      parts.push('<line' + clsAttr('figure-rule', o) + ' x1="' + r(x1) + '" y1="' + r(y1)
        + '" x2="' + r(x2) + '" y2="' + r(y2) + '"' + paint(o) + '/>');
      return api;
    }

    function rect(x, y, w, h, o) {
      o = o || {};
      parts.push('<rect' + clsAttr(null, o) + ' x="' + r(x) + '" y="' + r(y)
        + '" width="' + r(w) + '" height="' + r(h) + '"'
        + (o.radius != null ? ' rx="' + r(o.radius) + '"' : '') + paint(o) + '/>');
      return api;
    }

    // `xlink:href` too, for older vector editors
    function image(href, o) {
      o = o || {};
      parts.push('<image'
        + ' href="' + esc(href) + '" xlink:href="' + esc(href) + '"'
        + ' x="' + r(o.x) + '" y="' + r(o.y) + '" width="' + r(o.w) + '" height="' + r(o.h) + '"'
        + ' preserveAspectRatio="xMidYMid meet"/>');
      return api;
    }

    function path(d, o) {
      o = o || {};
      parts.push('<path' + clsAttr(null, o) + ' d="' + d + '"' + paint(o) + '/>');
      return api;
    }

    function circle(x, y, rad, o) {
      o = o || {};
      parts.push('<circle' + clsAttr(null, o) + ' cx="' + r(x) + '" cy="' + r(y) + '" r="' + r(rad) + '"'
        + paint(o) + '/>');
      return api;
    }

    function fade(alpha, drawFn) {
      if (alpha <= 0) return api;
      if (alpha >= 1) { drawFn(); return api; }
      parts.push('<g style="opacity:' + Math.round(alpha * 1000) / 1000 + '">');
      drawFn();
      parts.push('</g>');
      return api;
    }

    function debugFrame(w, h, level) {
      var i = 0.5;   // half a stroke, so the outline isn't clipped by the viewBox
      parts.push('<rect class="debug-frame debug-frame--' + (level || 'page') + '"'
        + ' x="' + r(i) + '" y="' + r(i) + '" width="' + r(w - 2 * i) + '" height="' + r(h - 2 * i) + '"'
        + ' fill="none" vector-effect="non-scaling-stroke"/>');
      return api;
    }

    function nest(o, drawFn) {
      o = o || {};
      var open = parts.length;
      drawFn(api);
      var inner = parts.splice(open).join('');
      var s = o.scale != null ? o.scale : 1;
      var tr = 'translate(' + r(o.x || 0) + ' ' + r(o.y || 0) + ')' + (s !== 1 ? ' scale(' + Math.round(s * 1e4) / 1e4 + ')' : '');
      parts.push('<g' + (o.cls ? ' class="' + o.cls + '"' : '') + ' transform="' + tr + '">' + inner + '</g>');
      return api;
    }

    function nestModule(M, o) {
      o = o || {};
      var cls = 'figure' + (M.className ? ' ' + M.className : '');
      var focus = opts.focus, focused = focus && M === focus.part;
      var step = focused ? focus.step : o.step != null ? o.step : Math.max(0, (M.steps || 1) - 1);
      return fade(focus && !focused && focus.parts.indexOf(M) >= 0 ? FADED : 1, function () {
        nest({ x: o.x, y: o.y, scale: o.scale, cls: cls }, function (f) {
          M.draw(f, step);
          f.debugFrame(M.width, M.height, 'nest');
        });
      });
    }

    function raw(s) { parts.push(s); return api; }

    function render() {
      var aria = opts.ariaLabel ? ' role="img" aria-label="' + esc(opts.ariaLabel) + '"' : '';
      if (!framed) { framed = true; debugFrame(W, H, 'page'); }
      return '<svg class="figure' + (opts.className ? ' ' + opts.className : '') + '"'
        + ' xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"'
        + ' viewBox="0 0 ' + r(W) + ' ' + r(H) + '" width="' + r(W) + '" height="' + r(H) + '"'
        + ' style="--viewbox-width:' + r(W) + 'px'
        + ';max-width:100%;height:auto"' + aria + '>'
        + parts.join('') + '</svg>';
    }

    api = {
      background: background, place: place, text: text, math: math, image: image,
      rule: rule, rect: rect, path: path, circle: circle,
      fade: fade, nest: nest, nestModule: nestModule, debugFrame: debugFrame,
      raw: raw, render: render, width: W, height: H
    };
    return api;
  }

  var XLINK_NS = 'http://www.w3.org/1999/xlink';
  var IMG = {};

  function loadSize(href) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve({ w: img.naturalWidth, h: img.naturalHeight }); };
      img.onerror = function () { resolve(null); };
      img.src = href;
    });
  }

  function loadBytes(href) {
    if (!window.DEV_SERVER) return Promise.resolve(null);   // file:// forbids fetch
    return fetch(href).then(function (res) {
      if (!res.ok) return null;
      return res.blob().then(function (blob) {
        return new Promise(function (resolve) {
          var fr = new FileReader();
          fr.onload = function () { resolve(fr.result); };
          fr.onerror = function () { resolve(null); };
          fr.readAsDataURL(blob);
        });
      });
    }).catch(function () { return null; });
  }

  function preload(hrefs) {
    var mathReady = window.Tex ? window.Tex.ready : null;
    return Promise.all([mathReady].concat((hrefs || []).map(function (href) {
      if (IMG[href]) return null;
      return Promise.all([loadSize(href), loadBytes(href)]).then(function (got) {
        IMG[href] = { w: got[0] ? got[0].w : 0, h: got[0] ? got[0].h : 0, uri: got[1] };
      });
    })));
  }

  function imagesOf(M) {
    return [].concat.apply(M.images || [], (M.parts || []).map(function (P) { return P.images || []; }));
  }

  function imageSize(href) {
    var rec = IMG[href];
    if (!rec || !rec.w) {
      throw new Error('Figure.imageSize: ' + href + ' was not preloaded, or failed to load. '
        + "List it in the composition module's `images` array.");
    }
    return { w: rec.w, h: rec.h };
  }

  function embeddable(svgEl) {
    var imgs = svgEl.querySelectorAll('image');
    for (var i = 0; i < imgs.length; i++) {
      var rec = IMG[imgs[i].getAttribute('href')];
      if (!rec || !rec.uri) return false;
    }
    return true;
  }

  var INLINE_PROPS = [
    'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity',
    'stroke-linecap', 'stroke-linejoin', 'stroke-dasharray', 'opacity', 'color',
    'font-family', 'font-size', 'font-weight', 'font-style', 'font-variant',
    'text-anchor', 'letter-spacing', 'dominant-baseline', 'visibility', 'display',
    // Vendor artwork keeps stop colours in the style attribute, which inlining overwrites
    'stop-color', 'stop-opacity'
  ];
  var COLOR_PROPS = { fill: 1, stroke: 1, color: 1, 'stop-color': 1, 'flood-color': 1, 'lighting-color': 1 };

  // PowerPoint and many SVG consumers render oklch() and color-mix() black
  var _cctx;
  function cctx() { if (!_cctx) _cctx = document.createElement('canvas').getContext('2d'); return _cctx; }
  function h2(n) { var s = n.toString(16); return s.length < 2 ? '0' + s : s; }
  function toSrgb(c) {
    if (!c) return c;
    c = c.trim();
    if (c === 'none' || c === 'transparent' || c === 'currentColor' || c.indexOf('url(') === 0) return c;
    var ctx = cctx();
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    var d = ctx.getImageData(0, 0, 1, 1).data, a = d[3] / 255;
    return a >= 0.999 ? '#' + h2(d[0]) + h2(d[1]) + h2(d[2])
      : 'rgba(' + d[0] + ',' + d[1] + ',' + d[2] + ',' + (Math.round(a * 1000) / 1000) + ')';
  }

  // PowerPoint ignores dominant-baseline, so central text is recentred with a dy
  var CENTER_BASELINE_DY = '0.32em';

  function inlineStyles(src, dst) {
    var cs = getComputedStyle(src), style = '', recenter = false;
    for (var i = 0; i < INLINE_PROPS.length; i++) {
      var p = INLINE_PROPS[i], v = cs.getPropertyValue(p);
      if (!v) continue;
      if (COLOR_PROPS[p]) v = toSrgb(v);
      if (p === 'dominant-baseline' && (v === 'central' || v === 'middle')) { recenter = true; v = 'auto'; }
      style += p + ':' + v + ';';
    }
    dst.setAttribute('style', style);
    // Some consumers read the fill and stroke attributes, which may hold var(), over style
    dst.removeAttribute('fill');
    dst.removeAttribute('stroke');
    if (recenter && src.tagName.toLowerCase() === 'text') dst.setAttribute('dy', CENTER_BASELINE_DY);
    var s = src.children, d = dst.children;
    for (var j = 0; j < s.length; j++) inlineStyles(s[j], d[j]);
  }

  function serialize(svgEl, wAttr, hAttr) {
    var clone = svgEl.cloneNode(true);
    inlineStyles(svgEl, clone);
    var frames = clone.querySelectorAll('.debug-frame');
    for (var f = 0; f < frames.length; f++) frames[f].parentNode.removeChild(frames[f]);
    var imgs = clone.querySelectorAll('image');
    for (var m = 0; m < imgs.length; m++) {
      var href = imgs[m].getAttribute('href');
      var rec = IMG[href];
      if (!rec || !rec.uri) {
        throw new Error('Cannot embed ' + href + ' — exporting reads the file over HTTP, which '
          + 'file:// forbids. Serve the repo and export from there: bun run core/tools/serve.js');
      }
      imgs[m].setAttribute('href', rec.uri);
      imgs[m].setAttributeNS(XLINK_NS, 'xlink:href', rec.uri);
    }
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');
    clone.removeAttribute('style');
    // Consumers read a unitless width as px at 96 dpi, 0.75x the size in points
    var vb = (clone.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
    if (wAttr != null) { clone.setAttribute('width', wAttr); clone.setAttribute('height', hAttr); }
    else if (vb.length === 4) {
      clone.setAttribute('width', (Math.round(vb[2] / PT_PER_CM * 1000) / 1000) + 'cm');
      clone.setAttribute('height', (Math.round(vb[3] / PT_PER_CM * 1000) / 1000) + 'cm');
    }
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone);
  }

  function triggerDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function download(svgEl, filename) {
    triggerDownload(new Blob([serialize(svgEl)], { type: 'image/svg+xml;charset=utf-8' }), filename || 'figure.svg');
  }

  var PNG_DPI = 600;
  var CRC_TABLE;
  function crc32(bytes) {
    if (!CRC_TABLE) {
      CRC_TABLE = [];
      for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); CRC_TABLE[n] = c >>> 0; }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function tagPngDpi(png) {
    var ppm = Math.round(PNG_DPI / 0.0254);   // pixels per metre
    var chunk = new Uint8Array(21);       // 4 len + 4 type + 9 data + 4 crc
    var dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9);
    chunk[4] = 0x70; chunk[5] = 0x48; chunk[6] = 0x59; chunk[7] = 0x73;   // 'pHYs'
    dv.setUint32(8, ppm); dv.setUint32(12, ppm); chunk[16] = 1;           // ppmX, ppmY, unit=metre
    dv.setUint32(17, crc32(chunk.subarray(4, 17)));
    var at = 33;                          // 8-byte signature + 25-byte IHDR chunk
    var out = new Uint8Array(png.length + 21);
    out.set(png.subarray(0, at), 0);
    out.set(chunk, at);
    out.set(png.subarray(at), at + 21);
    return out;
  }
  function rasterize(svgEl) {
    var vb = (svgEl.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
    var uW = vb[2] || svgEl.width.baseVal.value, uH = vb[3] || svgEl.height.baseVal.value;
    var scale = PNG_DPI / 72, pxW = Math.round(uW * scale), pxH = Math.round(uH * scale);
    var url = URL.createObjectURL(new Blob([serialize(svgEl, pxW, pxH)], { type: 'image/svg+xml;charset=utf-8' }));
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        var canvas = document.createElement('canvas');
        canvas.width = pxW; canvas.height = pxH;
        canvas.getContext('2d').drawImage(img, 0, 0, pxW, pxH);
        URL.revokeObjectURL(url);
        resolve({ canvas: canvas, uW: uW, uH: uH });
      };
      img.onerror = function (e) { URL.revokeObjectURL(url); reject(e); };
      img.src = url;
    });
  }

  function downloadPng(svgEl, filename) {
    rasterize(svgEl).then(function (r) {
      r.canvas.toBlob(function (png) {
        png.arrayBuffer().then(function (buf) {
          triggerDownload(new Blob([tagPngDpi(new Uint8Array(buf))], { type: 'image/png' }), filename || 'figure.png');
        });
      }, 'image/png');
    });
  }

  function printPdf(svgEl, opts) {
    opts = opts || {};
    var vb = (svgEl.getAttribute('viewBox') || '').trim().split(/\s+/).map(Number);
    var wcm = Math.round((vb[2] || 0) / PT_PER_CM * 1000) / 1000;
    var hcm = Math.round((vb[3] || 0) / PT_PER_CM * 1000) / 1000;
    var win = window.open('', '_blank');
    if (!win) return;   // null when the browser blocks the popup
    win.document.write('<!doctype html><meta charset="utf-8"><title>' + esc(opts.title || 'figure') + '</title>'
      + '<style>@page{size:' + wcm + 'cm ' + hcm + 'cm;margin:0}html,body{margin:0;padding:0}svg{display:block}</style>'
      + serialize(svgEl));
    win.document.close();
    win.focus();
    var go = function () { win.print(); };
    if (win.document.readyState === 'complete') setTimeout(go, 200); else win.onload = go;
  }

  function cmValue(pt) {
    return Math.round(pt / PT_PER_CM * 10) / 10;
  }

  function metadata(fig, opts, name) {
    var cmW = cmValue(fig.width);
    var cmH = cmValue(fig.height);
    return {
      kind: 'figure',
      name: name,
      title: opts.title || name,
      widthCm: cmW,
      heightCm: cmH,
      sizeLabel: cmW + ' × ' + cmH + ' cm',
      steps: opts.steps > 1 ? opts.steps : 0,
      parts: opts.parts ? opts.parts.length - 1 : 0,
      seconds: opts.steps > 1 && opts.autoplay > 0
        ? Math.round((opts.steps - 1) * opts.autoplay / 100) / 10 : 0
    };
  }

  // Chrome shows only 30 frames a second while it saves battery
  function checkSpeed(ms, shown, steps, slow) {
    if (steps - shown <= 2 || shown * 10 >= steps * 9) return;
    var gaps = [], last = 0;
    requestAnimationFrame(function tick(now) {
      if (last) gaps.push(now - last);
      last = now;
      if (gaps.length < 11) return requestAnimationFrame(tick);
      var idle = gaps.sort(function (a, b) { return a - b; })[5];
      var room = Math.round(steps * Math.min(1, ms / idle));
      if (room - shown > 2 && shown * 10 < room * 9) slow(room - shown, room);
    });
  }

  function play(ms, at, target, show, slow) {
    var run = { on: true }, start = null, from = 0, shown = 0, dropped = 0;
    // requestAnimationFrame pauses in a hidden tab
    function resync() { start = null; }
    document.addEventListener('visibilitychange', resync);
    function tick(now) {
      var current = at(), goal = target();
      if (goal < current) show(goal);
      if (goal <= current) {
        run.on = false;
        document.removeEventListener('visibilitychange', resync);
        if (slow) checkSpeed(ms, shown, shown + dropped, slow);
        return;
      }
      if (start === null) { start = now; from = current; }
      var next = Math.min(goal, from + 1 + Math.floor((now - start) / ms + 0.25));
      if (next > current) { dropped += next - current - 1; shown++; show(next); }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    return run;
  }

  function ease(t, start, dur) {
    var p = Math.max(0, Math.min(1, (t - start) / dur));
    return p * p * (3 - 2 * p);
  }

  function mix(a, b, k) {
    if (typeof a === 'number') return a + (b - a) * k;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }

  function presses(M) {
    return M.autoplay > 0 ? (M.holds || []).length : (M.steps || 1) - 1;
  }

  function beats(list) {
    var FPS = 60, start = [0], frame = [0];
    for (var b = 1; b < list.length; b++) {
      start.push(start[b - 1] + list[b].dur);
      frame.push(frame[b - 1] + Math.max(1, Math.round(list[b].dur * FPS)));
    }
    return {
      steps: frame[list.length - 1] + 1,
      holds: frame.slice(0, -1),
      autoplay: 1000 / FPS,
      ends: start,
      at: function (step) {
        var i = 1;
        while (i < list.length - 1 && step >= frame[i]) i++;
        var u = (step - frame[i - 1]) / (frame[i] - frame[i - 1]) * list[i].dur;
        return { t: start[i - 1] + u, i: i, u: u, from: list[i - 1], to: list[i] };
      }
    };
  }

  function mount(opts) {
    opts = opts || {};
    var fig = opts.figure, name = opts.name || 'figure';
    var root = document.body;
    var meta = metadata(opts.exportFigure ? opts.exportFigure(opts.step || 0) : fig, opts, name);
    // postMessage, since it crosses file:// origins
    if (window.parent !== window) window.parent.postMessage({ landingMeta: meta }, '*');

    var totalSteps = (opts.steps && opts.steps > 1) ? opts.steps : 0;
    var currentStep = Math.min(Math.max(opts.step || 0, 0), totalSteps ? totalSteps - 1 : 0);
    var played = !!(totalSteps && opts.autoplay > 0);

    if (new URLSearchParams(location.search).has('thumb')) {
      document.body.classList.add('figure-thumb');
      var ts = document.createElement('div');
      ts.className = 'figure-stage figure-thumb-stage';
      ts.innerHTML = fig.render();
      root.appendChild(ts);
      return { svg: ts.querySelector('svg'), stage: ts };
    }

    document.body.classList.add('figure-page');

    var holdHtml = played ? (
      '<div class="figure-step">'
      + '<button type="button" class="figure-hold-back" title="Back to the previous hold">&#9198;</button>'
      + '<button type="button" class="figure-hold-next" title="Play to the next hold">&#9654;</button>'
      + '</div>'
    ) : '';
    var stepHtml = totalSteps ? (
      '<div class="figure-step">'
      + '<button type="button" class="figure-step-back" title="Previous step">&#8592;</button>'
      + (played ? '<input type="range" class="figure-step-slider" min="0" max="' + (totalSteps - 1)
        + '" value="' + currentStep + '" aria-label="Step">' : '')
      + '<span class="figure-step-label">Step ' + (currentStep + 1) + '\u202fof\u202f' + totalSteps + '</span>'
      + '<button type="button" class="figure-step-next" title="Next step">&#8594;</button>'
      + '</div>'
    ) : '';

    var partHtml = opts.parts ? (
      '<div class="chrome figure-parts">'
      + opts.parts.map(function (P, i) {
        return '<button type="button" class="figure-part" data-part="' + (i ? esc(P.name) : '') + '"'
          + ' aria-pressed="' + (P.name === name) + '">' + esc(i ? P.title : 'All') + '</button>';
      }).join('')
      + '<div class="chrome figure-tools">' + holdHtml + stepHtml + '</div>'
      + '</div>'
    ) : '';

    var chrome = document.createElement('div');
    chrome.className = 'figure-chrome';
    chrome.innerHTML = '<h1>' + esc(meta.title) + '</h1>'
      + '<span class="figure-size">' + meta.sizeLabel + '</span>'
      + partHtml
      + '<div class="chrome figure-tools">'
      + (opts.parts ? '' : holdHtml + stepHtml)
      + '<button type="button" data-export="svg">Export SVG</button>'
      + '<button type="button" data-export="png">Export PNG</button>'
      + '<button type="button" data-export="pdf">Export PDF</button>'
      + '<button type="button" class="figure-debug-toggle" aria-pressed="false">Debug</button>'
      + '</div>';

    var stage = document.createElement('div');
    stage.className = 'figure-stage';
    // CSS has 96 px per inch, a point is 1/72 inch
    stage.style.setProperty('--figure-stage-width', r(fig.width * 96 / 72) + 'px');
    stage.innerHTML = fig.render();
    var svg = stage.querySelector('svg');

    root.appendChild(chrome);
    root.appendChild(stage);

    if (!embeddable(svg)) {
      ['svg', 'png', 'pdf'].forEach(function (kind) {
        var btn = chrome.querySelector('[data-export="' + kind + '"]');
        btn.disabled = true;
        btn.title = 'Images need the dev server to embed — bun run core/tools/serve.js';
      });
    }

    // Rendered in the DOM, since getComputedStyle needs a live element
    function exported(save) {
      if (!opts.exportFigure) return save(svg);
      var box = document.createElement('div');
      box.className = 'figure-export';
      box.innerHTML = opts.exportFigure(currentStep).render();
      root.appendChild(box);
      try { save(box.querySelector('svg')); } finally { box.remove(); }
    }
    chrome.querySelector('[data-export="svg"]').addEventListener('click', function () { exported(function (s) { download(s, name + '.svg'); }); });
    chrome.querySelector('[data-export="png"]').addEventListener('click', function () { exported(function (s) { downloadPng(s, name + '.png'); }); });
    chrome.querySelector('[data-export="pdf"]').addEventListener('click', function () { exported(function (s) { printPdf(s, { title: opts.title || name }); }); });

    if (totalSteps) {
      var btnBack = chrome.querySelector('.figure-step-back');
      var btnNext = chrome.querySelector('.figure-step-next');
      var stepLabel = chrome.querySelector('.figure-step-label');
      var slider = chrome.querySelector('.figure-step-slider');
      var btnHoldBack = chrome.querySelector('.figure-hold-back');
      var btnHoldNext = chrome.querySelector('.figure-hold-next');
      var last = totalSteps - 1;

      function setButtons(step) {
        btnBack.disabled = step === 0;
        btnNext.disabled = step === last;
        if (played) { btnHoldBack.disabled = step === 0; btnHoldNext.disabled = step === last; }
      }

      function goToStep(step) {
        currentStep = step;
        stepLabel.textContent = 'Step ' + (step + 1) + '\u202fof\u202f' + totalSteps;
        if (slider) slider.value = step;
        setButtons(step);
        var result = opts.redraw(step);
        stage.innerHTML = typeof result === 'string' ? result : result.render();
        svg = stage.querySelector('svg');
      }

      var target = currentStep, walk = null;
      function jumpTo(step) { target = step; goToStep(step); }

      btnBack.addEventListener('click', function () { if (currentStep > 0) jumpTo(currentStep - 1); });
      btnNext.addEventListener('click', function () { if (currentStep < last) jumpTo(currentStep + 1); });
      setButtons(currentStep);

      if (played) {
        var holds = opts.holds || [];
        var nextHold = function () {
          for (var i = 0; i < holds.length; i++) if (holds[i] > target) return holds[i];
          return last;
        };
        var previousHold = function () {
          for (var i = holds.length - 1; i >= 0; i--) if (holds[i] < currentStep) return holds[i];
          return 0;
        };
        var slowStatus = function (dropped, frames) {
          var el = chrome.querySelector('.figure-slow-status');
          if (!el) {
            el = document.createElement('span');
            el.className = 'chrome-status figure-slow-status';
            chrome.lastElementChild.insertBefore(el, chrome.lastElementChild.firstChild);
          }
          el.textContent = 'Frames dropped';
          el.title = 'This computer dropped ' + dropped + ' of ' + frames + ' frames: '
            + 'the figure draws too slowly for smooth playback.';
          console.warn('Figure: ' + name + ' dropped ' + dropped + ' of ' + frames + ' frames.');
        };
        var walkTo = function (step) {
          target = step;
          if (!(walk && walk.on)) {
            walk = play(opts.autoplay, function () { return currentStep; },
              function () { return target; }, goToStep, slowStatus);
          }
        };
        btnHoldNext.addEventListener('click', function () {
          if (walk && walk.on && target > currentStep) return goToStep(target);
          walkTo(nextHold());
        });
        btnHoldBack.addEventListener('click', function () { walkTo(previousHold()); });
        slider.addEventListener('input', function () { jumpTo(Number(slider.value)); });
      }
    }

    chrome.querySelectorAll('.figure-part').forEach(function (btn) {
      btn.addEventListener('click', function () { opts.onPart(btn.getAttribute('data-part')); });
    });

    var btnDebug = chrome.querySelector('.figure-debug-toggle');
    btnDebug.addEventListener('click', function () {
      var on = document.body.classList.toggle('debug-on');
      btnDebug.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    return { svg: svg, chrome: chrome, stage: stage };
  }

  function mountModule(M, opts) {
    opts = opts || {};
    var parts = M.parts || [], mounted = null;
    function find(name) { return parts.filter(function (P) { return P.name === name; })[0] || null; }

    function drawn(S, step, P) {
      var W = P ? M : S, stepped = !!(S.steps && S.steps > 1);
      var fig = create(W.width, W.height, { className: W.className, ariaLabel: W.ariaLabel,
        focus: P ? { part: P, step: step, parts: parts } : null });
      fig.background(null, W.radius);
      if (stepped && !P) S.draw(fig, step); else fig.nest({ x: 0, y: 0 }, W.draw);
      return fig;
    }

    function show(P) {
      var S = P || M, stepped = !!(S.steps && S.steps > 1);
      var start = P ? 0 : opts.step != null ? opts.step : stepped ? S.steps - 1 : 0;
      if (mounted) { mounted.chrome.remove(); mounted.stage.remove(); }
      mounted = mount({
        figure: drawn(S, start, P),
        title: M.title, name: S.name,
        steps: stepped ? S.steps : 0,
        step: stepped ? start : 0,
        autoplay: stepped ? S.autoplay : 0, holds: S.holds,
        parts: parts.length ? [M].concat(parts) : null,
        onPart: function (name) {
          var q = new URLSearchParams(location.search);
          if (name) q.set('part', name); else q.delete('part');
          try { history.replaceState(null, '', '?' + q); } catch (_) {}
          show(find(name));
        },
        exportFigure: P ? function (step) { return drawn(P, step); } : null,
        redraw: stepped ? function (step) { return drawn(S, step, P); } : null
      });
    }

    return preload(imagesOf(M)).then(function () {
      show(find(new URLSearchParams(location.search).get('part')));
    });
  }

  window.Figure = {
    create: create,
    preload: preload, imagesOf: imagesOf, imageSize: imageSize, svgText: serialize, play: play, ease: ease, mix: mix, beats: beats,
    presses: presses, mount: mount, mountModule: mountModule
  };
})();
