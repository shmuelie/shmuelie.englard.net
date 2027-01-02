import { test, expect } from '@playwright/test';
import { installMocks } from './support/mock';

// Tab switching drives the URL hash (via hashed-es6), and that hash restores the
// active tab on a fresh load — the deep-linkable navigation the site relies on.
test('switching tabs updates the hash', async ({ page }) => {
    await installMocks(page);
    await page.goto('/');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));

    await expect(page.locator('wa-tab-panel[name="general"]')).toBeVisible();

    await page.locator('wa-tab[panel="hardware"]').click();
    await expect(page.locator('wa-tab-panel[name="hardware"]')).toBeVisible();
    await page.waitForFunction(() => location.hash === '#/rootTabs/hardware');
});

test('a #/rootTabs/<tab> hash restores the active tab on load', async ({ page }) => {
    await installMocks(page);

    await page.goto('/#/rootTabs/hardware');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));

    await expect(page.locator('wa-tab-panel[name="hardware"]')).toBeVisible();
    await expect(page.locator('wa-tab-panel[name="general"]')).toBeHidden();
});

test('the Hardware tab renders multi-entry categories as stacked lists with independent links', async ({ page }) => {
    await installMocks(page);

    await page.goto('/#/rootTabs/hardware');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));
    await expect(page.locator('wa-tab-panel[name="hardware"]')).toBeVisible();

    const monitorRow = page.locator('wa-tab-panel[name="hardware"] section.desktops tr', {
        has: page.locator('th[scope="row"]', { hasText: /^Monitor$/ }),
    });
    const monitorEntries = monitorRow.locator('td ul > li');
    await expect(monitorEntries).toHaveCount(2);
    await expect(monitorEntries.nth(0).locator('a')).toHaveText('2x V7 L27HAS2K-2NR');
    await expect(monitorEntries.nth(0).locator('a')).toHaveAttribute('href', /v7world\.com/);
    await expect(monitorEntries.nth(1).locator('a')).toHaveText('27" ViewFinity S60UA');
    await expect(monitorEntries.nth(1).locator('a')).toHaveAttribute('href', /samsung\.com/);

    const nvmeRow = page.locator('wa-tab-panel[name="hardware"] section.servers tr', {
        has: page.locator('th[scope="row"]', { hasText: /^Storage \(NVMe\)$/ }),
    });
    await expect(nvmeRow.locator('td ul > li')).toHaveCount(7);
    await expect(nvmeRow.locator('td ul > li > a')).toHaveCount(7);
});

// The Projects tab is rendered statically at build time from data/projects.mjs,
// grouped into labeled sections with descriptions and project cards.
test('the Projects tab navigates and renders grouped project sections', async ({ page }) => {
    await installMocks(page);
    await page.goto('/');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));

    await page.locator('wa-tab[panel="projects"]').click();
    await expect(page.locator('wa-tab-panel[name="projects"]')).toBeVisible();
    await page.waitForFunction(() => location.hash === '#/rootTabs/projects');

    const sections = page.locator('wa-tab-panel[name="projects"] > section.projects-section');
    await expect(sections).toHaveCount(5);

    const firstSection = sections.first();
    const firstHeading = firstSection.locator('h2');
    await expect(firstHeading).toHaveText('Windows Apps & Tools');
    await expect(firstSection).toHaveAttribute('aria-labelledby', (await firstHeading.getAttribute('id'))!);
    await expect(firstSection.locator('p.section-description')).not.toBeEmpty();

    const cards = page.locator('wa-tab-panel[name="projects"] wa-card');
    await expect(cards).toHaveCount(19);
    await expect(cards.first().locator('h3')).not.toBeEmpty();
    await expect(cards.first().locator('img[slot="media"][itemprop="image"]')).toHaveAttribute('alt', '');
    await expect(cards.first().locator('a')).toHaveAttribute('href', /.+/);
    const mediaImages = page.locator('wa-tab-panel[name="projects"] wa-card img[slot="media"]');
    expect(await mediaImages.count()).toBeGreaterThan(0);
    expect(await mediaImages.count()).toBeLessThan(19);
});

test('a #/rootTabs/projects hash restores the Projects tab on load', async ({ page }) => {
    await installMocks(page);

    await page.goto('/#/rootTabs/projects');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));

    await expect(page.locator('wa-tab-panel[name="projects"]')).toBeVisible();
    await expect(page.locator('wa-tab-panel[name="general"]')).toBeHidden();
});

test('the Projects tab renders compact multi-column cards on desktop', async ({ page }) => {
    await installMocks(page);
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto('/#/rootTabs/projects');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));
    await expect(page.locator('wa-tab-panel[name="projects"]')).toBeVisible();

    const firstGridCards = page.locator('wa-tab-panel[name="projects"] > section.projects-section').first().locator('wa-card');
    const cardCount = await firstGridCards.count();
    expect(cardCount).toBeGreaterThanOrEqual(4);

    const boxes = [];
    for (let i = 0; i < cardCount; i++) {
        const box = await firstGridCards.nth(i).boundingBox();
        expect(box).not.toBeNull();
        boxes.push(box!);
    }

    const firstRowY = boxes[0].y;
    const firstRowCards = boxes.filter((box) => Math.abs(box.y - firstRowY) < 2);
    expect(firstRowCards.length).toBeGreaterThanOrEqual(4);
    for (const box of firstRowCards) {
        expect(box.width).toBeGreaterThanOrEqual(260);
        expect(box.width).toBeLessThan(340);
    }

    const firstMediaBox = await firstGridCards.first().locator('img[slot="media"]').boundingBox();
    expect(firstMediaBox).not.toBeNull();
    expect(firstMediaBox!.width / firstMediaBox!.height).toBeCloseTo(2, 1);

    const clampStyles = await firstGridCards.first().locator('p[itemprop="description"]').evaluate((el) => {
        const styles = getComputedStyle(el);
        return {
            webkitLineClamp: styles.webkitLineClamp,
            overflow: styles.overflow,
        };
    });
    expect(clampStyles.webkitLineClamp).toBe('3');
    expect(clampStyles.overflow).toBe('hidden');
});

// Regression guard: the tab body must scroll internally within the card, so a
// tall panel (like Projects) never spills past the card and forces the whole
// page to scroll. Uses a short viewport to guarantee the content overflows.
test('the Projects tab scrolls internally instead of overflowing the page', async ({ page }) => {
    await installMocks(page);
    await page.setViewportSize({ width: 800, height: 600 });

    await page.goto('/#/rootTabs/projects');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));
    await expect(page.locator('wa-tab-panel[name="projects"]')).toBeVisible();

    const metrics = await page.evaluate(() => {
        const doc = document.documentElement;
        const tg = document.querySelector('wa-tab-group')!;
        const body = tg.shadowRoot!.querySelector('[part~="body"]')!;
        return {
            pageScrollH: doc.scrollHeight,
            pageClientH: doc.clientHeight,
            bodyScrollH: body.scrollHeight,
            bodyClientH: body.clientHeight,
        };
    });

    // The panel body is the scroll container: its content is taller than its box.
    expect(metrics.bodyScrollH).toBeGreaterThan(metrics.bodyClientH);
    // The page itself never scrolls: the root is overflow:hidden.
    expect(metrics.pageScrollH).toBeLessThanOrEqual(metrics.pageClientH);

    // Keyboard users can focus the scrollable tab-body container and scroll it with keys.
    const tabBody = page.getByRole('region', { name: 'Tab content' });
    await expect(tabBody).toHaveAttribute('tabindex', '0');
    await tabBody.focus();
    await page.keyboard.press('PageDown');

    await expect.poll(async () => {
        return page.evaluate(() => {
            const tg = document.querySelector('wa-tab-group')!;
            return tg.shadowRoot!.querySelector('[part~="body"]')!.scrollTop;
        });
    }).toBeGreaterThan(0);
});

// Regression guard for #29: the window/document must never scroll on any tab at
// any viewport — only wa-tab-group::part(body) scrolls. Web Awesome's native.css
// applies `body { min-height: 100vh }`, which (combined with the body margins)
// used to push the document ~16px past the viewport; index.scss overrides it.
for (const viewport of [
    { name: 'desktop', width: 1249, height: 1277 },
    { name: 'mobile', width: 400, height: 700 },
]) {
    for (const tab of ['general', 'projects', 'blog', 'hardware']) {
        test(`the ${tab} tab never scrolls the window (${viewport.name})`, async ({ page }) => {
            await installMocks(page);
            await page.setViewportSize({ width: viewport.width, height: viewport.height });

            await page.goto(`/#/rootTabs/${tab}`);
            await page.waitForFunction(() => !!customElements.get('wa-tab-group'));
            await expect(page.locator(`wa-tab-panel[name="${tab}"]`)).toBeVisible();

            const metrics = await page.evaluate(() => {
                const doc = document.documentElement;
                return { pageScrollH: doc.scrollHeight, pageClientH: doc.clientHeight };
            });

            expect(metrics.pageScrollH).toBeLessThanOrEqual(metrics.pageClientH);
        });
    }
}
