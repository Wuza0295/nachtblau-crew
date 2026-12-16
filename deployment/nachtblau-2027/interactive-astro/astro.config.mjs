// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://nachtblau-interactive.com',
  integrations: [sitemap({
    filter: (url) => !url.includes("/projekte/hybrixon-engine"),
    serialize(item) {
      const base = new URL('/', 'https://nachtblau-interactive.com').href;
      if (item.url !== base && !item.url.endsWith('.html')) item.url += '.html';
      return item;
    },
  })],
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
});
