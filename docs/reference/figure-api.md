# Figure API

The figure kit, `window.Figure` (`core/figure-kit/figure.js`). A module's `draw(fig)`, or
`draw(fig, step)` when it moves, is handed a builder; the calls below add to it and return it.
Positions and sizes are in points.

## Drawing

| Call | Draws |
|---|---|
| `fig.place(svg, { x, y, w, h })` | a rendered diagram or chart, scaled to width `w`; its height follows unless `h` is given |
| `fig.nestModule(M, { x, y, scale, step })` | another figure, at its own size unless `scale` is given; `step` picks a moving one's step, its last by default |
| `fig.nest({ x, y, scale }, drawFn)` | what `drawFn(fig)` draws, moved to `(x, y)` |
| `fig.text(content, options)` | text, below |
| `fig.math(tex, { x, y, size, align, cls })` | a formula; `y` is its baseline, `size` its em |
| `fig.image(path, { x, y, w, h })` | a photo or logo; see `core/docs/reference/images-and-export.md` |
| `fig.rect(x, y, w, h, options)` | a band, bar or chip; `radius` rounds it |
| `fig.rule(x1, y1, x2, y2, options)` | a straight line, such as a divider |
| `fig.circle(x, y, r, options)` | a circle |
| `fig.path(d, options)` | any other shape |
| `fig.fade(alpha, drawFn)` | what `drawFn()` draws, as one group at that opacity; nothing at 0 |

The shapes take `{ fill, stroke, width, opacity, line, cls }`, with `line: 'dashed'` or
`'dotted'`. Use them rather than `fig.raw(svg)`, which inserts markup unchecked.

Icons are drawn by the diagram kit, as nodes with an `icon`.

A page that draws formulas loads `core/math/math.js` then `core/math/tex-svg.js`, before
`figure.js`.

## Text

`fig.text(content, { x, y, role, align })`, where `y` is the first line's baseline.

- `content` is a string, or an array of lines. A line is a string, or an array of `{ t, cls }`
  pieces, to style part of it: `fig-bold`, or `fig-accent-primary`, `-secondary`, `-tertiary`.
- `role` sets size, weight and style from `Config.figure.type`. `size`, `weight` and `style`
  override it.
- `align` is `'start'`, `'middle'` (default) or `'end'`. Centring is on `x`.
- `lineHeight` is in points, 1.3 times the size by default. With `wrap: true` and a width `w`,
  a string is broken into lines.
- `fill` or `cls` sets the colour of the whole text. A `cls` here cannot change its weight.

## The Module

What a figure module exports, besides `width`, `height`, `title`, `name`, `className`,
`ariaLabel` and `draw`:

| Field | For |
|---|---|
| `steps`, `autoplay`, `holds` | a figure that moves: `core/docs/reference/figure-motion.md` |
| `images` | every photo or logo it draws: `core/docs/reference/images-and-export.md` |
| `parts` | a composite figure: the modules it nests |
| `radius` | rounds the corners of the page's background |

The comment right above the export is its catalogue line: see `core/docs/guides/figures.md`.

`name` is also the file name of its exports. `className` is the class its own CSS hangs on, and
still applies when the figure is nested.

## The Figure Page

`Figure.mountModule(M, { step })` draws the module on its page with a title, its size, and
buttons to export and to outline its parts (**Debug**). It opens on the last step, as does its
`?thumb` view; `step`, a number, opens on another.

A figure with `parts` gets a button per part. A chosen part steps where it stands, the others
fade, and the exports save that part alone. `?part=<name>` in the address opens on one.
