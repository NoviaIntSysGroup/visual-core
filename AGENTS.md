# AGENTS.md

Rules for every session in this core and the projects built on it. Paths start at a project
root, where this repo is `core/`. Working on the core alone, run commands from the repo root
without `core/`, as in `tools/check.js example/decks/<name>`. `core/README.md` has the rest.

## Rules

1. Say what you are unsure of, and the tradeoffs. Never guess silently.
2. Write the least code that solves the problem. Add nothing speculative.
3. Change only what the task needs. Clean up only your own changes.
4. When a need does not fit, reshape the code to fit it. Never add shims or special cases.
5. Comment only file headers, prescribed section markers, and outside facts behind odd code.
6. Build from the shared pieces that exist; ask first before anything new (see *Ask First*).
7. Read every guide *Which Guide* names for your files before searching or editing them.
8. Look at a page only while drawing a figure or when asked, as a request to judge how it looks
   does, following `page-check.md`.
9. Work in this checkout, with no worktree unless asked. Other sessions may be editing it:
   reread a file just before changing it, and leave their changes alone.
10. Stay in the repo; put scratch files in a new `tmp/<task>/`, not `$TMPDIR` or a scratchpad,
    and delete it when done.
11. Write short and direct: say what to do, or what to avoid when the constraint is a ban.
12. Use the terms in `core/GLOSSARY.md`.
13. Wrap Markdown at 95 columns, and rewrap only the paragraphs you change.

## Design For The Reader

Write for a reader new to the code, and keep what they must hold in mind small.

- Keep code that is read together in one place. One cohesive module beats many small ones.
- Add an abstraction only when it removes more load than it adds. No one-use interfaces,
  factories, wrappers or helpers.
- Organize by domain concept and execution flow, top-down; not by technical category.
- Before finishing, trace the main workflow as a debugger would. Remove files, hops and
  concepts it does not need.

## Ask First

Before changing anything other projects use (the kits, theme, tools and docs), or adding a
deck, figure, layout, block, widget, app, icon or colour: give a short plan and wait for
agreement. Change `core/example/`, new figures and decks included, freely. Offer a new look
for a shared piece beside the current one, unless told to replace it.

## Which Guide

Read every guide in the row before the work. Open a reference file they name only when the task
needs it. Why the core is built as it is: `core/docs/adr/`.

| Guide | Governs | Read it before |
|---|---|---|
| `core/docs/guides/slides.md` and `core/docs/guides/style.md` | `decks/`, `visuals/apps/`, the project's `index.html` | making a deck, adding or changing slides, writing slide copy, placing a figure on a slide, making an app |
| `core/docs/guides/figures.md` and `core/docs/guides/style.md` | `figures/`, with every diagram and chart in them | making or changing a figure, diagram or chart |
| `core/docs/guides/change-the-core.md` | `core/deck-kit/`, `core/drawing-kit/`, `core/figure-kit/`, `core/theme/`, `core/landing/`, `visuals/brand.css`, the core's docs | changing a layout, block, widget, icon, theme token or brand colour, any kit, or any doc |
| `core/docs/guides/illustrations.md` | `visuals/image-prompt.md`, `visuals/assets/generated/` | writing an image prompt; write only the SCENE block fresh |
| `core/docs/guides/new-project.md` | a project's root files and folders | starting a project, or moving a deck, figure or asset between projects |
| `core/docs/guides/page-check.md` | headless screenshots and figure exports | looking at a page or exporting a figure, only when asked |

Work that spans two rows reads the guides of both. Draw anything structural as a diagram, never
as a generated illustration.

When a `Task:` line is asked for, its type is the file name of the guide that governs the work
(`figures`, `slides`, …), or `other`, and its tags are terms from `core/GLOSSARY.md`.

## Never Break

- **`file://`.** Use classic `<script>` tags, never modules. Never `fetch`, except in code that
  checks `window.DEV_SERVER`.
- **Paths.** Keep every deck and figure page two levels deep (`decks/<name>/index.html`,
  `figures/<name>/index.html`), so shared paths are `../../core/...`. Only `core/example/`,
  one level deeper, links `../../../`.
- **Offline decks.** Keep every script, stylesheet and font local; never load one from a CDN.
  Remote pictures and clips are fine: they show a stand-in when they fail.
- **Points.** The slide canvas is 960 × 540, one unit per point, written as `px` in CSS. Never
  use `pt`, `cm` or `mm` in CSS; `Units.cm()`, `mm()` and `pt()` convert in JavaScript.
- **Vendored files.** Never edit `core/deck-kit/reveal/` (reveal.js 5.1.0) or
  `core/math/tex-svg.js` (MathJax 3.2.2). Upgrade by replacing the files and their `LICENSE`.
- **The core subtree.** Put an agreed core change in commits that touch only `core/`. Syncing
  with the core repo is in `core/README.md`.

## Where Things Are

A folder's API is in the reference files its guide names; a file's header says what it is.

| Folder | Globals | Holds |
|---|---|---|
| `theme/` | `Config` | `theme.css`, the tokens every page loads; `config.js`, the figure font and type scale; `chrome.css`, the toolbar look |
| `drawing-kit/` | `Units`, `Icons`, `Diagram`, `Charts` | diagrams, charts and icons, for decks and figures |
| `math/` | `Tex`, `MathJax` | LaTeX to vector SVG |
| `deck-kit/` | `Deck`, `Templates`, `PressOrder`, `FigureImport`, `AppBlock`, `ImageBlock`, `Reveal` | decks: `load.js` is the one tag a deck page needs; templates, blocks, presses, apps, widgets, the editor, PDF export |
| `figure-kit/` | `Figure` | composes figures, for figure pages and the deck's `figure` block |
| `landing/` | — | the project's index page |
| `tools/`, `docs/` | — | never loaded by a page |
| `example/` | — | the core's own project, where a core change is looked at. Keep `decks/showcase/` small: only what the other example decks don't use |

A project holds, beside `core/`:

- `visuals/brand.css`: the `--color-*` palette and colour overrides. Use raw `--color-*`
  only here.
- `visuals/vendor-icons.js`: third-party marks, never recoloured.
- `visuals/apps/`: a project's live, interactive pieces. Widgets are core only.
- `visuals/assets/`: media, and chart data in `data/`, copied into `SLIDES` by hand.
- `decks/<name>/index.html`: the `load.js` tag, its figures' and apps' tags, `SLIDES` and one
  `Deck.mount({...})`.
- `figures/<name>/`: one figure module, its CSS and a thin `index.html`. Reuse a drawing only
  through a figure module.

## Running It

No build step. Run the checker on what you changed; it does not count as looking at a page.

| Task | Command |
|---|---|
| Dev server on port 8099, from the project root; the core's example is at `/core/example/` | `bun run core/tools/serve.js` |
| Check every deck and figure, or the folders named | `bun run core/tools/check.js [decks/<name>] [figures/<name>]` |
| Picture a slide, a figure's frames or a page, when rule 8 allows | `bun run core/tools/shot.js <folder> --to tmp/<task> [--slide n,n] [--at s,s] [--frames a,b]` |
| Test which press shows what, after changing `press-order.js` | `bun test core/deck-kit` |
| Regenerate icon bounding boxes | `bun run core/tools/icon-metrics.js` |
| Ink coverage for optically sized marks | `bun run core/tools/mark-coverage.js <file\|folder>...` |
| Turn an SVG of real art into path data for a figure | `bun run core/tools/svg-art.js <file.svg>` |
| Report on the working-notes plugin's session logs, `.sessions/logs/` to `.sessions/report.html`; build the logs first, with the plugin's `session-review` skill | `bun run core/tools/session-report.js` |

Opening a page's `index.html` directly also works, without live reload, editing, or exporting
figures that hold images.
