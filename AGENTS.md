# AGENTS.md

The hard rules for working with this core and the projects built on it, plus the constraints
that are easy to violate. Paths are written from a project root, where this repo is checked out
as `core/`. If the working directory has no `core/` folder, you are working on the core alone:
drop the `core/` prefix; the project paths then exist only under `example/`. The fuller
editing, running, and presenting workflow is in `core/README.md`. `core/GLOSSARY.md` defines
the words used here: read it before writing docs, comments, or plans, and use its terms.

## Rules

1. Don't assume. Don't hide confusion. Surface tradeoffs.
2. Minimum code that solves the problem. Nothing speculative.
3. Touch only what you must. Clean up only your own mess.
4. Optimize for the long run: reshape to fit each new need; never bolt on shims or exceptions.
5. Comments say what the code does, nothing else. Five lines max, fewer is better.
6. Compose from existing shared pieces. Anything new is ask-first: plan, agree, then build.
7. Read the guide that governs the files you are about to touch, before touching them.
8. Only inspect a page visually when asked to do so, or while drawing a figure (its source art
   and its own frames), with `core/docs/guides/page-check.md`.
9. Always work in the current checkout, only create a git worktree if asked to do so. Other
   sessions may share it: never revert or overwrite changes you did not make, and ask before
   editing a file someone else is changing.
10. Stay inside the repo. Never search, read, or write outside the working directory; scratch
    files go in `tmp/<task>/` at its root, a new folder per task named unlike any already
    there, since sessions share `tmp/`. It is not in git: delete your task's folder when the
    task is done, and keep anything meant to last outside it.
11. The shell starts in the working directory: never `cd` into it, use paths relative to it.

## Human-first architecture

1. Optimize for a human reader unfamiliar with the implementation. Minimize the context they
   must hold in their head.

2. Optimize for locality of understanding. Code read together should usually live together. A
   cohesive larger module is preferable to many tiny modules that must be mentally reassembled.

3. Every abstraction must remove more cognitive load than it introduces. Avoid one-use
   interfaces, factories, wrappers, helpers and extension points.

4. Organize primarily around domain concepts and execution flows, not technical categories or
   design patterns. Preserve a top-down reading path where practical.

5. Before finishing, trace the primary workflow as a human debugger would. Remove unnecessary
   files, hops, indirection and concepts. The goal is not minimum LOC; it is minimum complexity
   required to understand the system.

## Working In This Repo

**Ask first (rule 6).** Anything other projects might use — the core's kits, theme, tools, and
docs — needs a concise plan and the user's agreement before it changes. So does a new deck,
figure, layout, block, widget, app, icon, or colour. `core/example/` is the exception:
change it freely. Compose from what already exists unless the user agrees to a new piece. Plan
a new look for a shared piece as an option beside the current one, unless asked to replace it.

**Which guide (rule 7).** These are instructions for the work, not background reading. Read the
guide named before the work; it names its reference files, and you open one only when the task
needs it. Why the core is built as it is, where that is not obvious, is in `core/docs/adr/`.

| Guide | Governs | Read it before |
|---|---|---|
| `core/docs/guides/slides.md` | `decks/`, `visuals/apps/`, the project's `index.html` | making a deck, adding or changing slides, writing slide copy, placing an existing figure on a slide, making an app |
| `core/docs/guides/figures.md` | `figures/`, with every diagram and chart in them | making or changing a figure, diagram or chart |
| `core/docs/guides/change-the-core.md` | `core/deck-kit/`, `core/drawing-kit/`, `core/figure-kit/`, `core/theme/`, `core/landing/`, `visuals/brand.css`, the core's docs | changing a layout, block, widget, icon, theme token or brand colour, any of the kits, or any of the docs |
| `core/docs/guides/style.md` | the house style: what a slide or drawing says, wording, colour and form | writing slide copy, or designing or editing a figure or diagram |
| `core/docs/guides/illustrations.md` | `visuals/image-prompt.md`, `visuals/assets/generated/` | writing an image-generation prompt; only the SCENE block is written fresh |
| `core/docs/guides/new-project.md` | a project's root files and folders | starting a project, or moving a deck, figure or asset between projects |
| `core/docs/guides/page-check.md` | headless screenshots and figure exports | looking at a page or exporting a figure, only when the user asks |

Placing an existing figure onto a slide is slide work. Anything structural is a diagram, never
a generated illustration. Work that spans two rows means reading both.

`core/skills/session-log/SKILL.md` is the one skill, and an experiment: a hook loads it at
session start, and it has you name each turn's task.

**The core is a subtree.** In a project, `core/` is ordinary committed files, one project's
copy of the core. An agreed core change goes in commits that touch only `core/`, and reaches
the core repo with `git subtree push`. Updating the core and changing it from a project are in
`core/README.md`, under *Keeping a project in sync with the core*.

## Conventions & Constraints

- **`file://` must keep working.** Use classic `<script>` tags (modern syntax is fine; only
  modules are out), no `fetch`, and keep every deck and figure document exactly **two levels
  deep** (`decks/<name>/index.html`, `figures/<name>/index.html`) so shared paths stay
  `../../core/...`. The core's own `example/` is the one exception: laid out like a project one
  level deeper, it links `../../../`.
- **Presentations must work offline.** Everything a deck needs to run is local: Reveal is in
  `core/deck-kit/reveal/`, and fonts are system fonts. Remote media is allowed, and any picture
  or clip that fails to load shows a stand-in. Never link a script or stylesheet from a CDN.
- **`SLIDES:START` / `SLIDES:END` markers** in a deck's `index.html` are load-bearing: the
  inline editor rewrites the array between them. Never remove or reword them, and keep anything
  the editor must not touch outside them. The block is strict JSON in the format
  `JSON.stringify(slides, null, 2)` writes, with no comments, so a save changes only the edited
  lines.
- **Points are the unit.** The Reveal canvas is `960×540` — a PowerPoint 16:9 page — so one
  canvas unit = 1 pt. The type scale and spacing tokens hold point values, written in `px`
  because CSS px == our point; never use `pt`/`cm`/`mm` keywords in CSS (they drift 96-vs-72).
  Diagram geometry is authored in the same point unit, and `Units.cm()/mm()/pt()` convert
  physical sizes for print figures (`cm(8)` → 226.77 pt).
- **Non-scaled surfaces use screen px.** Reveal scales the slide canvas up to the viewport, so
  the point tokens render at their intended size *only inside a deck*. Surfaces that render the
  theme outside that transform — the landing page (`index.html`), the toolbars in `chrome.css`,
  and the figure page in `figure.css` — must size with literal screen px, not the point-valued
  type/spacing tokens, or they come out half-size. Colours and other non-size tokens are still
  shared.
- **Markdown wraps at 95 columns.** Rewrap only the paragraphs you change. Table rows, code
  blocks, HTML, and a line holding one long code span or URL may run over.

## Architecture

The core is grouped by what is inside. Each folder's API is in the docs that govern it (table
above) and in its files' doc headers; this section holds only what crosses folders.

| Folder | Globals | Holds |
|---|---|---|
| `theme/` | `Config` | `theme.css`, loaded by every page: the source of truth for tokens. `config.js` (figure font and type scale, the same in every project) and `chrome.css` (the one toolbar look), loaded by deck and figure pages only |
| `drawing-kit/` | `Units`, `Icons`, `Diagram`, `Charts` | Diagrams, charts, and icons, for decks and figures. `diagram` and `charts` carry colour fallbacks used only when no theme is loaded |
| `math/` | `Tex`, `MathJax` | LaTeX to vector SVG; `math.js` loads before `tex-svg.js` |
| `deck-kit/` | `Deck`, `Templates`, `PressOrder`, `FigureImport`, `AppBlock`, `ImageBlock`, `Reveal` | Decks: `load.js`, the one tag that loads the core into a deck page; rendering, templates, blocks, what each press shows (`press-order.js`), running a project's apps (`app.js`), `widgets/` (core only), the editor, PDF export |
| `figure-kit/` | `Figure` | Composes figures, for figure pages and for the deck's `figure` block; export and the figure page |
| `landing/` | — | The project's index page; not loaded by decks or figures |
| `tools/`, `skills/`, `docs/` | — | Never loaded by a page |
| `example/` | — | The core's own project. Its decks are where a core change is looked at. `decks/showcase/` is kept small: it shows only what the other example decks don't use, with no figure of theirs |

`deck-kit/reveal/` (reveal.js 5.1.0) and `math/tex-svg.js` (MathJax 3.2.2) are vendored as
published: never edit them; upgrade by replacing the files and their `LICENSE`.

**Project** — beside `core/`, organized by kind, because its content belongs to the project
rather than to one deck:

- `visuals/brand.css` — the `--color-*` palette and semantic colour (optionally font)
  overrides, loaded right after `theme.css`. Raw `--color-*` never leave it; it overrides
  nothing structural.
- `visuals/vendor-icons.js` — third-party marks, never recoloured; project-only, so the core
  ships no trademarks.
- `visuals/apps/` — live, interactive pieces. Not widgets: widgets are core only.
- `visuals/assets/`, `visuals/image-prompt.md` — media, chart source data in `data/` (a chart
  copies its values into `SLIDES`, since there is no `fetch`), and the fixed blocks of
  illustration prompts.
- `decks/<name>/index.html` — only the `load.js` tag, the tags of its figures and apps, the
  `SLIDES` array and one `Deck.mount({...})` call.
- `figures/<name>/` — one figure module, its CSS, and a thin `index.html`. A figure module is
  the only way to make a drawing a deck or another figure reuses.
- `.claude/` — copied from `core/.claude/` and `core/example/.claude/`; agents cannot edit it.

**Mechanics not visible from the paths:**

- **Heading sizes are per surface**, not global: landing page → `core/landing/landing.css`,
  deck → `.reveal h1…p` in `deck.css`, figure → `.figure-chrome h1`. To resize a tag's slide
  text, edit `core/deck-kit/deck.css`; a component deviating from it says so in its own CSS.
- **Text never resizes on its own.** `theme.css` sets `--diagram-scale: 1.5` and `deck.css`
  applies it to both kinds of import — a placed drawing (`.diagram`, `.chart`) and a whole
  imported figure (`.figure`) — as intrinsic size × scale capped at 100% of the container:
  *1.5, or the largest that fits*. An 8pt figure label reads 12pt on a slide, provided the
  figure is authored no wider than its column ÷ 1.5 and no taller than `maxHeight` ÷ 1.5, or
  the scale drops (see `core/docs/guides/figures.md`). Figure pages don't link `deck.css`, so
  they keep their authored cm size. Text added *around* an import belongs to the slide or
  figure and takes that surface's type scale.
- **Dev-server only:** the server's injected script sets `window.DEV_SERVER`, and only code
  that checks it may `fetch`. The deck editor's **Done** sends the page back with a `PUT`,
  which overwrites that existing `.html` file with no prompts; figure export fetches image
  bytes. Without the server, **Edit** and a figure with images' exports show disabled, with a
  note on hover.

## Running It

There is no build step. The checker reads the files, then opens every page headlessly; run it
on what you changed. It is not a visual inspection, so rule 8 does not limit it.

| Task | Command |
|---|---|
| Live-reload dev server (port 8099), from the project root; the core's example is at `/core/example/` | `bun run core/tools/serve.js` |
| Dev server for the core alone, from the core folder; `/` redirects to `/example/` | `bun run tools/serve.js` |
| Regenerate icon bounding boxes | `bun run core/tools/icon-metrics.js` |
| Ink coverage for optically sized marks | `bun run core/tools/mark-coverage.js <file\|folder>...` |
| Heat map of the files each task type reads, from `sessions/` to `sessions/heatmap.html` | `bun run core/tools/session-heatmap.js` |
| Check every deck and figure, or only the folders named | `bun run core/tools/check.js [decks/<name>] [figures/<name>]` |
| Test which press shows what, after changing `press-order.js` | `bun test core/deck-kit` |

Opening any deck's or figure's `index.html` directly also works; you lose auto-refresh,
editing, and exporting figures with images (see **Dev-server only**). Without a project, open
`example/index.html` in the core.

**Gotcha:** the on-slide editor autosaves a draft to `localStorage` under
`deck-draft:<storageKey>:v1`. While it exists, the deck shows the draft's slides, not the
file's. A hand-edit to `SLIDES` discards the draft on the next load, so finish an on-slide edit
with **Done** before editing the file.
