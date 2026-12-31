/* Landing page: tab toggle, remembered group state, deferred thumbnails, and card titles each
   thumbnail posts to this page. Load at the end of <body>. */
(function () {
  var tabs = document.querySelectorAll('.tab');
  var panels = document.querySelectorAll('.panel');

  function hydratePanel(panel) {
    if (!panel) return;
    panel.querySelectorAll('iframe[data-src]').forEach(function (frame) {
      frame.src = frame.getAttribute('data-src');
      frame.removeAttribute('data-src');
    });
  }

  function activate(name) {
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    panels.forEach(function (p) {
      var on = p.getAttribute('data-panel') === name;
      p.classList.toggle('is-active', on);
      if (on) hydratePanel(p);
    });
  }

  function hasTab(name) {
    return [].some.call(tabs, function (b) { return b.getAttribute('data-tab') === name; });
  }

  var STORE_KEY = 'landing-tab';
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-tab');
      activate(name);
      try { sessionStorage.setItem(STORE_KEY, name); } catch (_) {}
    });
  });

  var saved;
  try { saved = sessionStorage.getItem(STORE_KEY); } catch (_) {}
  activate(hasTab(saved) ? saved : 'decks');

  var GROUPS_KEY = 'landing-groups';
  var groupState = {};
  try { groupState = JSON.parse(localStorage.getItem(GROUPS_KEY)) || {}; } catch (_) {}
  document.querySelectorAll('.card-group').forEach(function (group) {
    var name = group.querySelector('summary').firstChild.textContent.trim();
    if (name in groupState) group.open = groupState[name];
    group.addEventListener('toggle', function () {
      groupState[name] = group.open;
      try { localStorage.setItem(GROUPS_KEY, JSON.stringify(groupState)); } catch (_) {}
    });
  });

  /* postMessage, not iframe.contentWindow: file:// gives every document its own origin. */
  var FORMAT = {
    deck: function (m, base) { return base + ' · ' + m.slideLabel; },
    figure: function (m) {
      var kind = m.seconds ? 'Animation · ' + m.seconds + ' s'
        : m.steps ? 'Stepped figure · ' + m.steps + ' steps'
        : 'Figure';
      return kind + ' · ' + m.sizeLabel + (m.parts ? ' · ' + m.parts + ' parts' : '');
    }
  };

  window.addEventListener('message', function (e) {
    var meta = e.data && e.data.landingMeta;
    if (!meta || !FORMAT[meta.kind]) return;
    document.querySelectorAll('.card').forEach(function (card) {
      var iframe = card.querySelector('iframe');
      if (!iframe || iframe.contentWindow !== e.source) return;
      var metaText = card.querySelector('[data-deck-meta], [data-figure-meta]');
      var title = card.querySelector('h3');
      if (meta.title && title) title.textContent = meta.title;
      if (metaText) metaText.textContent = FORMAT[meta.kind](meta, metaText.textContent);
    });
  });
})();
