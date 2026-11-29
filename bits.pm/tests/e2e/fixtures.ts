import { expect, test as base } from '@playwright/test';

/** Fails any test that logs a console error, page error or CSP violation. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const problems: string[] = [];
    const expected404 = new Set<string>();
    page.on('response', (response) => {
      if (response.status() === 404 && response.request().resourceType() === 'document') {
        expected404.add(response.url());
      }
    });
    page.on('console', (message) => {
      if (message.type() !== 'error') return;
      // The browser logs the status of a deliberately requested 404 page; that is not a defect.
      if (message.text().includes('status of 404') && expected404.has(message.location().url))
        return;
      problems.push(`console: ${message.text()}`);
    });
    page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
    await use(page);
    expect(problems, 'browser errors and CSP violations').toEqual([]);
  },
});

export { expect };
