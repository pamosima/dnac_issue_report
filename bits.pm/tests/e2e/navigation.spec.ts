import { expect, test } from './fixtures';

const primary = ['Insights', 'Lab', 'Code', 'Talks', 'Videos', 'About'];

test.describe('desktop navigation', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('shows every primary link and marks the current page', async ({ page }) => {
    await page.goto('/talks/');
    const nav = page.getByRole('navigation', { name: 'Primary' });
    for (const label of primary) await expect(nav.getByRole('link', { name: label })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Subscribe' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Talks' })).toHaveAttribute('aria-current', 'page');
    await expect(nav.getByRole('link', { name: 'Lab' })).not.toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('button', { name: /open menu/i })).toBeHidden();
  });

  test('skip link is the first focus stop and targets main', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });

  test('keyboard focus is visible on links', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Code' })
      .focus();
    const outline = await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Code' })
      .evaluate((node) => getComputedStyle(node).outlineStyle);
    expect(outline).toBe('solid');
  });

  test('every primary link leads to a page with the right heading', async ({ page }) => {
    for (const label of primary) {
      await page.goto('/');
      await page
        .getByRole('navigation', { name: 'Primary' })
        .getByRole('link', { name: label })
        .click();
      await expect(page.locator('h1')).toBeVisible();
      await expect(
        page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: label }),
      ).toHaveAttribute('aria-current', 'page');
    }
  });
});

test.describe('mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens, closes with Escape and exposes state to assistive technology', async ({ page }) => {
    await page.goto('/');
    const toggle = page.getByRole('button', { name: 'Open menu' });
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await expect(nav).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await toggle.click();
    await expect(nav).toBeVisible();
    await expect(page.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    for (const label of primary) await expect(nav.getByRole('link', { name: label })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(nav).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused();
  });

  test('navigating from the menu closes it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Open menu' }).click();
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'About' })
      .click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(page.getByRole('navigation', { name: 'Primary' })).toBeHidden();
  });
});

test('menu links remain usable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Primary' });
  await expect(nav).toBeVisible();
  await expect(nav.getByRole('link', { name: 'About' })).toBeVisible();
  await context.close();
});

test('footer carries signature, disclosure, privacy and only confirmed profiles', async ({
  page,
}) => {
  await page.goto('/');
  const footer = page.getByRole('contentinfo');
  await expect(footer).toContainText('Bits by Patrick Mosimann');
  await expect(footer).toContainText(
    'Personal views and independent engineering perspectives. Not an official Cisco publication.',
  );
  await expect(footer.getByRole('link', { name: 'Privacy' }).first()).toHaveAttribute(
    'href',
    '/privacy/',
  );
  await expect(footer.getByRole('link', { name: /^GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/pamosima',
  );
  await expect(footer.getByRole('link', { name: /^LinkedIn/ })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/mosimann/',
  );
  await expect(footer.getByRole('link', { name: /YouTube/ })).toHaveCount(0);
});

test('404 page returns 404 and keeps the main navigation', async ({ page }) => {
  const response = await page.goto('/does-not-exist/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toContainText('could not be found');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(
    page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Insights' }),
  ).toBeAttached();
  await expect(page.getByRole('link', { name: 'Home' }).first()).toBeVisible();
});
