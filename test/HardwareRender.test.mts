import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import jsdomGlobal from 'jsdom-global';
import { renderHardwareSection, type HardwareSystem } from '../gulp/renderHardware.mjs';

let cleanup: (() => void) | undefined;

beforeEach(() => {
    cleanup = jsdomGlobal(
        '<!DOCTYPE html><html><body><section class="desktops"><div><template></template></div></section></body></html>',
        { url: 'https://example.com/' }
    );
});

afterEach(() => {
    cleanup?.();
    cleanup = undefined;
});

test('renders single-entry items with and without links directly in the cell', () => {
    const systems: HardwareSystem[] = [
        {
            name: 'Workstation',
            items: [
                { type: 'CPU', name: 'Intel Core i9', url: 'https://example.com/cpu' },
                { type: 'Video Card', name: 'RTX 3090' }
            ]
        }
    ];

    renderHardwareSection(document, 'section.desktops', systems);

    assert.equal(document.querySelector('section.desktops template'), null);
    const card = document.querySelector('section.desktops wa-card');
    assert.equal(card?.getAttribute('itemtype'), 'https://schema.org/Product');
    const heading = card?.querySelector('h3');
    assert.ok(heading);
    assert.equal(heading.getAttribute('itemprop'), 'name');
    assert.ok(heading.id);

    const table = card?.querySelector('table');
    assert.equal(table?.getAttribute('aria-labelledby'), heading.id);
    const colHeaders = table?.querySelectorAll('thead th[scope="col"]');
    assert.equal(colHeaders?.length, 2);

    const rows = document.querySelectorAll('section.desktops tbody tr');
    assert.equal(rows.length, 2);
    assert.equal(rows[0].getAttribute('itemtype'), 'https://schema.org/PropertyValue');
    assert.equal(rows[0].children[0].tagName, 'TH');
    assert.equal(rows[0].children[0].getAttribute('scope'), 'row');
    assert.equal(rows[0].children[0].getAttribute('itemprop'), 'name');

    const cpuCell = rows[0].children[1];
    assert.equal(cpuCell.querySelector('ul'), null);
    const cpuLink = cpuCell.querySelector('a');
    assert.ok(cpuLink);
    assert.equal(cpuLink.textContent, 'Intel Core i9');
    assert.equal(cpuLink.getAttribute('href'), 'https://example.com/cpu');
    assert.equal(cpuLink.getAttribute('target'), '_blank');
    assert.equal(cpuLink.getAttribute('rel'), 'noopener');

    const gpuCell = rows[1].children[1];
    assert.equal(gpuCell.querySelector('ul'), null);
    assert.equal(gpuCell.querySelector('a'), null);
    assert.equal(gpuCell.textContent, 'RTX 3090');
});

test('renders multi-entry categories as a list where each entry has its own name and optional link', () => {
    const systems: HardwareSystem[] = [
        {
            name: 'Personal',
            items: [
                {
                    type: 'Monitor',
                    entries: [
                        { name: '2x V7 L27HAS2K-2NR', url: 'https://example.com/v7' },
                        { name: '27" ViewFinity S60UA', url: 'https://example.com/samsung' },
                        { name: 'Secondary Display' }
                    ]
                }
            ]
        }
    ];

    renderHardwareSection(document, 'section.desktops', systems);

    const row = document.querySelector('section.desktops tbody tr');
    assert.ok(row);
    assert.equal(row.children[0].textContent, 'Monitor');

    const listItems = row.children[1].querySelectorAll('ul > li');
    assert.equal(listItems.length, 3);

    const firstLink = listItems[0].querySelector('a');
    assert.ok(firstLink);
    assert.equal(firstLink.textContent, '2x V7 L27HAS2K-2NR');
    assert.equal(firstLink.getAttribute('href'), 'https://example.com/v7');
    assert.equal(firstLink.getAttribute('target'), '_blank');
    assert.equal(firstLink.getAttribute('rel'), 'noopener');

    const secondLink = listItems[1].querySelector('a');
    assert.ok(secondLink);
    assert.equal(secondLink.textContent, '27" ViewFinity S60UA');
    assert.equal(secondLink.getAttribute('href'), 'https://example.com/samsung');

    assert.equal(listItems[2].querySelector('a'), null);
    assert.equal(listItems[2].textContent, 'Secondary Display');
});

test('handles single-element and empty entries arrays gracefully', () => {
    const systems: HardwareSystem[] = [
        {
            name: 'Edge Cases',
            items: [
                { type: 'Single', entries: [{ name: 'Only Item', url: 'https://example.com/only' }] },
                { type: 'Empty', entries: [] }
            ]
        }
    ];

    renderHardwareSection(document, 'section.desktops', systems);

    const rows = document.querySelectorAll('section.desktops tbody tr');
    assert.equal(rows.length, 2);

    const singleCell = rows[0].children[1];
    assert.equal(singleCell.querySelector('ul'), null);
    assert.equal(singleCell.querySelector('a')?.getAttribute('href'), 'https://example.com/only');
    assert.equal(singleCell.textContent, 'Only Item');

    const emptyCell = rows[1].children[1];
    assert.equal(emptyCell.querySelector('ul'), null);
    assert.equal(emptyCell.textContent, '');
});
