# House Style

What good looks like, on a slide or in a drawing. How to build it is in
`core/docs/guides/slides.md` and `core/docs/guides/figures.md`. These are judgments no kit can
make for you. A preference that code can enforce is a kit default instead, so it is not
repeated here.

## The Test

**The viewer sees only the picture, once, without your explanation.** You know what it means,
so you will see that meaning in it whether or not it is there. Judge it by what someone new to
the subject would take from it. For each step, answer from the picture alone:

1. **What do I look at first?** It should be the point, not the brightest icon.
2. **What is each thing?** Someone outside the field should be able to say, from its looks or
   its name.
3. **What seems to belong together?** Nearness groups before colour does, so a label nearer
   another curve than its own names the wrong one.
4. **What changed since the last step or slide?** It should be the news, and big enough to
   notice.

The rules below are what usually makes the answers right.

## What To Say

- **A narrative slide argues.** State the question that matters, make the reasoning step
  explicit (premise → conclusion), and pose the puzzle the next slides answer. The next lead
  answers that puzzle rather than summarising its own slide. Dated facts belong in a timeline,
  not in bullet lists.
- **Show it rather than say it.** Whenever a figure (a diagram, chart, image or illustration)
  can carry a message, use it and cut the text it replaces, down to a line or two that state
  the message. It shows the finding, not a portrait of who found it; one that only decorates
  goes.
- **Use plain words and concrete examples**, not specialist terms or compressed metaphors.
  Say what the viewer would otherwise fill in wrongly, such as that a recorded retina has left
  the eye. Before paraphrasing a source, check its wording and how it is commonly explained.

## What Each Thing Is

- **A mark looks like what it stands for, or is named**, with only the parts that carry the
  point. A count is a number in large type, not a row of dots.
- **A picture means one thing, and is taken literally.** The light an animal is shown cannot
  also stand for what it sees. Made-up data follows the real trend at every step shown, where
  that trend is the point.
- **A real object comes from real art**, such as a brain or a hand; made-up coordinates look
  wrong. A plainly stylised one, such as a person as a circle and a capsule, may be built from
  kit shapes.

## What Belongs Together

- **Colour means something.** A `--graphic-*` hue names one category, on the slide, in its
  figures, and until a section break gives it another; a new category takes the hue of the old
  one it is closest to. A word takes the hue of what it names. What belongs to no category, or
  is already set apart by order or position, takes no hue. The larger and stronger a coloured
  area, the more it says "look here".
- **Encode each distinction once.** When colour already separates two categories, a second cue
  (dash, weight, opacity, shape) must carry a meaning of its own or go. Re-check old cues
  whenever the encoding changes.
- **Reuse one treatment.** Use as few line widths, strokes, fills and corner styles as
  possible, across a drawing and the figures beside it. Start from the kit defaults, rounded
  corners included; a different treatment carries a meaning, and is named after it. A set
  matches in style, caption lines and area of ink, even where real art in another style exists.
- **Things that look aligned are aligned.** Two gaps or borders meant to match share one
  variable; a near-miss reads as sloppy at slide size.
- **Fill the space.** A picture that comes out small beside empty space means the layout is
  wrong: measure where the space goes and reshape it.

## What Changes

- **Each change is news.** Draw a thing the same way, in the same place, whenever it returns,
  and visibly change only what the new point is about. On a slide, a second condition alters
  the first drawing instead of standing beside it, and a part that has served its point leaves.
  A close-up shows how small a part of the whole it is, and what comes in lands on the part
  that receives it.
- **Motion carries the message, or it goes.** Animate what happens in time: a flow, a signal
  spreading, a zoom into another scale. What a still frame shows equally well is steps. Tell it
  in beats (set the scene, reveal, the event), and end on the frame that summarises it.
- **The eye follows one moving part.** When a press shifts the focus, what moved before comes
  to rest; a cause and an effect that move together stand side by side. Only data, such as a
  recorded trace, moves fast: lights and pulses are slow and soft, or they read as blinking.

## Capitalization

**Titles are Title Case; prose is sentence case.**

Title Case covers the heading roles: a slide title, every heading on the slide (a column's, a
card's, a named part's), each `toc` item title. Capitalize every word **except** articles,
coordinating conjunctions, and prepositions of **three letters or fewer** (`a`, `an`, `the`,
`and`, `or`, `but`, `nor`, `of`, `to`, `in`, `on`, `at`, `by`, `for`), and capitalize even
those when one is the title's first or last word: "How **to** Think **About** AI Agents".

Everything else takes sentence case: subtitles, descriptions, quotes, notes, bullet items,
labels. Acronyms keep their own casing (`AI`, `LLM`, `AR & VR`). Write it that way in the
source, as no stylesheet can apply it.
