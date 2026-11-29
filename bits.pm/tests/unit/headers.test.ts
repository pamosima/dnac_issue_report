import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const headers = read('public/_headers');

describe('Cloudflare _headers', () => {
  it('allowlists exactly the inline theme script by hash', () => {
    const hash = createHash('sha256')
      .update(read('src/scripts/theme-init.js').trim())
      .digest('base64');
    expect(headers).toContain(`'sha256-${hash}'`);
  });

  it('keeps the CSP strict and sets the required security headers', () => {
    expect(headers).toContain("default-src 'self'");
    expect(headers).toContain("frame-ancestors 'none'");
    expect(headers).not.toContain("'unsafe-inline'");
    expect(headers).not.toContain("'unsafe-eval'");
    expect(headers).toContain('X-Content-Type-Options: nosniff');
    expect(headers).toContain('Referrer-Policy: strict-origin-when-cross-origin');
    expect(headers).toContain('Permissions-Policy:');
  });

  it('does not enable HSTS before HTTPS and redirects are verified', () => {
    expect(headers).not.toContain('Strict-Transport-Security');
  });
});
