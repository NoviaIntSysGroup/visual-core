# Theme Tokens

Which token to use for what, in CSS for a widget, app, figure or layout. A deck's `SLIDES`
never names a colour or a size. The values are in `core/theme/theme.css`, and a project's own
colours in `visuals/brand.css`.

## Colours

| Token | For |
|---|---|
| `--text`, `--text-soft` | text; quiet text such as subtitles |
| `--background`, `--background-plain` | the slide itself, never a shape on it |
| `--paper` | the sheet of a reproduced old document |
| `--border` | frames around boxes |
| `--edges` | lines that connect or measure: links, axes |
| `--accent`, `--accent-strong` | the brand's one colour, when one is enough |
| `--graphic-primary`, `-secondary`, `-tertiary` | shapes, icons and marks; each names one category |
| `--graphic-neutral`, `--graphic-soft` | shapes that mean nothing in themselves; the light fill of a panel |
| `--graphic-primary-tint` and the others | the pale fill inside a box outlined in that hue |
| `--wash-strength` and its steps | the panels behind pictures |
| `--shadow`, `--shadow-hover` | only what can be clicked |
| `--opacity-dim` | what has stepped back, or is switched off |

- Choose a token by its role, never by how it looks.
- **Never mix a colour where you use it**: no hex value, `oklch()` or `color-mix()`. If no
  token fits, a token is missing: ask.
- A drawing may give a token a name of its own, such as `--connector-color: var(--edges)`. Name
  it after the part it colours.
- `--accent` and `--graphic-primary` are nearly the same blue by default, so never use them to
  tell two things apart.
- `brand.css` changes only colours and fonts. Its own palette names, such as `--color-blue`,
  are used nowhere else.

## Sizes

| Token | Points | For |
|---|---|---|
| `--t-xl` | 28 | the slide's headline |
| `--t-lg` | 24 | the numbers of a contents slide |
| `--t-md` | 20 | column headings, the cover's subtitle, a timeline's dates |
| `--t-base` | 16 | all prose: the size floor |
| `--t-sm` | 12 | sources, captions, code, badges |
| `--t-xs` | 10 | the references slide only |

Weights are named by role too: `--w-medium` for headings, `--w-semibold` for labels, `--w-bold`
for stress. Text in a figure takes its size and weight from `Config.figure.type` instead.

Spacing is `--s1` (4 pt) to `--s12` (48 pt). Lines are `--line-width` for frames and dividers,
`--line-width-strong` for links and boxes in drawings, and `--line-width-very-strong` for a
coloured line that must read at a glance.
