# Make Slides

How to make a deck, or add and change slides in one. Words in this guide follow
`core/GLOSSARY.md`.

## 1. Before You Start

- Read `core/docs/guides/style.md`: what a slide should argue, how to word it, and when a
  picture does it better.
- **Build from what exists**: the layouts, blocks, figures and icons the references below list.
  Reshape the content to fit them. If it truly cannot be shown that way, stop and ask: a new
  layout, block, widget, icon or colour changes every deck. An agreed one follows
  `core/docs/guides/change-the-core.md`.
- **A new drawing is a figure**: follow `core/docs/guides/figures.md`.

## 2. The Deck's File

A deck is one file, `decks/<name>/index.html`, never deeper. (The core's own `example/` sits
one level down, so its decks link `../../../` where a project links `../../core/`.) A new deck
starts as this page:

```html
<!DOCTYPE html>
<html lang="en"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Deck</title>
  <script src="../../core/deck-kit/load.js"></script>
</head>
<body>
<div class="reveal"><div class="slides" id="slides-root"></div></div>
<script>
/* === SLIDES:START (edited by the inline editor — do not remove these markers) === */
const SLIDES = [];
/* === SLIDES:END === */
Deck.mount({
  slides:     SLIDES,
  storageKey: 'my-deck',                    // unique to this deck
  logo:       '../../visuals/assets/logo.svg',
  logoHeight: 30,                           // optional, in points; 32 without it
  templates:  window.Templates,
});
</script></body></html>
```

`load.js` brings every core file and the project's `brand.css`. Add a card for the deck to the
project's root `index.html`, copying one there.

**A figure or app on a slide** needs its `.js`, and its `.css` if it has one, linked in the
page's `<head>` after `load.js`, with any figure it nests before it.

**`SLIDES` is JSON as `JSON.stringify(slides, null, 2)` writes it**: one value per line and
no comments. The editor on the page rewrites everything between the `SLIDES:START` and
`SLIDES:END` markers, so never change the markers or put anything else between them. An edit
to the file discards what the user has typed on the slides but not saved with **Done**: ask
before editing a deck they have open.

## 3. Choose The Layout

| Layout | For |
|---|---|
| `columns` | nearly every slide: a title over one or more equal columns |
| `hero` | the cover |
| `toc` | the list of sections, and each section divider |
| `references` | the sources, for the printed deck; only spare slides go after it |

```json
{
  "layout": "columns",
  "title": "How It Learns",
  "columns": [
    {
      "blocks": [
        { "type": "title", "text": "Look" },
        { "type": "text", "text": "It reads <b>thousands</b> of examples." }
      ]
    },
    {
      "blocks": [
        { "type": "figure", "module": "LearningFigure", "maxHeight": 330 }
      ]
    }
  ]
}
```

**To find an existing figure**, list every figure's catalogue line with
`grep -rn -A1 '/\* Figure ·' figures/`: its size, how many presses it takes and what it shows,
then its global name on the next line. Check that its width fits the column, by the table under
`figure` in `core/docs/reference/slide-blocks.md`: one that is too wide is shrunk, its text
with it, so choose another or agree a new one. Open the module only to see what each
press shows.

A column is a stack of blocks: text, a figure, a picture, a chart, a table and others. Read
`core/docs/reference/slide-blocks.md` before writing a slide: it lists the fields of every
layout and block. For some of them there is more:

- Photos, logos, icons or a coloured panel: `core/docs/reference/slide-images.md`.
- A timeline: `core/docs/reference/timeline.md`.
- A chart: `core/docs/reference/charts.md`.
- Something the viewer plays with, or a moving cover: `core/docs/reference/apps.md`.

## 4. Write The Text

**The block decides how text looks.** Choose it by what the text is, never by the size you
want:

| Text | Block | Size |
|---|---|---|
| The slide's headline, exactly one | the slide's `title` | 28 pt |
| The heading of a column or card | `title` | 20 pt |
| A named part inside a column | `subhead` | 16 pt |
| A tagline under a heading | `subtitle` | 16 pt |
| Everything said in sentences | `text`, `bullets`, `quote`, `note` | 16 pt |
| Where something comes from | `source` | 12 pt |
| The name of a picture | the picture's `caption` | 12 pt |

- **16 pt is the size floor.** Only text the room need not read is smaller: sources, pictures'
  captions, labels inside a drawing, code, the cover's badges and the references. If the text
  does not fit, cut words or split the slide.
- Titles are Title Case and everything else is sentence case, by the rules in
  `core/docs/guides/style.md`.
- `<b>` stresses a phrase. A word that names something coloured in a drawing takes the same
  hue: `<span class="deck-accent-primary">`, `-secondary` or `-tertiary`.
- `$E = mc^2$` is a formula in the line and `$$…$$` one on its own line, with backslashes
  doubled in JSON. A formula cannot contain markup, and bold symbols are written `\pmb`, not
  `\boldsymbol`. Amounts such as "$5 and $10" stay text.
- Never write a `style` attribute, a size or a colour in a deck. If you need one, an option is
  missing: ask.

## 5. Decide What Appears When

The columns of a `columns` slide appear one per press, so a slide with a single column shows
only its title at first. Unless that pause is wanted, give the column `"fragment": false`: a
stepped figure and the `closing` keep their presses, while `"fragments": false` on the slide
shows everything at once. To show a slide all at once, build up a column in parts, keep
something on screen from the start, or end on one column or part, read
`core/docs/reference/slide-steps.md`. Count the presses of the whole slide, including a stepped
figure's: each should be worth pausing for.

Presses work only when presenting: in fullscreen, or on an iPhone in the tab after pressing the
same button. Otherwise everything is shown.

## 6. Make It Fit

A slide is 960 × 540 pt, with about 500 pt for its content. What runs past the edge is cut off,
the title first. Content between the logo and the slide number may reach lower than they do,
but never over them.

The deck's toolbar counts the slides whose content is cut off, covers the logo or is too wide
for its box, and names them on hover. It checks each slide when it is opened. It also reports
figures shown smaller than intended. When something is too big:

1. Cut words.
2. Give a chart, picture or video a lower `maxHeight`. A figure has to be redrawn, or swapped
   for another.
3. Split the slide.

## 7. Before You Finish

1. `bun run core/tools/check.js decks/<name>` finds no problems. It checks the format of
   `SLIDES`, the links and the landing card, then opens every slide. Pass on its notes about
   slides that may not fit: text can be wider in its browser than in the user's.
2. Every slide has one `title`, and each text is in the block for what it is.
3. Every picture and video has an `alt`, and an icon too unless its caption says the same.
4. No slide carries a size, a colour or a `style`.
5. Tell the user which slides changed, and ask them to step through those and check the toolbar
   for slides that do not fit. Look yourself only if asked, by
   `core/docs/guides/page-check.md`; it also reads the toolbar's report.
