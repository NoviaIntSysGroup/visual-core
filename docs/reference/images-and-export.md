# Images And Export

## Vector Art In A Figure

`bun run core/tools/svg-art.js <file.svg>` turns an SVG into path data to keep in the figure's
module and draw with `fig.path`. It crops and scales the art, can turn (`--rotate`) or mirror
(`--flip`) it, groups the paths by class or fill, so that each group takes a theme token, and
gives the `ink` area that sizes a set equally; the file's header has the details. PhyloPic
(phylopic.org) has public-domain silhouettes of species. Credit the source in the module header.

To change one part of borrowed art, keep its outline whole, deform only that part, and show the
user the options beside the original.

## Photos And Logos In A Figure

Use an image only for what cannot be drawn: a photograph, or a logo that exists only as a
picture. Refer to the file by its ordinary relative path, and list every path the figure draws
in the module's `images`, so that they are loaded before `draw` runs:

```js
window.MyFigure = { …, images: COPY.logos, draw: draw };
```

- `Figure.imageSize(path)` gives its real size, `{ w, h }`. Work out its shape from that, never
  from a copied number. A height that depends on it is exported as a getter.
- `fig.image(path, { x, y, w, h })` draws it, fitted inside that box without distortion.
- **Logos that should look equally large** need different sizes, since some fill more of their
  box than others. Run `bun run core/tools/mark-coverage.js <file|folder>...` on the PNGs,
  write each result beside its path, and scale by it.

Viewing a figure with images works from a file. **Exporting one needs the dev server**; without
it the export buttons are disabled and say why.

## Exporting

The figure page's buttons save the step shown:

| Button | Gives | Best for |
|---|---|---|
| Export SVG | vector, editable | Illustrator, Inkscape, most documents |
| Export PNG | 600 dpi | anything that shows the SVG wrongly |
| Export PDF | vector, through the browser's print dialog | LaTeX and print |

Each file carries the figure's real size in cm. Fonts are referred to by name, not embedded:
figures use Arial, which every machine has an equal of
(`core/docs/adr/0002-figures-use-arial.md`).

If arrowheads are missing in PowerPoint, its SVG import dropped them: use the PNG.

To export without opening the page, see `core/docs/guides/page-check.md`.
