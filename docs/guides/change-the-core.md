# Change The Core

How to change the deck, diagram, chart or figure kit, the theme, or the docs. Every project
uses them, so agree the change with the user first. After changing a kit or the theme, run
`bun run core/tools/check.js`, and for the deck kit also `bun test core/deck-kit`. Once they
find no problems, look at the example decks and figures that use what you changed.

## Does It Need To Be New?

Stop at the first that fits:

1. What exists can express it: add nothing.
2. It is a drawing, still or moving: a figure.
3. The viewer plays with it, or it runs without end: an app, in the project.
4. It arranges a whole slide: a layout, in `core/deck-kit/templates.js`.
5. An author puts it in a column: a block, in the same file, or in a file of its own once it
   has many options, as `image.js` does.
6. A layout or block gives it a fixed spot: a widget, in `core/deck-kit/widgets/`.

Layouts, blocks and widgets are always in the core. Make an extension general, so that it
covers more than the case that prompted it. Removing or renaming a theme token breaks every
project.

## Where A Change Goes

- **Positions and sizes in a drawing are JavaScript**, since SVG coordinates cannot read CSS
  variables: `Diagram.defaults`, `Charts.defaults`, and options that override them.
- **Colours, fonts and line widths are CSS**, as theme tokens
  (`core/docs/reference/theme.md`).
- **Text sizes in a drawing** are `Config.figure.type` in `core/theme/config.js`.
- A new kind of chart is an entry in `KINDS` in `core/drawing-kit/charts/charts.js`.

Each option is documented once, in `core/docs/reference/`: update it in the same change.

## The Docs

A guide in `core/docs/guides/` says how to do one kind of work. A file in
`core/docs/reference/` lists what a guide's reader looks up. A record in `core/docs/adr/` says
why a choice was made that is hard to undo.

- **Replace, don't append.** Rewrite the sentence that was wrong. State the general rule, with
  one example, rather than a list of cases.
- **Each fact stands in one place**; other docs name that file by its path.
- **Say what is**, not how it came to be, and leave out what the code or a file name shows.
- **Use the words in `core/GLOSSARY.md`.** A new term goes there first.
- **Check every claim against the code**: names, paths, defaults and units.

## The Deck Kit

**A CSS rule lives with the code that writes its class**, so that deleting one deletes the
other:

| File | Holds |
|---|---|
| `core/theme/theme.css` | token values |
| `core/deck-kit/deck.css` | what applies to every slide: text sizes, the frame, presses, editing, print |
| `core/deck-kit/templates.css` | the layouts and blocks in `templates.js` |
| `core/deck-kit/image.css`, `figure-import.css`, `widgets/<name>.css` | that one piece |
| `core/theme/chrome.css` | the look of the toolbar, on decks and figure pages |

- A piece whose text differs from the usual size says so in its own rule, with a token. On a
  `p` or `li`, write `.reveal .my-class`, or the general rule wins.
- A new script or stylesheet goes in the lists in `core/deck-kit/load.js`, which load in order.
- Text that can be edited on the slide carries `data-edit`, the path to its field in `SLIDES`,
  such as `1/columns/0/blocks/2/text`.

- A layout keeps the slide's outline: one `h1` for the headline, `h2` for each column or card,
  `h3` for a part inside one, and `p` for everything else, a subtitle included.
- Inside a column, an accent that means nothing in itself is `var(--column-accent)`.

## Icons

An entry in `core/drawing-kit/icons/icons.js` is drawn in a 100 × 100 box and coloured by the
`--icon-*` classes in `icons.css`. Its lines keep one width at any size, unless it has
`fixedStroke: false`, for a picture that stands alone. Its `box` is the area it fills, which
`bun run core/tools/icon-metrics.js` measures. A separate set, such as `flat-icons.js` or a
project's vendor marks, registers itself with `Icons.extend()`.

## The Diagram And Chart Kits Work Alone

Each works on a page with no theme, so every theme token it uses has a fallback, written once,
in the `--diagram-*` or `--chart-*` variables at the top of its CSS. The fallback is the
plainest rendering that keeps the meaning:

- Lines and text: `currentColor`.
- Decorative fills: `transparent`.
- Widths: a plain value such as `1px`.
- The three category hues: `#4477AA`, `#EE6677`, `#228833`, which colour-blind readers can tell
  apart.

Tints and accent shades get no fallback, as `theme.css` derives them. Figures use theme tokens
directly, without fallbacks.

## A Figure's Defaults Must Lose To A Drawing's Own Style

Set a figure-wide default as an inherited property on `.figure`, never as a rule on elements
inside it. A rule such as `.figure text { fill: … }` is stronger than the diagram kit's own,
and silently gives every placed label one colour.

## What The Export Must Keep Doing

Other programs read SVG more strictly than browsers. `serialize()` in
`core/figure-kit/figure.js` therefore:

- turns every colour into sRGB, as PowerPoint draws `oklch()` and `color-mix()` black;
- centres text with an offset, as PowerPoint ignores `dominant-baseline`;
- removes `fill` and `stroke` attributes once their values are written as styles;
- writes the size in cm, as a bare number is read as pixels and comes out a quarter too small;
- removes debug frames, after styles are copied, since that pairs elements by position;
- stops with an error rather than leave out an image.
