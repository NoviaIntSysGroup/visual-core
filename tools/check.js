// Check the decks and figures of a project (Bun), from its root, or from the core alone for
// the example:
//   bun run core/tools/check.js                      everything
//   bun run core/tools/check.js decks/my-deck ...    only these folders; a figure with no page
//                                                     of its own, on the pages that show it
//   ... --frames tmp/<task>/frames.json              also every figure's steps: saved the
//                                                     first time, compared with that later
// Reads the files, then opens every page in headless Chromium. Problems make it exit with 1.
// Notes are for a person to judge: headless text can be wider than in the user's browser.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";

const IN_PROJECT = existsSync("core/deck-kit");
if (!IN_PROJECT && !existsSync("deck-kit")) {
  console.log("PROBLEM: run this from a project root, or the core root with paths like example/decks/<name>");
  process.exit(1);
}
const CORE = IN_PROJECT ? "core" : ".";
const PROJECT = IN_PROJECT ? "." : "example";
const FONT_SLACK = 40;   // headless text runs taller than in the user's browser
const CUT_SLACK = 2;     // points; a text box is a little larger than its letters
const PAGES_AT_ONCE = 4;

const found = new Map();
function report(kind, where, text) {
  if (!found.has(where)) found.set(where, []);
  const line = `${kind}: ${text}`;
  if (!found.get(where).includes(line)) found.get(where).push(line);
}
const problem = (where, text) => report("PROBLEM", where, text);
const note = (where, text) => report("note", where, text);

const folders = (kind) => existsSync(join(PROJECT, kind))
  ? readdirSync(join(PROJECT, kind)).map((name) => join(PROJECT, kind, name))
    .filter((dir) => existsSync(join(dir, "index.html")))
  : [];
const args = process.argv.slice(2);
const FRAMES = args.includes("--frames") ? args.splice(args.indexOf("--frames"), 2)[1] : null;
const saved = FRAMES && existsSync(FRAMES) ? JSON.parse(readFileSync(FRAMES, "utf8")) : null;
const frames = {};
const asked = args.map((path) => normalize(path).replace(/\/(index\.html)?$/, ""));
const filesIn = (dir, pattern) => existsSync(dir)
  ? [...new Bun.Glob(pattern).scanSync({ cwd: dir })].map((name) => join(dir, name)) : [];
const loadedBy = (dir) => [...readFileSync(join(dir, "index.html"), "utf8").matchAll(/<script src="([^"]+\.js)"/g)]
  .map((m) => normalize(join(dir, m[1]))).filter((file) => file.startsWith(join(PROJECT, "figures") + "/"));

const pageless = [...new Set(filesIn(join(PROJECT, "figures"), "*/*.js").map(dirname))]
  .filter((dir) => !existsSync(join(dir, "index.html")) && (!asked.length || asked.includes(dir)));
const wanted = (dir) => !asked.length || asked.includes(dir);
const decks = folders("decks").filter(wanted);
const figures = folders("figures").filter((dir) => wanted(dir)
  || pageless.some((figure) => loadedBy(dir).some((file) => dirname(file) === figure)));
for (const path of asked) {
  if (![...decks, ...figures, ...pageless].includes(path)) problem(path, "no deck or figure here");
}
for (const dir of pageless) {
  if (!figures.some((page) => loadedBy(page).some((file) => dirname(file) === dir))) problem(dir, "no figure page shows it");
}

function checkParses(file) {
  try { new Bun.Transpiler({ loader: "js" }).transformSync(readFileSync(file, "utf8")); }
  catch (error) { problem(file, "does not parse: " + (error.errors?.[0] ?? error).message); }
}

// Every custom property a stylesheet or script sets.
const TOKENS = new Set([join(CORE, "theme"), join(CORE, "drawing-kit"), join(CORE, "figure-kit"),
  join(CORE, "deck-kit"), join(PROJECT, "visuals"), join(PROJECT, "figures")]
  .flatMap((dir) => filesIn(dir, "**/*.{js,css}"))
  .flatMap((file) => [...readFileSync(file, "utf8").matchAll(/(--[\w-]+)['"]?\s*[:,]/g)].map((m) => m[1])));

// In SVG a `#` after `url(` or a quoted href is an id, not a colour.
function checkColours(file) {
  const text = readFileSync(file, "utf8").replace(/\/\*[^]*?\*\/|^\s*\/\/.*$/gm, (c) => c.replace(/[^\n]/g, " "));
  const line = (m) => text.slice(0, m.index).split("\n").length;
  for (const m of text.matchAll(/(?<!url\(|href=["'])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})\b|\b(?:oklch|rgba?|hsla?)\(/gi)) {
    problem(file, `line ${line(m)}: colour ${m[0]} is not a theme token`);
  }
  for (const m of text.matchAll(/var\(\s*(--[\w-]+)\s*\)/g)) {
    if (!TOKENS.has(m[1])) problem(file, `line ${line(m)}: ${m[1]} is not defined`);
  }
}

function checkLinks(page) {
  const html = readFileSync(page, "utf8").replace(/<!--[^]*?-->/g, "").replace(/<script>[^]*?<\/script>/g, "");
  for (const [, link] of html.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(link)) continue;
    if (!existsSync(join(dirname(page), link.replace(/[?#].*/, "")))) problem(page, "links a missing file: " + link);
  }
}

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

const CATALOGUE = /^\s*\/\* Figure · (.+?) \*\/\s*$/;
function catalogue(files) {
  return files.flatMap((file) => {
    const lines = readFileSync(file, "utf8").split("\n");
    return lines.flatMap((text, i) => {
      const name = text.match(/^\s*window\.([A-Z]\w*Figure)\s*=/)?.[1];
      if (!name) return [];
      const above = lines.slice(0, i).reverse().find((l) => l.trim());
      return [{ file, line: i + 1, name, entry: above?.match(CATALOGUE)?.[1] || null }];
    });
  });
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
for (const dir of pageless) {
  filesIn(dir, "*.js").forEach(checkParses);
  filesIn(dir, "*.{js,css}").forEach(checkColours);
}

const figureFiles = [...new Set([...figures, ...pageless].flatMap((dir) => filesIn(dir, "*.js"))
  .concat(figures.flatMap(loadedBy)))];
for (const e of catalogue(figureFiles).filter((e) => !e.entry)) {
  problem(e.file, `line ${e.line}: ${e.name} has no catalogue line above it`);
}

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
    // A figure's SVG holds its images only when it can fetch them, as on the dev server.
    const images = FRAMES && path.startsWith(join(PROJECT, "figures")) ? "<script>window.DEV_SERVER = true</script>" : "";
    return new Response((await file.text()).replace(/<head[^>]*>/i, (head) => head + COLLECT + images),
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

// In a browser deck.js checks a slide's fit a second after the slide opens; here each slide is
// checked as soon as it is drawn, once the fonts and pictures have loaded.
async function walkDeck(view, page) {
  if (!(await until(() => view.evaluate("Reveal.isReady()")))) return problem(page, "the deck did not start");
  await view.evaluate(`Promise.all([document.fonts.ready, ...[...document.images].map((img) => img.decode().catch(() => {}))])`);
  await view.evaluate(`(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    for (const slide of Reveal.getSlides()) {
      const at = Reveal.getIndices(slide);
      Reveal.slide(at.h, at.v);
      await frame();
      Deck.checkFit();
    }
  })()`);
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

const checkedFiles = new Set();
async function checkCatalogue(view, dir) {
  const files = loadedBy(dir).filter((file) => !checkedFiles.has(file));
  files.forEach((file) => checkedFiles.add(file));
  for (const e of catalogue(files)) {
    const facts = await view.evaluate(`(() => { var M = window[${JSON.stringify(e.name)}];
      return M && [M.width, M.height, Figure.presses(M), M.autoplay > 0]; })()`);
    if (!facts) { problem(e.file, `line ${e.line}: ${e.name} is not loaded on its figure page`); continue; }
    const [w, h, n, played] = facts;
    const cm = (pt) => (pt / (72 / 2.54)).toFixed(1);
    const motion = n ? `${played ? "played" : "stepped"}, ${n} press${n > 1 ? "es" : ""}` : "still";
    const want = `${cm(w)} × ${cm(h)} cm · ${motion}`;
    if (e.entry && !e.entry.startsWith(want + " · ")) {
      problem(e.file, `line ${e.line - 1}: write /* Figure · ${want} · ${e.entry.split(" · ").slice(2).join(" · ") || "<what it shows>"} */`);
    } else if (!e.entry) {
      note(e.file, `line ${e.line}: above ${e.name}, write /* Figure · ${want} · <what it shows> */`);
    }
  }
}

// A browser drops a shape with a broken coordinate without an error.
const drawnFiles = new Set();
async function checkGeometry(view, dir) {
  const files = loadedBy(dir).filter((file) => !drawnFiles.has(file));
  files.forEach((file) => drawnFiles.add(file));
  for (const e of catalogue(files)) {
    const broken = await view.evaluate(`(async () => {
      const M = window[${JSON.stringify(e.name)}];
      if (!M) return null;
      await Figure.preload(Figure.imagesOf(M));
      for (let n = 0; n < (M.steps || 1); n++) {
        const fig = Figure.create(M.width, M.height);
        M.draw(fig, n);
        const bad = fig.render().match(/ (?:d|x|y|[xy][12]|[cr][xy]|r|width|height|points|transform|viewBox)="[^"]*(?:NaN|undefined|Infinity)/);
        if (bad) return 'step ' + n + ' has a broken coordinate:' + bad[0].slice(0, 80);
      }
      return null;
    })()`);
    if (broken) problem(e.file, `line ${e.line}: ${e.name}, ${broken}`);
    else await checkCutText(view, e);
  }
}

// Text past the figure's edge is cut off on a slide. A played figure is measured where it rests.
async function checkCutText(view, e) {
  const cut = await view.evaluate(`(async () => {
    const M = window[${JSON.stringify(e.name)}], last = (M && M.steps || 1) - 1, cut = {};
    if (!M) return cut;
    const host = document.body.appendChild(document.createElement('div'));
    host.style.cssText = 'position:absolute;left:0;top:0;width:' + M.width + 'px';
    for (const n of M.autoplay > 0 ? [...(M.holds || []), last] : Array.from({ length: last + 1 }, (_, n) => n)) {
      const fig = Figure.create(M.width, M.height, { className: M.className });
      M.draw(fig, n);
      host.innerHTML = fig.render();
      await document.fonts.ready;
      const page = host.firstElementChild.getBoundingClientRect(), pt = M.width / page.width;
      for (const text of host.querySelectorAll('text')) {
        const box = text.getBoundingClientRect();
        const over = Math.max(page.left - box.left, box.right - page.right, page.top - box.top, box.bottom - page.bottom) * pt;
        if (box.width && over > ${CUT_SLACK}) cut[text.textContent] = Math.max(cut[text.textContent] || 0, Math.round(over));
      }
    }
    host.remove();
    return cut;
  })()`);
  for (const [text, over] of Object.entries(cut)) {
    note(e.file, `line ${e.line}: ${e.name}, "${text}" runs ${over} pt past the edge`);
  }
}

// Draws both versions of a step at 3× and counts pixels that clearly differ; the PNG holds the
// two stacked over their difference.
async function compareFrame(view, before, after) {
  if (before === after) return { changed: 0 };
  return JSON.parse(await view.evaluate(`(async () => {
    const paint = async (svg) => {
      const img = new Image();
      img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
      await img.decode();
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = Math.round(img.naturalWidth * 3); c.height = Math.round(img.naturalHeight * 3);
      x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      return [c, x.getImageData(0, 0, c.width, c.height).data];
    };
    const [cb, b] = await paint(${JSON.stringify(before)}), [ca, a] = await paint(${JSON.stringify(after)});
    if (cb.width !== ca.width || cb.height !== ca.height) return JSON.stringify({ size: true });
    const out = document.createElement('canvas'), x = out.getContext('2d');
    out.width = cb.width; out.height = cb.height * 3;
    const diff = x.createImageData(cb.width, cb.height);
    let changed = 0;
    for (let k = 0; k < b.length; k += 4) {
      const m = Math.max(Math.abs(b[k] - a[k]), Math.abs(b[k + 1] - a[k + 1]), Math.abs(b[k + 2] - a[k + 2]));
      if (m > 64) changed++;
      diff.data[k] = diff.data[k + 3] = 255; diff.data[k + 1] = diff.data[k + 2] = 255 - m;
    }
    x.drawImage(cb, 0, 0); x.drawImage(ca, 0, cb.height); x.putImageData(diff, 0, 2 * cb.height);
    return JSON.stringify({ changed, png: changed ? out.toDataURL() : null });
  })()`));
}

async function checkFrames(view, dir) {
  for (const { name } of catalogue(loadedBy(dir))) {
    if (frames[name]) continue;
    frames[name] = JSON.parse(await view.evaluate(`(async () => {
      const M = window[${JSON.stringify(name)}], svgs = [];
      for (let n = 0; n < (M.steps || 1); n++) {
        document.body.innerHTML = '';
        await Figure.mountModule(M, { step: n });
        svgs.push(Figure.svgText(document.querySelector('.figure-stage svg')));
      }
      return JSON.stringify(svgs);
    })()`));
    if (!saved) continue;
    if (!saved[name]) { note(name, "no saved frames to compare with"); continue; }
    if (saved[name].length !== frames[name].length) problem(name, "the number of steps changed");
    const differ = [];
    let most = 0;
    for (let n = 0; n < Math.min(saved[name].length, frames[name].length); n++) {
      const got = await compareFrame(view, saved[name][n], frames[name][n]);
      if (got.size) problem(name, `step ${n} changed size`);
      if (!got.changed) continue;
      most = Math.max(most, got.changed);
      if (!differ.length) {
        const shot = FRAMES.replace(/\.json$/, "") + `-${name}-${n}.png`;
        await Bun.write(shot, Buffer.from(got.png.split(",")[1], "base64"));
        differ.shot = shot;
      }
      differ.push(n);
    }
    if (differ.length) {
      problem(name, `${differ.length} of ${frames[name].length} steps differ, up to ${most} pixels; `
        + `the first, step ${differ[0]}: ${differ.shot}`);
    }
  }
}

async function openPage(chrome, dir) {
  const page = join(dir, "index.html");
  const view = new Bun.WebView({ width: 1280, height: 760,
    backend: { type: "chrome", path: chrome, argv: ["--no-sandbox"] } });
  try {
    await view.navigate(`http://localhost:${server.port}/${dir}/`);
    await (decks.includes(dir) ? walkDeck : walkFigure)(view, page);
    if (figures.includes(dir)) await checkCatalogue(view, dir);
    await checkGeometry(view, dir);
    const seen = await view.evaluate("window.CHECK");
    seen.problems.forEach((text) => problem(page, text));
    seen.notes.forEach((text) => note(page, text));
    if (FRAMES && figures.includes(dir)) await checkFrames(view, dir);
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

if (FRAMES && !saved) {
  await Bun.write(FRAMES, JSON.stringify(frames));
  console.log(`Saved the steps of ${Object.keys(frames).length} figures to ${FRAMES}.`);
}

for (const where of [...found.keys()].sort()) {
  console.log(where);
  for (const line of found.get(where)) console.log("  " + line);
}
const problems = [...found.values()].flat().filter((line) => line.startsWith("PROBLEM")).length;
console.log(`${decks.length} decks, ${figures.length} figures: ${problems || "no"} problem${problems === 1 ? "" : "s"}.`);
if (!chrome) console.log("The pages were NOT opened: Chromium is missing (see Requirements in the core's README).");
process.exit(problems ? 1 : 0);
