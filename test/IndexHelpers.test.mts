import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jsdomGlobal from 'jsdom-global';
import { parsePostSlug, openBlogPostFromQuery, applyTheme, initThemeToggle } from '../src/index-helpers.js';

let cleanup: (() => void) | undefined;

beforeEach(() => {
    cleanup = jsdomGlobal(undefined, { url: 'https://example.com/' });
});

afterEach(() => {
    cleanup?.();
    cleanup = undefined;
});

test('parsePostSlug reads the `p` query parameter', () => {
    assert.equal(parsePostSlug('?p=my-post'), 'my-post');
    assert.equal(parsePostSlug('?foo=bar&p=other'), 'other');
});

test('parsePostSlug returns null when no `p` parameter is present', () => {
    assert.equal(parsePostSlug(''), null);
    assert.equal(parsePostSlug('?foo=bar'), null);
});

test('openBlogPostFromQuery activates the blog tab and sets current-slug', () => {
    const blogElement = document.createElement('blog-element');
    let activated = 0;

    const applied = openBlogPostFromQuery('?p=hello-world', blogElement, () => { activated++; });

    assert.equal(applied, 'hello-world');
    assert.equal(activated, 1);
    assert.equal(blogElement.getAttribute('current-slug'), 'hello-world');
});

test('openBlogPostFromQuery does nothing without a slug', () => {
    const blogElement = document.createElement('blog-element');
    let activated = 0;

    const applied = openBlogPostFromQuery('?foo=bar', blogElement, () => { activated++; });

    assert.equal(applied, null);
    assert.equal(activated, 0);
    assert.equal(blogElement.getAttribute('current-slug'), null);
});

test('openBlogPostFromQuery does nothing when there is no blog element', () => {
    let activated = 0;

    const applied = openBlogPostFromQuery('?p=hello', null, () => { activated++; });

    assert.equal(applied, null);
    assert.equal(activated, 0);
});

test('initThemeToggle flips theme classes, updates button aria state, and persists preference', () => {
    const root = document.documentElement;
    applyTheme(root, 'light');

    const stored = new Map<string, string>();
    const storage = {
        getItem: (k: string) => stored.get(k) ?? null,
        setItem: (k: string, v: string) => { stored.set(k, v); }
    };

    const button = document.createElement('button');
    initThemeToggle(button, root, storage);

    assert.equal(button.getAttribute('aria-pressed'), 'false');
    assert.equal(button.getAttribute('aria-label'), 'Switch to dark mode');

    button.click();
    assert.equal(root.classList.contains('wa-dark'), true);
    assert.equal(root.classList.contains('wa-light'), false);
    assert.equal(stored.get('theme'), 'dark');
    assert.equal(button.getAttribute('aria-pressed'), 'true');
    assert.equal(button.getAttribute('aria-label'), 'Switch to light mode');

    button.click();
    assert.equal(root.classList.contains('wa-dark'), false);
    assert.equal(root.classList.contains('wa-light'), true);
    assert.equal(stored.get('theme'), 'light');
    assert.equal(button.getAttribute('aria-pressed'), 'false');
});

test('initThemeToggle does not throw when window.localStorage getter is blocked', () => {
    const root = document.documentElement;
    applyTheme(root, 'light');

    const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
            throw new DOMException('Access is denied', 'SecurityError');
        }
    });

    try {
        const button = document.createElement('button');
        initThemeToggle(button, root);

        button.click();
        assert.equal(root.classList.contains('wa-dark'), true);
        assert.equal(button.getAttribute('aria-pressed'), 'true');
    } finally {
        if (originalDescriptor) {
            Object.defineProperty(window, 'localStorage', originalDescriptor);
        }
    }
});
