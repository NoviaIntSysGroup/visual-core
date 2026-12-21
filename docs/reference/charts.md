# Charts

The chart kit, `window.Charts` (`core/drawing-kit/charts/`), draws charts from data.
`Charts.render(spec)` returns `{ svg, width, height }` in points. A slide shows a chart
directly with a `chart` block (`core/docs/reference/slide-blocks.md`); a figure places it with
`fig.place(Charts.render(spec).svg, { x, y, w })`, and its page then also loads `charts.css`
and `charts.js`.

| `kind` | Fields |
|---|---|
| `scatter` | `x: { title, from, to, ticks }` (points at `"YYYY-MM"` or `"YYYY-MM-DD"`; ticks every quarter, `ticks: "year"` for a tick at each new year with the year centred over its span, or `"year-start"` with the year under its tick; `marks: [{ x, label, labelPos, hue }]` draws dated events as dotted rules, named in a row above the plot, right of the rule or `labelPos: "left"`; `markLabels: "inside"` drops that row and starts each rule and name at the top of the plot, for traces that stay clear of it; a `hue`, by name as on a series, colours the name and the rule, for an event that belongs to that series), `y: { title, unit, min, max, ticks }` (`ticks` lists the values to mark, e.g. `[0, 1]`; default four even steps; `grid: false` drops the gridlines; `axis: false` hides the axis, ticks, title and gridlines, leaving the baseline, and the title only names the axis in the aria label), `series: [{ label, hue, muted, marker, points: [{ label, labelPos, x, y, size }] }]`, `size: { max }`, `labels` (`false` keeps point labels off the plot, in the aria label only), `legend` (`false` to leave it to a shared `legend`, `"side"` to stack it right of the plot), `width`, `height` |
| `line` | `x` and `y` as on `scatter`, `series: [{ label, hue, variantOf, values }]`, `values` one per month from `x.from`, clipped at `y.max`, so a low max zooms in on when each line starts; `legend`, `width`, `height` |
| `legend` | `items: [label \| { label, hue, muted, marker }]` — a row of series keys, for charts that share it |

Rules:

- **An axis is named by its `title`** (plus `unit` in brackets), drawn on the chart. Leave a
  title out only where the tick labels already say what the axis is — years on a release-date
  axis — and the chart is the tighter for it.
- **One hue per series, at most three** — the three category hues, taken in order unless a
  series names its own: `hue: "primary"`, `"secondary"` or `"tertiary"`, so it keeps the hue
  its category has elsewhere in the deck, and the other series take the rest in order. A
  fourth series is a different chart, never a generated hue, unless it is a variant of one
  already there: `variantOf` names that series, listed before or after it, and it takes its
  hue, dashed (another wording of one search term). The legend follows the list's order.
- **Grey is context, colour is the story.** A `muted` series takes no hue: a pale neutral dot,
  outlined, never labelled on the plot, drawn beneath the coloured points. The coloured series
  keep the hues in order, so muting one never repaints the others.
- **Size is area.** A point's `size` (a model's parameter count, say) sets its dot's area, up
  to `Charts.defaults.dotMax` radius at `size.max`. Charts that sit side by side share one
  `size.max` so equal sizes draw equal dots.
- **A size that would swamp the plot gets a fixed marker.** A series with `marker: "diamond"`
  draws every point as one fixed-size diamond (a default dot's area), whatever its `size`, and
  its legend key is the same diamond. Use it when a series' sizes are unknown or off the scale
  of the rest.
- **A legend only for two or more series.** A single series is named by the title placed around
  the chart (a slide column title, a figure's `fig.text`). Charts that share one key (same
  series, same order) each set `legend: false` and one `legend` chart is placed beside them, so
  a hue means one thing.
- **Labels never collide by luck.** A scatter label sits right of its dot by default;
  `labelPos` (`left`, `above`, `below`) moves one that would overlap. The plot narrows itself
  so every mark and every right-hand label stays on the canvas.
- On a slide, a series or mark can appear on a press of its own, with `group` and `step`
  (`core/docs/reference/slide-steps.md`).
- A chart is 400 × 220 pt unless `width` and `height` say otherwise. A slide shows it 1.5 times
  larger, or as large as its column allows. Label size is `Config.figure.type.slideBody` (10.6
  pt, 15.9 pt on a slide).
