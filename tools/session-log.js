// Writes the session log to sessions/<session>.jsonl (Bun), run by the session-log hook with
// the hook's JSON on stdin.
import { appendFileSync, existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const input = JSON.parse(await Bun.stdin.text());
const root = realpathSync(process.env.CLAUDE_PROJECT_DIR || ".");
const skills = existsSync(join(root, "core/skills")) ? "core/skills" : "skills";
const log = join(root, "sessions", `${input.session_id}.jsonl`);
const write = (record) => appendFileSync(log, JSON.stringify({ at: new Date().toISOString(), ...record }) + "\n");

function repoPath(name) {
  if (!name) return null;
  const path = relative(root, name.startsWith("/") ? name : join(root, name));
  return path.startsWith("..") ? null : path.replace(/^core\//, "");
}

const READ_VERBS = new Set(["cat", "head", "tail", "sed", "grep", "awk", "diff", "cut", "nl", "less"]);
function bashPart(verb, args) {
  const n = args.match(/(?:-n\s*|-)(\d+)\b/)?.[1] || "10";
  if (verb === "head") return `1-${n}`;
  if (verb === "tail") return `end-${n}`;
  if (verb === "grep") return "matches";
  const lines = verb === "sed" && args.match(/(\d+)(?:,(\d+))?p/);
  return lines ? `${lines[1]}-${lines[2] || lines[1]}` : "whole";
}
function files(arg) {
  const name = arg.startsWith(root + "/") ? arg.slice(root.length + 1) : arg;
  if (!/[*?[]/.test(name)) return [name.startsWith("/") ? name : join(root, name)];
  return name.startsWith("/") ? [] : [...new Bun.Glob(name).scanSync({ cwd: root })].map((f) => join(root, f));
}
function bashReads(command) {
  const reads = [];
  const plain = command
    .replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[^]*?\n\s*\2(?=\n|$)/g, "$3")
    .replace(/"[^"]*"|'[^']*'/g, (quoted) => quoted.replace(/[|;&\n]/g, " "))
    .replace(/\d*>+&?\s*[^\s;|&]+/g, "");
  for (const statement of plain.split(/[;&\n]/)) {
    const stages = statement.split("|").map((stage) =>
      stage.trim().replace(/^(do|then|else|\{|\()\s+/, "").split(/\s+/));
    stages.forEach(([verb, ...args], i) => {
      if (!READ_VERBS.has(verb)) return;
      const [next, ...nextArgs] = stages[i + 1] || [];
      const part = verb === "cat" && ["head", "tail", "sed"].includes(next)
        ? bashPart(next, nextArgs.join(" ")) : bashPart(verb, args.join(" "));
      for (const arg of args.map((a) => a.replace(/["']/g, ""))) {
        if (!arg || arg.startsWith("-")) continue;
        for (const file of files(arg)) {
          const path = existsSync(file) && statSync(file).isFile() && repoPath(file);
          if (path) reads.push({ path, part });
        }
      }
    });
  }
  return reads;
}

// A Bash call's writes are the files git sees as changed whose mtime falls within the call, so a
// file another session writes at the same moment is counted here too.
function written(ms) {
  if (ms == null) return [];
  const since = Date.now() - ms;
  const git = Bun.spawnSync(["git", "ls-files", "-z", "-m", "-o", "--exclude-standard"], { cwd: root });
  return [...new Set(git.stdout.toString().split("\0"))]
    .filter((f) => f && existsSync(join(root, f)) && statSync(join(root, f)).mtimeMs >= since)
    .map((f) => repoPath(join(root, f)));
}

const size = (value) => (value == null ? 0 : typeof value === "string" ? value.length : JSON.stringify(value).length);

function event({ tool_name: tool, tool_input: args = {}, tool_response: response, agent_type, duration_ms }) {
  const base = { tool, agent: agent_type || "main", bytes: size(response), ms: duration_ms ?? null };
  switch (tool) {
    case "Read": {
      const file = response?.file || {};
      const whole = !file.numLines || file.numLines >= file.totalLines;
      return { ...base, op: "read", path: repoPath(args.file_path), bytes: size(file.content ?? response),
        part: whole ? "whole" : `${file.startLine}-${file.startLine + file.numLines - 1}`, lines: file.totalLines ?? null };
    }
    case "Edit": case "MultiEdit": case "Write": case "NotebookEdit":
      return { ...base, op: "edit", path: repoPath(args.file_path || args.notebook_path) };
    case "Grep": case "Glob":
      return { ...base, op: "search", path: repoPath(args.path || "."), pattern: args.pattern };
    case "Bash": {
      const writes = written(duration_ms);
      const cmd = args.command.split(root + "/").join("");
      return { ...base, op: "run", cmd: writes.length ? cmd : cmd.slice(0, 300),
        reads: bashReads(args.command), writes };
    }
    case "AskUserQuestion":
      return { ...base, op: "ask", answers: args.answers ?? response?.answers ?? null };
    case "Skill":
      return { ...base, op: "skill", skill: args.skill };
    case "Agent": case "Task":
      return { ...base, op: "agent", subagent: args.subagent_type || "general-purpose" };
    default:
      return { ...base, op: "other" };
  }
}

function closingLines() {
  let text = input.last_assistant_message;
  if (text == null && existsSync(input.transcript_path || ""))
    text = readFileSync(input.transcript_path, "utf8").split("\n").slice(-4).join("\n");
  const last = (re) => [...(text || "").matchAll(re)].pop()?.[1]?.trim() || "";
  const task = last(/Task: (\d+ [^"\\\n]*)/g);
  const [, n, type, goal] = task.match(/^(\d+) · ([a-z-]+) · (.+)$/) || [];
  return { task, n: n ? Number(n) : null, type: type || "", goal: goal || "",
    observations: last(/Observations: ([^"\\\n]*)/g) };
}

switch (input.hook_event_name) {
  case "UserPromptSubmit":
    write({ kind: "prompt", text: input.prompt });
    break;
  case "PostToolUse": {
    const { writes = [], ...record } = event(input);
    write({ kind: "event", ...record });
    for (const path of writes)
      write({ kind: "event", tool: record.tool, agent: record.agent, bytes: 0, ms: null, op: "edit", path });
    break;
  }
  case "SessionStart": {
    const skill = join(root, skills, "session-log/SKILL.md");
    console.log(`The session-log skill (${skills}/session-log/SKILL.md), loaded by a hook:\n`);
    console.log(readFileSync(skill, "utf8"));
    const loaded = ["CLAUDE.md", "AGENTS.md"].map((f) => join(root, f)).concat(skill).filter(existsSync);
    write({ kind: "start", loaded: loaded.map((f) => ({ path: repoPath(f), bytes: statSync(f).size })) });
    break;
  }
  case "Stop": {
    const { task, n, type, goal, observations } = closingLines();
    const record = { n, type, goal, observations };
    // The Stop hook blocks at most once; when it already has, record what there is.
    if (input.stop_hook_active) { write({ kind: "exchange", ...record }); break; }
    const known = type === "other" || existsSync(join(root, skills, "../docs/guides", `${type}.md`));
    const reason = !task
      ? "End the exchange with the Task line the session-log skill describes, before the Observations line."
      : !goal || !known
        ? `The Task line must read Task: <n> · <type> · <goal>, with a type that is a guide in docs/guides/, or other. Write it again.`
        : null;
    if (reason) console.log(JSON.stringify({ decision: "block", reason }));
    else write({ kind: "exchange", ...record });
    break;
  }
}
