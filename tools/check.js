// Check the decks and figures of a project (Bun), from its root, or from the core alone for
// the example:
//   bun run core/tools/check.js                      everything
//   bun run core/tools/check.js decks/my-deck ...    only these folders
// First reads the files, then opens every page in headless Chromium, showing each slide and
// each step. Problems make it exit with 1. Notes are for a person to judge: headless text
// can be wider than in the user's browser, so a small overflow may not be real.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const IN_PROJECT = existsSync("core/deck-kit");
const CORE = IN_PROJECT ? "core" : ".";
const PROJECT = IN_PROJECT ? "." : "example";
const FONT_SLACK = 40;   // points a slide can run taller here than in the user's browser
const PAGES_AT_ONCE = 4;

const found = new Map();   // file or page -> its lines
function report(kind, where, text) {
  if (!found.has(where)) found.set(where, []);
  const line = `${kind}: ${text}`;
  if (!found.get(where).includes(line)) found.get(where).push(line);
}
const problem = (where, text) => report("PROBLEM", where, text);
const note = (where, text) => report("note", where, text);

/* ---- what to check ------------------------------------------------------- */
const folders = (kind) => existsSync(join(PROJECT, kind))
  ? readdirSync(join(PROJECT, kind)).map((name) => join(PROJECT, kind, name))
    .filter((dir) => existsSync(join(dir, "index.html")))
  : [];
const asked = process.argv.slice(2).map((path) => normalize(path).replace(/\/(index\.html)?$/, ""));
const wanted = (dir) => !asked.length || asked.includes(dir);
const decks = folders("decks").filter(wanted);
const figures = folders("figures").filter(wanted);
for (const path of asked) {
  if (![...decks, ...figures].includes(path)) problem(path, "no deck or figure page here");
}

/* ---- the files ----------------------------------------------------------- */
const filesIn = (dir, pattern) => existsSync(dir)
  ? [...new Bun.Glob(pattern).scanSync({ cwd: dir })].map((name) => join(dir, name)) : [];

function checkParses(file) {
  try { new Bun.Transpiler({ loader: "js" }).transformSync(readFileSync(file, "utf8")); }
  catch (error) { problem(file, "does not parse: " + (error.errors?.[0] ?? error).message); }
}

// A figure's colours are theme tokens; a `#` after `url(` or a quoted href is an id.
function checkColours(file) {
  const text = readFileSync(file, "utf8").replace(/\/\*[^]*?\*\/|^\s*\/\/.*$/gm, (c) => c.replace(/[^\n]/g, " "));
  for (const m of text.matchAll(/(?<!url\(|href=["'])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:oklch|rgba?|hsla?)\(/gi)) {
    problem(file, `line ${text.slice(0, m.index).split("\n").length}: colour ${m[0]} is not a theme token`);
  }
}

function checkLinks(page) {
  const html = readFileSync(page, "utf8").replace(/<!--[^]*?-->/g, "").replace(/<script>[^]*?<\/script>/g, "");
  for (const [, link] of html.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(link)) continue;
    if (!existsSync(join(dirname(page), link.replace(/[?#].*/, "")))) problem(page, "links a missing file: " + link);
  }
}

// SLIDES must be exactly what the editor writes, so that a save changes only the edited lines.
function checkSlides(page) {
  const block = readFileSync(page, "utf8").match(/\/\* === SLIDES:START[^\n]*\nconst SLIDES = ([^]*?);\n\/\* === SLIDES:END === \*\//);
  if (!block) return problem(page, "no SLIDES array between the SLIDES:START and SLIDES:END markers");
  let slides;
  try { slides = JSON.parse(block[1]); }
  catch (error) { return problem(page, "SLIDES is not strict JSON: " + error.message); }
  if (JSON.stringify(slides, null, 2) !== block[1]) {
    problem(page, "SLIDES is not in the format JSON.stringify(slides, null, 2) writes");
  }
}

const landing = join(PROJECT, "index.html");
const landingHtml = existsSync(landing) ? readFileSync(landing, "utf8") : "";
if (!asked.length) {
  checkLinks(landing);
  for (const kit of ["theme", "math", "drawing-kit", "figure-kit", "deck-kit", "landing"]) {
    filesIn(join(CORE, kit), "**/*.js").filter((f) => !/reveal\/|tex-svg/.test(f)).forEach(checkParses);
  }
  filesIn(join(PROJECT, "visuals"), "*.js").forEach(checkParses);
  filesIn(join(PROJECT, "visuals/apps"), "*.js").forEach(checkParses);
}
for (const dir of [...decks, ...figures]) {
  const page = join(dir, "index.html");
  checkLinks(page);
  if (decks.includes(dir)) checkSlides(page);
  filesIn(dir, "*.js").forEach(checkParses);
  if (figures.includes(dir)) filesIn(dir, "*.{js,css}").forEach(checkColours);
  if (!landingHtml.includes(`href="${dir.split("/").slice(-2).join("/")}/`)) {
    problem(page, "has no card on the landing page");
  }
}

/* ---- the pages ------------------------------------------------------------ */
// Runs first in every page, and collects what goes wrong from then on.
const COLLECT = `<script>(function () {
  var seen = window.CHECK = { problems: [], notes: [] };
  addEventListener('error', function (e) {
    var el = e.target;
    if (el === window) return seen.problems.push(e.message);
    var what = el.getAttribute('src') || el.getAttribute('href');
    (/^(SCRIPT|LINK)$/.test(el.tagName) ? seen.problems : seen.notes).push('did not load: ' + what);
  }, true);
  addEventListener('unhandledrejection', function (e) { seen.problems.push(String(e.reason && e.reason.message || e.reason)); });
  ['error', 'warn'].forEach(function (level) {
    var log = console[level];
    console[level] = function () { seen.problems.push([].join.call(arguments, ' ')); log.apply(console, arguments); };
  });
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
    return new Response((await file.text()).replace(/<head[^>]*>/i, (head) => head + COLLECT),
      { headers: { "content-type": "text/html; charset=utf-8" } });
  },
});

async function until(ready) {
  for (let tries = 0; tries < 100; tries++) {
    if (await ready().catch(() => false)) return true;
    await Bun.sleep(150);
  }
  return false;
}

// Shows each slide long enough for the deck's own fit check, which runs a second after it opens.
async function walkDeck(view, page) {
  if (!(await until(() => view.evaluate("Reveal.isReady()")))) return problem(page, "the deck did not start");
  const slides = await view.evaluate("Reveal.getSlides().length");
  for (let i = 0; i < slides; i++) {
    await view.evaluate(`(() => { const at = Reveal.getIndices(Reveal.getSlides()[${i}]); Reveal.slide(at.h, at.v); })()`);
    await Bun.sleep(1400);
  }
  const fit = await view.evaluate("document.getElementById('slide-overflow-status')?.title || ''");
  for (const line of fit.split("\n").filter(Boolean)) {
    const clipped = Math.max(0, ...[...line.matchAll(/(\d+) pt clipped/g)].map((m) => Number(m[1])));
    (clipped > FONT_SLACK ? problem : note)(page, line);
  }
}

async function walkFigure(view, page) {
  if (!(await until(() => view.evaluate("!!document.querySelector('.figure-stage svg')")))) {
    return problem(page, "the figure did not draw");
  }
  await view.evaluate(`(() => {
    for (const side of ['back', 'next']) {
      const button = document.querySelector('.figure-step-' + side);
      while (button && !button.disabled) button.click();
    }
  })()`);
  if (!(await view.evaluate("!!document.querySelector('.figure-stage svg').getAttribute('aria-label')"))) {
    problem(page, "the figure has no ariaLabel");
  }
}

async function openPage(chrome, dir) {
  const page = join(dir, "index.html");
  const view = new Bun.WebView({ width: 1280, height: 760,
    backend: { type: "chrome", path: chrome, argv: ["--no-sandbox"] } });
  try {
    await view.navigate(`http://localhost:${server.port}/${dir}/`);
    await (decks.includes(dir) ? walkDeck : walkFigure)(view, page);
    const seen = await view.evaluate("window.CHECK");
    seen.problems.forEach((text) => problem(page, text));
    seen.notes.forEach((text) => note(page, text));
  } catch (error) {
    problem(page, "could not be checked: " + error.message);
  } finally {
    await view.close();
  }
}

const chrome = process.env.BUN_CHROME_PATH || filesIn("/opt/ms-playwright",
  "chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell")[0];
if (chrome) {
  const queue = [...decks, ...figures];
  await Promise.all(Array.from({ length: PAGES_AT_ONCE }, async () => {
    while (queue.length) await openPage(chrome, queue.shift());
  }));
}

/* ---- the report ----------------------------------------------------------- */
for (const where of [...found.keys()].sort()) {
  console.log(where);
  for (const line of found.get(where)) console.log("  " + line);
}
const problems = [...found.values()].flat().filter((line) => line.startsWith("PROBLEM")).length;
console.log(`${decks.length} decks, ${figures.length} figures: ${problems || "no"} problem${problems === 1 ? "" : "s"}.`);
if (!chrome) console.log("The pages were NOT opened: Chromium is missing (see Requirements in the core's README).");
process.exit(problems ? 1 : 0);
