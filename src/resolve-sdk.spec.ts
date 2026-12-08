import { expect } from 'chai';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveAcpExecutable } from './resolve-sdk';

describe('resolveAcpExecutable', () => {
    const extensionRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'totem-claude-resolve-'));

    after(() => {
        fs.rmSync(extensionRoot, { recursive: true, force: true });
        delete process.env.TOTEM_CLAUDE_SDK;
    });

    it('prefers TOTEM_CLAUDE_SDK over pin or global', () => {
        const stub = path.join(extensionRoot, 'stub-acp');
        fs.writeFileSync(stub, '');
        process.env.TOTEM_CLAUDE_SDK = stub;
        expect(resolveAcpExecutable({ extensionRoot, sdkSource: 'global', globalBin: '/global/bin' }))
            .to.equal(stub);
    });

    it('uses global only when sdkSource is global', () => {
        delete process.env.TOTEM_CLAUDE_SDK;
        const pinRoot = path.join(extensionRoot, 'pin');
        const binDir = path.join(pinRoot, 'node_modules', '.bin');
        fs.mkdirSync(binDir, { recursive: true });
        const pinned = path.join(binDir, 'claude-agent-acp');
        fs.writeFileSync(pinned, '');
        expect(resolveAcpExecutable({ extensionRoot, sdkSource: 'pinned', pinRoot })).to.equal(pinned);
        expect(resolveAcpExecutable({ extensionRoot, sdkSource: 'pinned', pinRoot, globalBin: '/global/bin' }))
            .to.equal(pinned);
    });

    it('returns undefined when pin is missing and sdkSource is pinned', () => {
        delete process.env.TOTEM_CLAUDE_SDK;
        const empty = path.join(extensionRoot, 'empty-pin');
        fs.mkdirSync(empty, { recursive: true });
        expect(resolveAcpExecutable({ extensionRoot, sdkSource: 'pinned', pinRoot: empty })).to.equal(undefined);
    });
});