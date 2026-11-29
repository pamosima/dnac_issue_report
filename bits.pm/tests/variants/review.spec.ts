import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '../e2e/fixtures';
import { draftSlugs } from '../e2e/routes';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

test.describe('draft review build', () => {
  test('is visibly marked and kept out of search engines', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.getByText('Draft review build')).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /');
    expect(robots).not.toContain('Sitemap:');
  });

  test('the featured draft leads the homepage with a Draft label', async ({ page }) => {
    await page.goto('/');
    const latest = page.locator('#latest');
    await expect(latest.getByRole('link', { name: /AI is probabilistic/ })).toBeVisible();
    await expect(latest.getByText('Draft').first()).toBeVisible();
    await expect(page.getByText('The first articles are in preparation.')).toHaveCount(0);
  });

  test('the RSS feed still excludes drafts', async ({ request }) => {
    const body = await (await request.get('/rss.xml')).text();
    expect(body).not.toContain('<item>');
  });

  for (const draft of draftSlugs) {
    for (const theme of ['dark', 'light']) {
      test(`/${draft.section}/${draft.slug}/ is accessible in the ${theme} theme`, async ({
        page,
      }) => {
        await page.addInitScript((value) => localStorage.setItem('bits-theme', value), theme);
        const response = await page.goto(`/${draft.section}/${draft.slug}/`);
        expect(response?.status()).toBe(200);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toBeVisible();
        const results = await new AxeBuilder({ page }).withTags(tags).analyze();
        expect(
          results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' '))}`),
        ).toEqual([]);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }

  test('article layout shows metadata, JSON-LD and working share controls', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/insights/ai-and-deterministic-networks/');
    await expect(page.locator('h1')).toHaveText(
      'AI is probabilistic. Networks must be deterministic.',
    );
    await expect(page.getByText('Patrick Mosimann').first()).toBeVisible();
    await expect(page.getByText(/\d+ min read/)).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);

    const types = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent ?? '{}')['@type']));
    expect(types.sort()).toEqual(['Article', 'BreadcrumbList']);

    await page.getByRole('button', { name: 'Copy link' }).click();
    await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: /^LinkedIn/ })).toHaveAttribute(
      'href',
      /^https:\/\/www\.linkedin\.com\/sharing\/share-offsite\/\?url=https%3A%2F%2Fbits\.pm%2Finsights%2F/,
    );
  });
});

test.describe('confirmed newsletter', () => {
  test('subscribe links to the publication subscribe page and still has no form', async ({
    page,
  }) => {
    await page.goto('/subscribe/');
    await expect(page.getByRole('link', { name: /Subscribe on Substack/ })).toHaveAttribute(
      'href',
      'https://notes.bits.pm/subscribe',
    );
    await expect(page.getByText('Newsletter coming soon')).toHaveCount(0);
    await expect(page.locator('form, input')).toHaveCount(0);
  });

  test('the homepage block offers a direct Subscribe link', async ({ page }) => {
    await page.goto('/');
    const cta = page.locator('#newsletter-cta-title').locator('xpath=ancestor::section');
    await expect(cta.getByRole('link', { name: /^Subscribe/ })).toHaveAttribute(
      'href',
      'https://notes.bits.pm/subscribe',
    );
    await expect(cta).not.toContainText('coming soon');
  });
});
