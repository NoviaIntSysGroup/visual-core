# Apps

An app is a project's live piece: it answers the viewer, or runs without end. A drawing that
plays the same way each time is a played figure instead
(`core/docs/reference/figure-motion.md`), which can also be exported and reused in print. Agree
a new app with the user first.

## Placing One

- **In a column**: `{ "type": "app", "module": "DotProduct" }`. With `"play": "press"` it waits
  for one press to start and another to stop.
- **On the cover**: `"background": "HopfieldNetwork"` on a `hero` slide.

Link its `.js` and `.css` from `visuals/apps/` after `load.js`.

## Writing One

`visuals/apps/<name>.js` exposes one global with `render(spec)`, which returns the app's
markup: one HTML element, the app's root. `spec` is the block, or on a cover the slide, with
any fields of its own. `core/example/visuals/apps/unit-circle.js` can be placed both ways.

**Moving.** An app that moves also has `start(el, still)`. The deck calls it once for each
place the app stands, with its root, and it returns the function that draws a frame:

```js
start: function (el, still) {
  var t = still ? STILL_AT : 0;
  return function frame(seconds) { t += seconds; draw(el, t); };
}
```

The deck calls `frame` with the seconds since the last one, only on the app's turn: while its
slide is shown and, if it appears on a press, only during that press. It also calls `frame(0)`
to have the app drawn as it stands, when its slide appears or its size changes. With `still`
true, for a PDF, a thumbnail or a viewer who asks for less motion, only those calls come. Draw
one good picture then, and ignore the cursor. Keep what changes in `start`, and look up the
elements inside `el` in each frame, as the deck replaces SVGs when it enters fullscreen. An app
that only answers input has no `start`.

`PressOrder.stepping()` says whether the deck is being presented, such as for sound.

**Size.** An app is shown at the size it is built, never scaled. Give an SVG a `width` and
`height` equal to its `viewBox`. Text around the drawing is `--t-base`, and text inside it
`--t-sm`. A heading over the app is the slide's own block.

**Input.** Listen for pointer events, not mouse events, which do not follow a finger. Whatever
reacts to hovering must also react to a finger held down. Dragging on an app in a column never
changes the slide; on a cover, put `data-prevent-swipe` on the part that is dragged. A listener
on `document` also hears presses meant for other slides: ignore them unless
`PressOrder.isTurn(el)`.

**Formulas.** Write `$…$` in the app's HTML, keeping live values outside the dollar signs; the
deck draws them when it places the app. Inside an SVG, set it by hand: variables italic,
vectors bold and upright, function names upright.

**On a cover**, the root element takes the class `hero-backdrop`, which fills the panel and
leaves room for the title; keep the top left clear for the slide's handwritten note.
`Wash.render(slide)` in front of the app's own markup gives it a colour panel.
