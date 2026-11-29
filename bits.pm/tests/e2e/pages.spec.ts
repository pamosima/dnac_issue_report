import { expect, test } from './fixtures';
import { routes } from './routes';

const titles = new Map<string, string>();

for (const route of routes) {
  test(`${route} renders a complete, unique page`, async ({ page }) => {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    const title = await page.title();
    expect(title.length).toBeGreaterThan(8);
    expect(titles.get(title), `duplicate title: ${title}`).toBeUndefined();
    titles.set(title, route);

    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description?.length).toBeGreaterThan(40);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      `https://bits.pm${route}`,
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      'https://bits.pm/brand/og-default.png',
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
}

test('homepage uses the fixed brand copy', async ({ page }) => {
  await page.goto('/');
  const h1 = page.locator('h1');
  await expect(h1).toContainText('Beyond the headlines.');
  await expect(h1).toContainText('Inside the technology.');
  await expect(
    page.getByText('Networking, automation, AI and the technology shaping our future.').first(),
  ).toBeVisible();
  await expect(page.getByText('Bits by Patrick Mosimann').first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Subscribe to bits' })).toHaveAttribute(
    'href',
    '/subscribe/',
  );
  await expect(page.getByRole('link', { name: 'Explore content' })).toHaveAttribute(
    'href',
    '#latest',
  );
});

test('homepage emits WebSite and Person JSON-LD only with verified profiles', async ({ page }) => {
  await page.goto('/');
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent ?? '{}')));
  expect(blocks.map((block) => block['@type']).sort()).toEqual(['Person', 'WebSite']);
  const person = blocks.find((block) => block['@type'] === 'Person');
  expect(person.sameAs).toEqual([
    'https://github.com/pamosima',
    'https://www.linkedin.com/in/mosimann/',
    'https://www.credly.com/users/pamosima',
  ]);
});

test('talks page flags the unconfirmed London session', async ({ page }) => {
  await page.goto('/talks/');
  const london = page.getByRole('listitem').filter({ hasText: 'BRKOPS-2036' });
  await expect(london).toContainText('Planned, not confirmed');
  await expect(london.getByRole('link')).toHaveCount(0);
});

test('videos page links directly to YouTube and loads nothing from it', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://localhost')) external.push(request.url());
  });
  await page.goto('/videos/');
  await expect(page.getByRole('link', { name: /Zero-Touch Network Deployment/ })).toHaveAttribute(
    'href',
    'https://www.youtube.com/watch?v=uH660CAAg_8',
  );
  expect(external).toEqual([]);
});
