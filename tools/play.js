// Play the figures of a deck as a presenter does, and count the frames they skip (Bun), from a
// project root, or from the core root for the example:
//   bun run core/tools/play.js decks/<name>                every slide with a played figure
//   bun run core/tools/play.js decks/<name> MyFigure ...   only the slides with these figures
// Prints, for each press that plays: the figure, the frames it has, how many were skipped, and
// how long its script took to draw one. Many skipped at a short draw time means that painting is slow.
// Headless Chromium paints without a graphics card and its speed varies from run to run: compare
// figures, or two versions of one, and never read the counts as the user's own.
import { existsSync } from "node:fs";
import { join, normalize } from "node:path";

const fail = (text) => { console.log(text); process.exit(1); };
const [folder, ...only] = process.argv.slice(2);
if (!folder || !existsSync(join(folder, "index.html"))) fail("usage: play.js decks/<name> [MyFigure ...]");
const chrome = process.env.BUN_CHROME_PATH || [...new Bun.Glob("chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell")
  .scanSync({ cwd: "/opt/ms-playwright", absolute: true })][0];
if (!chrome) fail("Chromium is missing (see Requirements in the core's README).");

const server = Bun.serve({
  port: 0,
  hostname: "localhost",
  async fetch(request) {
    const file = Bun.file(decodeURIComponent(new URL(request.url).pathname).slice(1));
    return (await file.exists()) ? new Response(file) : new Response("Not found", { status: 404 });
  },
});
const view = new Bun.WebView({ width: 1920, height: 1080,
  backend: { type: "chrome", path: chrome, argv: ["--no-sandbox"] } });

async function until(what, expression, seconds) {
  for (const end = Date.now() + seconds * 1000; Date.now() < end; await Bun.sleep(100)) {
    if (await view.evaluate(expression).catch(() => false)) return;
  }
  throw new Error(what);
}

// Counts what Figure.play shows, from the frame a run starts on to the one it ends on.
const RECORD = `(() => {
  const play = Figure.play;
  window.RUNS = [];
  Figure.play = (ms, at, target, show, slow) => {
    const run = { from: at(), shown: 0, busy: 0 };
    run.walk = play(ms, at, target, (step) => {
      const start = performance.now();
      show(step);
      run.busy += performance.now() - start;
      run.shown++;
      run.to = step;
    }, slow);
    RUNS.push(run);
    return run.walk;
  };
  Reveal.configure({ transition: 'none', fragments: true });
})()`;
const REPORT = `RUNS.splice(0).filter((run) => run.shown).map((run) => ({
  figure: [...document.querySelectorAll('.figure-import')].find((stage) => stage.walk === run.walk)?.dataset.module,
  frames: run.to - run.from, skipped: run.to - run.from - run.shown, draw: run.busy / run.shown }))`;

let failed = false;
try {
  await view.navigate(`http://localhost:${server.port}/${normalize(join(folder, "index.html"))}`);
  await until("the deck did not start", "!!window.Reveal && Reveal.isReady()", 15);
  await view.evaluate(RECORD);
  const slides = await view.evaluate(`Reveal.getSlides().map((el) => [...el.querySelectorAll('[data-module]')]
    .map((stage) => stage.dataset.module).filter((name) => window[name]?.autoplay > 0))`);
  const missing = only.filter((name) => !slides.flat().includes(name));
  if (missing.length) throw new Error(`no played figure ${missing.join(", ")} in this deck`);
  for (const [i, figures] of slides.entries()) {
    if (!figures.length || (only.length && !figures.some((name) => only.includes(name)))) continue;
    console.log(`slide ${i + 1}`);
    await view.evaluate(`(() => {
      const at = Reveal.getIndices(Reveal.getSlides()[${i}]);
      Reveal.slide(at.h, at.v, -1);
    })()`);
    await Bun.sleep(1000);
    for (let press = 1; await view.evaluate("Reveal.availableFragments().next"); press++) {
      await view.evaluate("RUNS.length = 0, Reveal.nextFragment()");
      await Bun.sleep(100);
      await until(`slide ${i + 1} still plays 60 s after press ${press}`, "RUNS.every((run) => !run.walk.on)", 60);
      for (const run of await view.evaluate(REPORT)) {
        console.log(`  press ${press}  ${run.figure}: ${run.skipped} of ${run.frames} frames skipped, ${run.draw.toFixed(1)} ms to draw one`);
      }
    }
  }
} catch (error) {
  console.log("FAILED: " + error.message);
  failed = true;
}
await view.close();
server.stop();
process.exit(failed ? 1 : 0);
