import fs from 'fs'
import path from 'path'

/**
 * Resolves the exact installed version for a dependency from node_modules,
 * falling back to stripping leading semver range operators so generated
 * unpkg.com path mappings match unpkg.mts's exact-version resolver.
 */
export function resolveExactDependencyVersion(
    dependencyName: string,
    declaredVersion: string,
    nodeModulesDir = 'node_modules'
): string {
    const pkgJsonPath = path.join(nodeModulesDir, dependencyName, 'package.json');
    try {
        const installed: { version?: string } = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf-8'));
        if (installed.version && /^\d+\.\d+\.\d+/.test(installed.version)) {
            return installed.version;
        }
    } catch {
        // Fall back to declared version when package.json is not installed.
    }
    return declaredVersion.replace(/^[~^>=<\s]+/, '');
}

/**
 * Builds the tsconfig compilerOptions.paths map for all declared devDependencies.
 */
export function buildNodeModulePathMappings(
    devDependencies: Record<string, string>,
    nodeModulesDir = 'node_modules'
): Record<string, string[]> {
    const paths: Record<string, string[]> = {};
    for (const devDependencyName of Object.keys(devDependencies)) {
        const exactVersion = resolveExactDependencyVersion(
            devDependencyName,
            devDependencies[devDependencyName],
            nodeModulesDir
        );
        const unpkgPath = "https://unpkg.com/" + devDependencyName + "@" + exactVersion;
        const localPath = "./node_modules/" + devDependencyName;
        paths[unpkgPath] = [localPath];
        // Also map subpath imports (e.g., lit/decorators.js → ./node_modules/lit/decorators.js)
        paths[unpkgPath + "/*"] = [localPath + "/*"];
    }
    return paths;
}

/**
 * Generates TypeScript path mappings for node modules.
 */
export function generateNodeModulePathMappings(cb: () => void): void {
    const projectMetadata: { devDependencies: Record<string, string> } = JSON.parse(fs.readFileSync("package.json", "utf-8"));
    const pathsConfig = {
        compilerOptions: {
            paths: buildNodeModulePathMappings(projectMetadata.devDependencies)
        }
    };
    fs.writeFileSync("tsconfig.paths.json", JSON.stringify(pathsConfig));
    cb();
}