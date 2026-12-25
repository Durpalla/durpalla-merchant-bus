# Pull before starting any task

Before starting any task (and before any edit, even a one-line change), update git in this exact order.

## Mandatory order

1. Pull the **current remote branch** first.
2. Then pull **`master`**. This step is mandatory on every branch, including `dev` and feature branches.
3. Only start the task after both pulls succeed.

```bash
git pull
git pull origin master
```

## If a pull fails

Stop. Resolve conflicts first, then continue the task. Do not work or edit on top of a failed or half-finished pull.

Do not use `--rebase`, `--force`, or `reset` to force a pull to succeed.
