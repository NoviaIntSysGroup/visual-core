/* Loads the core for a deck, and the project's brand.css: the one core tag a deck page has,
   in its <head>, before its figures and apps. Tags are written while the page is parsed, so
   they load in this order, over file:// too. `data-core` marks them: deck.js leaves them out
   of a saved deck. */
(function () {
  var CORE = document.currentScript.getAttribute('src').replace(/deck-kit\/load\.js$/, '');

  var STYLES = [
    CORE + 'deck-kit/reveal/reveal.css',
    CORE + 'theme/theme.css',
    '../../visuals/brand.css',
    CORE + 'deck-kit/deck.css',
    CORE + 'theme/chrome.css',
    CORE + 'drawing-kit/icons/icons.css',
    CORE + 'drawing-kit/diagram/diagram.css',
    CORE + 'drawing-kit/charts/charts.css',
    CORE + 'figure-kit/figure.css',
    CORE + 'deck-kit/widgets/badge.css',
    CORE + 'deck-kit/widgets/wash.css',
    CORE + 'deck-kit/widgets/timeline.css',
    CORE + 'deck-kit/figure-import.css',
    CORE + 'deck-kit/image.css',
    CORE + 'deck-kit/templates.css'
  ];

  var SCRIPTS = [
    CORE + 'deck-kit/reveal/reveal.js',
    CORE + 'theme/config.js',
    CORE + 'math/math.js',
    CORE + 'math/tex-svg.js',
    CORE + 'drawing-kit/units.js',
    CORE + 'drawing-kit/icons/icons.js',
    CORE + 'drawing-kit/icons/flat-icons.js',
    CORE + 'drawing-kit/diagram/diagram.js',
    CORE + 'drawing-kit/charts/charts.js',
    CORE + 'figure-kit/figure.js',
    CORE + 'deck-kit/press-order.js',
    CORE + 'deck-kit/widgets/badge.js',
    CORE + 'deck-kit/widgets/wash.js',
    CORE + 'deck-kit/widgets/timeline.js',
    CORE + 'deck-kit/figure-import.js',
    CORE + 'deck-kit/app.js',
    CORE + 'deck-kit/deck.js',
    CORE + 'deck-kit/image.js',
    CORE + 'deck-kit/templates.js'
  ];

  document.write(
    STYLES.map(function (href) { return '<link data-core rel="stylesheet" href="' + href + '">'; }).join('')
    + SCRIPTS.map(function (src) { return '<script data-core src="' + src + '"><\/script>'; }).join(''));
})();
