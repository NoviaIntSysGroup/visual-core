# Visual Core

The words used for building slide decks and figures on a shared core. Each has one meaning;
use it in docs, code comments and conversation, not the words under _Avoid_. Names already in
the code, such as `Templates` or `fragments`, stay as they are.

## Language

### The Repos

**Core**:
The shared tooling every **Project** is built with: kits, theme, tools and instructions.
_Avoid_: Framework, library

**Project**:
A repo of **Decks** and **Figures** for one audience, holding its own copy of the **Core**.
_Avoid_: Presentation repo, site

**Kit**:
A part of the **Core** that makes one kind of thing, such as decks, figures, diagrams or
charts.
_Avoid_: Engine, module

### Drawings

**Drawing**:
Anything drawn in code as vector graphics: a **Figure**, a **Diagram** or a **Chart**.
_Avoid_: Graphic, visual

**Figure**:
A **Drawing** with a name and a page of its own, and the only kind that can be reused on
slides and inside other figures.
_Avoid_: Publication figure (for figures in general), reusable drawing

**Slide figure**:
A **Figure** sized and lettered for a **Slot** on a slide.
_Avoid_: Deck figure

**Print figure**:
A **Figure** sized and lettered for an article or report, where its size is its real size on
paper.
_Avoid_: Publication figure, paper figure

**Composite figure**:
A **Figure** that **Nests** other figures.
_Avoid_: Combined figure, side-by-side figure

**Variant**:
One of several **Figures** that share a file, a canvas size and a message.
_Avoid_: Version, type

**Figure module**:
The code that draws one **Figure**, separate from the page that shows it.
_Avoid_: Composition module

**Catalogue line**:
The comment right above a **Figure module**'s export that gives its size, how it moves and
what it shows, so one search lists every figure.
_Avoid_: Header (for this line)

**Figure page**:
The page that shows one **Figure** by itself, for viewing and exporting it.
_Avoid_: Figure document, shell

**Diagram**:
Named boxes and the lines that connect them, drawn inside a **Figure**.
_Avoid_: Graph, flowchart, figure (for the diagram alone)

**Chart**:
A **Drawing** whose marks are positioned by data.
_Avoid_: Graph, plot (for the whole chart)

**Legend**:
The row of keys naming what each series' colour or marker in a **Chart** stands for, drawn by
the chart or, for charts that share one, by a `legend` chart beside them.
_Avoid_: Key, caption

**Illustration**:
A picture made by an image-generation model from a written prompt.
_Avoid_: Image (for generated pictures), drawing

**Icon**:
A small pictogram that takes the theme's colours.
_Avoid_: Symbol, glyph

**Vendor mark**:
Another organization's logo, always shown in its own colours.
_Avoid_: Vendor icon, brand icon

### Putting Drawings Somewhere

**Place**:
To put a **Drawing** on a slide or inside a **Figure**. **Import** and **Nest** are the two
ways to place a figure.
_Avoid_: Embed, insert

**Import**:
To **Place** a **Figure** on a slide, where it is enlarged to suit the room.
_Avoid_: Embed

**Nest**:
To **Place** a **Figure** inside another figure, at its own size unless told otherwise.
_Avoid_: Import (between figures), compose

**Slot**:
The space a placed **Drawing** is given, which decides the size it is made at.
_Avoid_: Area, cell

### Slides

**Deck**:
One presentation: an ordered set of slides.
_Avoid_: Presentation, slideshow

**Slide**:
One screen of a **Deck**, arranged by a **Layout**.
_Avoid_: Page

**Layout**:
The arrangement of a whole slide, chosen by name.
_Avoid_: Template, slide type

**Cover**:
The opening slide of a **Deck**, made with the `hero` **Layout**.
_Avoid_: Hero slide, title slide

**Section divider**:
A contents slide repeated later in a **Deck** with the section about to start highlighted.
_Avoid_: Divider (that is the line between two columns)

**Sources**:
The works a **Deck** cites, grouped by topic on a slide made with the `references` **Layout**,
for the printed deck.
_Avoid_: Bibliography, citations

**Column**:
One of the side-by-side stacks of **Blocks** on a `columns` **Layout**, under its own heading;
the columns appear one per **Press**.
_Avoid_: Panel, pane

**Block**:
One piece of content in a column, such as a title, some text, an image or a **Figure**.
_Avoid_: Element, component

**Group**:
**Blocks** in a column that belong together, and share one **Press** when the slide is stepped.
_Avoid_: Bracketed group, sub-list

**Widget**:
A piece of the **Core** that a **Layout** or a **Block** puts in a fixed spot; an author
switches it on but does not position it.
_Avoid_: Component, app

**App**:
A live piece belonging to a **Project**, which answers the viewer or runs without end. A
**Drawing** that plays the same way every time is a **Played figure** instead.
_Avoid_: Widget, demo, simulation

**Size floor**:
The smallest text size allowed for anything the room is meant to read.
_Avoid_: Minimum font size

### Motion

**Press**:
One advance by the presenter.
_Avoid_: Click, step, fragment

**Press order**:
The order in which a slide's content appears, one **Press** at a time.
_Avoid_: Build, animation order, fragment order

**Turn**:
The time an **App** or a video runs: while its slide is shown and its **Press** is the current
one.
_Avoid_: Active, playing

**Step**:
One of the fixed states a **Figure** can be shown in.
_Avoid_: State, stage, phase

**Stepped figure**:
A **Figure** that moves one **Step** per **Press**.
_Avoid_: Animated figure, interactive figure

**Played figure**:
A **Figure** that runs through its **Frames** by itself after a **Press**, until the next
**Hold** or its end.
_Avoid_: Animation, video

**Frame**:
One **Step** of a **Played figure**, shown for a moment.
_Avoid_: Beat

**Hold**:
A **Frame** where a **Played figure** waits for a **Press**.
_Avoid_: Pause, stop

**Beat**:
The motion that one **Press** plays in a **Played figure**; beat 0 is the state it opens on.
_Avoid_: Step, frame, scene

### Look

**Theme**:
The **Core's** full set of **Tokens**, which gives every **Deck** and **Figure** one look. A
**Brand** replaces its colours and fonts.
_Avoid_: Style, skin

**Token**:
A named value in the theme, called after its role rather than its look, such as the colour of
borders.
_Avoid_: Variable, colour name

**Brand**:
A **Project's** own colours and fonts, which replace the **Core's** neutral ones.
_Avoid_: Theme, skin

**House style**:
The shared judgment of what a good slide or **Drawing** says and how it looks, in every
**Project**.
_Avoid_: Brand, design guide

### The Docs

**Level**:
One step of the path an agent reads down for a task: what is always loaded, a guide, the
reference files it names, a **Catalogue**, an example the guide names, then the code.
_Avoid_: Layer, tier

**Catalogue**:
A listing of what exists, one line per item, read with a single search, such as the
**Catalogue lines** of the figures.
_Avoid_: Index (for this)

### Session Logs

**Exchange**:
One message to an agent and all it does until it stops and replies.
_Avoid_: Turn (an **App**'s run time)

**Task**:
The piece of work one or more **Exchanges** serve, numbered within a session by its goal, typed
by the guide that governs it, and marked with **Tags**.
_Avoid_: Job, request

**Tag**:
A term from this glossary that a **Task** line names, for a part of the **Core** the work is
about.
_Avoid_: Label, topic

**Event**:
One tool call an agent makes, as the session log records it: what it did, to which file, and
how much it loaded.
_Avoid_: Read (for events in general), step
