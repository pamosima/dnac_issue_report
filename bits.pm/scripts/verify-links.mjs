// Checks that every external HTTPS URL in the content and site config is reachable.
// Usage: npm run verify:links
// Exit code 1 when a link is dead (404, 410, DNS or network failure). Bot-blocking responses
// (401, 403, 429, 999) are reported as "check manually" because some sites refuse automated requests.
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const sources = [join(root, 'src/content'), join(root, 'src/config/site.ts')];
const urlPattern = /https:\/\/[^\s'"<>)\]]+/g;
const ignore = new Set(['https://bits.pm', 'https://bitsbypm.substack.com']);

async function walk(path) {
  const entries = await readdir(path, { withFileTypes: true }).catch(() => null);
  if (!entries) return [path];
  const nested = await Promise.all(entries.map((entry) => walk(join(path, entry.name))));
  return nested.flat();
}

const files = (await Promise.all(sources.map(walk))).flat();
const found = new Map();
for (const file of files) {
  const text = await readFile(file, 'utf8');
  for (const match of text.matchAll(urlPattern)) {
    const url = match[0].replace(/[.,;]+$/, '');
    if (ignore.has(url)) continue;
    found.set(url, [...(found.get(url) ?? []), file.replace(root, '')]);
  }
}

async function check(url) {
  const options = {
    redirect: 'follow',
    signal: AbortSignal.timeout(15_000),
    headers: { 'user-agent': 'bits.pm link check' },
  };
  try {
    let response = await fetch(url, { ...options, method: 'HEAD' });
    if (response.status === 405 || response.status === 403)
      response = await fetch(url, { ...options, method: 'GET' });
    return response.status;
  } catch (error) {
    return `error: ${error.cause?.code ?? error.message}`;
  }
}

let failures = 0;
for (const [url, where] of [...found].sort()) {
  const status = await check(url);
  const blocked = [401, 403, 429, 999].includes(status);
  const ok = typeof status === 'number' && status >= 200 && status < 400;
  if (!ok && !blocked) failures++;
  console.log(
    `${ok ? 'ok     ' : blocked ? 'MANUAL ' : 'FAIL   '} ${status}  ${url}  (${[...new Set(where)].join(', ')})`,
  );
}
console.log(`\n${found.size} links checked, ${failures} failing.`);
process.exit(failures > 0 ? 1 : 0);
