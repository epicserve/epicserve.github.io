import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://epicserve.com',
  // Index routes keep their slashes, other pages keep Jekyll's .html suffix.
  build: { format: 'preserve', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: url => !url.endsWith('/contact/sent') && !url.endsWith('/contact/sent/'),
      // The integration supplies extensionless routes even with format: 'preserve'.
      serialize(item) {
        const { pathname } = new URL(item.url);
        if (pathname.endsWith('/')) return item;
        const suffix = existsSync(`dist${pathname}.html`) ? '.html' : '/';
        return { ...item, url: item.url + suffix };
      },
    }),
  ],
});
