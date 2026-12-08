// Plain resolver for the ACP executable Totem spawns. No vscode API.

const fs = require('node:fs');
const path = require('node:path');

/**
 * @param {{ extensionRoot: string, sdkSource?: string, globalBin?: string, pinRoot?: string }} options
 * @returns {string | undefined}
 */
function resolveAcpExecutable(options) {
    const test = process.env.TOTEM_CLAUDE_SDK;
    if (test) {
        return test;
    }
    if (options.sdkSource === 'global' && options.globalBin) {
        return options.globalBin;
    }
    const pinned = options.pinRoot
        ? path.join(options.pinRoot, 'node_modules', '.bin', 'claude-agent-acp')
        : path.join(options.extensionRoot, 'pin', 'node_modules', '.bin', 'claude-agent-acp');
    if (fs.existsSync(pinned)) {
        return pinned;
    }
    return undefined;
}

module.exports = { resolveAcpExecutable };