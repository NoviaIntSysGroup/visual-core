# Check A Page Headlessly

How to screenshot a deck, figure or landing page, or take a figure's SVG export, without
opening a browser window. Rule 8 in `core/AGENTS.md` says when; otherwise the user checks in
their own browser. To find errors and slides that do not fit, run
`bun run core/tools/check.js`, which needs no asking.

For a slide, a figure's frames or a page as it opens, run `core/tools/shot.js` from the
project root. It starts its own server, waits for the page, prints the picture's path and the
page's errors, and writes to the folder `--to` names: your task's own, as other sessions take
pictures too.

```bash
bun run core/tools/shot.js <folder or page.html> --to tmp/<task>
bun run core/tools/shot.js decks/<name> --to tmp/<task> --slide 3,4,5         # every step shown, one picture each
bun run core/tools/shot.js decks/<name> --to tmp/<task> --slide 4 --press 2   # after 2 presses
bun run core/tools/shot.js decks/<name> --to tmp/<task> --slide 1 --at 3,13   # a moving app after 3 and 13 s
bun run core/tools/shot.js figures/<name> --to tmp/<task> --frames 0,2.4,-1   # one picture; -1 is the last
```

`--slide` also takes a figure's module name or words from a headline. `--frames` takes seconds
for a played figure and presses for a stepped one; add `--part <name>` for one part of a figure
with parts. `--zoom <n>` enlarges, and `--wait <s>` lets a long animation on a slide finish.

Write a script of your own only to measure, click through an app or export SVG; the rest of
this guide is for that. The browser is Bun's `Bun.WebView`, driving Chromium:
`BUN_CHROME_PATH`, or the one under `/opt/ms-playwright`. If it is missing, ask the user to
install it (*Requirements* in `core/README.md`).

- Each sandboxed command has its own network: the user's server on 8099, or one left running in
  the background, is out of reach. Start a server on port 8100 in the same command that loads
  the pages, and stop it before the command ends.
- Pass `--no-sandbox`: Chromium's own sandbox cannot start inside the agent's.
- `evaluate()` takes one expression, not statements; wrap several in an async arrow function.
- A figure's SVG export is
  `await view.evaluate("Figure.svgText(document.querySelector('.figure-stage svg'))")`; write
  the string to a file. There is no headless PNG export: screenshot the page, or, for
  transparent edges, draw that SVG onto a canvas in the page and return `canvas.toDataURL()`.
- One slide: only the current slide is laid out, so others measure 0. Go to it with
  `Reveal.slide(h, v, 99)` (every step shown), `until` `Reveal.getIndices().h` is `h`, and wait
  about 1.5 s for figures to settle. The first screenshot can still show the previous slide:
  take one, wait 200 ms, and keep the second. To measure, `getBoundingClientRect()` ÷
  `Reveal.getScale()` is points. The deck's own fit report is `#slide-overflow-status`'s
  `title`, absent while every slide fits.
- Presses: outside fullscreen the deck turns Reveal's fragments off, so every step shows. To
  step through them, `Reveal.configure({ fragments: true })` first. A press shows the
  `.fragment` elements that share the next `data-fragment-index`, which Reveal sets on all.
- Headless Chromium falls back to a wider face than the user's system font, so text wraps
  sooner and a slide can run up to ~40 pt taller there; an overflow that small is a near-fit,
  the user's to judge in their browser.

```js
// bun tmp/<task>/check.js /decks/<name>/   (run from the project root)
const chrome = process.env.BUN_CHROME_PATH || [...new Bun.Glob("chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell")
  .scanSync({ cwd: "/opt/ms-playwright", absolute: true })][0];
const until = async (ok) => { for (let i = 0; i < 50 && !(await ok().catch(() => false)); i++) await Bun.sleep(200); };
const server = Bun.spawn(["bun", "run", "core/tools/serve.js"], { env: { ...process.env, PORT: "8100" } });
await until(() => fetch("http://localhost:8100/").then((r) => r.ok));
const view = new Bun.WebView({ width: 1440, height: 900,
  backend: { type: "chrome", path: chrome, argv: ["--no-sandbox"] } });
await view.navigate("http://localhost:8100" + process.argv[2]);
await until(() => view.evaluate("document.readyState === 'complete'"));
await Bun.sleep(1500);   // let figures, MathJax, and apps render
await Bun.write("tmp/<task>/shot.png", await view.screenshot());
await view.close(); server.kill();
```

Working on the core alone, run the script from the core folder with `tools/serve.js`; pages are
then under `/example/`.
