/* Unit circle, a project app: the dot-product app's plane cropped to the unit circle.
   ŵ lies along the x-axis while x̂ turns around the circle, so the projection along ŵ, cos θ,
   grows, shrinks, and turns negative as it goes. While the cursor is over the circle, x̂ points
   at it, and turns on from there once it leaves. Needs DotProduct loaded first, for its plane.
   Exposes window.UnitCircle.render(spec), placed two ways:
   - as a hero `background`, on a wash, which takes the slide's own `seed`;
   - with an `app` block, smaller, its two vectors named a and b, with a · b shown live beside it.
   Standing still, x̂ keeps one angle. */
(function () {
  var PERIOD = 12;      /* seconds per turn of x̂ */
  var STILL_AT = 60;    /* x̂'s angle in degrees when standing still */
  var REACH = 1.5;      /* units shown each side of the origin */
  var BOX = { cover: 250, block: 150 };   /* the circle's square, in points; the plane is drawn to fill it, never scaled */


  var cursor = null;    /* the pointer's client position, or null when it is off the page */

  function unit(box) { return box / (2 * REACH); }

  function picture(degrees, box) {
    var P = window.DotProduct, c = P.side(unit(box)) / 2;
    return '<circle class="unit-circle-ring" cx="' + c + '" cy="' + c + '" r="' + unit(box) + '"/>'
      + P.plane({ wLength: 1, wAngle: 0, xLength: 1, xAngle: degrees }, unit(box));
  }

  function svg(box) {
    var corner = window.DotProduct.side(unit(box)) / 2 - box / 2;
    return '<svg class="unit-circle-plane" width="' + box + '" height="' + box + '" viewBox="' + corner + ' ' + corner + ' ' + box + ' ' + box + '"'
      + ' aria-hidden="true">' + picture(STILL_AT, box) + '</svg>';
  }

  /* Both vectors are unit length and ŵ lies along the x-axis, so their dot product is cos θ. */
  function dot(degrees) {
    var d = Math.cos(degrees * Math.PI / 180);
    return (Math.abs(d) < 0.005 ? 0 : d).toFixed(2);
  }

  function render(spec) {
    if (spec.type === 'app') {
      return ''
        + '<div class="unit-circle is-block" data-box="' + BOX.block + '">'
        +   svg(BOX.block)
        +   '<div class="unit-circle-readouts">'
        +     '<p class="dot-product-legend"><span class="dot-product-key is-w"></span>$\\mathbf{a}$'
        +       '<span class="dot-product-key is-x"></span>$\\mathbf{b}$</p>'
        +     '<p>$\\mathbf{a}\\cdot\\mathbf{b}$ = <span data-shows="dot">' + dot(STILL_AT) + '</span></p>'
        +   '</div>'
        + '</div>';
    }
    return ''
      + '<div class="hero-backdrop unit-circle" data-box="' + BOX.cover + '">'
      +   window.Wash.render(spec)
      +   svg(BOX.cover)
      + '</div>';
  }

  /* x̂'s angle towards the cursor, measured from the plane's centre with y up, or null when the
     cursor is outside the plane's box. */
  function steer(plane) {
    if (!cursor) return null;
    var box = plane.getBoundingClientRect();
    if (cursor.x < box.left || cursor.x > box.right || cursor.y < box.top || cursor.y > box.bottom) return null;
    var dx = cursor.x - (box.left + box.width / 2), dy = (box.top + box.height / 2) - cursor.y;
    return Math.atan2(dy, dx) * 180 / Math.PI;
  }

  function start(el, still) {
    var degrees = STILL_AT;
    return function frame(seconds) {
      var plane = el.querySelector('.unit-circle-plane'), shows = el.querySelector('[data-shows="dot"]');
      var aimed = still ? null : steer(plane);
      degrees = aimed !== null ? aimed : (degrees + seconds / PERIOD * 360) % 360;
      plane.innerHTML = picture(degrees, Number(el.dataset.box));
      if (shows) shows.textContent = dot(degrees);
    };
  }

  document.addEventListener('pointermove', function (e) { cursor = { x: e.clientX, y: e.clientY }; });
  document.documentElement.addEventListener('pointerleave', function () { cursor = null; });

  window.UnitCircle = { render: render, start: start };
})();
