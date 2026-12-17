# Pictures On Slides

The `image` block shows every still picture on a slide: photos, illustrations, logos and icons.
A drawing is a `figure` block instead.

```json
{ "type": "image", "src": "../../visuals/assets/lab.jpg", "alt": "The lab in 1962", "maxHeight": 300 }
```

```json
{
  "type": "image",
  "columns": 3,
  "cellHeight": 60,
  "items": [
    { "src": "../../visuals/assets/a.svg", "alt": "Company A" },
    { "icon": "globe", "caption": "Anywhere" },
    { "name": "Logo to come" }
  ]
}
```

One picture is written on the block; a set goes in `items`. Each is a file (`src`), an icon
(`icon`) or a `name` that holds the place until the file arrives, with an optional `caption`.
`columns` is how many stand in a row: all of them, without it.

Use a `caption` to name who or what is shown. Leave it out when a heading beside it does.

## Size

**Photos and illustrations** need no size: each takes its natural size, up to the width of its
column. Limit it with `maxHeight` in points, or `widthPercent` of the column.

**Logos and icons** get equal slots, so that different shapes look equally large:

| Field | Meaning |
|---|---|
| `cellWidth`, `cellHeight` | the size of each slot; a square, if only one is given |
| `width`, `height` | the size of the whole set instead |
| `stretch` | `true` lets slots of a given height share the full width: for a row of wide logos |
| `fit` | `"cover"` fills the slot and crops the rest: never for a logo |
| `padding` | `true` leaves space inside each slot |

All are points on the slide.

**Logos that still look unequal**: `"equalize": true` gives them the same area. Set it to the
same name on several blocks to even them out together. To allow for thin and heavy logos too,
run `bun run core/tools/mark-coverage.js <file|folder>...` on the PNGs, and write each result
as that item's `cover`. `optical`, from 0 to 1, sets how much `cover` counts. Icons never need
this.

## Look

| Field | Meaning |
|---|---|
| `surface` | `"soft"` puts each item on a light tile, so that mixed logos read as a set; `"portrait"` makes a round photo of a face, `cellWidth` across |
| `tint` | the theme token icons are drawn in, such as `"graphic-secondary"`; pictures keep their colours |
| `wash` | a quiet colour panel behind the block |
| `ariaLabel` | names a set as a whole |

**A wash** is `{ seed, variant, hue, strength }`:

- `seed` is any word. The same word always gives the same panel, so reuse it to tie slides
  together.
- `variant` is `"blobs"` for a large panel, the default, or `"gradient"` for a small one.
- `hue` is `"primary"`, `"secondary"`, `"tertiary"` or `"neutral"`. Set it when panels side by
  side must differ.
- `strength` is `"strong"` or `"very-strong"`; pale without it.

## Icons

The names are the keys in `core/drawing-kit/icons/icons.js` and in `flat-icons.js` beside it.
Other organizations' logos are vendor marks, in the project's `visuals/vendor-icons.js`, and
keep their own colours. Ask before adding an icon or a mark.
