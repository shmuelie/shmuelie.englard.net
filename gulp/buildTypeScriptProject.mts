import { execFile } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { finished } from 'node:stream/promises'
import { promisify } from 'node:util'
import sourcemaps from 'gulp-sourcemaps'
import terser from 'gulp-terser'
import gulp from 'gulp'

const execFileAsync = promisify(execFile);
const require = createRequire(import.meta.url);

function includeSourcemaps(): boolean {
    const flag = process.env['SOURCEMAPS'];
    return flag === '1' || flag === 'true';
}

function resolveTscBin(): string {
    const pkgPath = require.resolve('typescript/package.json');
    return path.join(path.dirname(pkgPath), 'bin', 'tsc');
}

/**
 * Compiles and minimizes TypeScript, then copies to output folder.
 */
export async function buildTypeScriptProject(): Promise<void> {
    const emitMaps = includeSourcemaps();
    const tmpDir = await mkdtemp(path.join(process.cwd(), '.ts-build-'));
    try {
        const args = [
            resolveTscBin(),
            '--project', 'tsconfig.json',
            '--outDir', tmpDir,
            '--rootDir', 'src',
            '--sourceMap', String(emitMaps)
        ];
        try {
            await execFileAsync(process.execPath, args);
        } catch (err: any) {
            const output = [err?.stdout, err?.stderr].filter(Boolean).join('\n').trim();
            throw new Error(output || (err instanceof Error ? err.message : String(err)));
        }

        let stream: NodeJS.ReadWriteStream = gulp.src(
            path.join(tmpDir, '**/*.js'),
            { base: tmpDir }
        );
        if (emitMaps) {
            stream = stream.pipe(sourcemaps.init({ loadMaps: true }));
        }
        stream = stream.pipe(terser());
        if (emitMaps) {
            stream = stream.pipe(sourcemaps.write('.'));
        }
        const out = stream.pipe(gulp.dest('dist'));
        await finished(out);
    } finally {
        await rm(tmpDir, { recursive: true, force: true });
    }
}