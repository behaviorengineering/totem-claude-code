// Plain helpers for the status and sign-out scripts Totem runs. No vscode API.

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

/**
 * The Claude Code CLI: the pinned one when the pin has it, else `claude` on the PATH.
 * @param {string} pinRoot
 * @returns {string | undefined}
 */
function findClaude(pinRoot) {
    const pinned = path.join(pinRoot, 'node_modules', '.bin', 'claude');
    if (fs.existsSync(pinned)) {
        return pinned;
    }
    const which = spawnSync('which', ['claude'], { encoding: 'utf8' });
    return which.status === 0 && which.stdout.trim() ? which.stdout.trim() : undefined;
}

/**
 * What Totem's `status` script prints, from `claude auth status --json`: `{ signedIn, account }`, the account being
 * the email Claude Code signed in with. Undefined when the output is not that JSON. Claude Code exits 1 when nobody is
 * signed in, so the caller reads the output whatever the exit code.
 * @param {string} stdout
 * @returns {{ signedIn: boolean, account?: string } | undefined}
 */
function statusReport(stdout) {
    let parsed;
    try {
        parsed = JSON.parse(stdout);
    } catch {
        return undefined;
    }
    if (!parsed || typeof parsed !== 'object' || typeof parsed.loggedIn !== 'boolean') {
        return undefined;
    }
    if (!parsed.loggedIn) {
        return { signedIn: false };
    }
    const email = typeof parsed.email === 'string' && parsed.email.trim() ? parsed.email.trim() : undefined;
    return email ? { signedIn: true, account: email } : { signedIn: true };
}

module.exports = { findClaude, statusReport };
