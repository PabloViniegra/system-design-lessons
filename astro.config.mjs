// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

import { codeBlocks } from './src/lib/code-blocks.ts';

// https://astro.build/config
export default defineConfig({
  site: 'https://pabloviniegra.github.io',
  base: '/system-design-lessons/',
  integrations: [sitemap()],
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Jersey 10',
      cssVariable: '--font-jersey-10',
      styles: ['normal']
    },
    {
      provider: fontProviders.google(),
      name: 'Schibsted Grotesk',
      cssVariable: '--font-schibsted-grotesk',
      weights: [400, 500],
      styles: ['normal']
    },
    {
      provider: fontProviders.google(),
      name: 'Spline Sans Mono',
      cssVariable: '--font-spline-sans-mono',
      styles: ['normal'],
      fallbacks: ['monospace']
    }
  ],
  markdown: {
    shikiConfig: { theme: 'css-variables', transformers: [codeBlocks] }
  },
  vite: {
    plugins: [tailwindcss()]
  }
});