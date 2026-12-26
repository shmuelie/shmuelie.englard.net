import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jsdomGlobal from 'jsdom-global';
import { renderProjectsSections, type ProjectSection } from '../gulp/renderProjects.mjs';
import { withTemporaryGlobals } from '../gulp/windowGlobals.mjs';

let cleanup: (() => void) | undefined;

beforeEach(() => {
    cleanup = jsdomGlobal(
        '<!DOCTYPE html><html><body><wa-tab-panel name="projects"></wa-tab-panel></body></html>',
        { url: 'https://example.com/' }
    );
});

afterEach(() => {
    cleanup?.();
    cleanup = undefined;
});

test('renderProjectsSections emits labeled sections with descriptions, h3 card headings, and Schema.org microdata', () => {
    const sections: ProjectSection[] = [
        {
            id: 'dotnet',
            title: '.NET Libraries & Tooling',
            description: 'Reusable .NET libraries and MSBuild tooling.',
            projects: [
                {
                    '@type': 'SoftwareSourceCode',
                    name: 'Shmuelie.Dsc',
                    description: 'DSC v3 libraries for .NET.',
                    url: 'https://shmuelie.github.io/Shmuelie.Dsc/',
                    image: 'https://raw.githubusercontent.com/shmuelie/Shmuelie.Dsc/main/assets/social-preview.png'
                }
            ]
        },
        {
            id: 'web',
            title: 'Web & Browser',
            projects: [
                {
                    '@type': 'SoftwareSourceCode',
                    name: 'hashed-es6',
                    description: 'Serialize state using location.hash.',
                    url: 'https://shmuelie.github.io/hashed-es6/'
                }
            ]
        }
    ];

    renderProjectsSections(document, 'wa-tab-panel[name="projects"]', sections);

    const renderedSections = document.querySelectorAll('wa-tab-panel[name="projects"] > section.projects-section');
    assert.equal(renderedSections.length, 2);

    const first = renderedSections[0];
    assert.equal(first.getAttribute('aria-labelledby'), 'projects-dotnet');
    const firstHeading = first.querySelector('h2');
    assert.equal(firstHeading?.id, 'projects-dotnet');
    assert.equal(firstHeading?.textContent, '.NET Libraries & Tooling');
    assert.equal(first.querySelector('p.section-description')?.textContent, 'Reusable .NET libraries and MSBuild tooling.');

    const card = first.querySelector('.projects-grid wa-card');
    assert.ok(card);
    assert.equal(card.hasAttribute('itemscope'), true);
    assert.equal(card.getAttribute('itemtype'), 'https://schema.org/SoftwareSourceCode');

    const cardImage = card.querySelector('img');
    assert.ok(cardImage);
    assert.equal(cardImage.getAttribute('slot'), 'media');
    assert.equal(cardImage.getAttribute('itemprop'), 'image');
    assert.equal(cardImage.getAttribute('src'), 'https://raw.githubusercontent.com/shmuelie/Shmuelie.Dsc/main/assets/social-preview.png');
    assert.equal(cardImage.getAttribute('alt'), '');
    assert.equal(cardImage.getAttribute('loading'), 'lazy');

    const cardHeading = card.querySelector('h3');
    assert.equal(cardHeading?.getAttribute('itemprop'), 'name');
    assert.equal(cardHeading?.textContent, 'Shmuelie.Dsc');

    const desc = card.querySelector('p');
    assert.equal(desc?.getAttribute('itemprop'), 'description');
    assert.equal(desc?.textContent, 'DSC v3 libraries for .NET.');

    const link = card.querySelector('a');
    assert.equal(link?.getAttribute('slot'), 'footer');
    assert.equal(link?.getAttribute('itemprop'), 'url');
    assert.equal(link?.getAttribute('href'), 'https://shmuelie.github.io/Shmuelie.Dsc/');
    assert.equal(link?.getAttribute('aria-label'), 'View project: Shmuelie.Dsc');

    const second = renderedSections[1];
    assert.equal(second.getAttribute('aria-labelledby'), 'projects-web');
    assert.equal(second.querySelector('p.section-description'), null);
    assert.equal(second.querySelector('.projects-grid wa-card img'), null);
});

test('renderProjectsSections skips empty sections and rejects duplicate or empty ids', () => {
    renderProjectsSections(document, 'wa-tab-panel[name="projects"]', [
        { id: 'empty', title: 'Empty Section', projects: [] },
        {
            id: 'embedded',
            title: 'Hardware & Embedded',
            projects: [{ '@type': 'SoftwareSourceCode', name: 'mfi-custom-code', url: 'https://example.com/mfi' }]
        }
    ]);

    const renderedSections = document.querySelectorAll('wa-tab-panel[name="projects"] > section.projects-section');
    assert.equal(renderedSections.length, 1);
    assert.equal(renderedSections[0].getAttribute('aria-labelledby'), 'projects-embedded');

    assert.throws(
        () => renderProjectsSections(document, 'wa-tab-panel[name="projects"]', [
            { id: 'dup', title: 'One', projects: [{ '@type': 'SoftwareSourceCode', name: 'a' }] },
            { id: 'dup', title: 'Two', projects: [{ '@type': 'SoftwareSourceCode', name: 'b' }] }
        ]),
        /unique and non-empty/
    );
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
