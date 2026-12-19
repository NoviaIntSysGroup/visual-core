#!/bin/sh
# Hook for the session log: hands each hook input to tools/session-log.js.
dir=${CLAUDE_PROJECT_DIR:-.}
tool=$dir/core/tools/session-log.js
[ -f "$tool" ] || tool=$dir/tools/session-log.js
exec bun run "$tool"
