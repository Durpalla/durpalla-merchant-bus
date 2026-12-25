<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->


## Git Pull Rule (Mandatory Before Any Task)

Before starting any task (even a one-line change), always run in order:

```bash
git pull
git pull origin master
```

1. Pull the **current remote branch** first.
2. Then pull **`master`**.
3. Only start the task after both pulls succeed. If a pull fails, stop and resolve conflicts first (never use `--rebase`, `--force`, or `reset`).

Full rule synced in `.agents/rules/pull-before-edit.md` and `.cursor/rules/pull-before-edit.mdc`. Never delete or strip `.agents/rules/*`, `.cursor/rules/*`, or `AGENTS.md`.
