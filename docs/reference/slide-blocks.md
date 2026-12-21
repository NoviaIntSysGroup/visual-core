# Layouts And Blocks

The fields of every layout and block, as written in a deck's `SLIDES`. How to choose between
them is in `core/docs/guides/slides.md`. An unknown block type stops the deck with an error.

Text fields may hold inline markup, such as `<b>`, `<br>` and `<a>`, and can be edited on the
slide.

## Fields Of Any Slide

| Field | Meaning |
|---|---|
| `layout` | `columns`, `hero`, `toc` or `references` |
| `below` | `true` puts the slide under the one before it: an optional detour, entered with the down arrow and skipped with the right arrow |

## `columns`

| Field | Meaning |
|---|---|
| `title` | the headline |
| `lead` | one to three sentences over the columns, on screen from the start: what the columns answer |
| `columns` | the columns; left out when a timeline is the whole content |
| `timeline` | a timeline under the columns; see `core/docs/reference/timeline.md` |
| `closing` | one line under everything, appearing last: what the columns add up to |
| `fragments` | `false` shows the slide at once; see `core/docs/reference/slide-steps.md` |
| `highlight` | the column to end on; see the same file |
| `dividers` | `false` removes the lines between columns; `[false, true]` draws chosen ones, for a slide shown at once |
| `halign` | `"center"` centres each column in its share of the slide |

A remark about one column is a `note` in that column, not the `closing`.

**A column** is `{ "blocks": [ … ] }`, with these optional fields:

| Field | Meaning |
|---|---|
| `valign` | `"center"` centres it against its neighbours: for a picture or figure, never for text |
| `halign` | aligns each of its blocks: `"center"` for a column of centred text and figures, or a row of cards (then on every column of the row); `"end"` for a picture leaning towards the text at its right |
| `fragment`, `enter`, `highlight` | how it appears; see `core/docs/reference/slide-steps.md` |

`halign` and `valign` on one block align that block alone, such as a centred line over
left-aligned text.

## `hero`

| Field | Meaning |
|---|---|
| `title`, `subtitle` | both required |
| `byline` | a line under the subtitle, such as the speaker |
| `badges` | short labels over the title; `"TODAY"` becomes the date, as `17.12.2026` |
| `background` | `"Wash"` for a quiet colour panel, or an app's name; plain without it |
| `work`, `question` | a handwritten note, top left: a list of lines, then a question they raise |

With `"Wash"`, the slide also takes `seed`, `variant`, `hue` and `strength`; see
`core/docs/reference/slide-images.md`. For an app, see `core/docs/reference/apps.md`.

## `toc`

| Field | Meaning |
|---|---|
| `title`, `items` | the heading and the sections, each `{ title, text }` |
| `highlight` | the `title` of the section about to start |
| `fragments` | `true` shows the whole list first, and highlights on the next press |

Write `title` and `items` once, on the overview slide, which highlights its first section with
`"fragments": true`. Every section divider after it has only a `highlight`, and takes the rest
from the overview:

```json
{ "layout": "toc", "highlight": "Working With Agents" }
```

## `references`

| Field | Meaning |
|---|---|
| `title` | the headline |
| `groups` | each `{ title, items }`, with items `{ name, title, href }` |

Group by topic, not by kind of source. `name` says in plain words why the source is there, with
the year ("First robot model that reads text (2023)"), without authors. `title` is the source's
own, linked to `href`. The slide is made for print, in small type, and holds three columns:
split a longer list over two slides.

## Text Blocks

| Type | Fields | Looks |
|---|---|---|
| `title` | `text` | the column's heading |
| `subhead` | `text`, `accent` | a smaller heading for a part of the column; `"accent": true` colours it, only when the parts form a set |
| `subtitle` | `text` | a quiet tagline under a heading |
| `text` | `text` | plain prose |
| `bullets` | `items` | a list, one string per item |
| `quote` | `text` | italic, with a line at its left |
| `note` | `text` | a quiet follow-up to what stands above it |
| `source` | `text` | a small citation for the printed deck |
| `code` | `text` | a framed snippet, its spaces kept |
| `document` | `title`, `byline`, `text` | an old typed page, quoted: keep its own capitals, and mark cuts with `…` |

## Other Blocks

**`figure`**: `{ module, maxHeight, startAfter }`. `module` is the figure's global name and
`maxHeight` its greatest height on the slide, in points. `startAfter` is in
`core/docs/reference/slide-steps.md`. A figure is shown 1.5 times its size, or smaller, its
text with it, when it is wider than its slot:

| Columns on the slide | Figure width at most |
|---|---|
| 1 | 20.8 cm |
| 2 | 10.1 cm |
| 3 | 6.5 cm |
| 4 | 4.7 cm |

**`image`**: a photo, logo or icon, or a set of them; see
`core/docs/reference/slide-images.md`.

**`video`**: `{ src, alt, caption, maxHeight, start, sound, play }`. Plays in a loop, silent,
while its slide is open. `start` is the second it starts and loops from. `"sound": true` turns
on the sound; an iPhone stays silent until the first tap on the page. `"play": "press"` waits
for one press to start and another to stop. A file that fails to load shows its `alt`, so store
the clip in the project if the talk depends on it.

**`chart`**: the fields in `core/docs/reference/charts.md`, and `maxHeight`. It describes its
data to screen readers itself; `ariaLabel` replaces that. Its `width` and `height` are in the
drawing's own points and come out 1.5 times larger on the slide.

**`table`**: `{ columns, rows, widths }`. `columns` are the headings, each row is
`{ "cells": [ … ], "emphasis": true }`, and `widths` are percentages. Emphasize the one or two
rows that matter.

**`meter`**: `{ level, text }`. One to three bars beside a label, to rate the same thing across
columns.

**`app`**: `{ module, play }`; see `core/docs/reference/apps.md`.

**`columns`**: `{ columns, dividers, halign }`. Columns inside a column, for things side by
side above or below something wider. They hold blocks like any column, but not another
`columns`.
