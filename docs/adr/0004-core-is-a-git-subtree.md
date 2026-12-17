# The Core Is A Git Subtree

Each project holds its own copy of the core in `core/`, added with `git subtree`. It was the
best way found to reuse the core across projects while letting each one choose between pulling
in new changes and keeping an old version. The cost is that a fix reaches a project only when
someone pulls it there.
