/* Wash: a quiet coloured backdrop behind an image grid, drawn from a seed string. Exposes
   window.Wash. */
(function () {
  var HUES = ['primary', 'secondary', 'tertiary', 'neutral'];

  var ANGLES = [20, 65, 110, 155, 200, 245, 290, 335];

  var STRENGTHS = {
    strong: ' deck-wash-strong',
    'very-strong': ' deck-wash-very-strong'
  };

  /* FNV-1a */
  function hash(str) {
    var h = 2166136261 >>> 0;
    str = String(str);
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  /* mulberry32 */
  function rng(seed) {
    var t = seed >>> 0;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(rand, arr) {
    return arr[Math.floor(rand() * arr.length)];
  }

  function between(rand, lo, hi) {
    return (lo + rand() * (hi - lo)).toFixed(0);
  }

  function order(rand, forced) {
    var a = HUES.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    var at = a.indexOf(forced);
    if (at > 0) { a[at] = a[0]; a[0] = forced; }
    return a;
  }

  function hue(name) {
    return 'var(--deck-wash-' + name + ')';
  }

  function gradient(rand, h) {
    return 'background:linear-gradient(' + pick(rand, ANGLES) + 'deg,'
      + hue(h[0]) + ',' + hue(h[1]) + ')';
  }

  function blobs(rand, h) {
    var layers = [];
    for (var i = 0; i < 3; i++) {
      layers.push('radial-gradient('
        + between(rand, 55, 105) + '% ' + between(rand, 60, 120) + '% at '
        + between(rand, -5, 105) + '% ' + between(rand, -5, 105) + '%,'
        + hue(h[i]) + ' 0%, transparent 70%)');
    }
    layers.push('linear-gradient(' + hue(h[3]) + ',' + hue(h[3]) + ')');
    return 'background:' + layers.join(',');
  }

  var VARIANTS = { blobs: blobs, gradient: gradient };

  function render(spec) {
    var variant = VARIANTS[spec.variant] ? spec.variant : 'blobs';
    var rand = rng(hash(spec.seed == null ? '' : spec.seed));
    var strength = STRENGTHS[spec.strength] || '';

    return '<div class="deck-wash' + strength + '"'
      + ' aria-hidden="true" style="'
      + VARIANTS[variant](rand, order(rand, spec.hue)) + '"></div>';
  }

  window.Wash = { render: render };
})();
