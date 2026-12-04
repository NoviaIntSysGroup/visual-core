// Heat map of which files each type of task reads, from the session logs (Bun), run from the
// project root: bun run core/tools/session-heatmap.js
// Writes sessions/heatmap.html: one row per file read, one column per task type, each cell the
// share of that type's tasks that read the file. Hovering a cell lists those tasks' goals.
// Only files git would see count, so scratch and log folders drop out; new files do not.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execSync } from "node:child_process";

// The hook stores core files without their `core/` prefix, so the same is done here.
const files = new Set(
  execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8" })
    .split("\n")
    .map((f) => f.replace(/^core\//, "")),
);

const reads = new Map(); // file -> Map(type -> Set(taskKey))
const tasks = new Map(); // type -> Map(taskKey -> goal), the goal as last restated

// One record per turn. A turn with no type (interrupted) passes its reads to the next turn.
for (const name of readdirSync("sessions").filter((f) => f.endsWith(".jsonl"))) {
  let pending = [];
  for (const line of readFileSync(`sessions/${name}`, "utf8").split("\n").filter(Boolean)) {
    const turn = JSON.parse(line);
    pending.push(...(turn.reads || []).filter((f) => files.has(f)));
    if (!turn.type) continue;
    const key = `${name}#${turn.n}`;
    if (!tasks.has(turn.type)) tasks.set(turn.type, new Map());
    tasks.get(turn.type).set(key, turn.goal);
    for (const file of pending) {
      if (!reads.has(file)) reads.set(file, new Map());
      const byType = reads.get(file);
      if (!byType.has(turn.type)) byType.set(turn.type, new Set());
      byType.get(turn.type).add(key);
    }
    pending = [];
  }
}

const cols = [...tasks.keys()].sort();
const count = (file, type) => reads.get(file).get(type)?.size || 0;
const total = (file) => cols.reduce((sum, type) => sum + count(file, type), 0);
const rows = [...reads.keys()].sort((a, b) => total(b) - total(a) || a.localeCompare(b));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

const cell = (file, type) => {
  const keys = [...(reads.get(file).get(type) || [])];
  if (!keys.length) return "<td></td>";
  const share = keys.length / tasks.get(type).size;
  const goals = keys.map((k) => `• ${tasks.get(type).get(k)}`).join("\n");
  const ink = share > 0.5 ? "#fff" : "inherit";
  return `<td title="${esc(goals)}" style="background:rgba(37,99,235,${0.15 + 0.85 * share});color:${ink}">${
    keys.length}/${tasks.get(type).size}</td>`;
};
const html = `<!doctype html><meta charset="utf-8"><title>Session read heat map</title>
<style>
body{font:13px system-ui,sans-serif;margin:24px;background:#fff;color:#111}
table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:3px 8px}
td{text-align:center;min-width:64px;cursor:default}td:first-child{text-align:left;font-family:monospace}
th{position:sticky;top:0;background:#f5f5f5}
</style>
<h1>Files read × task type</h1>
<p>Cell = tasks of that type that read the file / all tasks of that type; colour is that share.
Hover a cell for the tasks' goals. ${rows.length} files.</p>
<table><tr><th>file</th>${cols.map((t) => `<th>${t}<br><small>${tasks.get(t).size} tasks</small></th>`).join("")}</tr>
${rows.map((f) => `<tr><td>${f}</td>${cols.map((t) => cell(f, t)).join("")}</tr>`).join("\n")}
</table>`;
writeFileSync("sessions/heatmap.html", html);
console.log(`${rows.length} files; tasks per type: ${cols.map((t) => `${t} ${tasks.get(t).size}`).join(", ")}`);
