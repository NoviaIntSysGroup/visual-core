# Make A Figure

How to make or change a figure, including any diagram or chart in it. Words in this guide
follow `core/GLOSSARY.md`.

## 1. Before You Draw

- **Agree a new figure with the user first**, what it shows and where it goes, except in
  `core/example/`. Agree a new icon, colour or kit option too; changing a kit is
  `core/docs/guides/change-the-core.md`.
- Read `core/docs/guides/style.md`: what a drawing should say, and the test it has to pass.
- Decide whether it is a **slide figure** or a **print figure**. That sets its size and its
  text. Any figure can be used as the other, but its text was sized for its own use: a print
  figure's usual 8 pt becomes 12 pt on a slide, small for a room. Reuse one there only if the
  audience need not read the fine text; otherwise redraw it.

## 2. Create The Files

A figure is a folder `figures/<name>/`, never deeper, holding:

- `<name>.js`, the figure module: everything it draws.
- `index.html`, the figure page, unless another figure's page shows this one. Copy
  `core/example/figures/example-steps/index.html`, change its `../../../` links to
  `../../core/`, and change the title, the module's file and its global. Its one call,
  `Figure.mountModule(window.<Name>Figure)`, builds the page.
- `<name>.css`, only if the figure needs styling that options in the module cannot give.

The page loads scripts in order: `config.js`, `units.js`, `icons.js`, `diagram.js`,
`figure.js`, then the `.js` (and `.css`) of every figure this one nests, then its own module.

Give a page a card in the Figures panel of the project's root `index.html`, copying one there.
Keep its `<p data-figure-meta>Figure</p>` as it is: the page fills it in.

## 3. Size It For Its Slot

Geometry is in points; write sizes in cm through `Units.cm()`.

**A slide figure** is enlarged 1.5 times when imported, or less if it does not fit. Keep it
within the widths under `figure` in `core/docs/reference/slide-blocks.md`, so that its text
keeps its size and figures side by side match.

Its height is at most the `figure` block's `maxHeight` ÷ 1.5: `cm(7.7)` for the usual 330, less
when text stands above it in the column. If it is too tall, tighten the drawing; do not raise
`maxHeight` or accept a smaller scale. In a column, fill the width. In a timeline the width is
only a limit (`core/docs/reference/timeline.md`). Figures side by side share one width, and
the same positions for rows that match.

**A print figure** is placed at its real size: its width is the column or text width of the
article.

Keep one margin of a few millimetres, equal on all four sides, and centre the drawing in it. A
figure that is a single diagram, captioned by whoever places it, has no margin. Space that only
one step needs must fit inside the drawing, not enlarge the page.

## 4. Write The Module

Every module has these nine sections, in this order. Leave out one the figure has no use for;
never rename or reorder them.

```js
/* <Title> — figure module.
   <What it shows, and why it is built this way.> */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, D = window.Diagram;

  /* 2 · Canvas: the page, and the spacings that place its main parts */
  var PAGE = { w: cm(10.1), h: cm(4), margin: cm(0.4) };

  /* 3 · Type: every text size and line advance, named once */
  var TEXT = { label: TYPE.slideBody.size };
  var ROW  = { label: TEXT.label * 1.2 };

  /* 4 · Colour: theme tokens only, a hue and its tint under the same key */
  var COLOR = { model: 'var(--graphic-secondary)' };
  var TINT  = { model: 'var(--graphic-secondary-tint)' };
  var LINE  = { idle: 'var(--line-width)', lit: 'var(--line-width-strong)' };   // if needed

  /* 5 · Layout: the numbers someone would tune, named so they need no comment */
  var BOX  = { w: cm(2.6), h: cm(1.2) };
  var FLOW = { gap: cm(0.8) };

  /* 6 · Content: every string, and counts such as the circles in a layer */
  var COPY = { input: 'Text', model: 'Model', ariaLabel: 'Text goes into a model.' };

  /* 7 · Steps: one record per step, or BEAT for a played figure */

  /* 8 · Derived: everything computed from the sections above */
  var _geo;
  function GEO() {
    return _geo || (_geo = {
      left: (PAGE.w - 2 * BOX.w - FLOW.gap) / 2,
      top:  (PAGE.h - BOX.h) / 2
    });
  }

  /* 9 · Helpers, draw, export */
  function draw(fig) {
    var g = GEO();
    var d = D.create(PAGE.w, PAGE.h, { fontSize: TEXT.label, lineHeight: ROW.label });
    d.node('input', { x: g.left, y: g.top, w: BOX.w, h: BOX.h, frame: true, label: COPY.input });
    d.node('model', { at: ['input.e', { dx: FLOW.gap }], anchor: 'w', w: BOX.w, h: BOX.h, frame: true, label: COPY.model,
      appearance: { stroke: COLOR.model, fill: TINT.model } });
    d.edge('input', 'model', { arrow: true });
    fig.place(d.render('my-figure'), { x: 0, y: 0, w: PAGE.w });
  }

  /* Figure · 10.1 × 4.0 cm · still · text goes into a model */
  window.MyFigure = {
    width: PAGE.w, height: PAGE.h,
    title: 'My Figure', name: 'my-figure', className: 'my-figure-fig',
    ariaLabel: COPY.ariaLabel,
    draw: draw
  };
})();
```

- **The module draws only itself.** No background, and no title or caption that belongs to the
  slide or figure it is placed in.
- **Section 5 holds inputs only**; a value computed from another goes in section 8.
- **A height that follows from the content** is computed in section 8 and exported as
  `get height() { return GEO().h; }`, so the file loads before its measurements are needed.
- **`ariaLabel` is required**: it says in words what the figure shows.
- **Every export has its catalogue line** right above it, which slide authors find figures by:
  `/* Figure · <W> × <H> cm · <how it moves> · <what it shows> */`, where how it moves is
  `still`, `stepped, N presses` or `played, N presses`. The check compares the size and presses
  with the module, and prints the line to write when it is missing or wrong.
- **Several figures in one file** when they share sizes and are meant to be seen together:
  export one module each, plus a composite figure listing them as `parts` if they appear as
  one.

## 5. Draw It

**Read the example nearest to what you draw**, in `core/example/figures/`, before the API:

| Drawing | Example |
|---|---|
| Boxes and arrows, lit one step at a time | `example-steps/` |
| A neural network: layers of circles, many links | `mlp-mnist/` |
| Vectors in a plane, with formulas | `unit-circle-dot/` |
| A photo inside a drawing | `learned-fields/` |
| Motion played over time | `hopfield-landscape/` |
| Several figures shown as one | `general-purpose/` |

**Boxes and the lines between them are always a diagram**: nodes and edges of the diagram kit,
placed with `fig.place`. That includes small ones, such as two words with an arrow or the
circles of a neural network. Read `core/docs/reference/diagram-api.md` before drawing one. Use
`fig.rect`, `fig.rule`, `fig.circle` and `fig.path` for what is not a node or a link: bands,
dividers, bars, vectors in a plane.

- **A chart from data**: read `core/docs/reference/charts.md`.
- **A photo, a logo or borrowed vector art**: read `core/docs/reference/images-and-export.md`.
  Prefer real vector art, then the drawing kit, and generate an image last.
- **Any other drawing call or option**: `core/docs/reference/figure-api.md`.

**Position things from each other.** Give the first node coordinates, then place the rest from
its anchors, as the template does with `model`:

- What lines up shares one number, read from the other thing with `cross()`, never typed twice.
- Equal gaps are one variable. In a chain or a row, only the first position and the gap are
  written down.
- When the figure fills its width, let one gap take what is left over, computed in section 8.

**Style comes from the theme.**

- Colours are theme tokens, `var(--…)`: never a hex value, `oklch()` or `color-mix()`. A framed
  box takes a hue and that hue's `-tint`. The hues are `--graphic-primary`, `-secondary` and
  `-tertiary`; `--graphic-neutral`, which has no tint, `--text`, `--text-soft` and `--edges`
  are for the rest. If no token fits, ask.
- Lines are `var(--line-width)` for dividers and for many lines close together, such as a
  network's; `var(--line-width-strong)` for boxes, links and arrows, the kit's default; or
  `var(--line-width-very-strong)` for a coloured line that must read at a glance. Dashes are
  `line: 'dashed'` or `'dotted'`.
- Start from the kit's defaults, and add styling only where a difference means something.

**Text sizes are roles**, from `Config.figure.type`:

- Slide figure: `slideBody` (16 pt on the slide) for what the room must read, such as a panel's
  title and caption; `slideDetail` (12 pt) for labels that name parts of a drawing. If captions
  fit only as `slideDetail`, the figure is too dense: split it or cut.
- Print figure: `body`, with `label`, `title`, `subtitle`, `legend` and `fine`.

To make a placed diagram's text larger, place the diagram larger.

## 6. Make It Move

Choose the simplest that tells the story:

- **Still**: one picture. The default.
- **Stepped**: the presenter reveals states one press at a time.
- **Played**: motion that is the message, such as a flow or a signal spreading.

For the last two, read `core/docs/reference/figure-motion.md` before writing section 7 or
changing how a figure moves, such as what fades in on which step. If the viewer controls it or
it runs without end, it is an app, not a figure (`core/docs/reference/apps.md`).

## 7. Use It

- **On a slide:** load the module, and its CSS if it has any, in the deck's `index.html` and
  add `{ "type": "figure", "module": "MyFigure" }`. The deck's toolbar says when a figure came
  out smaller than intended, and why.
- **In another figure:** `fig.nestModule(window.MyFigure, { x, y })`, at its own size. The 1.5
  of a slide never applies here.
- **To rename, remove or swap one**, first search the project for its folder name and its
  global: decks, other figures and the landing page refer to it by both. A figure's page and
  landing card show what the decks show.

## 8. Before You Finish

1. `bun run core/tools/check.js figures/<name>` finds no problems. It checks colours, links,
   the `ariaLabel`, the catalogue lines, the landing card and text past the edge, and draws
   every step.
2. Every box and link is a diagram node or edge.
3. No position, gap or text is written twice, and section 5 has no arithmetic.
4. Every line width is a theme token.
5. Its size fits its slot, with equal margins and even gaps. After changing a text size, lay
   the whole figure out again. The page's **Debug** button outlines the page, each nested
   figure and each diagram.
6. Its frames, looked at as `core/docs/guides/page-check.md` describes, pass the test in
   `core/docs/guides/style.md`. On a slide, look at the slide before it too. Tell the user any
   answer you are unsure of.
