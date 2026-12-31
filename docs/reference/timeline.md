# Timelines

The `timeline` field of a `columns` slide: dated entries on one line across the slide, under
any columns. Entries are evenly spaced in the order given, whatever their dates. It shows up to
about twelve; split a longer one.

```json
"timeline": {
  "items": [
    { "date": "1958", "text": "The first machine that learns" },
    { "date": "2012", "text": "It beats every other method", "milestone": true },
    { "date": "2030", "text": "What comes next", "future": true }
  ]
}
```

Labels stand above and below the line in turn. The timeline appears on one press with its first
entry, then each entry on its own. Write every `story` to fill three lines: about 70 characters
with three entries on the slide.

## Entries

| Field | Meaning |
|---|---|
| `date`, `text` | the label; `<br>` breaks a line |
| `milestone` | `true` fills its circle |
| `future` | `true` on every entry yet to come: the line is dashed from there |
| `src`, `alt`, `height` | a picture, 64 pt tall without `height` |
| `module` | a figure instead of a picture |
| `opposite` | a second figure, on the other side of the line |
| `story` | a sentence on the other side of the line, with `side` set; not with `opposite` |
| `branch` | the branch it is on, by position from 0 |
| `outcome` | `true` on the last entry: a framed card that the line ends in |

## The Timeline

| Field | Meaning |
|---|---|
| `title` | a heading over it |
| `side` | `"above"` or `"below"` puts every label on that side |
| `cards` | `true` for a tighter row of pictures or figures, each with its date beside its stem; set `side` too |
| `from`, `to` | `"edge"` runs the line to the left or right edge of the slide |
| `branches` | histories running beside the line, below |
| `merge` | a name that the branches running to the right edge end in |

## The Size Of A Figure In It

Each entry has an equal slot: the slide's 912 pt divided by the number of slots, less 24, and
200 pt at most. Entries side by side on two branches share a slot. A figure is enlarged 1.5
times, so draw it no wider than its slot ÷ 1.5. With `cards`, take off 16 pt first: at most
`cm(4.3)` in a full slot. It has no `maxHeight`; to change its size, change the figure.

With `cards`, a picture (`src`) is not held to 200 pt: with three entries it can be about
250 pt wide. Set its size with `height`.

With `opposite`, set `side`, and draw both figures to one width: what each entry was above the
line, say, and what it could do below.

## Branches

Each branch is `{ "name", "side", "from", "to" }`, with one per side at a time. It leaves the
line before its first entry and returns after its last, or runs from or to an edge of the slide
with `"from": "edge"` or `"to": "edge"`. Labels on the line then take the free side.

To show two histories becoming one:

- **and continuing**: two branches from the left edge, one per side, with the line's own
  entries starting where they meet;
- **and ending**: two branches to the right edge, with `merge` naming what they become, or an
  `outcome` entry when it needs a sentence.

`core/example/decks/history-of-ai/index.html` has a timeline with branches.
