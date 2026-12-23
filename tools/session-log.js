// Writes the session log to sessions/<session>.jsonl (Bun), run by the session-log hook with
// the hook's JSON on stdin. It only records, and never blocks the agent.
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
  const lines = verb === "sed" ? args.match(/(\d+)(?:,(\d+))?p/)
    : verb === "awk" && args.match(/NR\s*>=\s*(\d+)\s+NR\s*<=\s*(\d+)/);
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
    .replace(/\d*>+(?!=)&?\s*[^\s;|&]+/g, "");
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

// A Bash call's writes are the non-empty files git knows whose mtime falls within the call,
// reverts included, so a file another session writes at the same moment is counted here too.
// The sandbox recreates empty placeholders (such as .bash_profile) for every command.
function written(ms) {
  if (ms == null) return [];
  const since = Date.now() - ms;
  const git = Bun.spawnSync(["git", "ls-files", "-z", "-c", "-o", "--exclude-standard"], { cwd: root });
  return [...new Set(git.stdout.toString().split("\0"))]
    .filter((f) => { const s = f && existsSync(join(root, f)) && statSync(join(root, f)); return s && s.isFile() && s.size > 0 && s.mtimeMs >= since; })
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
    case "Edit": case "MultiEdit": case "Write": case "NotebookEdit": {
      const lines = (key) => (args.edits || [args]).reduce((n, e) => n + (e[key] == null ? 0 : e[key].split("\n").length), 0);
      return { ...base, op: "edit", path: repoPath(args.file_path || args.notebook_path),
        removed: lines("old_string"), added: lines("new_string") + lines("content") + lines("new_source") };
    }
    case "Grep": case "Glob":
      return { ...base, op: "search", path: repoPath(args.path || "."), pattern: args.pattern };
    case "Bash": {
      const writes = written(duration_ms);
      const cmd = args.command.split(root + "/").join("");
      return { ...base, op: "run", cmd: writes.length ? cmd : cmd.slice(0, 300),
        reads: bashReads(args.command), writes };
    }
    case "AskUserQuestion":
      return { ...base, op: "ask", answers: args.answers ?? response?.answers ?? null,
        questions: (args.questions || []).map((q) => ({ question: q.question, options: (q.options || []).map((o) => o.label) })) };
    case "mcp__ccd_turn__wrap_up":
      return { ...base, op: "wrap_up", ask: args.ask ?? null, recap: args.recap ?? null };
    case "WebSearch": case "ToolSearch":
      return { ...base, op: "search", query: args.query };
    case "Skill":
      return { ...base, op: "skill", skill: args.skill };
    case "Agent": case "Task":
      return { ...base, op: "agent", subagent: args.subagent_type || "general-purpose" };
    default:
      return { ...base, op: "other" };
  }
}

const jsonLines = (file) => (existsSync(file || "") ? readFileSync(file, "utf8").split("\n") : [])
  .flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
const firstSentence = (text) => text.trim().split(/(?<=[.!?])\s|\n/)[0].slice(0, 300);

// A Task line, as the session-log skill asks for it; one that does not parse is kept as written.
function task(line) {
  const [, n, type, tags, goal] = line.match(/^(\d+) · ([a-z-]+) · \[([^\]]*)\] · (.+)$/) || [];
  const known = type === "other" || existsSync(join(root, skills, "../docs/guides", `${type}.md`));
  if (!goal || !known) return { line };
  return { n: Number(n), type, tags: tags.split(",").map((t) => t.trim()).filter(Boolean), goal: goal.trim() };
}

// A Thinking line's topics in order, each with the source that left it unclear, if one did.
const thoughts = (line) => (/^none\b/i.test(line) ? [] : line.split(";").map((t) => t.trim()).filter(Boolean).map((t) => {
  const [, about, unclear] = t.match(/^(.*?)\s*\(unclear: (.+)\)\.?$/) || [, t];
  return { about, ...(unclear && { unclear }) };
}));

// What a failed Bash call still read: nothing when it never ran, else the files it did not miss.
function failedReads({ name, input }, text) {
  if (name !== "Bash" || !text.startsWith("Exit code")) return {};
  return { cmd: input.command.split(root + "/").join("").slice(0, 300),
    reads: bashReads(input.command).filter((r) => !text.includes(`${r.path}: No such file`)) };
}

// A shell error ends with its cause, after whatever the command printed first.
function failure(text) {
  const [, code, output] = text.match(/^(Exit code \d+)\n([^]*)$/) || [];
  return code ? `${code}\n${output.trim().slice(-300)}` : text.slice(0, 300);
}

// Calls that last until the user answers. A wait record marks where one, or a permission prompt,
// starts waiting for the user.
const ASKS_USER = new Set(["AskUserQuestion", "ExitPlanMode", "mcp__ccd_session__start_session"]);

// The exchange's waits for an answer, its failed tool calls, a note when each block the agent wrote or thought ended,
// with its first sentence, empty for thinking the transcript withholds,
// and its last Thinking, Task and Observations lines, read from the transcript entries since the last
// prompt or exchange in the log, as the Stop hook can run twice in one exchange.
function exchange() {
  const since = jsonLines(log).filter((r) => r.kind === "prompt" || r.kind === "exchange").pop()?.at || "";
  const records = [], calls = new Map();
  let observations = "", line = "", thinking = null;
  for (const entry of jsonLines(input.transcript_path)) {
    if (entry.isSidechain || !(entry.timestamp >= since) || !Array.isArray(entry.message?.content)) continue;
    for (const block of entry.message.content) {
      if (block.type === "tool_use") {
        calls.set(block.id, block);
        if (ASKS_USER.has(block.name)) records.push({ kind: "wait", at: entry.timestamp, tool: block.name, agent: "main", answer: true });
      }
      if (block.type === "tool_result" && block.is_error) {
        const text = typeof block.content === "string" ? block.content : (block.content || []).map((c) => c.text || "").join(" ");
        const call = calls.get(block.tool_use_id) || {};
        records.push({ kind: "event", at: entry.timestamp, tool: call.name || null, agent: "main",
          bytes: text.length, ms: null, op: "failed", error: failure(text), ...failedReads(call, text) });
      }
      const text = entry.type !== "assistant" ? "" : block.type === "text" ? block.text : block.type === "thinking" ? block.thinking : "";
      if (entry.type !== "assistant" || (block.type !== "thinking" && !text?.trim())) continue;
      if (block.type !== "thinking" && block.type !== "text") continue;
      records.push({ kind: "note", at: entry.timestamp, from: block.type, text: firstSentence(text || "") });
      if (block.type !== "text") continue;
      observations = [...text.matchAll(/^Observations: (.+)$/gm)].pop()?.[1].trim() || observations;
      thinking = [...text.matchAll(/^Thinking: (.+)$/gm)].pop()?.[1].trim() || thinking;
      line = [...text.matchAll(/^Task: (.+)$/gm)].pop()?.[1].trim() || line;
    }
  }
  return { records, observations, thinking: thinking && thoughts(thinking), task: line ? task(line) : null };
}

switch (input.hook_event_name) {
  case "UserPromptSubmit":
    write({ kind: "prompt", text: input.prompt });
    break;
  case "PermissionRequest":
    write({ kind: "wait", tool: input.tool_name, agent: input.agent_type || "main" });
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
    const { records, observations, thinking, task } = exchange();
    for (const record of records) write(record);
    // timedBlocks tells the report that every block has a note, so its time can be split.
    write({ kind: "exchange", observations, thinking, task, timedBlocks: true });
    break;
  }
}
