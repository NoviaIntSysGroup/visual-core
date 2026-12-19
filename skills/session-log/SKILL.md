---
name: session-log
description: >-
  Loaded by a hook at session start. Every exchange ends with a `Task:` line saying which task
  the exchange worked on and what type it is. The hook stores it in `sessions/`, after an event
  for each tool call of the exchange, so later analysis can compare what each type of task
  reads with the guide it should.
---

# Logging Tasks

You see the whole session; whoever analyses it later sees only its records. So the decisions
that need that context are yours: which task an exchange belongs to, and what type it is. The
hook records every tool call you make; never list them yourself.

End every exchange with one line:

`Task: <n> · <type> · <goal>`

- **n** numbers the session's tasks from 1. An exchange that continues or returns to an
  earlier task reuses its number; one that starts a new task takes the next one.
- **type** is the file name of the guide that governs the task, from the table in AGENTS.md
  (`figures`, `slides`, …), whether the exchange plans the work or does it. When two govern
  it, name the one whose work dominates; `other` when none does.
- **goal** is what the task is trying to achieve, in one sentence a reader who saw nothing
  else would understand. Restate it every exchange, sharper as the task becomes clear. Use no
  double quotes or backslashes.

For example: `Task: 2 · figures · Redraw the AI-vision timeline with evenly spaced slots`.
