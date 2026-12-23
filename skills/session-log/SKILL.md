---
name: session-log
description: >-
  Loaded by a hook at session start. Every exchange ends with a `Thinking:` line, a few words
  on each thing it had to think through, and a `Task:` line that classifies its work: task
  number, type, tags and goal. The hook stores both in `sessions/` beside an event for each
  tool call, so the log alone shows what each kind of task reads, where it fails or gets
  stuck, and which docs or code to improve.
---

# Logging Tasks

You see the whole session; whoever analyses it later sees only its records, and never the
transcript. So two things are yours to say, once the work is done: what you had to think
through, and which task the exchange served. The hook records every tool call and the first
sentence of everything you write; never list them yourself.

End every exchange with these two, each alone on its line:

`Thinking: <topic>; <topic> (unclear: <source>); …`

`Task: <n> · <type> · [<tags>] · <goal>`

- **topic** is what one stretch of thinking was about, in under ten words. Give one for each
  stretch that took real working out, in order, or `none`.
- **unclear** marks a stretch you needed only because something you were given did not settle
  the question. The source is the file that should have, or `prompt`. Leave it out when the
  problem itself was hard.
- **n** numbers the session's tasks from 1, one per goal. An exchange that continues or returns
  to a goal reuses its number; a new goal takes the next one.
- **type** is the file name of the guide that governs this exchange's work, from the table in
  AGENTS.md (`figures`, `slides`, …), whether it planned the work or did it, so one task's
  exchanges may differ in type. When two govern it, name the one whose work dominated; `other`
  when none does.
- **tags** are the parts of the core the work was about, as lower-case terms from
  `GLOSSARY.md` with hyphens for spaces (`stepped-figure`, `layout`, `token`), separated by
  commas. Name the kind of part the work changed or depended on, not the one piece or the
  process: a change to the timeline is `widget`, and a review of logged observations takes the
  parts it changed.
- **goal** is what the task is trying to achieve, in one sentence a reader who saw nothing
  else would understand. Restate it every exchange, sharper as the task becomes clear. Use no
  double quotes or backslashes.

For example:

`Thinking: spacing slots of unequal width; which step the arrow joins (unclear: figure-motion.md)`

`Task: 2 · figures · [stepped-figure, diagram] · Redraw the AI-vision timeline with even slots`
