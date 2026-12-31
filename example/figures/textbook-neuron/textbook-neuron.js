/* Textbook Neuron — figure module.
   The NIH BioArt neuron with a smaller cell body; its outline is in `art.js` (load it first). A
   figure draws cells of its own with `TextbookNeuronFigure.cell(fig, look)` and adds the axons it
   needs, ending each on one of the dendrite tips that `TextbookNeuronFigure.tips(look)` gives.
   Each `seed` turns a cell, and mirrors it at times. For each direction in `look.exits`, in
   degrees clockwise from the right, a main dendrite makes way for a bump that the axon leaves
   from; `TextbookNeuronFigure.roots(look)` gives where each bump ends. */
(function () {
  /* 1 · Imports */
  var ART = window.TEXTBOOK_NEURON_ART;

  /* 2 · Canvas */
  var PAGE = { w: 100, h: 100 };

  /* 4 · Colour: a resting cell and one that is firing, unless the figure brings its own */
  var REST = { body: 'var(--graphic-tertiary-tint)', edge: 'var(--graphic-tertiary)', shine: 'var(--background-plain)' };
  var FIRED = { body: 'var(--graphic-primary-tint)', edge: 'var(--graphic-primary)', shine: 'var(--background-plain)' };
  var LINE = { edge: 'var(--line-width)' };

  /* 5 · Layout: shares of the dendrites' reach. A bump ends `reach` out, `end` to each side of its
     point; `waist` is where its sides bend in. */
  var BUMP = { reach: 0.48, end: 0.008, waist: 0.27, flare: 0.15 };
  var SHOWN = { reach: 46 };
  /* How far, in points on the page, an outline may run from the art's own to need fewer of its points. */
  var GRAIN = 0.05;

  /* 6 · Content */
  var COPY = { ariaLabel: 'A nerve cell: a small cell body with its nucleus and branching dendrites.' };

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }

  /* Numbers from 0 to 1 that are the same every time for the same seed. */
  function random(seed) {
    var a = seed * 2654435761 >>> 0;
    return function () {
      a = a + 0x6D2B79F5 >>> 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  /* The cell `look` describes: its outline, tips and bump ends in the art's own points, and `at`,
     which puts a point in place, the body's middle at `(x, y)` and the farthest tip `reach`
     points out. */
  function shape(look) {
    var next = random(look.seed), exits = look.exits || [];
    var pick = ART.arms[Math.floor(next() * ART.arms.length)], flip = next() < 0.5 ? -1 : 1;
    /* The way a main dendrite leaves the body, from the middle of its base. */
    function way(arm) {
      var p = ART.outline[arm[0]], q = ART.outline[arm[1]];
      return Math.atan2(p[1] + q[1], p[0] + q[0]) * 180 / Math.PI;
    }
    /* The first bump faces its axon exactly; the others take the dendrite nearest theirs. */
    var turn = exits.length ? exits[0] - flip * way(pick) : next() * 360;
    var cos = Math.cos(turn * Math.PI / 180) * look.reach, sin = Math.sin(turn * Math.PI / 180) * look.reach;
    var gone = [];
    exits.forEach(function (deg, k) {
      var local = flip * (deg - turn);
      function off(arm) { return Math.abs(((way(arm) - local) % 360 + 540) % 360 - 180); }
      gone.push(k ? ART.arms.filter(function (arm) { return gone.indexOf(arm) < 0; })
        .reduce(function (best, arm) { return off(arm) < off(best) ? arm : best; }) : pick);
    });
    function inside(i, arm) { return arm[0] < arm[1] ? i > arm[0] && i < arm[1] : i > arm[0] || i < arm[1]; }
    function kept(p, i) { return !gone.some(function (arm) { return inside(i, arm); }); }
    var ends = gone.map(function (arm) {
      var a = way(arm) * Math.PI / 180;
      return [Math.cos(a) * BUMP.reach, Math.sin(a) * BUMP.reach];
    });
    /* In a dendrite's place: from one side of its base in to the bump's end and out to the other. */
    function bump(arm, end) {
      var p = ART.outline[arm[0]], q = ART.outline[arm[1]];
      var u = [end[0] / BUMP.reach, end[1] / BUMP.reach];
      function side(b) {
        var along = b[0] * u[0] + b[1] * u[1], across = [b[0] - u[0] * along, b[1] - u[1] * along];
        var sign = across[0] * u[1] - across[1] * u[0] < 0 ? -1 : 1;
        var tip = [end[0] + u[1] * BUMP.end * sign, end[1] - u[0] * BUMP.end * sign];
        var mid = [u[0] * BUMP.waist + across[0] * BUMP.flare, u[1] * BUMP.waist + across[1] * BUMP.flare];
        var pts = [];
        for (var t = 0.05; t <= 1.01; t += 0.05) {
          var s = 1 - t;
          pts.push([s * s * b[0] + 2 * s * t * mid[0] + t * t * tip[0], s * s * b[1] + 2 * s * t * mid[1] + t * t * tip[1]]);
        }
        return pts;
      }
      return side(p).concat(side(q).reverse());
    }
    var outline = [];
    ART.outline.forEach(function (p, i) {
      if (!kept(p, i)) return;
      outline.push(p);
      gone.forEach(function (arm, k) {
        if (arm[0] === i) outline = outline.concat(bump(arm, ends[k]));
      });
    });
    return {
      outline: outline,
      ends: ends,
      tips: ART.tips.filter(function (tip) {
        return ART.outline.every(function (p, i) { return p[0] !== tip[0] || p[1] !== tip[1] || kept(p, i); });
      }),
      at: function (p) {
        return { x: look.x + p[0] * cos - flip * p[1] * sin, y: look.y + p[0] * sin + flip * p[1] * cos };
      }
    };
  }
  function tips(look) { var s = shape(look); return s.tips.map(s.at); }
  function roots(look) { var s = shape(look); return s.ends.map(s.at); }

  /* The line through `pts` without the points it does not need: where all lie within `GRAIN` of the
     straight line from the first to the last, only those two; else both halves, split at the farthest. */
  function thinned(pts) {
    var a = pts[0], b = pts[pts.length - 1], len = Math.hypot(b.x - a.x, b.y - a.y), far = 0, at = 0;
    for (var i = 1; i < pts.length - 1; i++) {
      var p = pts[i], u = len ? Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (len * len))) : 0;
      var off = Math.hypot(p.x - a.x - u * (b.x - a.x), p.y - a.y - u * (b.y - a.y));
      if (off > far) { far = off; at = i; }
    }
    if (far <= GRAIN) return [a, b];
    return thinned(pts.slice(0, at + 1)).concat(thinned(pts.slice(at)).slice(1));
  }

  /* The paths of the cell `look` describes, kept, as a figure that plays draws it in every frame. */
  var _paths = {};
  function paths(look) {
    var key = [look.seed, look.x, look.y, look.reach].concat(look.exits || []).join(' ');
    if (_paths[key]) return _paths[key];
    var own = shape(look);
    function d(pts) {
      return thinned(pts.map(own.at)).map(function (q, i) { return (i ? 'L ' : 'M ') + r(q.x) + ',' + r(q.y); }).join(' ') + ' Z';
    }
    return (_paths[key] = { body: d(own.outline), shine: d(ART.shine) });
  }

  /* One cell, turned to the fired colours by `level` from 0 to 1. */
  function cell(fig, look) {
    var own = paths(look);
    function paint(color) {
      fig.path(own.body, { fill: color.body, stroke: color.edge, width: look.width || LINE.edge });
      if (color.shine) fig.path(own.shine, { fill: color.shine });
    }
    paint(look.rest || REST);
    fig.fade(look.level || 0, function () { paint(look.fired || FIRED); });
  }

  /* Figure · 3.5 × 3.5 cm · still · a textbook neuron's cell body and dendrites */
  window.TextbookNeuronFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'Textbook Neuron', name: 'textbook-neuron', className: 'textbook-neuron-fig',
    ariaLabel: COPY.ariaLabel, cell: cell, tips: tips, roots: roots,
    draw: function (fig) { cell(fig, { seed: 4, x: PAGE.w / 2, y: PAGE.h / 2, reach: SHOWN.reach }); }
  };
})();
