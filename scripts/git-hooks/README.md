# Git Hooks

This directory contains git hooks for the project.

## Installation

To install the git hooks, run:

```bash
# From project root
bash scripts/git-hooks/install.sh
```

## Pre-commit Hook

The pre-commit hook:
- ✅ Checks only changed/staged files (not entire codebase)
- 🎨 Shows colorized error messages
- 🔧 Runs ESLint on changed JS/TS files
- 📝 Runs TypeScript compiler check when TS files change
- ⚡ Fast execution since it only processes modified files

### Bypass Hook (One-time)

If you need to bypass the hook for a single commit:

```bash
git commit -m "your message" --no-verify
```

### Features

- **Selective checking**: Only lints and type-checks changed files
- **Color-coded output**: 
  - 🟢 Green: Success messages
  - 🔴 Red: Error messages  
  - 🟡 Yellow: ESLint errors
  - 🔵 Blue/Cyan: TypeScript errors with colored paths
  - 🟣 Purple: Command suggestions
- **Performance optimized**: Skips checks when no relevant files changed