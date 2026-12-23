import { expect } from 'chai';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { findClaude, statusReport } from './claude-auth';

describe('statusReport', () => {
    it('names the email Claude Code is signed in with', () => {
        expect(statusReport('{ "loggedIn": true, "authMethod": "claude.ai", "email": " me@example.com " }'))
            .to.deep.equal({ signedIn: true, account: 'me@example.com' });
    });

    it('says signed in with no account when Claude Code names no email, as with an API key', () => {
        expect(statusReport('{ "loggedIn": true, "authMethod": "api_key" }')).to.deep.equal({ signedIn: true });
    });

    it('says signed out when nobody is signed in', () => {
        expect(statusReport('{ "loggedIn": false, "authMethod": "none" }')).to.deep.equal({ signedIn: false });
    });

    it('says nothing when the output is not Claude Code\'s status', () => {
        expect(statusReport('Not logged in')).to.equal(undefined);
        expect(statusReport('{ "authMethod": "none" }')).to.equal(undefined);
        expect(statusReport('')).to.equal(undefined);
    });
});

describe('findClaude', () => {
    const pinRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'totem-claude-auth-'));

    after(() => fs.rmSync(pinRoot, { recursive: true, force: true }));

    it('prefers the pinned CLI when the pin has it', () => {
        const bin = path.join(pinRoot, 'node_modules', '.bin');
        fs.mkdirSync(bin, { recursive: true });
        fs.writeFileSync(path.join(bin, 'claude'), '');
        expect(findClaude(pinRoot)).to.equal(path.join(bin, 'claude'));
    });
});
