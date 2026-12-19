/* Units: cm(), mm() and pt() convert to points, the canvas unit, for JS geometry.
   Exposes window.Units. */
(function () {
  window.Units = {
    cm: function (v) { return v * 72 / 2.54; },
    mm: function (v) { return v * 72 / 25.4; },
    pt: function (v) { return v; }
  };
})();
