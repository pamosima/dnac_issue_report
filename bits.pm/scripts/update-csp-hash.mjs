// Keeps the CSP hash in public/_headers in sync with the inline theme script.
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const script = (
  await readFile(new URL('../src/scripts/theme-init.js', import.meta.url), 'utf8')
).trim();
const hash = createHash('sha256').update(script).digest('base64');
const path = new URL('../public/_headers', import.meta.url);
const current = await readFile(path, 'utf8');
const next = current.replace(/'sha256-[A-Za-z0-9+/=]+'/, `'sha256-${hash}'`);
if (next !== current) {
  await writeFile(path, next);
  console.log('Updated CSP hash in public/_headers');
}
