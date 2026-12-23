#!/usr/bin/env node

// Totem's `status` script: prints who this instance is signed in as, from `claude auth status --json`. Totem runs it
// with the instance's folder in CLAUDE_CONFIG_DIR, and reads `{ "signedIn": ..., "account": ... }` from the last line.

const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { findClaude, statusReport } = require('../src/claude-auth');

const claude = findClaude(path.join(__dirname, '..', 'pin'));
if (!claude) {
    process.stderr.write('No Claude Code CLI found: neither the pinned one nor `claude` on the PATH.\n');
    process.exit(1);
}
const result = spawnSync(claude, ['auth', 'status', '--json'], { encoding: 'utf8', env: process.env, timeout: 12000 });
const report = statusReport(result.stdout ?? '');
if (!report) {
    process.stderr.write(`Claude Code did not report its sign-in.${result.stderr ? `\n${result.stderr}` : '\n'}`);
    process.exit(1);
}
process.stdout.write(`${JSON.stringify(report)}\n`);
