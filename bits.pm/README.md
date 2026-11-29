# bits.pm

Source of the **bits.pm** website: the home of Patrick Mosimann's independent technology publication. It is a static [Astro](https://astro.build) site, deployed as static assets on Cloudflare Workers. There is no server process, database or custom backend.

> **Tagline:** Beyond the headlines. Inside the technology.
> **Scope:** Networking, automation, AI and the technology shaping our future.

This project lives in the `bits.pm/` folder of the repository because the repository root holds an unrelated Python tool. Point Cloudflare Workers Builds and CI at this folder (root directory `bits.pm`).

**Status: Phase 1 (foundation and homepage) is complete and awaiting owner review.** Nothing has been deployed, no DNS has been changed and no external account has been created. See [Open items](#open-items-and-owner-decisions).

## Stack

| Concern    | Choice                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------- |
| Framework  | Astro 7, `output: 'static'`, TypeScript strict (`astro/tsconfigs/strictest`)                |
| Styling    | Tailwind CSS 4 (`@tailwindcss/vite`) on CSS custom properties, one `global.css`             |
| Content    | Astro content collections (`src/content.config.ts`), Markdown for prose, YAML for data      |
| Fonts      | Inter and JetBrains Mono, self-hosted (`public/fonts`, SIL OFL licences included)           |
| Tests      | Vitest (unit), Playwright and axe (browser, accessibility, headers)                         |
| Hosting    | Cloudflare Workers Static Assets (`wrangler.jsonc`), `public/_headers` for security headers |
| Newsletter | Substack, linked externally. No form, no subscriber data on this site                       |

Node is pinned in `.nvmrc` (`22.23.4`, the minimum Astro 7 supports). Dependencies are locked in `package-lock.json`; always install with `npm ci`.

## Quick start

```bash
nvm use            # or any Node >= 22.23.4
npm ci
npm run dev        # http://localhost:4321
```

| Script                      | Purpose                                                                                                           |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm run dev`               | Astro dev server                                                                                                  |
| `npm run check`             | `astro check`: TypeScript, Astro and content collection schemas                                                   |
| `npm run lint`              | ESLint and Prettier check                                                                                         |
| `npm run format`            | Prettier write                                                                                                    |
| `npm test`                  | Unit tests (schemas, draft filtering, dates, URLs, config, contrast, CSP hash, content integrity)                 |
| `npm run build`             | Production build into `dist/` (also refreshes the CSP hash, see below)                                            |
| `npm run preview`           | Astro preview of `dist/`                                                                                          |
| `npm run preview:workers`   | `wrangler dev` serving `dist/` like Cloudflare does, including `_headers` and the 404 page                        |
| `npm run test:e2e`          | Browser tests against a fresh production build served by `wrangler dev`                                           |
| `npm run test:e2e:variants` | Browser tests for states the default build hides (draft review, confirmed newsletter)                             |
| `npm run verify:links`      | Checks every external URL in content and config is reachable                                                      |
| `npm run brand:og`          | Regenerates `public/brand/og-default.png` and `avatar.png` from the SVG sources                                   |
| `npm run deploy`            | Build then `wrangler deploy`. **Do not run until the owner approves**; see [Deployment](#deployment-and-rollback) |

Playwright needs a browser once: `npx playwright install chromium`.

## Project layout

```text
bits.pm/
├── public/
│   ├── _headers             # CSP and security headers for Cloudflare static assets
│   ├── brand/               # wordmark SVGs, avatar, 1200x630 Open Graph image
│   ├── fonts/               # self-hosted woff2 files and licences
│   └── favicon.svg
├── src/
│   ├── components/          # SiteHeader, MobileNav, ThemeToggle, Wordmark, EditorialHero, ArticleCard,
│   │                        # LabCard, ProjectCard, TalkList, VideoCard, SectionHeading, Tag,
│   │                        # NewsletterCTA, SEOHead, SiteFooter, ...
│   ├── config/
│   │   ├── site.ts          # brand copy, profile links, navigation, contact and legal flags
│   │   └── runtime.ts       # build-time environment (newsletter, preview and draft flags)
│   ├── content/             # articles/ labs/ (Markdown), talks/ projects/ videos/ (YAML)
│   ├── content.config.ts    # collection definitions
│   ├── layouts/             # BaseLayout, ArticleLayout
│   ├── lib/                 # schemas, typed queries, dates, URLs, visibility, contrast
│   ├── pages/               # routes (see below)
│   ├── scripts/             # theme-init.js (inline, hashed in the CSP) and ui.ts (menu, theme, copy)
│   └── styles/global.css    # design tokens, theme, typography, component styles
├── scripts/                 # update-csp-hash, verify-links, generate-og
├── tests/                   # unit/, e2e/, variants/
├── wrangler.jsonc
└── .env.example
```

Routes: `/`, `/insights/`, `/insights/[slug]/`, `/lab/`, `/lab/[slug]/`, `/code/`, `/talks/`, `/videos/`, `/about/`, `/contact/`, `/subscribe/`, `/privacy/`, `/rss.xml`, `/robots.txt`, `/sitemap-index.xml`, `/404.html`.

## Design system

Tokens live at the top of `src/styles/global.css` as CSS custom properties and are exposed to Tailwind through `@theme inline`, so utilities such as `bg-canvas`, `text-fg-2`, `text-muted`, `text-accent` and `border-divider` follow the active theme.

- **Themes:** dark is the default; light and "system" are available from the header toggle. `src/scripts/theme-init.js` sets the theme before first paint, so there is no flash. The choice is stored in `localStorage` under `bits-theme`.
- **Contrast:** `tests/unit/contrast.test.ts` reads the real tokens and asserts WCAG AA (4.5:1 text, 3:1 control borders) in both themes. Two tokens go beyond the specification: `--c-control` (borders of controls) and `--c-on-accent` (text on the accent colour).
- **Typography:** Inter for text and display, JetBrains Mono for labels and code, fluid `clamp()` sizes, a 70ch reading width and a 1200px content width. Web fonts use `font-display: swap` with metric-matched fallbacks to limit layout shift.
- **Brand:** the wordmark is an original geometric SVG (`Wordmark.astro`, `public/brand/`). The logo, favicon, avatar and Open Graph image are **provisional** and need owner approval.
- **No** gradients, glass effects, animated backgrounds, stock imagery or hydrated framework islands. JavaScript is limited to one small bundle (menu, theme toggle, copy buttons).

## Editing content

All public content is version-controlled and validated at build time against `src/lib/schemas.ts`. A schema error fails `npm run check` and `npm run build`.

### Articles and lab notes (`src/content/articles`, `src/content/labs`)

```yaml
---
title: 'Title'
slug: url-slug
summary: 'One or two sentences.'
kind: insights # articles only: insights | code | talks | weekly
status: draft # draft | published
# publishedAt: 2026-12-01 # required once status is published
# updatedAt: 2026-12-15
# cover: ./cover.webp
# coverAlt: 'Descriptive text'   # required when cover is set
author: Patrick Mosimann
tags: [AI, Automation]
featured: false
# externalUrl: https://...       # only when the original is published elsewhere
---
```

- `status: draft` content is **excluded from routes, the RSS feed, the sitemap and every index** in production builds. To publish, set `status: published` and `publishedAt`.
- An entry with `externalUrl` is shown as an "External resource" card that links out. No local page is generated, so no thin duplicate of Substack content is indexed.
- Distinct labels separate "Article on bits.pm" from "External resource".
- To review drafts locally: `SHOW_DRAFTS=true npm run dev`. Such builds are marked, set `noindex`, and `robots.txt` disallows everything. **Never deploy a build made with `SHOW_DRAFTS`.**
- Reading time is calculated from the actual text. A table of contents appears automatically for long articles.
- Code blocks use class-based Prism highlighting (no inline styles, so the CSP stays strict) and get a copy button.

### Talks, videos and projects (`src/content/talks|videos|projects`, YAML)

- `talks`: `eventDate` accepts `YYYY`, `YYYY-MM` or `YYYY-MM-DD` so the UI never implies precision that is not known. `status` is `past`, `upcoming` or `unverified`.
- `verified: false` plus a `note` shows that note under the record. Set `verified: true` (and drop the note) once the owner confirms the details.
- `videos` link to talks by `talkId` and `projects` by `relatedTalkId`, so nothing is duplicated.
- `projects`: GitHub repositories only; descriptions are the short ones from the specification, not scraped metadata.

### Site configuration (`src/config/site.ts`)

- **Brand strings** are fixed copy and covered by a unit test. Change them only deliberately.
- **Profile links:** each has `status: 'confirmed' | 'unverified'`. Only confirmed links render anywhere (footer, About, JSON-LD `sameAs`). Flip `youtube-media` and `youtube-personal` to `confirmed` once the owner verifies the channels.
- **Contact:** `contact.email` is `null`, so no mailbox is published. Set it once a mailbox or forwarding is confirmed (and configure SPF, DKIM and DMARC for the actual provider).
- **Privacy:** `legal.privacyReviewed` is `false`, which shows a "draft, not reviewed" notice on `/privacy/`. Flip it after the owner has reviewed the text and adjust `privacyUpdated`.

## Configuring the publication, domain and email

| Item                     | How                                                                                                                                                                                                                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Substack publication** | Create the publication (intended `https://bitsbypm.substack.com`, not assumed active). Set `SUBSTACK_BASE_URL` in the build environment. `/subscribe/` and the newsletter blocks then link to `<url>/subscribe`; until then they show "Newsletter coming soon" and collect nothing. |
| **`notes.bits.pm`**      | After the Substack account exists, connect the custom domain in the Substack dashboard and add the exact DNS record it supplies as **DNS-only (not proxied)** in Cloudflare. Then set `SUBSTACK_BASE_URL=https://notes.bits.pm`.                                                    |
| **Search Console**       | Add verification after launch. No token is included.                                                                                                                                                                                                                                |
| **Analytics**            | None. Enabling Cloudflare Web Analytics requires reviewing and updating `/privacy/` first.                                                                                                                                                                                          |
| **Public email**         | Set `contact.email` only after mailbox or forwarding is confirmed.                                                                                                                                                                                                                  |

`.env.example` lists the three build-time variables (`SUBSTACK_BASE_URL`, `SITE_ENV`, `SHOW_DRAFTS`). They are public configuration only; this project needs no secrets.

Use `SITE_ENV=preview` for every non-production deployment (for example a workers.dev preview). It adds `noindex` to every page and makes `robots.txt` disallow all crawling.

## Verifying external URLs

```bash
npm run verify:links
```

The script extracts every external URL from `src/content` and `src/config/site.ts` and requests it. Dead links (404, 410, DNS or network errors) fail the run. Sites that refuse automated requests (for example LinkedIn returns 999) are listed as `MANUAL` and must be opened in a browser. A reachable URL does not prove ownership or that titles and dates are right: those are owner checks (see below).

## Security headers

`public/_headers` ships a strict Content Security Policy (`default-src 'self'`, no `unsafe-inline`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy` and `Cross-Origin-Opener-Policy`. HSTS is intentionally **not** set: add it only after HTTPS and all redirects are verified, and do not preload subdomains prematurely.

The only inline script is the theme initialiser. Its SHA-256 hash is written into the CSP by `scripts/update-csp-hash.mjs`, which runs automatically before every build, and `tests/unit/headers.test.ts` fails if the two ever differ. Stylesheets are emitted as files (`inlineStylesheets: 'never'`) and no assets are inlined, so styles and scripts need no `unsafe-inline`. If a future integration (for example a YouTube embed) needs more sources, extend the CSP deliberately and re-run the browser tests, which fail on any CSP violation.

## Testing

```bash
npm run lint && npm run check && npm test && npm run build
npm run test:e2e && npm run test:e2e:variants
```

What the browser suites cover:

- every route: one `h1`, unique title, description, self-canonical, Open Graph image, no console errors or CSP violations;
- desktop and mobile navigation, `aria-current`, skip link, Escape handling, no-JavaScript fallback, 404 page;
- no horizontal overflow at 360, 390, 768, 1280 and 1920px in both themes;
- axe (WCAG 2.2 AA plus best practices) on every page in both themes, and on the open mobile menu;
- draft filtering: draft URLs return 404 and draft titles and slugs appear in no page, feed or sitemap;
- honesty rules: no form or email input anywhere, no unconfirmed mailbox or social link, coming-soon newsletter state, then the confirmed state in the variant suite;
- external links are HTTPS with `rel="noopener"` and an "external link" screen-reader hint; seed sources match the specification exactly; every internal link, image and in-page anchor resolves;
- security headers, immutable asset caching, theme toggle, no theme flash, system preference, reduced motion.

CI (`.github/workflows/bits-pm-ci.yml`, repository root) runs lint, check, unit tests, build and both browser suites on pull requests. It never deploys.

## Deployment and rollback

**Production deployment and DNS changes require owner approval. Nothing has been deployed.**

Planned flow:

1. **Preview first.** Connect the repository to Cloudflare Workers Builds with root directory `bits.pm`, build command `npm run build`, deploy command `npx wrangler deploy`, and `SITE_ENV=preview` plus the Node version from `.nvmrc`. Review the generated pages, links, images, mobile layout and headers on the workers.dev address. Do not index it.
2. **Approval.** After the owner approves, build production (`SITE_ENV=production`, `SUBSTACK_BASE_URL` only if confirmed) and attach the apex custom domain in the Cloudflare dashboard (or declaratively with `routes: [{"pattern":"bits.pm","custom_domain":true}]` once the zone is active). Verify the certificate, routing, errors and redirects.
3. **Single deploy mechanism.** Workers Builds is the only production deploy path. GitHub Actions stays validation-only.
4. **DNS and redirects** (all owner-approved, none done): export existing DNS records first; keep ClouDNS as registrar; use Cloudflare authoritative DNS; `www.bits.pm` 301 to the apex preserving path and query; `mosi.pm` 301 to `https://bits.pm/about/`; `bitsby.pm` 301 to `https://bits.pm/`; `notes.bits.pm` stays a DNS-only Substack record; no wildcard redirect over it. DNS alone is not an HTTP redirect: use Redirect Rules or Bulk Redirects and verify with `curl -I`. Coordinate DNSSEC and DS changes with the registrar.

**Rollback:** every deployment is immutable. Roll back in the Cloudflare dashboard (Workers, `bits-pm`, Deployments, roll back to a previous version) or revert the offending commit on `main` and let Workers Builds redeploy. Static content has no data migration to undo. DNS rollback means restoring the exported records.

Local equivalent of the deployed behaviour: `npm run build && npm run preview:workers`.

## Open items and owner decisions

Blocking or needing confirmation before launch:

- **Domain and DNS:** confirm registration and DNS access; approve the Cloudflare zone, redirects and DNSSEC plan.
- **Substack:** confirm the publication URL and custom domain, then set `SUBSTACK_BASE_URL`.
- **Social and media accounts:** `@bitsbypm` and `@pamosima` YouTube channels are configured as `unverified` and are not linked. Confirm ownership to enable them. Bluesky, X, Instagram, TikTok and Threads are not configured.
- **Speaking history:** confirm exact titles, dates and links for CHNUG #2 (slide title), the Cisco DevNet session (event and date), Cisco Live Las Vegas 2026 (BRKOPS-2357 date). The Cisco Live London 2027 session (BRKOPS-2036) is shown as "Planned, not confirmed" with no registration link until the official listing is verified.
- **Contact channel:** no mailbox is published. LinkedIn is the interim channel. Provide a confirmed address or forwarding to enable email.
- **Privacy notice:** review wording (Swiss FADP and GDPR assessment is the owner's call) and flip `legal.privacyReviewed`.
- **Assets:** approved portrait and stage photography (none used), final logo. The wordmark, favicon, avatar and Open Graph image are provisional.
- **About copy:** confirm the biography and the footer independence statement.
- **Publications:** a curated list of Cisco blog articles can be added after the owner confirms the URLs. None are included.
- **Editorial backlog:** the six drafts are topic placeholders or outlines. Nothing is published, so Insights and Lab show explanatory empty states.

Planned for Phase 2: resilient Substack feed adapter with offline fallback, optional GitHub metadata, optional consent-gated YouTube embeds (the `embedId` field is reserved), Lighthouse and Core Web Vitals measurements on a preview deployment, and a published-article RSS test once real articles exist.
