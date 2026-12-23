import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jsdomGlobal from 'jsdom-global';
import { renderProjectsSection } from '../gulp/renderProjects.mjs';
import { withTemporaryGlobals } from '../gulp/windowGlobals.mjs';
import type { SoftwareSourceCode } from '../data/schema';

let cleanup: (() => void) | undefined;

beforeEach(() => {
    cleanup = jsdomGlobal(
        '<!DOCTYPE html><html><body><section class="projects"><div></div></section></body></html>',
        { url: 'https://example.com/' }
    );
});

afterEach(() => {
    cleanup?.();
    cleanup = undefined;
});

test('renderProjectsSection emits Schema.org SoftwareSourceCode microdata and accessible links', () => {
    const items: SoftwareSourceCode[] = [
        {
            '@type': 'SoftwareSourceCode',
            name: 'Shmuelie.Dsc',
            description: 'DSC v3 libraries for .NET.',
            url: 'https://shmuelie.github.io/Shmuelie.Dsc/'
        }
    ];

    renderProjectsSection(document, 'section.projects', items);

    const card = document.querySelector('section.projects wa-card');
    assert.ok(card);
    assert.equal(card.hasAttribute('itemscope'), true);
    assert.equal(card.getAttribute('itemtype'), 'https://schema.org/SoftwareSourceCode');

    const heading = card.querySelector('h2');
    assert.equal(heading?.getAttribute('itemprop'), 'name');
    assert.equal(heading?.textContent, 'Shmuelie.Dsc');

    const desc = card.querySelector('p');
    assert.equal(desc?.getAttribute('itemprop'), 'description');
    assert.equal(desc?.textContent, 'DSC v3 libraries for .NET.');

    const link = card.querySelector('a');
    assert.equal(link?.getAttribute('slot'), 'footer');
    assert.equal(link?.getAttribute('itemprop'), 'url');
    assert.equal(link?.getAttribute('href'), 'https://shmuelie.github.io/Shmuelie.Dsc/');
    assert.equal(link?.getAttribute('aria-label'), 'View project: Shmuelie.Dsc');
});

test('withTemporaryGlobals restores existing and newly added globals even when fn throws', async () => {
    const target: Record<string, unknown> = { existing: 'before' };

    await assert.rejects(
        () => withTemporaryGlobals(target, { existing: 'during', added: 42 }, () => {
            assert.equal(target.existing, 'during');
            assert.equal(target.added, 42);
            throw new Error('boom');
        }),
        /boom/
    );

    assert.equal(target.existing, 'before');
    assert.equal('added' in target, false);
});
