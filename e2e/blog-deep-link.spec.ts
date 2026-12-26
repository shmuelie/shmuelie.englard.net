import { test, expect } from '@playwright/test';
import { installMocks } from './support/mock';

// Deep-linking straight to a post (exercises the generation-guarded slug load in
// BlogElement plus index.ts's openBlogPostFromQuery).
test('a blog deep link opens the matching post with its inline image', async ({ page }) => {
    await installMocks(page);

    await page.goto('/?p=hello-world');

    const blog = page.locator('blog-element');
    await expect(blog.locator('.blog-post')).toBeVisible();
    await expect(blog.locator('.blog-post-header h2')).toContainText('Hello World');
    await expect(blog.locator('.blog-post-header h2 button')).toHaveCount(0);
    await expect(blog.locator('.blog-post article')).toContainText('Welcome to the blog');
    await expect(blog.getByRole('img', { name: 'Inline illustration' }))
        .toHaveAttribute('src', 'https://dropinblog.net/inline/hello-inline.png');

    // The blog tab is activated and the deep-link URL is preserved.
    await expect(page.locator('wa-tab-panel[name="blog"]')).toBeVisible();
    expect(new URL(page.url()).searchParams.get('p')).toBe('hello-world');

    // Share / Copy Link copies the canonical /blog/<slug>/ URL and announces confirmation.
    await page.evaluate(() => {
        (window as any).__copied = null;
        Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
        Object.defineProperty(navigator, 'clipboard', {
            value: {
                writeText: async (text: string) => {
                    (window as any).__copied = text;
                }
            },
            configurable: true
        });
    });
    const shareButton = blog.getByRole('button', { name: 'Share / Copy Link' });
    await shareButton.click();
    await expect(blog.locator('.share-feedback')).toHaveText('Link copied.');
    expect(await page.evaluate(() => (window as any).__copied)).toBe('https://shmuelie.englard.net/blog/hello-world/');
});

test('keyboard users can open a post and return to the list', async ({ page }) => {
    await installMocks(page);
    await page.goto('/#/rootTabs/blog');

    const blog = page.locator('blog-element');
    const open = blog.getByRole('button', { name: 'Hello World' });
    await open.focus();
    await expect(open).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(blog.locator('.blog-post-header h2')).toHaveText('Hello World');

    const back = blog.getByRole('button', { name: 'Back to posts' });
    await back.focus();
    await expect(back).toBeFocused();
    await page.keyboard.press('Space');
    await expect(open).toBeVisible();
});

test('browser history preserves the results page when leaving a post', async ({ page }) => {
    await installMocks(page);
    await page.goto('/#/rootTabs/blog');

    const blog = page.locator('blog-element');
    await expect(blog.getByRole('button', { name: 'Hello World' })).toBeVisible();
    const next = blog.getByRole('button', { name: 'Next' });
    await next.click();
    await expect(blog.getByText('Page 2 of 2')).toBeVisible();
    await expect(page).toHaveURL(/\/theblogPage\/1(?:\/|$)/);

    const lastPost = blog.getByRole('button', { name: 'Hostile Post' });
    await lastPost.click();
    await expect(blog.locator('.blog-post-header h2')).toHaveText('Hostile Post');
    await expect(page).toHaveURL(/\/theblogPost\/103(?:\/|$)/);

    await page.goBack();
    await expect(lastPost).toBeVisible();
    await expect(blog.getByText('Page 2 of 2')).toBeVisible();
    await expect(next).toBeDisabled();

    await page.goForward();
    await expect(blog.locator('.blog-post-header h2')).toHaveText('Hostile Post');
});
