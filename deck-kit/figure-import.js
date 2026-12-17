/* Figure import — the `figure` block: a whole figure module on a slide. Exposes
   window.FigureImport. A module with `steps` steps on Reveal fragments, one press per
   state. One with `autoplay` (ms per frame) and `holds` (frames where it waits)
   plays: fragments release holds, a timer walks between them. `maxHeight` caps the
   import via the width the deck's import rule sizes by. A figure that renders below its
   intended scale is reported, in the console and in the toolbar. */
(function () {
  /* The figure module a stage names, or null if it was never loaded. */
  function moduleFor(name) {
    return (name && window[name]) || null;
  }

  /* Frame interval for a played module, or 0 for one that steps. */
  function autoplayMs(mod) {
    return mod && mod.autoplay > 0 ? mod.autoplay : 0;
  }

  /* The width implied by `maxHeight` (via the module's aspect ratio), or null
     if it is not set. */
  function capWidth(block, mod) {
    return block.maxHeight && mod.width && mod.height
      ? block.maxHeight * mod.width / mod.height
      : null;
  }

  /* How many presses a figure takes. Stepping, one per state beyond the initial one;
     playing, one per hold to release. */
  function presses(block) {
    var name = (block && block.module) || '';
    var mod = moduleFor(name);
    if (!mod) {
      throw new Error('figure block requires the figure module '
        + (name || '(none named)') + ' to be loaded');
    }
    return autoplayMs(mod) ? (mod.holds || []).length : (mod.steps || 1) - 1;
  }

  /* Slide markup: the host the SVG is drawn into, plus one marker per press. `opts.order`
     and `opts.path` say which presses; without them they follow DOM order. */
  function render(block, opts) {
    var name = block.module, mod = moduleFor(name), marks = '';
    var at = opts && opts.order ? opts.order.at(opts.path) : [];
    for (var i = 0, n = presses(block); i < n; i++) {
      marks += window.PressOrder.marker('figure-import-step', at[i]);
    }
    var w = capWidth(block, mod);
    var style = w ? ' style="--figure-import-max-width:' + w + 'px"' : '';
    return '<div class="figure-import" data-module="' + name + '"' + style + '>'
      +    '<div class="figure-import-host"></div>'
      +    marks
      +  '</div>';
  }

  /* Scale check. The import rule gives a figure `width × --diagram-scale`, capped by its column
     and by `maxHeight`; a figure that comes out smaller is too wide or too tall for its slot.
     BELOW maps each such module to its reason, as the slides on show reveal them. */
  var BELOW = {};
  var CHECK = !/[?&](thumb|print-pdf)\b/.test(location.search);

  function cm(pt) { return (pt * 2.54 / 72).toFixed(1) + ' cm'; }

  function checkScale(stage, mod) {
    var svg = stage.querySelector('.figure-import-host svg');
    var name = stage.getAttribute('data-module');
    if (!CHECK || !svg) return;
    /* Layout pixels: Reveal scales the canvas, so undo it. No width: the slide is not on screen. */
    var shown = svg.getBoundingClientRect().width / window.Reveal.getScale();
    if (!shown) return;
    var scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--diagram-scale')) || 1;
    var want = mod.width * scale;
    if (shown >= want - 0.5) { delete BELOW[name]; return showBadge(); }

    var column = stage.parentElement, style = getComputedStyle(column);
    var room = column.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    var cap = parseFloat(stage.style.getPropertyValue('--figure-import-max-width'));
    var reason = cap && cap < want - 0.5 && cap <= room + 0.5
      ? cm(mod.height) + ' tall, but maxHeight ' + Math.round(cap * mod.height / mod.width) + ' allows '
        + cm(cap * mod.height / mod.width / scale) + ' (÷ ' + scale + ')'
      : cm(mod.width) + ' wide, but its column fits ' + cm(room / scale) + ' (' + Math.round(room) + ' pt ÷ ' + scale + ')';
    var note = name + ' renders at ' + (shown / mod.width).toFixed(3) + '× instead of ' + scale + '×: ' + reason + '.';
    if (BELOW[name] !== note) console.warn('FigureImport: ' + note);
    BELOW[name] = note;
    showBadge();
  }

  /* The toolbar's notice: how many figures are scaled down, their reasons on hover. */
  function showBadge() {
    var chrome = document.getElementById('deck-chrome');
    if (!chrome) return;
    var el = document.getElementById('figure-scale-status');
    var names = Object.keys(BELOW);
    if (!names.length) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('span');
      el.id = 'figure-scale-status';
      el.className = 'chrome-status';
      chrome.insertBefore(el, chrome.firstChild);
    }
    el.textContent = names.length + (names.length === 1 ? ' figure' : ' figures') + ' scaled down';
    el.title = names.map(function (n) { return BELOW[n]; }).join('\n');
  }

  /* Draw one stage. Re-rendering outright keeps the step state in exactly one
     place — the DOM's visible markers — and these figures are small enough that
     rebuilding costs less than tracking per-element visibility. */
  function draw(stage, step) {
    if (String(step) === stage.getAttribute('data-step')) return;
    var mod = moduleFor(stage.getAttribute('data-module'));
    if (!mod) return;
    var fig = window.Figure.create(mod.width, mod.height,
      { className: mod.className, ariaLabel: mod.ariaLabel });
    mod.draw(fig, step);
    stage.querySelector('.figure-import-host').innerHTML = fig.render();
    stage.setAttribute('data-step', step);
  }

  /* The frame a stage should be showing, or — when it plays — heading toward.
     Stepping maps one press to one state; playing maps one press to one
     hold, and the timer walks the frames in between. */
  function targetStep(stage, mod) {
    var passed = window.PressOrder.passed(stage);
    if (!autoplayMs(mod)) return passed;
    var holds = mod.holds || [];
    return passed < holds.length ? holds[passed] : (mod.steps || 1) - 1;
  }

  /* Walk toward the fragments' target frame with the figure kit's loop, one loop per stage.
     A fragment arriving mid-flight extends the run; stepping backwards lands at once. */
  function play(stage, mod, ms) {
    if (stage.walk && stage.walk.on) return;
    stage.walk = window.Figure.play(ms,
      function () { return Number(stage.getAttribute('data-step') || 0); },
      function () { return targetStep(stage, mod); },
      function (i) { draw(stage, i); });
  }

  /* A module that draws rasters declares them in `images`, and they must be
     resolved before draw() can ask their size. One preload per image set, shared
     by every stage using it; `DONE` is what gates drawing, since the promise
     exists from the moment the first stage asks for it. */
  var PENDING = {}, DONE = {};
  function imagesKey(mod) {
    return mod.images && mod.images.length ? mod.images.join('|') : null;
  }

  function update(stage) {
    var mod = moduleFor(stage.getAttribute('data-module'));
    if (!mod) return;
    var key = imagesKey(mod);
    if (key && !DONE[key]) {
      if (!PENDING[key]) {
        PENDING[key] = window.Figure.preload(mod.images).then(function () { DONE[key] = true; });
      }
      PENDING[key].then(function () { update(stage); });
      return;
    }
    var ms = autoplayMs(mod);
    /* Nothing animates when presses don't step — a normal tab, ?thumb, and
       ?print-pdf all want the finished state, not a frame of the way there. */
    if (!ms || !window.PressOrder.stepping()) return draw(stage, targetStep(stage, mod));
    if (!stage.hasAttribute('data-step')) draw(stage, 0);   // first paint
    play(stage, mod, ms);
  }

  function updateAll() {
    var stages = document.querySelectorAll('.figure-import');
    for (var i = 0; i < stages.length; i++) {
      update(stages[i]);
      /* Every update, not every draw: a slide drawn while hidden has no size until it is shown. */
      var mod = moduleFor(stages[i].getAttribute('data-module'));
      if (mod) checkScale(stages[i], mod);
    }
  }

  function onFragment(e) {
    if (e.fragment && e.fragment.classList.contains('figure-import-step')) updateAll();
  }

  if (window.Reveal) {
    /* Deck turns fragments off outside fullscreen from its own 'ready' handler,
       which is registered after this one; defer so the first draw reads the
       settled config and lands on the final frame instead of frame 0. Without
       it a ?print-pdf page, which never fires slidechanged, prints frame 0. */
    window.Reveal.addEventListener('ready', function () { setTimeout(updateAll, 0); });
    window.Reveal.addEventListener('fragmentshown', onFragment);
    window.Reveal.addEventListener('fragmenthidden', onFragment);
    window.Reveal.addEventListener('slidechanged', updateAll);
    /* Presenting re-enables fragments, which resets the current slide to its
       first state; redraw once the class changes have landed. */
    document.addEventListener('presentingchange', function () { setTimeout(updateAll, 0); });
  }

  window.FigureImport = { render: render, presses: presses };
})();
