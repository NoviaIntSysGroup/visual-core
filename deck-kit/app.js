/* Apps: places a project's app in a column (the `app` block) or on a cover (its `background`),
   and runs the ones that move. Exposes window.AppBlock. An app is a global with `render(spec)`
   and, when it moves, `start(el, still)`, as core/docs/reference/apps.md says. */
(function () {
  var STILL = /[?&](print-pdf|thumb)\b/.test(location.search)
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LONGEST = 0.05;   /* the browser pauses frames in a hidden tab; cap the step on return */

  function place(name, spec, attrs, after) {
    var app = window[name];
    if (!app || !app.render) throw new Error('the app ' + (name || '(none named)') + ' is not loaded with render(spec)');
    var root = document.createElement('div');
    root.innerHTML = app.render(spec);
    window.Tex.typeset(root);
    return '<div class="deck-app" data-module="' + name + '"' + attrs + '>' + root.innerHTML + after + '</div>';
  }

  function render(block, opts) {
    return place(block.module, block, ' data-prevent-swipe', window.PressOrder.startStop(block, 'deck-app', opts));
  }

  function background(slide) { return place(slide.background, slide, '', ''); }

  var moving = [];
  var last = 0;

  function start() {
    document.querySelectorAll('.deck-app').forEach(function (wrapper) {
      var app = window[wrapper.dataset.module], el = wrapper.firstElementChild;
      if (app.start) moving.push({ el: el, frame: app.start(el, STILL) });
    });
    redraw();
    if (!STILL && moving.length) requestAnimationFrame(tick);
  }

  function redraw() { moving.forEach(function (m) { m.frame(0); }); }

  function tick(now) {
    requestAnimationFrame(tick);
    var seconds = Math.min((now - last) / 1000, LONGEST);
    last = now;
    moving.forEach(function (m) { if (window.PressOrder.isTurn(m.el)) m.frame(seconds); });
  }

  window.Reveal.addEventListener('ready', start);
  ['slidechanged', 'resize', 'pdf-ready'].forEach(function (type) { window.Reveal.addEventListener(type, redraw); });

  window.AppBlock = { render: render, background: background };
})();
