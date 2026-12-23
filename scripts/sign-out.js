#!/usr/bin/env node

// Totem's `signOut` script: signs this instance out with `claude auth logout`. Totem runs it with the instance's
// folder in CLAUDE_CONFIG_DIR, after the user confirms, and checks the status again once it ends.

const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findClaude } = require('../src/claude-auth');

const claude = findClaude(path.join(__dirname, '..', 'pin'));
if (!claude) {
    process.stderr.write('No Claude Code CLI found: neither the pinned one nor `claude` on the PATH.\n');
    process.exit(1);
}
const result = spawnSync(claude, ['auth', 'logout'], { stdio: 'inherit', env: process.env, timeout: 12000 });
process.exit(result.status ?? 1);
