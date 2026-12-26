import { test, expect, type Page } from '@playwright/test';
import { installMocks } from './support/mock';

// The four Web Awesome color tokens the site drives its theme from: body
// background, body text, links, and borders (see src/index.scss + partials).
function readThemeTokens(page: Page) {
    return page.evaluate(() => {
        const style = getComputedStyle(document.documentElement);
        return {
            surface: style.getPropertyValue('--wa-color-surface-default').trim(),
            text: style.getPropertyValue('--wa-color-text-normal').trim(),
            link: style.getPropertyValue('--wa-color-text-link').trim(),
            border: style.getPropertyValue('--wa-color-surface-border').trim()
        };
    });
}

test('.wa-dark / .wa-light toggle flips the Web Awesome color tokens', async ({ page }) => {
    await installMocks(page);

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/wa-dark/);
    const dark = await readThemeTokens(page);

    // Flipping the OS preference drives the inline theme script to swap classes.
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).toHaveClass(/wa-light/);
    const light = await readThemeTokens(page);

    // Every tracked token (background, text, links, borders) must actually change.
    expect(dark.surface).not.toEqual(light.surface);
    expect(dark.text).not.toEqual(light.text);
    expect(dark.link).not.toEqual(light.link);
    expect(dark.border).not.toEqual(light.border);
});

test('manual theme toggle flips the theme and persists across reloads', async ({ page }) => {
    await installMocks(page);

    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/wa-light/);

    const toggle = page.locator('#theme-toggle');
    await toggle.click();
    await expect(page.locator('html')).toHaveClass(/wa-dark/);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await page.reload();
    await expect(page.locator('html')).toHaveClass(/wa-dark/);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

test('hover text and focus outline tokens satisfy WCAG 1.4.3 and 1.4.11 in both themes', async ({ page }) => {
    await installMocks(page);

    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const light = await page.evaluate(() => {
        const s = getComputedStyle(document.documentElement);
        return {
            focus: s.getPropertyValue('--site-focus-color').trim(),
            link: s.getPropertyValue('--wa-color-text-link').trim(),
            waFocus: s.getPropertyValue('--wa-color-focus').trim(),
            hover: s.getPropertyValue('--site-link-hover-color').trim(),
            loud: s.getPropertyValue('--wa-color-brand-fill-loud').trim(),
        };
    });
    expect(light.focus).toBe(light.link);
    expect(light.focus).not.toBe(light.waFocus);
    expect(light.hover).not.toBe(light.loud);

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveClass(/wa-dark/);
    const dark = await page.evaluate(() => {
        const s = getComputedStyle(document.documentElement);
        return {
            focus: s.getPropertyValue('--site-focus-color').trim(),
            waFocus: s.getPropertyValue('--wa-color-focus').trim(),
            hover: s.getPropertyValue('--site-link-hover-color').trim(),
            loud: s.getPropertyValue('--wa-color-brand-fill-loud').trim(),
        };
    });
    expect(dark.focus).toBe(dark.waFocus);
    expect(dark.hover).not.toBe(dark.loud);
});
