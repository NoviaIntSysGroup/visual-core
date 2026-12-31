/* Figure import — the `figure` block: a whole figure module on a slide, stepped or played on
   its presses while its slide is shown, and reported when it renders below its intended scale
   or drops frames. Exposes window.FigureImport. */
(function () {
  function moduleFor(name) {
    return (name && window[name]) || null;
  }

  function autoplayMs(mod) {
    return mod && mod.autoplay > 0 ? mod.autoplay : 0;
  }

  function capWidth(block, mod) {
    return block.maxHeight && mod.width && mod.height
      ? block.maxHeight * mod.width / mod.height
      : null;
  }

  function presses(block) {
    var name = (block && block.module) || '';
    var mod = moduleFor(name);
    if (!mod) {
      throw new Error('figure block requires the figure module '
        + (name || '(none named)') + ' to be loaded');
    }
    return window.Figure.presses(mod);
  }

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

  var BELOW = {};
  var CHECK = !/[?&](thumb|print-pdf)\b/.test(location.search);

  function cm(pt) { return (pt * 2.54 / 72).toFixed(1) + ' cm'; }

  function checkScale(stage, mod) {
    var svg = stage.querySelector('.figure-import-host svg');
    var name = stage.getAttribute('data-module');
    /* The overview shrinks slides by a transform that getScale() leaves out. */
    if (!CHECK || !svg || window.Reveal.isOverview()) return;
    /* Reveal scales the canvas with a transform; a slide not on screen measures 0. */
    var shown = svg.getBoundingClientRect().width / window.Reveal.getScale();
    if (!shown) return;
    var scale = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--diagram-scale')) || 1;
    var want = mod.width * scale;
    if (shown >= want - 0.5) { delete BELOW[name]; return showBadge('figure-scale-status', BELOW, ' scaled down'); }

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
    showBadge('figure-scale-status', BELOW, ' scaled down');
  }

  var SLOW = {};
  function reportSlow(name) {
    return function (dropped, frames) {
      SLOW[name] = name + ' dropped ' + dropped + ' of ' + frames
        + ' frames: it draws too slowly for smooth playback on this computer.';
      console.warn('FigureImport: ' + SLOW[name]);
      showSlow();
    };
  }
  function showSlow() { showBadge('figure-slow-status', SLOW, ' dropping frames'); }

  function showBadge(id, notes, what) {
    var chrome = document.getElementById('deck-chrome');
    if (!chrome) return;
    var el = document.getElementById(id);
    var names = Object.keys(notes);
    if (!names.length) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('span');
      el.id = id;
      el.className = 'chrome-status';
      chrome.insertBefore(el, chrome.firstChild);
    }
    el.textContent = (names.length === 1 ? names[0] : names.length + ' figures') + what;
    el.title = names.map(function (n) { return notes[n]; }).join('\n');
  }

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

  function targetStep(stage, mod) {
    var passed = window.PressOrder.passed(stage);
    if (!autoplayMs(mod)) return passed;
    var holds = mod.holds || [];
    return passed < holds.length ? holds[passed] : (mod.steps || 1) - 1;
  }

  function play(stage, mod, ms) {
    if (stage.walk && stage.walk.on) return;
    var name = stage.getAttribute('data-module');
    delete SLOW[name];
    showSlow();
    stage.walk = window.Figure.play(ms,
      function () { return Number(stage.getAttribute('data-step') || 0); },
      function () { return targetStep(stage, mod); },
      function (i) { draw(stage, i); }, reportSlow(name));
  }

  // Jumps the current slide's playing figures to their stops; false when none was playing
  function finish() {
    var stages = window.Reveal.getCurrentSlide().querySelectorAll('.figure-import'), found = false;
    for (var i = 0; i < stages.length; i++) {
      var stage = stages[i];
      if (!(stage.walk && stage.walk.on)) continue;
      var target = targetStep(stage, moduleFor(stage.getAttribute('data-module')));
      if (target <= Number(stage.getAttribute('data-step'))) continue;
      draw(stage, target);
      found = true;
    }
    return found;
  }

  var PENDING = {}, DONE = {};
  function update(stage) {
    var mod = moduleFor(stage.getAttribute('data-module'));
    if (!mod) return;
    var images = window.Figure.imagesOf(mod), key = images.join('|');
    if (key && !DONE[key]) {
      if (!PENDING[key]) {
        PENDING[key] = window.Figure.preload(images).then(function () { DONE[key] = true; });
      }
      PENDING[key].then(function () { update(stage); });
      return;
    }
    var ms = autoplayMs(mod);
    var target = targetStep(stage, mod);
    var plays = ms && window.PressOrder.stepping() && window.Reveal.getCurrentSlide().contains(stage)
      && target > Number(stage.getAttribute('data-step') || 0);
    if (!plays) return draw(stage, target);
    if (!stage.hasAttribute('data-step')) draw(stage, 0);
    play(stage, mod, ms);
  }

  function updateAll() {
    var stages = document.querySelectorAll('.figure-import');
    for (var i = 0; i < stages.length; i++) {
      update(stages[i]);
      /* A slide drawn while hidden has no size until it is shown. */
      var mod = moduleFor(stages[i].getAttribute('data-module'));
      if (mod) checkScale(stages[i], mod);
    }
  }

  function onFragment(e) {
    if (e.fragment && e.fragment.classList.contains('figure-import-step')) updateAll();
  }

  if (window.Reveal) {
    /* Runs after deck.js's later 'ready' handler sets `fragments`; ?print-pdf fires no slidechanged. */
    window.Reveal.addEventListener('ready', function () { setTimeout(updateAll, 0); });
    window.Reveal.addEventListener('fragmentshown', onFragment);
    window.Reveal.addEventListener('fragmenthidden', onFragment);
    window.Reveal.addEventListener('slidechanged', updateAll);
    /* Reveal resets the slide's fragments when they are turned back on; redraw after. */
    document.addEventListener('presentingchange', function () { setTimeout(updateAll, 0); });
  }

  window.FigureImport = { render: render, presses: presses, finish: finish };
})();
