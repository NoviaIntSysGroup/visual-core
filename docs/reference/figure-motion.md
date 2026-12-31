# Figures That Move

How to make a stepped or a played figure, once `core/docs/guides/figures.md` has led you here.
On a slide, figures move only in fullscreen; in a normal tab, a thumbnail or a PDF they show
their last step. So the last step must be the one that sums up the figure.

## Stepped

Section 7 of the module holds one record per step, and `draw` is given the step's index:

```js
/* 7 · Steps */
var STEP = [ { active: 'draft' }, { active: 'review' }, { active: 'publish' } ];

function draw(fig, step) { var s = STEP[step]; … }

window.MyFigure = { …, steps: STEP.length, draw: draw };
```

**What is active in a step** takes a hue, and its lines go from thin to strong; everything else
keeps its idle look. Highlight the whole path that is active, its arrows included. Let the
highlights add up, or light everything again in the last step, when that step must tell the
story alone.

Each step after the first is one press. Keep everything about a step in its record, rather than
in several arrays side by side. `core/example/figures/example-steps/` is the worked example.

## Played

A played figure's frames are steps too, shown one after another by a timer. Section 7 holds one
record per beat: the state it plays to, and how many seconds it takes. Beat 0 is the state the
figure opens on.

```js
/* 7 · Steps */
var BEAT = [ {}, { dur: 0.8, hot: true }, { dur: 1.2, spread: 1 } ];
var PLAY = window.Figure.beats(BEAT);

function draw(fig, step) {
  var p = PLAY.at(step), k = Figure.ease(p.t, 0.2, 0.5);
  …
}

window.MyFigure = { …, steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds, draw: draw };
```

- Each beat after the first is one press. It plays to its end, then waits. While it plays,
  Forward on the slide, or ▶ on the figure page, jumps it to its end, and so does leaving the
  slide.
- Beats play at 60 frames a second, on the clock: a frame not drawn in time is skipped. When a
  figure skips many that the browser had time to show, the deck's and figure page's toolbars say
  it drops frames: draw less in each frame. `bun run core/tools/play.js decks/<name> MyFigure`
  counts them press by press, to compare before and after.
- `PLAY.at(step)` gives `t`, seconds since the start; `i`, the beat playing; `u`, seconds into
  it; and `from` and `to`, the beats' records on either side.
- `PLAY.ends[i]` is the second at which beat `i` ends and the next one starts.
- While waiting, the figure is at the start of the next beat, with `u` at 0. Something that
  switches rather than eases must therefore wait for `u > 0`, or it shows too early.

What to compute an element's state with:

- `Figure.ease(t, start, dur)` runs smoothly from 0 to 1 over that time.
- `Figure.mix(a, b, k)` is the value `k` of the way from `a` to `b`, for numbers or points.
- `fig.fade(alpha, drawFn)` fades a group in or out.

Colours and shapes do not blend by themselves: cross-fade two versions, or draw the shape from
a number that `ease` moves. An arrow that grows is a `fig.path` or `fig.rule`, as the diagram
kit draws only whole edges.

For motion in separate frames, such as a text appearing word by word, write the frames as
`STEP` records and give `autoplay` (milliseconds per frame) and `holds` (the frames that wait,
starting with 0) yourself.

Worked examples: `core/example/figures/hopfield-landscape/` and
`core/example/figures/mind-border/`.

## Nesting

`fig.nestModule(M, { x, y, step: 3 })` fixes a moving figure at one step, its last if none is
given. A composite that plays its parts one after another gives each nested part its own step,
offset by the frames before it, and joins the parts' `steps` and `holds` into its own, with the
offsets added; its `draw` is called with no step when a part is shown on its own, so draw it at
its last step. Worked example: `core/example/figures/general-purpose/`.
