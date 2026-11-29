import { expect, test } from './fixtures';
import { draftSlugs, routes } from './routes';

test.describe('draft content stays private in production builds', () => {
  for (const draft of draftSlugs) {
    test(`/${draft.section}/${draft.slug}/ does not exist`, async ({ request }) => {
      const response = await request.get(`/${draft.section}/${draft.slug}/`);
      expect(response.status()).toBe(404);
    });
  }

  test('draft titles appear in no page, feed or sitemap', async ({ request }) => {
    const urls = [...routes, '/rss.xml', '/sitemap-0.xml', '/sitemap-index.xml', '/robots.txt'];
    for (const url of urls) {
      const body = await (await request.get(url)).text();
      for (const draft of draftSlugs) {
        expect(body, `${url} leaks "${draft.title}"`).not.toContain(draft.title);
        expect(body, `${url} leaks ${draft.slug}`).not.toContain(`/${draft.section}/${draft.slug}`);
      }
    }
  });

  test('empty archives explain themselves instead of pretending to have content', async ({
    page,
  }) => {
    await page.goto('/insights/');
    await expect(page.getByRole('heading', { name: 'No articles published yet.' })).toBeVisible();
    await page.goto('/lab/');
    await expect(page.getByRole('heading', { name: 'No lab notes published yet.' })).toBeVisible();
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'The first articles are in preparation.' }),
    ).toBeVisible();
  });

  test('the RSS feed is valid and empty until articles are published', async ({ request }) => {
    const response = await request.get('/rss.xml');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('xml');
    const body = await response.text();
    expect(body).toContain('<rss');
    expect(body).not.toContain('<item>');
  });
});

test.describe('search and crawling', () => {
  test('sitemap lists every public route once and excludes the 404 page', async ({ request }) => {
    const body = await (await request.get('/sitemap-0.xml')).text();
    for (const route of routes) expect(body).toContain(`<loc>https://bits.pm${route}</loc>`);
    expect(body).not.toContain('404');
    expect(body.match(/<loc>/g)?.length).toBe(routes.length);
  });

  test('robots.txt allows crawling and points to the sitemap', async ({ request }) => {
    const body = await (await request.get('/robots.txt')).text();
    expect(body).toContain('Allow: /');
    expect(body).toContain('Sitemap: https://bits.pm/sitemap-index.xml');
    expect(body).not.toContain('Disallow: /\n');
  });
});

test.describe('newsletter and contact are honest', () => {
  test('the site never renders a form or an email input', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      await expect(
        page.locator('form, input[type="email"], input[type="text"], textarea'),
        route,
      ).toHaveCount(0);
    }
  });

  test('subscribe shows the coming-soon state without any subscribe link', async ({ page }) => {
    await page.goto('/subscribe/');
    await expect(page.getByRole('heading', { name: 'Newsletter coming soon' })).toBeVisible();
    await expect(page.getByText('does not collect email addresses')).toBeVisible();
    await expect(page.locator('a[href*="substack"]')).toHaveCount(0);
  });

  test('the homepage newsletter block says coming soon and links to the explanation', async ({
    page,
  }) => {
    await page.goto('/');
    const cta = page.locator('#newsletter-cta-title').locator('xpath=ancestor::section');
    await expect(cta).toContainText('Get the next bit.');
    await expect(cta).toContainText('Newsletter coming soon');
    await expect(cta.getByRole('link', { name: 'About the newsletter' })).toHaveAttribute(
      'href',
      '/subscribe/',
    );
  });

  test('no unconfirmed email address or mailbox is published', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const html = await page.content();
      expect(html, route).not.toMatch(/hello@bits\.pm|patrick@mosi\.pm|mailto:/);
    }
    await page.goto('/contact/');
    await expect(page.getByRole('main').getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/mosimann/',
    );
  });

  test('unverified social accounts are not linked', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      await expect(page.locator('a[href*="youtube.com/@"]'), route).toHaveCount(0);
      await expect(
        page.locator(
          'a[href*="bsky"], a[href*="x.com"], a[href*="twitter.com"], a[href*="instagram"], a[href*="tiktok"], a[href*="threads.net"]',
        ),
        route,
      ).toHaveCount(0);
    }
  });
});

test.describe('links', () => {
  test('external links use HTTPS and announce that they leave the site', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const links = await page.locator('a[href^="http"]').evaluateAll((nodes) =>
        nodes.map((node) => ({
          href: (node as HTMLAnchorElement).href,
          rel: node.getAttribute('rel') ?? '',
          text: node.textContent ?? '',
        })),
      );
      for (const link of links) {
        expect(link.href, `${route}: ${link.href}`).toMatch(/^https:\/\//);
        expect(link.rel, `${route}: ${link.href}`).toContain('noopener');
        expect(link.text, `${route}: ${link.href}`).toContain('external link');
      }
    }
  });

  test('seed sources match the specification exactly', async ({ page }) => {
    const expected = [
      'https://chnug.ch/chnug002/slides/chnug002-leveraging-open-source-network-automation.pdf',
      'https://chnug.ch/chnug005/slides/chnug005-02-let-ai-break-the-lab-network-as-code-in-the-real-world.pdf',
      'https://github.com/pamosima/BRKOPS-2357',
    ];
    await page.goto('/talks/');
    for (const href of expected) await expect(page.locator(`a[href="${href}"]`)).toHaveCount(1);

    await page.goto('/code/');
    const repos = await page
      .locator('a[href^="https://github.com/pamosima"]')
      .evaluateAll((nodes) =>
        [...new Set(nodes.map((node) => (node as HTMLAnchorElement).href))].sort(),
      );
    expect(repos).toEqual(
      [
        'https://github.com/pamosima',
        'https://github.com/pamosima/BRKOPS-2357',
        'https://github.com/pamosima/PnPAutoClaim',
        'https://github.com/pamosima/RADKit-tools',
        'https://github.com/pamosima/meraki-ansible-plugin',
        'https://github.com/pamosima/netops-stack',
        'https://github.com/pamosima/network-mcp-docker-suite',
      ].sort(),
    );
  });

  test('every internal link and image on every page resolves', async ({ page, request }) => {
    const seen = new Set<string>();
    for (const route of routes) {
      await page.goto(route);
      const hrefs = await page
        .locator('a[href^="/"], link[rel="icon"], img[src^="/"]')
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute('href') ?? node.getAttribute('src') ?? ''),
        );
      for (const href of hrefs) {
        const path = href.split('#')[0];
        if (!path || seen.has(path)) continue;
        seen.add(path);
        const response = await request.get(path);
        expect(response.status(), `${route} -> ${path}`).toBe(200);
      }
    }
    expect(seen.size).toBeGreaterThan(10);
  });

  test('in-page anchors point at existing ids', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const anchors = await page
        .locator('a[href^="#"]')
        .evaluateAll((nodes) =>
          nodes.map((node) => node.getAttribute('href')!.slice(1)).filter(Boolean),
        );
      for (const id of anchors)
        await expect(page.locator(`[id="${id}"]`), `${route}#${id}`).toHaveCount(1);
    }
  });

  test('all images have alt text', async ({ page }) => {
    for (const route of routes) {
      await page.goto(route);
      const missing = await page.locator('img:not([alt])').count();
      expect(missing, route).toBe(0);
    }
  });
});

test.describe('security headers', () => {
  test('serves a strict CSP and hardening headers', async ({ request }) => {
    const headers = (await request.get('/')).headers();
    expect(headers['content-security-policy']).toContain("default-src 'self'");
    expect(headers['content-security-policy']).not.toContain('unsafe-inline');
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['permissions-policy']).toBeTruthy();
    expect(headers['strict-transport-security']).toBeUndefined();
  });

  test('fingerprinted assets are cached immutably', async ({ page, request }) => {
    await page.goto('/');
    const css = await page.locator('link[rel="stylesheet"]').first().getAttribute('href');
    const headers = (await request.get(css!)).headers();
    expect(headers['cache-control']).toContain('immutable');
  });
});
