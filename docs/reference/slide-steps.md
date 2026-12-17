# What Appears On Each Press

How a `columns` slide builds up. Without any of the fields below, the title and `lead` show
first; then each column takes a press, then each entry of the `timeline`, then the `closing`.

| To | Write |
|---|---|
| show the whole slide at once | `"fragments": false` on the slide |
| keep one column on screen from the start | `"fragment": false` on the column |
| build up a column in parts | groups, below |
| end by singling out one column | `"highlight": "<its title>"` on the slide |
| end by singling out one group | `"highlight": "<its title>"` on the column |

## Groups

An array inside `blocks` is a group: blocks that belong together and appear on one press. The
blocks outside groups, such as the column's title, are then on screen from the start.

```json
"blocks": [
  { "type": "title", "text": "Three Habits" },
  [
    { "type": "subhead", "text": "Ask" },
    { "type": "text", "text": "Start with a question." }
  ],
  [
    { "type": "subhead", "text": "Check" },
    { "type": "text", "text": "Read what comes back." }
  ]
]
```

`enter` on the column decides how a group looks before its press:

| `enter` | Before its press |
|---|---|
| `"hidden"` | not shown; the default |
| `"fade"` | pale, so that the room sees the whole list |
| `"none"` | shown in full; for videos, which play only during their group's press |

A video in a group starts on the group's press. Groups inside a `columns` block appear one by
one, column by column; put the whole block in a group to show it on one press.

## Highlights

A `highlight` takes one more press, the last in its column or on the slide, and makes
everything else pale. Name the column or group by the text of its `title` or `subhead`. Without
one, use its position, counted from 0.

## Figures, Charts And Videos

- **A stepped or played figure** spends its own presses where it stands: one in the first
  column runs through before the second column appears.
- **To start it later**, give its block `"startAfter": "<a group's title>"`, or `"last"` for
  after the last group. A position then counts the groups of the whole slide. Give its column
  `"fragment": false`, so that the figure is on screen while the text beside it builds up: a
  figure cannot step before it is shown.
- **A chart's series** appears, with its key in the legend, on the press of any group on the
  slide that its `"group"` names. With `"step": n` too, it takes a later press of its own, in
  the order of the numbers; a number nothing uses costs no press. The rest of the chart shows
  with its column, so give that column `"fragment": false`. A dated mark on the chart's `x`
  axis takes the same fields.
- **A video or app** with `"play": "press"` takes two: one to start and one to stop.

A name that matches nothing, or a `startAfter` that comes too early, is reported in the
browser's console, and the order stays as it was.

## Dividers

The line between two columns appears with the later of the two, without being asked to.
