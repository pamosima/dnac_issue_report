// Renders the default Open Graph image (1200x630) and a PNG avatar from the SVG brand assets.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const root = fileURLToPath(new URL('..', import.meta.url));
const wordmark = (await readFile(`${root}public/brand/wordmark-on-dark.svg`, 'utf8')).replace(
  '<svg ',
  '<svg width="620" ',
);
const fontUrl = (file) => pathToFileURL(`${root}public/fonts/${file}`).href;

const html = `<!doctype html><html><head><style>
@font-face{font-family:Inter;font-weight:100 900;src:url(${fontUrl('inter-latin-wght-normal.woff2')}) format('woff2-variations')}
@font-face{font-family:Mono;font-weight:100 800;src:url(${fontUrl('jetbrains-mono-latin-wght-normal.woff2')}) format('woff2-variations')}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#101820;color:#F8FAFC;font-family:Inter,sans-serif;padding:88px 96px;display:flex;flex-direction:column;justify-content:space-between}
.tag{font-size:56px;font-weight:700;letter-spacing:-0.03em;line-height:1.08}
.tag span{display:block;color:#CBD5E1}
.foot{display:flex;justify-content:space-between;font-family:Mono,monospace;font-size:24px;color:#94A3B8}
.rule{height:2px;background:#344450;margin:0 0 28px}
</style></head><body>
<div style="color:#F8FAFC">${wordmark}</div>
<div><p class="tag">Beyond the headlines.<span>Inside the technology.</span></p></div>
<div><div class="rule"></div><div class="foot"><span>Bits by Patrick Mosimann</span></div></div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await writeFile(`${root}public/brand/og-default.png`, await page.screenshot({ type: 'png' }));
await browser.close();

await sharp(`${root}public/brand/avatar.svg`)
  .resize(512, 512)
  .png()
  .toFile(`${root}public/brand/avatar.png`);
console.log('Wrote public/brand/og-default.png and avatar.png');
