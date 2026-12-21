# Change The Core

How to change the deck, diagram, chart or figure kit, the theme, or the docs. Every project
uses them, so agree the change with the user first. After changing a kit or the theme, run
`bun run core/tools/check.js`, and for the deck kit also `bun test core/deck-kit`. Once they
find no problems, look at the example decks and figures that use what you changed. For a change
meant to leave figures as they look, add `--frames tmp/<task>/frames.json` to the check before
and after it: the second run names each figure whose steps differ, with a picture of the first.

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

An agent reads down a task's levels, and stops at the first that lets it act. Each level
answers one question and names the next (`core/docs/adr/0006-docs-disclose-in-levels.md`):

1. `AGENTS.md`, always loaded: the hard rules, and which guide governs the task. Every session
   reads every word of it, so it holds nothing else.
2. A guide, in `core/docs/guides/`: how one kind of work is done, in order, and what is decided
   where.
3. The reference files the guide names, in `core/docs/reference/`: the fields, calls and
   options a reader writes.
4. A catalogue: what exists to reuse, found with one search, such as the figures' catalogue
   lines.
5. An example the guide names: a finished one of the same kind, for how the pieces combine.
6. The code: only to change a kit, to debug, or when a doc and the code disagree.

A fact goes in the first level whose readers all need it: a decision in a guide, an interface
in a reference, a fact about one item beside that item. Making a deck or figure never needs
the code; a task that does shows a doc that fell short. A record in `core/docs/adr/` says why a
choice was made that is hard to undo.

- **Replace, don't append.** Rewrite the sentence that was wrong. State the general rule, with
  one example, rather than a list of cases.
- **Each fact stands in one place**; other docs name that file by its path.
- **References go one way**: docs name code files; a file's header never names a doc.
- **Say what is**, not how it came to be, and leave out what the code or a file name shows.
- **Use the words in `core/GLOSSARY.md`.** A new term goes there first.
- **Check every claim against the code**: names, paths, defaults and units.
- **A code comment states an outside fact behind odd code**, in one line:
  `// SVG collapses a run of spaces`. A design choice goes in an ADR, history in git.
- **Tables, code, HTML** and a line holding one long code span or URL may run past 95 columns.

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

## Sizes On Each Surface

Reveal scales the slide canvas to the window, so the point-valued type and spacing tokens are
the right size only in a deck. The landing page, the toolbars in `chrome.css` and the figure
page in `figure.css` size with literal screen px, and share only the colour tokens. Each
surface sets its own heading sizes: the landing page in `core/landing/landing.css`, a deck in
`.reveal h1`…`p` in `core/deck-kit/deck.css`, a figure page in `.figure-chrome h1`.

## Dev Server Only

The dev server's injected script sets `window.DEV_SERVER`; only code that checks it may
`fetch`. The editor's **Done** sends the page back with a `PUT`, which overwrites the deck's
`index.html` without asking, and figure export fetches image bytes. Without the server,
**Edit** and exporting a figure with images show disabled, with a note on hover.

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
