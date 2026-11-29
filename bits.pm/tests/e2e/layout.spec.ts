import { expect, test } from './fixtures';
import { routes } from './routes';

const viewports = [
  { width: 360, height: 740 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1920, height: 1080 },
];

for (const viewport of viewports) {
  test.describe(`${viewport.width}px wide`, () => {
    test.use({ viewport });

    for (const theme of ['dark', 'light']) {
      test(`no horizontal overflow, ${theme} theme`, async ({ page }) => {
        await page.addInitScript((value) => localStorage.setItem('bits-theme', value), theme);
        for (const route of [...routes, '/does-not-exist/']) {
          await page.goto(route);
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
        }
      });
    }
  });
}

test('primary tap targets are at least 44px on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const selector of ['[data-nav-toggle]', '[data-theme-toggle]']) {
    const box = await page.locator(selector).boundingBox();
    expect(box?.width, selector).toBeGreaterThanOrEqual(44);
    expect(box?.height, selector).toBeGreaterThanOrEqual(44);
  }
  for (const name of ['Subscribe to bits', 'Explore content']) {
    const box = await page.getByRole('link', { name }).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
});

test('hero call to action stacks full width on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  const main = await page.locator('main').boundingBox();
  const cta = await page.getByRole('link', { name: 'Subscribe to bits' }).boundingBox();
  expect(cta!.width).toBeGreaterThan(main!.width * 0.8);
});
