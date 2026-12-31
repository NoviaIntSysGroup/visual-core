// Save a PNG of a page in headless Chromium (Bun), from a project root, or from the core root
// for the example:
//   bun run core/tools/shot.js <folder or page.html> --to tmp/<task>   the page as it opens
// For a deck or a figure, add:
//   --slide 4             every step shown; 3,4,5 takes one picture each, shot at once
//   --slide 4 --press 2   as it looks after 2 presses
//   --slide 4 --at 3,13   the app that moves on it, after 3 and 13 seconds, one picture each
//   --slide MyFigure      the slide with that figure, or with those words in its headline
//   --frames 0,2.4,-1     stacked in one picture: seconds if the figure plays, else presses;
//                         -1 is the last
//   --part <name>         one part of a figure with parts, as the page's ?part=<name> shows it;
//                         with --frames, drawn alone
// --zoom <n> enlarges (slides 1.5, frames 3), --wait <s> lets a page settle longer (1.5).
// Writes to the --to folder, prints the picture's path and the page's errors.
import { existsSync, statSync } from "node:fs";
import { join, normalize } from "node:path";

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : null);
const slide = option("--slide"), press = option("--press"), frames = option("--frames");
const at = option("--at")?.split(",").map(Number);
const part = option("--part"), to = option("--to"), asked = option("--zoom");
const zoom = Number(asked ?? (frames ? 3 : 1.5));
const settle = Number(option("--wait") ?? 1.5) * 1000;
const fail = (text) => { console.log(text); process.exit(1); };
if (!existsSync("core/deck-kit") && !existsSync("deck-kit")) {
  fail("FAILED: run this from a project root, or the core root with paths like example/decks/<name>");
}

let page = normalize(args[0] || ".");
if (existsSync(page) && statSync(page).isDirectory()) page = join(page, "index.html");
if (!to || !args[0] || args.length > 1 || !existsSync(page) || (at && (!slide || at.some(isNaN)))) {
  fail("usage: shot.js <folder or page.html> --to tmp/<task> [--slide n,name [--press n] [--at s,s] | --part name | --frames a,b,c [--part name]] [--zoom n] [--wait s]");
}

// A list of slides is one run of this script each, 8 at a time, as a run mostly waits.
if (slide?.includes(",")) {
  const argv = process.argv.slice(2), at = argv.indexOf("--slide") + 1;
  const list = slide.split(",").filter(Boolean);
  let failed = false;
  for (let i = 0; i < list.length; i += 8) {
    const runs = list.slice(i, i + 8).map((n) =>
      Bun.spawn([process.execPath, import.meta.path, ...argv.with(at, n)], { stderr: "inherit" }));
    for (const run of runs) {
      process.stdout.write(await new Response(run.stdout).text());
      if (await run.exited) failed = true;
    }
  }
  process.exit(failed ? 1 : 0);
}

const mounted = (await Bun.file(page).text()).match(/Figure\.mountModule\(\s*window\.(\w+)/)?.[1];
const chrome = process.env.BUN_CHROME_PATH || [...new Bun.Glob("chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell")
  .scanSync({ cwd: "/opt/ms-playwright", absolute: true })][0];
if (!chrome) fail("Chromium is missing (see Requirements in the core's README).");

const COLLECT = `<script>(function () {
  var seen = window.ERRORS = [];
  addEventListener('error', function (e) {
    var el = e.target;
    seen.push(el === window ? e.error && e.error.stack || e.message
      : 'did not load: ' + (el.getAttribute('src') || el.getAttribute('href')));
  }, true);
  addEventListener('unhandledrejection', function (e) { seen.push(String(e.reason && e.reason.stack || e.reason)); });
  ['error', 'warn'].forEach(function (level) {
    var log = console[level];
    console[level] = function () { seen.push([].join.call(arguments, ' ')); log.apply(console, arguments); };
  });
})()</script>`;

// With --at, frames run only when asked, 60 to the second, so an app's time is exact.
const CLOCK = `<script>(function () {
  var queue = new Map(), id = 0, now = performance.now();
  window.requestAnimationFrame = function (f) { queue.set(++id, f); return id; };
  window.cancelAnimationFrame = function (n) { queue.delete(n); };
  window.runFrames = function (count) {
    while (count-- > 0) {
      var due = [...queue.values()];
      queue.clear();
      now += 1000 / 60;
      due.forEach(function (f) { f(now); });
    }
  };
})()</script>`;

const server = Bun.serve({
  port: 0,
  hostname: "localhost",
  async fetch(request) {
    let path = decodeURIComponent(new URL(request.url).pathname).slice(1);
    if (path.endsWith("/")) path += "index.html";
    const file = Bun.file(path);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });
    if (!path.endsWith(".html")) return new Response(file);
    // A figure's SVG holds its images only when it can fetch them, as on the dev server.
    const images = frames ? "<script>window.DEV_SERVER = true</script>" : "";
    return new Response((await file.text()).replace(/<head[^>]*>/i, (head) => head + COLLECT + (at ? CLOCK : "") + images),
      { headers: { "content-type": "text/html; charset=utf-8" } });
  },
});

const view = new Bun.WebView({ width: Math.round(960 * zoom), height: Math.round(540 * zoom),
  backend: { type: "chrome", path: chrome, argv: ["--no-sandbox"] } });

async function until(what, expression) {
  for (let tries = 0; tries < 100; tries++) {
    if (await view.evaluate(expression).catch(() => false)) return;
    await Bun.sleep(150);
  }
  throw new Error(what);
}
const loaded = () => view.evaluate(
  "Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.decode().catch(() => {}))]).then(() => true)");

async function screenshot(file) {
  await loaded();
  await Bun.sleep(settle);
  await snap(file);
}

async function snap(file) {
  // The first screenshot can still show the state before the last change.
  await view.screenshot();
  await Bun.sleep(200);
  await Bun.write(file, await view.screenshot());
}

async function shootSlide(file) {
  await until("the deck did not start", "!!window.Reveal && Reveal.isReady()");
  const slides = await view.evaluate(`Reveal.getSlides().map((el) => ({
    modules: [...el.querySelectorAll('[data-module]')].map((stage) => stage.dataset.module),
    headline: (el.querySelector('h1')?.textContent || '').toLowerCase() }))`);
  const found = slides.flatMap(({ modules, headline }, i) =>
    String(i + 1) === slide || modules.includes(slide) || (isNaN(slide) && headline.includes(slide.toLowerCase())) ? [i + 1] : []);
  if (found.length !== 1) {
    throw new Error(found.length ? `"${slide}" is on slides ${found.join(", ")}: give a number`
      : `no slide "${slide}": the deck has slides 1 to ${slides.length}`);
  }
  // Outside fullscreen the deck shows every step; presses need Reveal's fragments on.
  await view.evaluate(`(() => {
    Reveal.configure({ transition: 'none', fragments: ${press != null} });
    const at = Reveal.getIndices(Reveal.getSlides()[${found[0] - 1}]);
    Reveal.slide(at.h, at.v, ${press != null ? Number(press) - 1 : 99});
  })()`);
  if (!at) return screenshot(file);
  if (!(await view.evaluate("!!document.querySelector('section.present .deck-app')"))) throw new Error(`no app on slide ${found[0]}`);
  await loaded();
  await Bun.sleep(settle);
  let shown = 0;
  for (const seconds of at.sort((a, b) => a - b)) {
    const frame = Math.round(seconds * 60);
    await view.evaluate(`runFrames(${frame - shown})`);
    shown = frame;
    await snap(named(seconds));
  }
}

// Painted on a canvas, so any number of frames fits and no screenshot is needed.
async function shootFrames(file) {
  if (!mounted) throw new Error("the page mounts no figure module");
  await until("the figure did not draw", "!!document.querySelector('.figure-stage svg')");
  const module = `window.${mounted}` + (part ? `.parts.find((P) => P.name === ${JSON.stringify(part)})` : "");
  const png = await view.evaluate(`(async () => {
    const M = ${module}, played = M.autoplay > 0, last = (M.steps || 1) - 1;
    const images = [], labels = [];
    for (const asked of ${JSON.stringify(frames.split(",").map(Number))}) {
      const step = asked < 0 ? last : Math.min(last, played ? Math.round(asked * 1000 / M.autoplay) : asked);
      document.body.innerHTML = '';
      await Figure.mountModule(M, { step });
      const img = new Image();
      img.src = URL.createObjectURL(new Blob([Figure.svgText(document.querySelector('.figure-stage svg'))], { type: 'image/svg+xml' }));
      await img.decode();
      images.push(img);
      labels.push(played ? (step * M.autoplay / 1000).toFixed(2) + ' s' : 'press ' + step);
    }
    const zoom = ${zoom}, gap = 24;
    const canvas = document.createElement('canvas'), x = canvas.getContext('2d');
    canvas.width = Math.max(...images.map((i) => i.naturalWidth)) * zoom;
    canvas.height = images.reduce((sum, i) => sum + i.naturalHeight * zoom + gap, 0);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, canvas.width, canvas.height);
    let y = 0;
    images.forEach((img, k) => {
      x.fillStyle = '#888';
      x.font = '16px sans-serif';
      x.fillText(labels[k], 4, y + 17);
      x.drawImage(img, 0, y + gap, img.naturalWidth * zoom, img.naturalHeight * zoom);
      y += img.naturalHeight * zoom + gap;
    });
    return canvas.toDataURL();
  })()`);
  await Bun.write(file, Buffer.from(png.split(",")[1], "base64"));
}

const parts = [page.replace(/\/index\.html$|\.html$/, "").replaceAll("/", "-"),
  slide && `slide${slide.replace(/\W+/g, "-")}`, press != null && `press${press}`, part, frames && "frames"];
const named = (seconds) => join(to, `${[...parts, seconds != null && `at${seconds}`].filter(Boolean).join("-")}.png`);
const file = named();
let failed = false;
try {
  await view.navigate(`http://localhost:${server.port}/${page}${part ? `?part=${encodeURIComponent(part)}` : ""}`);
  await until("the page did not load", "document.readyState === 'complete'");
  if (part) {
    const names = await view.evaluate(`(window.${mounted}?.parts || []).map((P) => P.name)`);
    if (!names.includes(part)) throw new Error(`no part "${part}" here: ${names.join(", ") || "the figure has none"}`);
  }
  // A deck scales itself to the window; any other page is enlarged here.
  if (asked && !slide && !frames) await view.evaluate(`document.documentElement.style.zoom = ${zoom}`);
  await (slide ? shootSlide : frames ? shootFrames : screenshot)(file);
  for (const seconds of at || [null]) console.log(named(seconds));
  for (const line of new Set(await view.evaluate("window.ERRORS"))) console.log("  error: " + line);
} catch (error) {
  console.log("FAILED: " + error.message);
  failed = true;
}
await view.close();
server.stop();
process.exit(failed ? 1 : 0);
