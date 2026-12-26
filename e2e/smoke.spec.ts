import { test, expect } from '@playwright/test';
import { installMocks, collectPageErrors } from './support/mock';

// Regression guard for the import-map wiring: lit + Web Awesome must resolve and
// the custom elements must upgrade without any uncaught errors or console errors.
test('home page loads lit + Web Awesome with no console errors', async ({ page }) => {
    await installMocks(page);
    const errors = collectPageErrors(page);

    await page.goto('/');

    await page.waitForFunction(
        () => !!customElements.get('wa-tab-group') && !!customElements.get('blog-element')
    );
    await expect(page.locator('wa-tab-group')).toBeVisible();

    // Let the blog element settle its initial load (spinner -> content).
    await page.waitForFunction(() => {
        const el = document.querySelector('blog-element');
        return !!el?.shadowRoot && !el.shadowRoot.querySelector('.blog-loading');
    });

    expect(errors()).toEqual([]);
});

test('home page ships a hash-based CSP without unsafe-inline scripts', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();

    const html = await response.text();
    const csp = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/);
    expect(csp, 'expected homepage CSP meta tag').not.toBeNull();
    const policy = csp![1];
    expect(policy).toContain("object-src 'none'");
    expect(policy).toMatch(/script-src [^;]*'sha256-/);
    expect(policy).not.toMatch(/script-src[^;]*'unsafe-inline'/);
});

test('core navigation and theme controls still initialize when shieldsio-elements CDN fails', async ({ page }) => {
    await installMocks(page);
    await page.route('https://unpkg.com/shieldsio-elements@**', (route) => route.abort('failed'));

    await page.goto('/');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));

    const repoBadge = page.locator('.repo-badges a[aria-label="GitHub Repo"]');
    await expect(repoBadge).toBeVisible();
    await expect(repoBadge).toContainText('GitHub Repo');

    const contactLinks = page.locator('section[itemprop="contactPoint"] a');
    const contactCount = await contactLinks.count();
    expect(contactCount).toBeGreaterThan(20);
    for (let i = 0; i < contactCount; i++) {
        const link = contactLinks.nth(i);
        const label = await link.getAttribute('aria-label');
        const href = await link.getAttribute('href');
        expect(label, `contact link ${i} must have aria-label`).toBeTruthy();
        expect(href, `contact link ${label} must use https://`).toMatch(/^https:\/\//);
    }
    const firstBox = await contactLinks.first().boundingBox();
    expect(firstBox!.width).toBeGreaterThan(10);
    expect(firstBox!.height).toBeGreaterThan(10);

    await page.locator('wa-tab[panel="projects"]').click();
    await expect(page.locator('wa-tab-panel[name="projects"]')).toBeVisible();
    await page.waitForFunction(() => location.hash === '#/rootTabs/projects');
});

test('skip-to-content link becomes visible on focus and moves focus to main without breaking tabs', async ({ page }) => {
    await installMocks(page);
    await page.goto('/#/rootTabs/projects');
    await page.waitForFunction(() => !!customElements.get('wa-tab-group'));

    await page.keyboard.press('Tab');
    const skipLink = page.locator('a.skip-link');
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport();

    await page.keyboard.press('Enter');
    await expect(page.locator('main#main-content')).toBeFocused();
    await expect(page.locator('wa-tab-panel[name="projects"]')).toBeVisible();
    expect(await page.evaluate(() => location.hash)).toBe('#/rootTabs/projects');
});
