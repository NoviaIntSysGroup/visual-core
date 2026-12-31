// Report on the session logs of the working-notes plugin (Bun), run from the project root:
//   bun run core/tools/session-report.js [folder]      folder defaults to .sessions
// Reads <folder>/logs/, which the build-logs.py script of the plugin's session-review skill makes
// anew from Claude Code's traces, so run that first. Writes <folder>/report.html, which gives a person the big picture: headline stats, then one
// chart per question. Detail on single sessions or tasks stays out; the prompt under each chart
// has an agent dig it out of the logs.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const folder = process.argv[2] || ".sessions";
if (!existsSync(`${folder}/logs`)) {
  console.log(`No logs in ${folder}/logs/: build them with build-logs.py, as the working-notes:session-review skill says.`);
  process.exit(1);
}
const docs = existsSync("core/docs") ? "core/docs" : "docs";

const named = new Map(), required = new Map();
const examples = new Set();
for (const name of readdirSync(`${docs}/guides`)) {
  const text = readFileSync(`${docs}/guides/${name}`, "utf8");
  const refs = [...text.matchAll(/docs\/reference\/[a-z0-9-]+\.md/g)].map((m) => m[0]);
  named.set(`docs/guides/${name}`, new Set(refs));
  const told = [...text.matchAll(/Read `(?:core\/)?(docs\/guides\/[a-z0-9-]+\.md)`/g)].map((m) => m[1]);
  required.set(`docs/guides/${name}`, [`docs/guides/${name}`, ...new Set(told)]);
  const folder = /`(?:core\/example\/figures\/)?([a-z0-9-]+)\/`/g;
  const inTable = text.match(/\| Drawing \| Example \|[^]*?\n\n/)?.[0] || "";
  for (const m of inTable.matchAll(folder)) examples.add(`example/figures/${m[1]}/`);
}
const guideOf = (type) => (named.has(`docs/guides/${type}.md`) ? `docs/guides/${type}.md` : null);

const CATALOGUE = "figure catalogue";
const OTHER = "other output";
const LEVELS = ["loaded", "guide", "reference", "catalogue", "example", "doc", "code", OTHER];
function level(path, loaded, edited = new Set()) {
  if (loaded.has(path)) return "loaded";
  if (path === CATALOGUE) return "catalogue";
  if (!edited.has(path) && [...examples].some((dir) => path.startsWith(dir))) return "example";
  if (path.startsWith("docs/guides/")) return "guide";
  if (path.startsWith("docs/reference/")) return "reference";
  if (path.endsWith(".md")) return "doc";
  return "code";
}
const scratch = (path) => !path || /^(tmp|\.sessions|\.observations)\//.test(path);

// The core's files go by the same names in a project's logs as in the core's own.
const inCore = (key, value) => (key === "path" && value ? value.replace(/^core\//, "") : value);
const logs = new Map(readdirSync(`${folder}/logs`).filter((f) => f.endsWith(".jsonl")).map((name) =>
  [name, readFileSync(`${folder}/logs/${name}`, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l, inCore))]));

// A task is the exchanges whose closing Task lines share a number and type, so a goal that moves
// to another guide's work counts once under each type. An exchange without a valid Task line, as in
// sessions from before the plugin asked for one, is left out, though what it read still counts as
// read earlier in its session. An interrupted exchange runs on into the next prompt's;
// one that has not ended by the end of its log is left out. A log that starts mid-exchange, before
// any prompt, opens one with its first record.
// A task's time is its tool calls plus everything between them, up to the end of each exchange,
// less the time spent waiting for the user or on a request to the model that failed. Calls that
// overlap count once, and so does what the model does while one runs. What no note ends went into
// writing calls, or into failed calls and delays. Waiting for a subagent is not tool time, and a
// tool that runs meanwhile adds nothing. An exchange with no prompt has no known start, so the time
// chart leaves its task out.
const TIMES = ["tools", "subagents", "thinking", "writing text", "writing calls and other"];
const NOTED = { thinking: "thinking", text: "writing text" };
const timed = (e) => e.agent === "main" && e.ms != null;
const runOf = (e) => [Date.parse(e.at) - e.ms, Date.parse(e.at)];
// The time between two moments that at least one of the runs covers.
function covered(runs, from = -Infinity, to = Infinity) {
  let total = 0, end = from;
  for (const [start, stop] of [...runs].sort((a, b) => a[0] - b[0])) {
    const a = Math.max(start, end), b = Math.min(stop, to);
    if (b > a) { total += b - a; end = b; }
  }
  return total;
}
function spend(time, x) {
  const calls = x.events.filter(timed), runs = calls.map(runOf);
  const subagents = covered(calls.filter((e) => e.op === "agent").map(runOf));
  time.subagents += subagents;
  time.tools += covered(runs) - subagents;
  if (x.partial) time.unknown = true;
  for (const [kind, from, to] of x.spans) if (to > from) time[kind] += to - from - covered(runs, from, to);
}
const catalogueSearch = (e) => (e.op === "search" ? (e.pattern || "").includes("Figure ·")
  : e.op === "run" && /\b(grep|rg)\b[^|;&\n]*Figure ·/.test(e.cmd));
const partsOf = (e) => (e.op === "read" ? [{ path: e.path, part: e.part }] : e.reads || [])
  .concat(catalogueSearch(e) ? [{ path: CATALOGUE, part: "matches" }] : [])
  .filter((r) => !scratch(r.path));
// A search is not a read, so a file only grepped is left out. Nor is what a subagent read: the main
// agent saw only its report.
const readsOf = (e) => (e.agent !== "main" ? [] : partsOf(e)).filter((r) => r.part !== "matches" || r.path === CATALOGUE).map((r) => r.path);
const isEdit = (e) => e.op === "edit" && !scratch(e.path);

const tasks = new Map();
const sessions = new Set();
let unfinished = 0, untagged = 0;
for (const [name, records] of logs) {
  const exchanges = [];
  let loaded = new Set(), loadedBytes = null, current = null, last = null, waiting = null;
  for (const record of records) {
    if (record.kind === "start") {
      loaded = new Set(record.loaded.map((f) => f.path));
      loadedBytes = record.loaded.reduce((sum, f) => sum + f.bytes, 0);
    }
    if (record.kind === "prompt" || (!current && record.kind !== "start")) {
      if (!current || current.ended)
        exchanges.push(current = { partial: record.kind !== "prompt", events: [], thinking: null, task: null, spans: [], ended: false, loaded, loadedBytes });
      last = Date.parse(record.at);
      waiting = null;
    }
    if (!current) continue;
    // A note's `at` is when its block ended; the time up to it went to thinking or writing text.
    if (record.kind === "note" && !waiting && Date.parse(record.at) > last) {
      current.spans.push([NOTED[record.from], last, Date.parse(record.at)]);
      last = Date.parse(record.at);
    }
    // The time up to a stall went into a request that failed.
    if (record.kind === "stall" && !waiting) last = Date.parse(record.at);
    if (record.kind === "exchange" && record.task) current.task = record.task;
    if (record.kind === "exchange") {
      current.ended = true;
      if (record.thinking) current.thinking = [...(current.thinking || []), ...record.thinking];
      current.spans.push(["writing calls and other", last, Date.parse(record.at)]);
      last = Date.parse(record.at);
    }
    if (record.kind === "wait" && record.agent === "main") {
      if (!waiting) {
        current.spans.push(["writing calls and other", last, Date.parse(record.at)]);
        last = Date.parse(record.at);
      }
      waiting = { tool: record.tool, answer: record.answer || waiting?.answer };
    }
    if (record.kind !== "event") continue;
    // Waiting for the user ends when the call that waited starts, or, for an answer or a refusal, ends.
    if (waiting && record.agent === "main" && record.tool === waiting.tool) {
      if (waiting.answer && record.ms != null) record.ms = 0;
      last = Math.max(last, Date.parse(record.at) - (record.ms || 0));
      waiting = null;
    }
    // An event's `at` is when the call ended.
    if (timed(record)) {
      const [start, end] = runOf(record);
      current.spans.push(["writing calls and other", last, start]);
      last = end;
    }
    current.events.push(record);
  }
  const ended = exchanges.filter((x) => x.ended);
  const tagged = ended.filter((x) => x.task?.type);
  untagged += ended.length - tagged.length;
  if (tagged.length) {
    sessions.add(name);
    unfinished += exchanges.length - ended.length;
  }
  // What the session's agent has read so far, which its later tasks still hold.
  const read = new Set();
  for (const x of ended) {
    const t = x.task;
    if (!t?.type) {
      x.events.flatMap(readsOf).forEach((path) => read.add(path));
      continue;
    }
    const key = `${name}#${t.n}·${t.type}`;
    if (!tasks.has(key)) tasks.set(key, { session: name, type: t.type, tags: new Set(), events: [], thinking: [], thinkingLines: 0, exchanges: 0, time: Object.fromEntries(TIMES.map((k) => [k, 0])),
      loaded: x.loaded, loadedBytes: x.loadedBytes, earlier: new Set(read), readBefore: null });
    const task = tasks.get(key);
    task.goal = t.goal;
    t.tags.forEach((tag) => task.tags.add(tag));
    task.events.push(...x.events);
    task.thinking.push(...(x.thinking || []));
    if (x.thinking) task.thinkingLines++;
    spend(task.time, x);
    task.exchanges++;
    for (const e of x.events) {
      // A log with no start record begins mid-session, so what was read before it is unknown.
      // Nor is it known what a subagent that edits had read.
      if (!task.readBefore && x.loadedBytes != null && isEdit(e) && e.agent === "main") task.readBefore = new Set(read);
      readsOf(e).forEach((path) => read.add(path));
    }
  }
}
const count = (list) => list.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
const top = (map, n = 12) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n);

const all = [...tasks.values()];
const byType = new Map();
for (const task of all) {
  task.edited = new Set(task.events.filter((e) => e.op === "edit").map((e) => e.path));
  if (!byType.has(task.type)) byType.set(task.type, []);
  byType.get(task.type).push(task);
}
const types = [...byType.keys()].sort();

// Whether every guide its type requires had been read, in the task or earlier in its session,
// before the task's first edit; null when its type has no guide, or no edit is known to be first.
function guideFirst(task) {
  const guide = guideOf(task.type);
  if (!guide || !task.readBefore) return null;
  return required.get(guide).every((path) => task.readBefore.has(path));
}

function intended(list, guide) {
  const guides = required.get(guide).map((path) => ({ path, beforeEdit: 0 }));
  let edited = 0;
  for (const task of list) {
    if (!task.readBefore) continue;
    edited++;
    for (const g of guides) if (task.readBefore.has(g.path)) g.beforeEdit++;
  }
  return { guides, edited };
}

function codeReads(list, guide) {
  const kinds = { "edited later": 0, "read before the guide": 0, "looked up after the guide": 0, "guide never read": 0 };
  const lookups = [];
  for (const task of list) {
    const guideAt = task.earlier.has(guide) ? 0 : task.events.findIndex((e) => readsOf(e).includes(guide));
    const seen = new Set();
    task.events.forEach((e, i) => {
      for (const path of readsOf(e)) {
        if (level(path, task.loaded, task.edited) !== "code" || seen.has(path)) continue;
        seen.add(path);
        if (task.events.slice(i).some((x) => x.op === "edit" && x.path === path)) kinds["edited later"]++;
        else if (guideAt < 0) kinds["guide never read"]++;
        else if (i < guideAt) kinds["read before the guide"]++;
        else { kinds["looked up after the guide"]++; lookups.push(path); }
      }
    });
  }
  return { kinds, lookups: count(lookups) };
}

// The size of the part of a file a command read, as the file is today; null when it is gone.
function partSize({ path, part }) {
  const file = [docs.replace(/docs$/, "") + path, path].find((f) => existsSync(f));
  if (!file) return null;
  const text = readFileSync(file, "utf8");
  const [, from, to] = part.match(/^(\d+|end)-(\d+)$/) || [];
  if (!from) return text.length;
  const lines = text.split("\n");
  return (from === "end" ? lines.slice(-to) : lines.slice(from - 1, to)).join("\n").length;
}

// Bytes per task, by level: the session's automatic context, averaged over the tasks whose log
// has it; what Read loaded; and what a command printed. A command's files get at most the size
// of the parts it read, and the rest is other output.
function disclosure(list) {
  const bytes = Object.fromEntries(LEVELS.map((l) => [l, 0]));
  const add = (path, task, n) => { bytes[level(path, task.loaded, task.edited)] += n; };
  for (const task of list) {
    for (const e of task.events.filter((e) => e.agent === "main")) {
      if (e.op === "read") { if (!scratch(e.path)) add(e.path, task, e.bytes); continue; }
      if (!["run", "search", "failed"].includes(e.op)) continue;
      const parts = partsOf(e).filter((r) => r.part !== "matches");
      const sizes = parts.map((r) => partSize(r) ?? e.bytes / parts.length);
      const total = sizes.reduce((n, s) => n + s, 0), fit = Math.min(1, e.bytes / (total || 1));
      parts.forEach((r, i) => add(r.path, task, sizes[i] * fit));
      bytes[catalogueSearch(e) ? "catalogue" : OTHER] += e.bytes - total * fit;
    }
  }
  for (const l of LEVELS) bytes[l] /= list.length;
  const started = list.filter((t) => t.loadedBytes != null);
  if (started.length) bytes.loaded += started.reduce((n, t) => n + t.loadedBytes, 0) / started.length;
  return bytes;
}

// The checker exits non-zero when it finds problems, which is its job, not a failed call.
const found = (e) => /\d+ decks, \d+ figures: \d+ problems?\.\s*$/.test(e.error || "");
const failedCalls = (task) => task.events.filter((e) => e.op === "failed" && !found(e));
const failures = (list) => count(list.flatMap((t) => failedCalls(t)
  .map((e) => `${e.tool.replace(/^mcp__.*__/, "")}: ${cause(e.error || "")}`)));
// The line of an error that says what went wrong. A shell call's log keeps only the end of its
// output, which may hold no such line.
function cause(error) {
  const lines = error.replace(/<\/?tool_use_error>/g, "").split("\n")
    .map((l) => l.trim().replace(/^\/bin\/bash: line \d+: |^"message": "|",$/g, "").replace(/(\/[\w.-]+){3,}(?=\/)/g, "…"))
    .filter((l) => l && l !== "{");
  const code = lines[0]?.match(/^Exit code (\d+)/)?.[1];
  if (!code) return (lines[0] || "no message").slice(0, 120);
  if (code === "124" || code === "143") return "stopped by a time limit";
  return lines.find((l) => /^(FAILED|PROBLEM|usage):|command not found|No such file|\w*Error\b|denied|Read-only/.test(l))
    ?.slice(0, 120) || `exit ${code} with no error line`;
}

// Main-agent time per tool. Shell calls are grouped by what their command runs, and a chain that
// does several keeps them all in its name. Any other command goes by the script it runs, if one.
const SHELL = [
  ["headless browser", /\bbun\s+(run\s+)?\S*shot[\w-]*\.js\b|BUN_CHROME_PATH|--headless/],
  ["downloads", /\b(curl|wget)\b/],
  ["checker and tests", /\bbun\s+(run\s+)?\S*check\.js\b|\bbun test\b/],
];
const toolOf = (e) => (e.op !== "run" ? e.tool
  : `${e.tool}: ${SHELL.filter(([, re]) => re.test(e.cmd)).map(([name]) => name).join(" + ")
    || e.cmd.match(/\b(?:bun|node|python3?|sh|bash)\s+(?:run\s+|-\w+\s+)*(?:[^\s;|&<>"']*\/)?([\w.-]+\.(?:m?js|ts|py|sh))\b/)?.[1] || "other commands"}`);
function toolTimes(list) {
  const times = new Map();
  for (const task of list) {
    for (const [tool, calls] of Map.groupBy(task.events.filter((e) => timed(e) && e.op !== "agent"), toolOf)) {
      const t = times.get(tool) || { ms: 0, calls: 0, longest: 0 };
      times.set(tool, { ms: t.ms + covered(calls.map(runOf)), calls: t.calls + calls.length, longest: Math.max(t.longest, ...calls.map((e) => e.ms)) });
    }
  }
  return [...times].sort((a, b) => b[1].ms - a[1].ms).slice(0, 10)
    .map(([tool, t]) => [tool, t.ms, { code: true, note: `${t.calls} ${t.calls > 1 ? "calls" : "call"}, longest ${t.longest < 1000 ? "under 1 s" : dur(t.longest)}` }]);
}

const shape = (cmd) => cmd.replace(/(?:[\w.-]+\/)+[\w.-]*|\b[\w-]+\.\w+\b/g, "<path>").replace(/\b\d+\b/g, "<n>");
const command = (e) => e.cmd.replace(/^cd [^;&\n]*(;|&&|\n)\s*/, "");
const step = (e, task) =>
  e.op === "run" ? `run ${command(e).split(/\s+/).slice(0, 2).join(" ")}`
  : e.path ? `${e.op} ${level(e.path, task.loaded, task.edited)}` : `${e.op} ${e.skill || e.subagent || e.tool}`;
const commands = count(all.flatMap((t) => [...new Set(t.events.filter((e) => e.op === "run").map((e) => shape(command(e))))]));
const triples = count(all.flatMap((t) => {
  const calls = t.events.filter((e) => !/^mcp__ccd_/.test(e.tool) && !(e.op === "edit" && e.tool === "Bash"));
  const steps = calls.map((e) => step(e, t));
  return [...new Set(steps.slice(2).map((s, i) => `${steps[i]} → ${steps[i + 1]} → ${s}`))];
}));

// ---- Charts -------------------------------------------------------------------------------

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const pct = (v, max) => `${(max ? (v / max) * 100 : 0).toFixed(1)}%`;
const dur = (ms) => (ms < 90000 ? `${Math.round(ms / 1000)} s` : `${(ms / 60000).toFixed(1)} min`);
const kb = (b) => (b >= 1024 ? `${(b / 1024).toFixed(b < 10240 ? 1 : 0)} KB` : `${Math.round(b)} B`);
const none = `<p class="none">Nothing logged yet.</p>`;

// Ranked bars: rows of [label, value, { max, note, muted, code }], on one scale unless a row has
// its own max, which turns it into a meter.
function bars(rows, fmt = String) {
  if (!rows.length) return none;
  const scale = Math.max(...rows.map((r) => r[1]), 1);
  return `<div class="bars">${rows.map(([label, v, o = {}]) => `
  <span class="label${o.code ? " code" : ""}" title="${esc(label)}">${esc(label)}${o.note ? ` <em>${esc(o.note)}</em>` : ""}</span>
  <span class="track${o.max ? " meter" : ""}">${v ? `<span class="bar${o.muted ? " muted" : ""}" style="width:${
    pct(v, o.max || scale)}" title="${esc(label)}: ${esc(fmt(v, o))}"></span>` : ""}</span>
  <span class="value">${esc(fmt(v, o))}</span>`).join("")}</div>`;
}

// Stacked bars on one shared scale: rows of [label, { key: value }], one colour per key in order.
function stack(rows, keys, fmt) {
  if (!rows.length) return none;
  const total = (p) => keys.reduce((n, k) => n + (p[k] || 0), 0);
  const scale = Math.max(...rows.map(([, p]) => total(p)), 1);
  const legend = `<p class="legend">${keys.map((k, i) => `<span><i class="s${i + 1}"></i>${esc(k)}</span>`).join("")}</p>`;
  return legend + `<div class="bars">${rows.map(([label, p]) => `
  <span class="label">${esc(label)}</span>
  <span class="track"><span class="stack" style="width:${pct(total(p), scale)}">${keys.map((k, i) => p[k] ? `<span class="s${
    i + 1}" style="flex-grow:${p[k]}" title="${esc(label)} · ${esc(k)}: ${esc(fmt(p[k]))}"></span>` : "").join("")}</span></span>
  <span class="value">${esc(fmt(total(p)))}</span>`).join("")}</div>`;
}

function fileGroup(path) {
  const l = level(path, new Set());
  if (l === "guide") return "Docs: guides";
  if (l === "reference" || l === "catalogue") return "Docs: reference";
  if (l === "doc") return "Docs: other";
  return PROJECT.test(path) ? "Code: decks and figures" : "Code: kits and tools";
}
const GROUPS = ["Docs: guides", "Docs: reference", "Docs: other", "Code: kits and tools", "Code: decks and figures"];

// A heatmap of files (rows, in groups) by task type (columns): the share of the type's tasks that
// read it. Files come most read first, and each group shows its first 8.
function heatmap(files) {
  if (!files.length) return none;
  const cols = types;
  const cell = (f, t) => {
    const list = byType.get(t), n = list.filter((k) => k.events.some((e) => readsOf(e).includes(f))).length;
    const share = n / list.length;
    return `<span class="cell${share > 0.55 ? " dark" : ""}" style="--share:${Math.round(share * 100)}%" title="${
      esc(f)} · ${esc(t)}: ${n} of ${list.length} tasks">${n ? `${n}/${list.length}` : ""}</span>`;
  };
  return `<div class="heat" style="grid-template-columns:minmax(0,1fr) repeat(${cols.length},88px)">
  <span></span>${cols.map((t) => `<span class="head">${esc(t)}</span>`).join("")}
  ${GROUPS.map((g) => [g, files.filter((f) => fileGroup(f) === g).slice(0, 8)]).filter(([, l]) => l.length).map(([g, l]) =>
    `<h3>${g}</h3>` + l.map((f) => `<span class="label code" title="${esc(f)}">${esc(f)}</span>${cols.map((t) => cell(f, t)).join("")}`).join("\n")).join("\n")}
  </div>`;
}

// Every thinking phase the Thinking lines name, the unclear ones first, with the task's goal.
function phases(list) {
  if (!list.length) return "";
  const rows = [...list].sort((a, b) => !!b.unclear - !!a.unclear);
  return `<details><summary>All ${list.length} thinking phases</summary><ul>${rows.map((p) =>
    `<li>${esc(p.about)}${p.unclear ? ` <b>unclear: ${esc(p.unclear)}</b>` : ""}${p.guessed ? ` <b>guessed: ${esc(p.guessed)}</b>` : ""} <em>${esc(p.goal)}</em></li>`).join("")}</ul></details>`;
}

const ask = (question) => {
  const prompt = `Read the session logs in ${folder}/logs/ with a short Bun script; the working-notes:session-review skill has their format. ${question}`;
  return `<div class="ask"><span>Ask an agent</span><code>${esc(prompt)}</code><button type="button">Copy</button></div>`;
};

// ---- Page ---------------------------------------------------------------------------------

const judged = all.map(guideFirst).filter((v) => v != null);
const failed = all.reduce((n, t) => n + failedCalls(t).length, 0);
const terms = new Set([...readFileSync(docs.replace(/docs$/, "GLOSSARY.md"), "utf8").matchAll(/^\*\*(.+?)\*\*:/gm)]
  .map((m) => m[1].toLowerCase().replace(/ /g, "-")));
const unknown = new Set(all.flatMap((t) => [...t.tags]).filter((tag) => !terms.has(tag)));
const PROJECT = /^(example|decks|figures|visuals)\/|^index\.html$/;
const core = all.filter((t) => t.events.some((e) => isEdit(e) && !PROJECT.test(e.path))).length;
const guided = types.filter(guideOf);
const waited = (t) => TIMES.reduce((n, k) => n + t.time[k], 0);
const middle = (list) => [...list].sort((a, b) => waited(a) - waited(b))[Math.floor((list.length - 1) / 2)];
const LENGTHS = [["1 exchange", 1], ["2 or 3", 3], ["4 to 6", 6], ["7 or more", Infinity]];
const lengthOf = (t) => LENGTHS.find(([, most]) => t.exchanges <= most)[0];
const looked = new Map();
for (const [t, l] of byType) codeReads(l, guideOf(t)).lookups.forEach((n, p) => looked.set(p, (looked.get(p) || 0) + n));

const editedIn = new Map();
for (const t of all) for (const e of t.events.filter(isEdit)) editedIn.set(e.path, (editedIn.get(e.path) || new Set()).add(t.session));
const reworked = new Map([...editedIn].map(([path, s]) => [path, s.size]).filter(([, n]) => n > 1));

const thoughts = all.flatMap((t) => t.thinking.map((p) => ({ ...p, goal: t.goal })));
const unclear = thoughts.filter((p) => p.unclear);
const sources = count(unclear.flatMap((p) => p.unclear.split(",").map((s) => s.trim().split("/").pop())));

const exchangeCount = all.reduce((n, t) => n + t.exchanges, 0);
const thinkingLines = all.reduce((n, t) => n + t.thinkingLines, 0);
const tiles = [
  [all.length, "tasks", `${exchangeCount} exchanges in ${sessions.size} sessions; ${unfinished} unfinished left out`],
  [`${judged.filter(Boolean).length} of ${judged.length}`, "read all their guides before editing", "tasks that edited, of a type with a guide"],
  [failed, "failed calls", `${(failed / (all.length || 1)).toFixed(1)} per task`],
  [unknown.size, "tags not in the glossary", [...unknown].slice(0, 4).join(", ") || "–"],
  // In the core repo itself, changing the core is the work, so the count says nothing.
  ...(docs === "core/docs" ? [[core, "tasks changed the core", "files outside the project's own folders"]] : []),
  [untagged, "exchanges left out", "no Task line, or one in an older form"],
];

const sections = [
  ["Do tasks read their guide before editing?",
    "Each guide a task type must read: the share of that type's editing tasks where it had been read, in the task or earlier in its session, before the first edit. What a subagent read does not count. The tile above counts a task only if all its guides had been.",
    bars(guided.flatMap((t) => { const r = intended(byType.get(t), guideOf(t));
      return r.edited ? r.guides.map((g) => [`${t} → ${g.path.split("/").pop()}`, g.beforeEdit, { max: r.edited }]) : []; }),
    (v, o) => `${v} of ${o.max}`),
    "List the tasks that edited a file before reading the guide their type names, what each read first instead, and what in AGENTS.md or the guides would have sent it to the guide earlier."],
  ["Which tags do the Task lines use?",
    "Tasks per tag. Grey bars are tags the glossary lacks.",
    bars(top(count(all.flatMap((t) => [...t.tags])), 15).map(([tag, n]) =>
      [tag, n, unknown.has(tag) ? { muted: true, note: "not in the glossary" } : {}])),
    "List the tags the Task lines used that GLOSSARY.md lacks, with the goals they came with, and say for each whether to add it to the glossary or use an existing term."],
  ["Where do calls fail?",
    "Failed calls by tool and error, most frequent first. A checker run that finds problems is not counted.",
    bars(top(failures(all), 10).map(([k, n]) => [k, n, { code: true }])),
    "For each failed call, give the call, its error and what the agent did next, and say which failures a change to a doc or a tool would prevent."],
  ["Where does the time go?",
    "How long the user waits in the middle task of each type, half taking longer, with the number of tasks behind it: for tool calls to run, for subagents to finish, and for the model to think, write text and write its calls, such as the code in an edit. The last also holds failed calls and delays. Tasks whose log starts partway, time the agent waits for the user, for a prompt, an answer or a permission, and time lost to a request to the model that failed, are left out.",
    stack(types.map((t) => [t, byType.get(t).filter((task) => !task.time.unknown)]).filter(([, list]) => list.length)
      .map(([t, list]) => [`${t} (${list.length})`, middle(list).time]), TIMES, dur),
    "Find the longest gaps between calls in the slowest tasks, say what the agent was doing around each, and whether a doc or tool would have shortened it."],
  ["How often does the user have to follow up?",
    "Tasks by how many exchanges they took. A long one often means corrections.",
    stack(types.map((t) => [t, Object.fromEntries(count(byType.get(t).map(lengthOf)))]), LENGTHS.map(([k]) => k), String),
    "For the tasks with the most exchanges, list the user's prompts after the first, say which correct the work and what they have in common, and what in the docs would have prevented them."],
  ["Which files do several sessions edit?",
    "Sessions that edited each file, for files edited in two or more. The chart above counts a correction made in a new session as a new task; here it shows, along with planned work on the same file.",
    bars(top(reworked, 10).map(([p, n]) => [p, n, { code: true }])),
    "For each file edited in several sessions, list the prompts and goals of the tasks that edited it, in order, say which redo or correct an earlier session's work, and what in the docs would have prevented them."],
  ["Which tools take the time?",
    "Time the main agent's calls ran, over all tasks, with shell calls grouped by what their command runs. Calls of one tool that overlap count once. Waiting for subagents is left out.",
    bars(toolTimes(all), dur),
    "List the slowest tool calls, say what each was for and why it took that long, and whether a tool or a doc would make it faster or unneeded."],
  ["What was unclear?",
    `What the Thinking lines name as leaving a question open, by how often. ${unclear.length} of ${thoughts.length} thinking phases came from something unclear; ${thinkingLines} of ${exchangeCount} exchanges have a Thinking line.`,
    bars(top(sources, 10).map(([s, n]) => [s, n, { code: true }])) + phases(thoughts),
    "For each source the exchange records' thinking entries mark as unclear, list the questions it left open, check whether the text answers them today, and say what to rewrite there, or in what points to it."],
  ["Why is code read?",
    "Code files read once per task, for task types with a guide, by why: edited later, read before the guide, looked up after the guide without an edit, which may mean a doc lacks the fact, or read in a task that never read its guide.",
    stack(guided.map((t) => [t, codeReads(byType.get(t), guideOf(t)).kinds]),
      ["edited later", "read before the guide", "looked up after the guide", "guide never read"], String) +
    `<h3>Most looked-up code</h3>` + bars(top(looked, 8).map(([p, n]) => [p, n, { code: true }])),
    "List the code files tasks looked up after reading their guide without editing them, say what fact each lookup was after, and which reference doc should hold it."],
  ["How much does each task read?",
    "Average bytes per task, by doc level, from the automatically loaded context down to code. What subagents read is left out. A command's files count by their size today; other output is searches, diffs, listings and scripts.",
    stack(types.map((t) => [t, disclosure(byType.get(t))]), LEVELS, kb),
    "For each task type, say which files make up most of the bytes at each level, and what could have been read in a smaller part, or not at all."],
  ["What work repeats?",
    "Commands, with paths and numbers blanked, and runs of three calls, shared by two or more tasks.",
    `<h3>Commands</h3>` + bars(top(new Map([...commands].filter(([, n]) => n > 1)), 8).map(([k, n]) => [k, n, { code: true }])) +
    `<h3>Three calls in a row</h3>` + bars(top(new Map([...triples].filter(([, n]) => n > 1)), 8).map(([k, n]) => [k, n, { code: true }])),
    "For the repeated commands and runs of calls, say what each was for, and whether a tool, a script or a doc line would save the repetition."],
  ["Which files does each task type read?",
    "The most-read docs and code, up to 8 files a group: the share of each type's tasks that read them. Darker is more.",
    heatmap(top(count(all.flatMap((t) => [...new Set(t.events.flatMap(readsOf))])), Infinity).map(([f]) => f)),
    "For each task type, list the files its tasks read most, and say whether its guide names them, and if not, whether it should."],
];

writeFileSync(`${folder}/report.html`, `<!doctype html><meta charset="utf-8"><title>Session report</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
:root{color-scheme:light;--surface:#fff;--panel:#f5f6f7;--ink:#191919;--soft:#666;--line:#e4e4e4;--muted:#c4c4c4;
  --s1:#257de0;--s2:#f47230;--s3:#00b894;--s4:#f2a600;--s5:#ee7fac;--s6:#008a17;--s7:#6a4ce2}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--surface:#191919;--panel:#222;--ink:#efefef;--soft:#9c9c9c;
  --line:#333;--muted:#4d4d4d;--s1:#338ced;--s2:#e76624;--s3:#00a888;--s4:#d28e05;--s5:#e24d8b;--s6:#0aac23;--s7:#9887ef}}
*{box-sizing:border-box}
body{margin:0;background:var(--surface);color:var(--ink);font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:920px;margin:0 auto;padding:40px 24px 80px}
h1{font-size:28px;margin:0 0 4px}h2{font-size:19px;margin:0 0 2px}h3{font-size:13px;color:var(--soft);margin:20px 0 8px}
.lede,.how{color:var(--soft);margin:0 0 16px}.none{color:var(--soft)}
.tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:24px 0 8px}
.tiles div{background:var(--panel);border-radius:10px;padding:14px 18px}
.tiles b{display:block;font-size:28px;line-height:1.2;font-variant-numeric:tabular-nums}
.tiles span{display:block;font-size:14px}.tiles small{color:var(--soft);font-size:12px}
section{border-top:1px solid var(--line);padding:28px 0}
.bars{display:grid;grid-template-columns:minmax(120px,38%) 1fr auto;gap:6px 12px;align-items:center}
.label{font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.label em{color:var(--soft);font-size:12px}
.code{font:13px ui-monospace,monospace}
.track{height:14px;display:flex}.track.meter{background:var(--panel);border-radius:4px}
.bar{background:var(--s1);border-radius:0 4px 4px 0;min-width:2px}.bar.muted{background:var(--muted)}
.track.meter .bar{border-radius:4px}
.value{font-size:13px;color:var(--soft);font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.stack{display:flex;gap:2px}.stack span{min-width:2px}.stack span:last-child{border-radius:0 4px 4px 0}
.s1{background:var(--s1)}.s2{background:var(--s2)}.s3{background:var(--s3)}.s4{background:var(--s4)}
.s5{background:var(--s5)}.s6{background:var(--s6)}.s7{background:var(--s7)}.s8{background:var(--muted)}
.legend{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--soft);margin:0 0 10px}
.legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px}
.heat{display:grid;gap:2px;align-items:center}.heat .head{font-size:12px;color:var(--soft);text-align:center}
.heat h3{grid-column:1/-1;margin:14px 0 4px}
.cell{height:24px;border-radius:3px;font-size:12px;display:flex;align-items:center;justify-content:center;color:var(--ink);
  background:color-mix(in oklab,var(--s1) var(--share),var(--panel))}.cell.dark{color:#fff}
details{margin-top:18px;font-size:14px}summary{cursor:pointer;color:var(--soft)}
details ul{padding-left:18px}details li{margin:4px 0}details em{color:var(--soft);font-size:12px;margin-left:6px}
.ask{display:flex;gap:10px;align-items:flex-start;margin-top:18px;padding:10px 12px;border-radius:8px;
  background:var(--panel);font-size:13px}
.ask span{color:var(--soft);white-space:nowrap}.ask code{flex:1;font:13px/1.45 ui-monospace,monospace}
.ask button{font:inherit;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:6px;
  padding:2px 10px;cursor:pointer}
</style>
<main>
<h1>Session report</h1>
<p class="lede">The big picture from the session logs in <code>${esc(folder)}/logs/</code>. Hover a bar for its
number; to see why, copy the prompt under a chart to an agent.</p>
<div class="tiles">${tiles.map(([v, label, sub]) => `<div><b>${esc(v)}</b><span>${esc(label)}</span><small>${esc(sub)}</small></div>`).join("")}</div>
${sections.map(([h, how, chart, question]) => `<section><h2>${h}</h2><p class="how">${how}</p>${chart}${ask(question)}</section>`).join("\n")}
</main>
<script>
document.querySelectorAll(".ask button").forEach((button) => button.addEventListener("click", () => {
  const code = button.previousElementSibling;
  navigator.clipboard.writeText(code.textContent).then(() => { button.textContent = "Copied"; },
    () => getSelection().selectAllChildren(code));
}));
</script>`);
console.log(`${folder}/report.html: ${all.length} tasks; ${types.map((t) => `${t} ${byType.get(t).length}`).join(", ")}`);
