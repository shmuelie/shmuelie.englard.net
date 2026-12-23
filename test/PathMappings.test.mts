import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
    buildNodeModulePathMappings,
    resolveExactDependencyVersion
} from '../gulp/generateNodeModulePathMappings.mjs';

test('resolveExactDependencyVersion reads installed version instead of semver range', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'path-mappings-'));
    try {
        const scopedDir = path.join(tmpDir, '@types', 'node');
        fs.mkdirSync(scopedDir, { recursive: true });
        fs.writeFileSync(path.join(scopedDir, 'package.json'), JSON.stringify({ name: '@types/node', version: '22.20.1' }));

        assert.equal(resolveExactDependencyVersion('@types/node', '^22.10.0', tmpDir), '22.20.1');
        assert.equal(resolveExactDependencyVersion('missing-pkg', '^1.2.3', tmpDir), '1.2.3');

        const paths = buildNodeModulePathMappings({ '@types/node': '^22.10.0' }, tmpDir);
        assert.deepEqual(paths['https://unpkg.com/@types/node@22.20.1'], ['./node_modules/@types/node']);
        assert.deepEqual(paths['https://unpkg.com/@types/node@22.20.1/*'], ['./node_modules/@types/node/*']);
        assert.equal(paths['https://unpkg.com/@types/node@^22.10.0'], undefined);
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
    }
});
