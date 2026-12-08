// Installs pinned SDK and ACP adapter versions with npm into a storage folder.

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

/**
 * @param {{ pinRoot: string, sdkVersion: string, acpVersion: string, npmPath?: string, markerPath?: string }} options
 */
function ensureSdk(options) {
    const npm = options.npmPath ?? 'npm';
    const pinRoot = options.pinRoot;
    fs.mkdirSync(pinRoot, { recursive: true });
  const packageJson = {
        name: 'totem-claude-code-pin',
        private: true,
        dependencies: {
            '@anthropic-ai/claude-agent-sdk': options.sdkVersion,
            '@agentclientprotocol/claude-agent-acp': options.acpVersion
        }
    };
    fs.writeFileSync(path.join(pinRoot, 'package.json'), `${JSON.stringify(packageJson, undefined, 2)}\n`);
    const result = spawnSync(npm, ['install', '--omit=dev', '--no-audit', '--no-fund'], {
        cwd: pinRoot,
        stdio: 'pipe',
        encoding: 'utf8'
    });
    if (result.status !== 0) {
        throw new Error(result.stderr || result.stdout || `npm install exited ${result.status}`);
    }
    if (options.markerPath) {
        fs.mkdirSync(path.dirname(options.markerPath), { recursive: true });
        fs.writeFileSync(options.markerPath, `${options.sdkVersion}\n${options.acpVersion}\n`);
    }
}

module.exports = { ensureSdk };