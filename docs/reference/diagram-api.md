# Diagram API

The diagram kit, `window.Diagram` (`core/drawing-kit/diagram/`), draws boxes and links the way
TikZ does: name the nodes, then refer to them by name. When to use it, and the rules for
spacing and colour, are in `core/docs/guides/figures.md`.

```js
var d = Diagram.create(PAGE.w, PAGE.h, { fontSize: TEXT.label, lineHeight: ROW.label });
d.node('a', { x: g.x, y: g.y, w: BOX.w, h: BOX.h, frame: true, label: 'Input' });
d.node('b', { x: g.x2, y: g.y, w: BOX.h, h: BOX.h, shape: 'circle', frame: true });
d.edge('a', 'b', { arrow: true });
fig.place(d.render('my-figure'), { x: 0, y: 0, w: PAGE.w });
```

Make the diagram the size of the figure and place it at `(0, 0)`, and both share one set of
coordinates. The string given to `render` must be unique on the page: it names the arrowheads.

## Points By Name

Every call below that takes a point accepts any of these:

| Form | Means |
|---|---|
| `'a'` | the node; as an edge's end, where its border faces the other end |
| `'a.e'` | an anchor: `n s e w ne nw se sw center` |
| `['a.e', { dx: GAP, dy: 0 }]` | an anchor, moved |
| `{ x: 10, y: 20 }` | a coordinate |

- `d.at(p)` gives the point as `{ x, y }`.
- `d.cross(p, q)` gives the x of `p` and the y of `q`: TikZ's `(p |- q)`.
- `d.between(p, q, t)` gives the point `t` of the way from `p` to `q`, halfway without `t`.
- `d.point(name, p)` names a point, as TikZ's `\coordinate` does.

A node must be declared before its anchors are read. `cross` and `between` read an unknown name
as `(0, 0)` without an error, so a part drawn in the top-left corner usually means a misspelt
one.

## Placing One Node From Another

`at` places a node by a point instead of `x`, `y`: its centre goes there, or the anchor that
`anchor` names:

```js
// right of a, centres level
d.node('b', { at: ['a.e', { dx: GAP }], anchor: 'w', w: W, h: H, frame: true });
// below a, left sides level
d.node('b', { at: ['a.sw', { dy: GAP }], anchor: 'nw', w: W, h: H });
// level with the top of a, and with the left side of b
d.node('c', { at: d.cross('b.w', 'a.n'), anchor: 'nw', w: W, h: H });
```

For a chain, loop over the content and place each node from the one before. For a column of `n`
nodes centred on `a`, use `at: ['a', { dy: (i - (n - 1) / 2) * PITCH }]`.

## Nodes

`d.node(name, spec)`; only the position and size are needed.

| Field | Meaning |
|---|---|
| `x`, `y`, `w`, `h` | top-left corner and size |
| `at`, `anchor` | instead of `x`, `y`: the point where the node's centre, or the named anchor, goes |
| `shape` | `'rect'` (default), `'circle'` or `'ellipse'` |
| `frame` | `true` draws the border and fill |
| `radius` | corner radius of the frame |
| `icon` | an icon's name, fitted to the node; its lines keep one width at any size, except in a `-flat` icon |
| `label` | a string, or an array of text segments (below) |
| `labelPos` | for a string: `'center'` (default), `'above'` or `'below'`, `labelGap` away |
| `fontSize` | overrides the diagram's |
| `class` | a CSS class on the node |
| `appearance` | colours and widths for this node (below) |

`Diagram.label(d, name, x, y, lines, { align, size, lineHeight, color })` adds text with no
box, its top at `y`.

**Text with several lines** is an array of segments, each
`{ lines, fontSize, class, lineHeight, gapBefore, indent }`:

```js
label: [
  { lines: [Diagram.bold('Training')] },
  { lines: ['Reads the examples,', 'then adjusts.'], gapBefore: 4 }
]
```

- The node grows in height to fit its segments; `h` is then the least it can be. Its width
  never adjusts, and text never wraps: write each line yourself, and allow about half the text
  size per character, then check it on the page.
- `padding` is a number or `{ x, top, bottom }`, `align` is `'start'`, `'center'` or `'end'`,
  and `valign` is `'top'` or `'center'`.
- Set the diagram's `lineHeight` whenever you set its `fontSize`. It stays at 8 otherwise.
- To know a height before placing the node, call `Diagram.measureBlock(segments, { fontSize,
  lineHeight, padding, h })` with the same values the node will use.

For emphasis inside any label use `Diagram.bold(text, { weight, style, cls })`, never a
hand-written `<tspan>`, which Safari draws too high. Labels are inserted as markup, so write
`&amp;` for an ampersand.

## Edges

`d.edge(from, to, options)`.

| Option | Meaning |
|---|---|
| `arrow`, `arrowStart` | an arrowhead at the end, at the start |
| `route` | `'straight'` (default); `'hv'` or `'vh'` for one corner; `'hvh'` or `'vhv'` for two; `'arc'` |
| `mid` | where an `hvh` or `vhv` turns: an x or a y, halfway between the facing sides by default |
| `via` | points a straight edge passes through; one may give only `x` or only `y` |
| `bulge` | how far an arc rises from the straight line; positive bends left of its direction |
| `corner` | radius of the corners |
| `gap` | space left before a node's border, 4 at each end by default; none is left at a coordinate. Leave room for it and the 5 pt arrowhead |
| `line` | `'dashed'` or `'dotted'` |
| `appearance`, `class` | as on a node |

Two edges drawn there and back with the same positive `bulge` bend apart, as in a cycle.

**One to many, or many to one**, is a shared bus: give every edge the same `route: 'hvh'` (or
`'vhv'`) and the same `mid`. When several edges leave one side of a box at separate points,
offset the anchor by a fixed pitch centred on the box: `['a.e', { dy: (i - (n - 1) / 2) * PITCH
}]`. A port is a small node with `shape: 'circle'`.

**The layers of a neural network** are circles joined by edges with `gap: 0`. Edges are drawn
over nodes. An arrow to or from the whole network goes to the middle circle of a layer.

## Appearance

`appearance` sets the variables listed in `core/drawing-kit/diagram/diagram.css` for one
element, written without their prefix: on a node `stroke`, `fill`, `strokeWidth`, `opacity`,
`label`, `iconPrimary` and others; on an edge `color` and `width`. Every value is a theme
token.

- An icon in one hue takes `appearance: Diagram.iconApp('var(--graphic-primary)')`; add
  `{ person: true }` for the person icon.
- To restyle a whole diagram, give `create` a `className` and set the `--diagram-*` variables
  on that class in the figure's CSS. Never set them on an element around the diagram, or it
  loses its colours when placed elsewhere.

## Defaults

`Diagram.defaults` holds `gap`, `corner`, `radius`, `labelGap`, `padding`, `fontSize`,
`lineHeight` and `arrow`. `Diagram.create` overrides them for one diagram, and a node or edge
for itself.
