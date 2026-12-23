import ts from 'gulp-typescript'
import sourcemaps from 'gulp-sourcemaps'
import terser from 'gulp-terser'
import gulp from 'gulp'

const tsProject = ts.createProject("tsconfig.json");

function includeSourcemaps(): boolean {
    const flag = process.env['SOURCEMAPS'];
    return flag === '1' || flag === 'true';
}

/**
 * Compiles and minimizes TypeScript, then copies to output folder.
 */
export function buildTypeScriptProject(): NodeJS.ReadWriteStream {
    const emitMaps = includeSourcemaps();
    let stream: NodeJS.ReadWriteStream = tsProject.src();
    if (emitMaps) {
        stream = stream.pipe(sourcemaps.init());
    }
    stream = stream.pipe(tsProject()).js.pipe(terser());
    if (emitMaps) {
        stream = stream.pipe(sourcemaps.write("."));
    }
    return stream.pipe(gulp.dest("dist"));
}