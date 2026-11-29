import AxeBuilder from '@axe-core/playwright';
import { expect, test } from './fixtures';
import { routes } from './routes';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

for (const theme of ['dark', 'light']) {
  for (const route of [...routes, '/does-not-exist/']) {
    test(`axe: ${route} in the ${theme} theme`, async ({ page }) => {
      await page.addInitScript((value) => localStorage.setItem('bits-theme', value), theme);
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(
        results.violations.map((violation) => ({
          id: violation.id,
          help: violation.help,
          nodes: violation.nodes.map((node) => node.target.join(' ')),
        })),
      ).toEqual([]);
    });
  }
}

test('axe: the open mobile menu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Open menu' }).click();
  const results = await new AxeBuilder({ page }).withTags(tags).analyze();
  expect(results.violations).toEqual([]);
});

test('headings never skip a level', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    const levels = await page
      .locator('h1, h2, h3, h4')
      .evaluateAll((nodes) => nodes.map((node) => Number(node.tagName[1])));
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i]! - levels[i - 1]!, `${route}: ${levels.join(',')}`).toBeLessThanOrEqual(1);
    }
  }
});
