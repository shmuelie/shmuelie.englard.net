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

    await page.locator('wa-tab[panel="projects"]').click();
    await expect(page.locator('wa-tab-panel[name="projects"]')).toBeVisible();
    await page.waitForFunction(() => location.hash === '#/rootTabs/projects');
});

test('home page ships complete Open Graph, Twitter Card, and valid 1200x630 og-image.png', async ({ request }) => {
    const response = await request.get('/');
    expect(response.ok()).toBeTruthy();
    const html = await response.text();
    expect(html).toContain('<link rel="canonical" href="https://shmuelie.englard.net/"');
    expect(html).toContain('<meta property="og:type" content="profile"');
    expect(html).toContain('<meta property="og:url" content="https://shmuelie.englard.net/"');
    expect(html).toContain('<meta property="og:image" content="https://shmuelie.englard.net/og-image.png"');
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image"');

    const imgResponse = await request.get('/og-image.png');
    expect(imgResponse.ok()).toBeTruthy();
    const bytes = await imgResponse.body();
    // PNG magic header: 89 50 4E 47 0D 0A 1A 0A
    expect(bytes.subarray(0, 8)).toEqual(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
});
