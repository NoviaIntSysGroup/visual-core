// Report on the session logs (Bun), run from the project root:
//   bun run core/tools/session-report.js [folder]      folder defaults to sessions
// Writes <folder>/report.html: which guides, code and docs each task read, and what work repeats.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const folder = process.argv[2] || "sessions";
const docs = existsSync("core/docs") ? "core/docs" : "docs";

const named = new Map();
const examples = new Set();
for (const name of readdirSync(`${docs}/guides`)) {
  const text = readFileSync(`${docs}/guides/${name}`, "utf8");
  const refs = [...text.matchAll(/docs\/reference\/[a-z0-9-]+\.md/g)].map((m) => m[0]);
  named.set(`docs/guides/${name}`, new Set(refs));
  const folder = /`(?:core\/example\/figures\/)?([a-z0-9-]+)\/`/g;
  const inTable = text.match(/\| Drawing \| Example \|[^]*?\n\n/)?.[0] || "";
  for (const m of inTable.matchAll(folder)) examples.add(`example/figures/${m[1]}/`);
}
const guideOf = (type) => (named.has(`docs/guides/${type}.md`) ? `docs/guides/${type}.md` : null);

const CATALOGUE = "figure catalogue";
const LEVELS = ["loaded", "guide", "reference", "catalogue", "example", "doc", "code"];
function level(path, loaded) {
  if (loaded.has(path)) return "loaded";
  if (path === CATALOGUE) return "catalogue";
  if ([...examples].some((dir) => path.startsWith(dir))) return "example";
  if (path.startsWith("docs/guides/")) return "guide";
  if (path.startsWith("docs/reference/")) return "reference";
  if (path.endsWith(".md")) return "doc";
  return "code";
}
const scratch = (path) => !path || /^(tmp|sessions|\.observations)\//.test(path);

const tasks = new Map();
for (const name of readdirSync(folder).filter((f) => f.endsWith(".jsonl"))) {
  let pending = [];
  let loaded = new Set(), loadedBytes = 0;
  for (const line of readFileSync(`${folder}/${name}`, "utf8").split("\n").filter(Boolean)) {
    const record = JSON.parse(line);
    if (record.kind === "start") {
      loaded = new Set(record.loaded.map((f) => f.path));
      loadedBytes = record.loaded.reduce((sum, f) => sum + f.bytes, 0);
    }
    if (record.kind === "event") pending.push(record);
    if (record.kind !== "exchange" || !record.type) continue;
    const key = `${name}#${record.n}`;
    if (!tasks.has(key)) tasks.set(key, { type: record.type, events: [], loaded, loadedBytes });
    const task = tasks.get(key);
    task.goal = record.goal;
    task.events.push(...pending);
    pending = [];
  }
}

const partsOf = (e) => (e.op === "read" ? [{ path: e.path, part: e.part }]
  : e.op === "run" ? [...e.reads, ...(e.cmd.includes("Figure ·") ? [{ path: CATALOGUE, part: "matches" }] : [])] : [])
  .filter((r) => !scratch(r.path));
const readsOf = (e) => partsOf(e).map((r) => r.path);

const byType = new Map();
for (const task of tasks.values()) {
  if (!byType.has(task.type)) byType.set(task.type, []);
  byType.get(task.type).push(task);
}
const types = [...byType.keys()].sort();
const count = (list) => list.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map());
const top = (map, n = 12) => [...map].sort((a, b) => b[1] - a[1]).slice(0, n);

function intended(list, guide) {
  let read = 0, beforeEdit = 0, edited = 0;
  const others = [];
  for (const task of list) {
    const reads = task.events.flatMap((e, i) => readsOf(e).map((p) => [p, i]));
    const firstEdit = task.events.findIndex((e) => e.op === "edit");
    const at = reads.find(([p]) => p === guide)?.[1];
    if (at != null) read++;
    if (firstEdit >= 0) { edited++; if (at != null && at < firstEdit) beforeEdit++; }
    others.push(...new Set(reads.map(([p]) => p).filter((p) => p.startsWith("docs/guides/") && p !== guide)));
  }
  return { read, beforeEdit, edited, others: count(others) };
}

function codeReads(list, guide) {
  const kinds = { edited: 0, beforeGuide: 0, lookup: 0 };
  const lookups = [];
  for (const task of list) {
    const guideAt = guide ? task.events.findIndex((e) => readsOf(e).includes(guide)) : -1;
    const seen = new Set();
    task.events.forEach((e, i) => {
      for (const path of readsOf(e)) {
        if (level(path, task.loaded) !== "code" || seen.has(path)) continue;
        seen.add(path);
        const editedLater = task.events.slice(i).some((x) => x.op === "edit" && x.path === path);
        if (editedLater) kinds.edited++;
        else if (guideAt < 0 || i < guideAt) kinds.beforeGuide++;
        else { kinds.lookup++; lookups.push(path); }
      }
    });
  }
  return { ...kinds, lookups: count(lookups) };
}

function disclosure(list, guide) {
  const bytes = Object.fromEntries(LEVELS.map((l) => [l, 0]));
  let whole = 0, ranged = 0;
  const offList = [], rereads = [], refsRead = new Set();
  for (const task of list) {
    bytes.loaded += task.loadedBytes;
    const last = new Map();
    for (const e of task.events) {
      if (e.op === "edit" && e.path) last.set(e.path, "edit");
      const parts = partsOf(e);
      for (const r of parts) {
        if (e.op === "run") bytes[level(r.path, task.loaded)] += e.bytes / parts.length;
        r.part && r.part !== "whole" ? ranged++ : whole++;
        if (level(r.path, task.loaded) === "reference") refsRead.add(r.path);
      }
      if (e.op !== "read" || scratch(e.path)) continue;
      const l = level(e.path, task.loaded);
      bytes[l] += e.bytes;
      if (last.get(e.path) === "read") rereads.push(e.path);
      last.set(e.path, "read");
      if (l === "reference") {
        if (guide && !named.get(guide).has(e.path)) offList.push(e.path);
      }
    }
  }
  for (const l of LEVELS) bytes[l] = Math.round(bytes[l] / list.length);
  const neverRead = guide ? [...named.get(guide)].filter((r) => !refsRead.has(r)) : [];
  return { bytes, whole, ranged, offList: count(offList), rereads: count(rereads), neverRead };
}

const shape = (cmd) => cmd.replace(/(?:[\w.-]+\/)+[\w.-]*|\b[\w-]+\.\w+\b/g, "<path>").replace(/\b\d+\b/g, "<n>");
const step = (e, loaded) =>
  e.op === "run" ? `run ${e.cmd.split(/\s+/).slice(0, 2).join(" ")}`
  : e.path ? `${e.op} ${level(e.path, loaded)}` : `${e.op} ${e.skill || e.subagent || e.tool}`;
const commands = count([...tasks.values()].flatMap((t) =>
  [...new Set(t.events.filter((e) => e.op === "run").map((e) => shape(e.cmd)))]));
const triples = count([...tasks.values()].flatMap((t) => {
  const steps = t.events.map((e) => step(e, t.loaded));
  return [...new Set(steps.slice(2).map((s, i) => `${steps[i]} → ${steps[i + 1]} → ${s}`))];
}));

function graph(list) {
  const nodes = new Map(), edges = new Map(), edited = new Set();
  for (const task of list) {
    const order = [...new Set(task.events.flatMap(readsOf))];
    order.forEach((p) => nodes.set(p, (nodes.get(p) || 0) + 1));
    order.slice(1).forEach((p, i) => edges.set(`${order[i]}\n${p}`, (edges.get(`${order[i]}\n${p}`) || 0) + 1));
    task.events.filter((e) => e.op === "edit").forEach((e) => edited.add(e.path));
  }
  const loaded = list[0].loaded;
  const W = 230, ROW = 22, columns = LEVELS.map((l) =>
    top(new Map([...nodes].filter(([p]) => level(p, loaded) === l)), 16).map(([p]) => p));
  const at = new Map();
  columns.forEach((col, c) => col.forEach((p, r) => at.set(p, [c * W + 10, r * ROW + 40])));
  const height = Math.max(...columns.map((c) => c.length)) * ROW + 50;
  const curves = [...edges].filter(([k]) => k.split("\n").every((p) => at.has(p))).map(([k, n]) => {
    const [[x1, y1], [x2, y2]] = k.split("\n").map((p) => at.get(p));
    const [sx, ex] = x2 > x1 ? [x1 + W - 30, x2] : [x1, x2 + W - 30];
    return `<path d="M${sx} ${y1} C${(sx + ex) / 2} ${y1} ${(sx + ex) / 2} ${y2} ${ex} ${y2}" stroke-width="${
      Math.min(1 + n, 8)}"><title>${esc(k.replace("\n", " → "))}: ${n}</title></path>`;
  });
  const labels = [...at].map(([p, [x, y]]) => `<text x="${x}" y="${y + 4}" class="${edited.has(p) ? "edited" : ""}">${
    esc(p.split("/").pop())} · ${nodes.get(p)}<title>${esc(p)}</title></text>`);
  const heads = LEVELS.map((l, c) => `<text x="${c * W + 10}" y="16" class="head">${l}</text>`);
  return `<svg width="${LEVELS.length * W}" height="${height}">${curves.join("")}${heads.join("")}${labels.join("")}</svg>`;
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const list = (map) => (map.size ? `<ul>${top(map).map(([k, n]) => `<li>${esc(k)} · ${n}</li>`).join("")}</ul>` : "–");
const table = (head, rows) => `<table><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr>${
  rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table>`;
const guided = types.filter(guideOf);

const sections = [
  ["Is each task's guide read?", table(["type", "tasks", "guide read", "before first edit", "other guides read"],
    guided.map((t) => { const r = intended(byType.get(t), guideOf(t));
      return [t, byType.get(t).length, r.read, `${r.beforeEdit} of ${r.edited} that edit`, list(r.others)]; }))],
  ["Why is code read?", `<p>Each code file a task read, once: edited later, read before its guide (or with no
    guide), or looked up after the guide without being edited, which may mean the docs lack it.</p>` +
    table(["type", "edited later", "before guide", "looked up", "most looked up"],
      types.map((t) => { const r = codeReads(byType.get(t), guideOf(t));
        return [t, r.edited, r.beforeGuide, r.lookup, list(r.lookups)]; }))],
  ["How much does each level disclose?", `<p>Bytes loaded per task, by level: the session's automatic context, then what Read loaded and what a
    Bash command printed, shared among the files it read; reads of a whole file
    or a range; references read that the guide does not name, and those it names that no task read;
    re-reads of a file with no edit to it in between.</p>` +
    table(["type", ...LEVELS, "whole / ranged", "off the guide's list", "named, never read", "re-read"],
      types.map((t) => { const r = disclosure(byType.get(t), guideOf(t));
        return [t, ...LEVELS.map((l) => r.bytes[l]), `${r.whole} / ${r.ranged}`, list(r.offList),
          r.neverRead.map(esc).join("<br>") || "–", list(r.rereads)]; }))],
  ["What work repeats?", `<p>Counted once per task, shown when two or more tasks share it.</p>
    <h3>Commands</h3>${list(new Map([...commands].filter(([, n]) => n > 1)))}
    <h3>Three calls in a row</h3>${list(new Map([...triples].filter(([, n]) => n > 1)))}`],
  ["Read paths", types.map((t) => `<h3>${t} · ${byType.get(t).length} tasks</h3>${graph(byType.get(t))}`).join("")],
  ["Files × task types", (() => {
    const files = count([...tasks.values()].flatMap((t) => [...new Set(t.events.flatMap(readsOf))]));
    return table(["file", ...types], top(files, 60).map(([f]) => [esc(f), ...types.map((t) => {
      const n = byType.get(t).filter((k) => k.events.some((e) => readsOf(e).includes(f))).length;
      return n ? `${n}/${byType.get(t).length}` : "";
    })]));
  })()],
];

writeFileSync(`${folder}/report.html`, `<!doctype html><meta charset="utf-8"><title>Session report</title>
<style>
body{font:13px system-ui,sans-serif;margin:24px;color:#111}table{border-collapse:collapse}
td,th{border:1px solid #ddd;padding:3px 8px;vertical-align:top;text-align:left}th{background:#f5f5f5}
ul{margin:0;padding-left:16px}svg path{fill:none;stroke:#2563eb;stroke-opacity:.35}
svg text{font:11px monospace}svg .head{font:bold 12px system-ui}svg .edited{fill:#b91c1c;font-weight:bold}
</style>
<h1>Session report</h1><p>${tasks.size} tasks from ${folder}/. Hover a graph edge or file for its details;
files in red were edited.</p>
${sections.map(([h, body]) => `<h2>${h}</h2>${body}`).join("\n")}`);
console.log(`${folder}/report.html: ${tasks.size} tasks; ${types.map((t) => `${t} ${byType.get(t).length}`).join(", ")}`);
