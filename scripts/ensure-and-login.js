#!/usr/bin/env node

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ensureSdk } = require('../src/ensure-sdk');

const extensionRoot = path.join(__dirname, '..');
const pinRoot = path.join(extensionRoot, 'pin');
const marker = path.join(extensionRoot, '.totem-sdk-ready');

function readVersion(fileName) {
    return fs.readFileSync(path.join(extensionRoot, fileName), 'utf8').trim();
}

ensureSdk({
    pinRoot,
    sdkVersion: readVersion('sdk-version'),
    acpVersion: readVersion('acp-adapter-version'),
    markerPath: marker
});

function resolveClaudeLogin() {
    const pinnedBin = path.join(pinRoot, 'node_modules', '.bin', 'claude');
    if (fs.existsSync(pinnedBin)) {
        return { command: pinnedBin, args: ['login'] };
    }
    const which = spawnSync('which', ['claude'], { encoding: 'utf8' });
    if (which.status === 0 && which.stdout.trim()) {
        return { command: which.stdout.trim(), args: ['login'] };
    }
    return undefined;
}

const login = resolveClaudeLogin();
if (!login) {
    process.stderr.write(
        'Pinned SDK is installed. Sign in with the Claude Code CLI (`claude login` on your PATH) '
        + 'or set ANTHROPIC_API_KEY for API key auth.\n'
    );
    process.exit(0);
}

const result = spawnSync(login.command, login.args, { stdio: 'inherit', cwd: extensionRoot, env: process.env });
process.exit(result.status ?? 1);