import path from 'path';

export interface PostContentResult {
    content: string;
    schema_article?: string;
    publishedAt?: string;
    publishedAtIso8601?: string;
}

export interface FetchPostContentOptions {
    maxAttempts?: number;
    retryDelayMs?: number;
    fetchImpl?: typeof fetch;
    sleep?: (ms: number) => Promise<void>;
    postLabel?: string;
}

const UNSAFE_SLUG_CHARS = /[\/\\<>:"|?*#\u0000-\u001f\u007f]/;

/**
 * Escapes HTML special characters for safe interpolation in text nodes and quoted attributes.
 */
export function escapeHtml(str: string): string {
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Validates that a CMS blog slug is a single safe path/URL segment.
 */
export function validateBlogSlug(slug: string | undefined): string {
    if (typeof slug !== 'string' || slug.trim().length === 0) {
        throw new Error('Invalid blog post slug: slug must be a non-empty string.');
    }
    if (slug !== slug.trim() || slug === '.' || slug === '..' || slug.startsWith('.') || slug.endsWith('.')) {
        throw new Error(`Invalid blog post slug "${slug}": must be a single safe segment.`);
    }
    if (UNSAFE_SLUG_CHARS.test(slug)) {
        throw new Error(`Invalid blog post slug "${slug}": contains disallowed path or URL characters.`);
    }
    return slug;
}

/**
 * Resolves the output directory for a static blog article and verifies it remains
 * strictly a direct child of `blogDir`.
 */
export function resolveBlogArticleDir(blogDir: string, slug: string): string {
    const safeSlug = validateBlogSlug(slug);
    const baseDir = path.resolve(blogDir);
    const targetDir = path.resolve(baseDir, safeSlug);
    const relative = path.relative(baseDir, targetDir);

    if (
        !relative ||
        relative === '.' ||
        relative.startsWith('..') ||
        path.isAbsolute(relative) ||
        relative.includes(path.sep) ||
        relative.includes('/')
    ) {
        throw new Error(`Resolved article directory for slug "${slug}" escapes "${baseDir}".`);
    }

    return targetDir;
}

/**
 * Builds the canonical URL for a blog post with the slug encoded as a single path segment.
 */
export function buildCanonicalBlogUrl(siteOrigin: string, slug: string): string {
    const safeSlug = validateBlogSlug(slug);
    return `${siteOrigin}/blog/${encodeURIComponent(safeSlug)}/`;
}

export interface SitemapPostEntry {
    slug: string;
    publishedAtIso8601?: string;
}

/**
 * Generates a sitemap.xml document listing the site homepage and each validated static blog post URL.
 */
export function generateSitemapXml(siteOrigin: string, posts: SitemapPostEntry[]): string {
    const origin = siteOrigin.replace(/\/+$/, '');
    const entries: string[] = [
        `  <url>\n    <loc>${escapeHtml(`${origin}/`)}</loc>\n  </url>`
    ];

    for (const post of posts) {
        const loc = escapeHtml(buildCanonicalBlogUrl(origin, post.slug));
        const iso = post.publishedAtIso8601?.trim();
        const validIso = iso && !Number.isNaN(Date.parse(iso)) ? escapeHtml(iso) : '';
        entries.push(
            validIso
                ? `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${validIso}</lastmod>\n  </url>`
                : `  <url>\n    <loc>${loc}</loc>\n  </url>`
        );
    }

    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>\n`;
}

function isRetryableStatus(status: number | undefined): boolean {
    return status === 429 || (typeof status === 'number' && status >= 500);
}

class NonRetryableFetchError extends Error {}

/**
 * Fetches a single post's full rendered body from DropInBlog with bounded retries on
 * transient failures. Throws instead of returning an empty object so deploys never
 * silently publish summary-only stubs.
 */
export async function fetchPostContentWithRetry(
    url: URL,
    headers: Record<string, string>,
    options: FetchPostContentOptions = {}
): Promise<PostContentResult> {
    const maxAttempts = Math.max(1, options.maxAttempts ?? 3);
    const retryDelayMs = options.retryDelayMs ?? 500;
    const fetchImpl = options.fetchImpl ?? fetch;
    const sleep = options.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)));
    const label = options.postLabel ?? url.pathname;

    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            const response = await fetchImpl(url, { method: 'GET', headers });
            if (!response.ok) {
                const err = new Error(`HTTP ${response.status} fetching blog post ${label}`);
                if (!isRetryableStatus(response.status)) {
                    throw new NonRetryableFetchError(err.message);
                }
                throw err;
            }

            const json: any = await response.json();
            if (!json?.success) {
                const code = typeof json?.code === 'number' ? json.code : undefined;
                const message = json?.message ?? 'API returned success=false';
                const err = new Error(`DropInBlog API error for post ${label}: ${message}`);
                if (code !== undefined && !isRetryableStatus(code)) {
                    throw new NonRetryableFetchError(err.message);
                }
                throw err;
            }

            const post: any = json.data?.post;
            if (!post || typeof post.content !== 'string' || post.content.trim().length === 0) {
                throw new NonRetryableFetchError(`DropInBlog returned empty content for post ${label}`);
            }

            return {
                content: post.content,
                schema_article: post.schema_article,
                publishedAt: post.publishedAt,
                publishedAtIso8601: post.publishedAtIso8601
            };
        } catch (err) {
            lastError = err;
            if (err instanceof NonRetryableFetchError || attempt >= maxAttempts) {
                break;
            }
            if (retryDelayMs > 0) {
                await sleep(retryDelayMs * attempt);
            }
        }
    }

    const detail = lastError instanceof Error ? lastError.message : String(lastError);
    throw new Error(`Failed to fetch full content for blog post ${label} after ${maxAttempts} attempt(s): ${detail}`);
}
