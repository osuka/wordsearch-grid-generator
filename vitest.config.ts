import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.test.ts'],
    exclude: ['node_modules/', 'dist/', 'generated/'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        'generated/',
        '**/*.config.ts',
        '**/*.test.ts',
        'src/generate-boards.ts', // Main entry point, tested via integration
      ],
    },
  },
});
