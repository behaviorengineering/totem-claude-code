# Claude Code harness for Totem

This VS Code extension is a **Totem harness** only. It contributes `claude-code` on `contributes.totemHarnesses`. Totem installs it from the Extensions view, pins the Agent SDK into this extension's `pin/` folder, and starts `claude-agent-acp` over ACP.

## Requirements

- Node.js and npm for the pinned SDK install (Totem runs this during **Set up a harness…**)
- Claude Code sign-in: `claude login` on your PATH, or `ANTHROPIC_API_KEY` for API key auth

## Install in Totem

1. Pack a vsix (see below) or download a release artifact.
2. In Totem, open **Extensions**.
3. Choose **Install from VSIX…** and pick `totem-claude-code-0.1.1.vsix`.
4. On the new chat page, use **Set up a harness…**, pick **Claude Code**, choose a logo colour, and complete sign-in when Totem opens a terminal (`scripts/ensure-and-login.js`).

## Pack the vsix

```sh
npx --yes @vscode/vsce package
```

## Run unit tests

```sh
npm install --save-dev mocha chai ts-node @types/mocha @types/chai
npm test
```

Real `ensureSdk` tests need network unless `TOTEM_SKIP_NPM_ENSURE=1` (they skip npm install).

## How Totem runs this harness

| Field | Value |
| --- | --- |
| Harness id | `claude-code` |
| Program | `./wrapper.js` |
| Sign-in | `./scripts/ensure-and-login.js` (pins SDK, then `claude login` when available) |
| Ready | `.totem-sdk-ready` on the extension folder |
| Status | `./scripts/status.js` (`claude auth status --json`, printed as `{ "signedIn": ..., "account": ... }` with the email Claude Code signed in with) |
| Sign-out | `./scripts/sign-out.js` (`claude auth logout`) |
| Logo | `logo.svg`, the Claude glyph from [@vscode/codicons](https://github.com/microsoft/vscode-codicons) (CC BY 4.0), drawn in the colour the user picks |

Totem runs the sign-in, status and sign-out scripts with an instance's folder in `CLAUDE_CONFIG_DIR`, so each instance signs in, reports and signs out on its own account.

Totem does not ship Claude Code. This extension owns the pinned SDK under `pin/`.

## License

MIT. See [LICENSE](LICENSE).