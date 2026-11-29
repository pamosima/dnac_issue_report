import { expect, test } from './fixtures';

test('defaults to the dark theme', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const canvas = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(canvas).toBe('rgb(16, 24, 32)');
});

test('applies the stored theme before first paint, without a flash', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('bits-theme', 'light'));
  await page.goto('/', { waitUntil: 'commit' });
  await page.waitForFunction(
    () =>
      document.readyState !== 'loading' || document.documentElement.hasAttribute('data-theme-pref'),
  );
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const canvas = await page.evaluate(
    () => getComputedStyle(document.documentElement).backgroundColor,
  );
  expect(canvas).toBe('rgb(248, 250, 252)');
});

test('toggle cycles dark, light, system and persists the choice', async ({ page }) => {
  await page.goto('/');
  const toggle = page.locator('[data-theme-toggle]');
  await expect(toggle).toHaveAttribute('aria-label', 'Theme: dark. Switch to light.');

  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(toggle).toHaveAttribute('aria-label', 'Theme: light. Switch to system.');

  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-theme-pref', 'system');
  expect(await page.evaluate(() => localStorage.getItem('bits-theme'))).toBe('system');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme-pref', 'system');
});

test('system preference follows the operating system setting', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'light' });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem('bits-theme', 'system'));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await context.close();
});

test('reduced motion disables smooth scrolling', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  const behavior = await page.evaluate(
    () => getComputedStyle(document.documentElement).scrollBehavior,
  );
  expect(behavior).toBe('auto');
  await context.close();
});
