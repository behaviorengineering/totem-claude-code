#!/usr/bin/env node

const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { resolveAcpExecutable } = require('./src/resolve-sdk');

const extensionRoot = __dirname;
const sdkSource = process.env.TOTEM_CLAUDE_CODE_SDK_SOURCE || 'pinned';
const pinRoot = process.env.TOTEM_CLAUDE_CODE_PIN_ROOT || path.join(extensionRoot, 'pin');

const executable = resolveAcpExecutable({
    extensionRoot,
    sdkSource,
    pinRoot,
    globalBin: process.env.TOTEM_CLAUDE_CODE_GLOBAL_ACP
});
if (!executable) {
    process.stderr.write('Claude Code SDK is not installed. Run Install pinned SDK on the Claude Code extension.\n');
    process.exit(1);
}

const marker = path.join(extensionRoot, '.totem-sdk-ready');
try {
    fs.mkdirSync(path.dirname(marker), { recursive: true });
    fs.writeFileSync(marker, `${Date.now()}\n`);
} catch {
    // Totem also checks after ensureSdk; a failed marker must not block the agent.
}

const env = { ...process.env, CLAUDE_CODE_ARTIFACT: '1' };
const run = executable.endsWith('.js') ? { command: process.execPath, args: [executable] } : { command: executable, args: [] };
const child = spawn(run.command, run.args, { stdio: 'inherit', env });
child.on('exit', code => process.exit(code ?? 1));
child.on('error', err => {
    process.stderr.write(`${err.message}\n`);
    process.exit(1);
});