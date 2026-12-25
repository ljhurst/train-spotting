import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: 'site',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Nothing is inlined as a data: URI, which a security policy can block.
    assetsInlineLimit: 0,
  },
  test: { root: import.meta.dirname },
});
