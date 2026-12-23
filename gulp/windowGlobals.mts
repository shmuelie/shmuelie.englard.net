/**
 * Temporarily applies a set of properties onto `target` (typically `globalThis`),
 * runs `fn`, and restores every touched property to its exact previous descriptor
 * (or deletes properties that did not previously exist) in a `finally` block.
 */
export async function withTemporaryGlobals<T>(
    target: Record<string, any>,
    overrides: Record<string, unknown>,
    fn: () => Promise<T> | T
): Promise<T> {
    const snapshots = new Map<string, PropertyDescriptor | undefined>();

    try {
        for (const [key, value] of Object.entries(overrides)) {
            if (!snapshots.has(key)) {
                snapshots.set(key, Object.getOwnPropertyDescriptor(target, key));
            }
            try {
                target[key] = value;
            } catch {
                // Ignore read-only global properties that cannot be overwritten.
            }
        }
        return await fn();
    } finally {
        for (const [key, descriptor] of snapshots) {
            try {
                if (descriptor) {
                    Object.defineProperty(target, key, descriptor);
                } else {
                    delete target[key];
                }
            } catch {
                // Ignore non-configurable globals.
            }
        }
    }
}
