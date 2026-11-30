import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/phaser/')) {
            return 'phaser-runtime';
          }
        },
      },
    },
  },
  test: {
    include: ['tests/unit/**/*.test.ts'],
  },
});
