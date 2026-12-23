import gulp from 'gulp'
import sourcemaps from 'gulp-sourcemaps'
import * as dartSass from 'sass'
import gulpSass from 'gulp-sass'
import path from 'path'
import { pathToFileURL } from 'url'

const sass = gulpSass(dartSass);

const tildeImporter: dartSass.FileImporter = {
    findFileUrl(url: string): URL | null {
        if (!url.startsWith('~')) {
            return null;
        }
        return pathToFileURL(path.resolve('./node_modules/', url.substring(1)));
    }
};

function includeSourcemaps(): boolean {
    const flag = process.env['SOURCEMAPS'];
    return flag === '1' || flag === 'true';
}

/**
 * Compiles SASS, minifies it, and the copies it to the output folder.
 */
export function buildSass(): NodeJS.ReadWriteStream {
    const emitMaps = includeSourcemaps();
    let stream: NodeJS.ReadWriteStream = gulp.src("src/*.scss");
    if (emitMaps) {
        stream = stream.pipe(sourcemaps.init());
    }
    stream = stream.pipe(sass({
        style: 'compressed',
        importers: [tildeImporter]
    }));
    if (emitMaps) {
        stream = stream.pipe(sourcemaps.write("."));
    }
    return stream.pipe(gulp.dest("dist"));
}