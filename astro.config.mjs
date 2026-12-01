import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://s1m0wn.github.io',
  compressHTML: true,
  integrations: [mdx(), sitemap()],
  markdown: {
    shikiConfig: { theme: 'css-variables', wrap: false },
  },
  devToolbar: { enabled: false },
});
