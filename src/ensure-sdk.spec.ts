import { expect } from 'chai';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ensureSdk } from './ensure-sdk';

describe('ensureSdk', () => {
    it('runs npm install in a temp pin folder', function () {
        this.timeout(120000);
        if (process.env.TOTEM_SKIP_NPM_ENSURE === '1') {
            this.skip();
        }
        const pinRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'totem-claude-ensure-'));
        try {
            ensureSdk({
                pinRoot,
                sdkVersion: '0.3.296',
                acpVersion: '0.114.0',
                markerPath: path.join(pinRoot, 'ready.marker')
            });
            expect(fs.existsSync(path.join(pinRoot, 'node_modules', '.bin', 'claude-agent-acp'))).to.equal(true);
            expect(fs.existsSync(path.join(pinRoot, 'ready.marker'))).to.equal(true);
        } finally {
            fs.rmSync(pinRoot, { recursive: true, force: true });
        }
    });
});