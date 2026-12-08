const fs = require('node:fs');
const path = require('node:path');
const vscode = require('vscode');
const { ensureSdk } = require('./src/ensure-sdk');

function readVersion(fileName) {
    return fs.readFileSync(path.join(__dirname, fileName), 'utf8').trim();
}

async function runEnsureSdk(context) {
    const pinRoot = path.join(context.extensionPath, 'pin');
    const marker = path.join(context.extensionPath, '.totem-sdk-ready');
    ensureSdk({
        pinRoot,
        sdkVersion: readVersion('sdk-version'),
        acpVersion: readVersion('acp-adapter-version'),
        markerPath: marker
    });
    vscode.window.showInformationMessage('Claude Code pinned SDK installed.');
}

function activate(context) {
    const ensure = vscode.commands.registerCommand('totem.claudeCode.ensureSdk', async () => {
        try {
            await runEnsureSdk(context);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            vscode.window.showErrorMessage(`Install pinned SDK failed: ${message}`);
        }
    });
    context.subscriptions.push(ensure);
}

module.exports = { activate, runEnsureSdk };