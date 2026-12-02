import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    conditions: ['anssi-portail:source'],
    tsconfigPaths: true,
  },
  test: {
    include: ['tests/**/*.spec.ts'],
    environment: 'node',
    pool: 'vmForks',
    allowOnly: false,
    restoreMocks: true,
    unstubEnvs: true,
  },
});
