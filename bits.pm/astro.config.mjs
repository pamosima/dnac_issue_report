// @ts-check
import { defineConfig, envField } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://bits.pm',
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    // External stylesheets keep the CSP free of 'unsafe-inline' for styles.
    inlineStylesheets: 'never',
  },
  integrations: [sitemap()],
  markdown: {
    // Class-based highlighting avoids inline style attributes, so the CSP stays strict.
    syntaxHighlight: 'prism',
  },
  env: {
    schema: {
      SUBSTACK_BASE_URL: envField.string({ context: 'server', access: 'public', optional: true }),
      SITE_ENV: envField.enum({
        context: 'server',
        access: 'public',
        values: ['production', 'preview'],
        default: 'production',
      }),
      SHOW_DRAFTS: envField.boolean({ context: 'server', access: 'public', default: false }),
    },
  },
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Never inline scripts or assets as data URIs, so the CSP can stay strict.
      assetsInlineLimit: 0,
    },
  },
});
