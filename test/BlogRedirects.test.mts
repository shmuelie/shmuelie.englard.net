import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
    buildCanonicalBlogUrl,
    escapeHtml,
    fetchPostContentWithRetry,
    generateSitemapXml,
    resolveBlogArticleDir,
    validateBlogSlug
} from '../gulp/blogRedirectsHelpers.mjs';

test('validateBlogSlug accepts normal single-segment slugs and rejects traversal or unsafe chars', () => {
    assert.equal(validateBlogSlug('hello-world'), 'hello-world');
    assert.equal(validateBlogSlug('post_2026-12'), 'post_2026-12');

    for (const bad of ['', '   ', '.', '..', '../escape', 'a/b', 'a\\b', 'slug"inject', 'slug<tag>', '.hidden', 'trailing.']) {
        assert.throws(() => validateBlogSlug(bad), /Invalid blog post slug/, `expected rejection for ${JSON.stringify(bad)}`);
    }
});

test('resolveBlogArticleDir keeps output strictly within blogDir', () => {
    const blogDir = path.resolve('dist', 'blog');
    const resolved = resolveBlogArticleDir(blogDir, 'hello-world');
    assert.equal(resolved, path.join(blogDir, 'hello-world'));
    assert.throws(() => resolveBlogArticleDir(blogDir, '../outside'));
});

test('buildCanonicalBlogUrl encodes the slug and escapeHtml escapes attribute characters', () => {
    assert.equal(
        buildCanonicalBlogUrl('https://shmuelie.englard.net', 'café-post'),
        'https://shmuelie.englard.net/blog/caf%C3%A9-post/'
    );
    assert.equal(
        escapeHtml('a&b"c\'<d>'),
        'a&amp;b&quot;c&#39;&lt;d&gt;'
    );
});

test('fetchPostContentWithRetry retries transient 5xx failures and succeeds', async () => {
    let attempts = 0;
    const fakeFetch = (async () => {
        attempts++;
        if (attempts < 3) {
            return { ok: false, status: 503, json: async () => ({}) } as unknown as Response;
        }
        return {
            ok: true,
            status: 200,
            json: async () => ({
                success: true,
                data: { post: { content: '<p>Full body</p>', publishedAt: '2026-12-23' } }
            })
        } as unknown as Response;
    }) as typeof fetch;

    const result = await fetchPostContentWithRetry(
        new URL('https://api.dropinblog.com/v2/blog/test/posts/1'),
        {},
        { fetchImpl: fakeFetch, retryDelayMs: 0, postLabel: '1 (hello-world)' }
    );

    assert.equal(attempts, 3);
    assert.equal(result.content, '<p>Full body</p>');
});

test('fetchPostContentWithRetry fails loudly on non-retryable errors or empty content', async () => {
    let attempts = 0;
    const notFoundFetch = (async () => {
        attempts++;
        return { ok: false, status: 404, json: async () => ({}) } as unknown as Response;
    }) as typeof fetch;

    await assert.rejects(
        () => fetchPostContentWithRetry(
            new URL('https://api.dropinblog.com/v2/blog/test/posts/99'),
            {},
            { fetchImpl: notFoundFetch, retryDelayMs: 0, postLabel: '99 (missing)' }
        ),
        /99 \(missing\).*HTTP 404/
    );
    assert.equal(attempts, 1, '404 should not be retried');

    const emptyBodyFetch = (async () => ({
        ok: true,
        status: 200,
        json: async () => ({ success: true, data: { post: { content: '' } } })
    }) as unknown as Response) as typeof fetch;

    await assert.rejects(
        () => fetchPostContentWithRetry(
            new URL('https://api.dropinblog.com/v2/blog/test/posts/7'),
            {},
            { fetchImpl: emptyBodyFetch, retryDelayMs: 0, postLabel: '7 (blank)' }
        ),
        /empty content.*7 \(blank\)/
    );
});

test('generateSitemapXml includes homepage and encoded blog URLs with valid lastmod', () => {
    const xml = generateSitemapXml('https://shmuelie.englard.net', [
        { slug: 'hello-world', publishedAtIso8601: '2026-08-01T00:00:00Z' },
        { slug: 'café-post', publishedAtIso8601: 'not-a-date' }
    ]);

    assert.ok(xml.includes('<loc>https://shmuelie.englard.net/</loc>'));
    assert.ok(xml.includes('<loc>https://shmuelie.englard.net/blog/hello-world/</loc>'));
    assert.ok(xml.includes('<lastmod>2026-08-01T00:00:00Z</lastmod>'));
    assert.ok(xml.includes('<loc>https://shmuelie.englard.net/blog/caf%C3%A9-post/</loc>'));
    assert.equal(xml.includes('not-a-date'), false);
});
