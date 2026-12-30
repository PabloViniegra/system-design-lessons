// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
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
    shikiConfig: { theme: 'css-variables' }
  },
  vite: {
    plugins: [tailwindcss()]
  }
});