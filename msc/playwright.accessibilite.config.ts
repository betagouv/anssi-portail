import { defineConfig, devices } from '@playwright/test';

const PORT = 3333;

// En CI, le workflow construit le site avant les tests.
const enCI = !!process.env.CI;
const construisLeSite = 'pnpm --filter @anssi-portail/msc build:site';
const demarreLeServeur =
  'TSX_TSCONFIG_PATH=msc/tsconfig.serveur.json node --conditions=anssi-portail:source --import tsx msc/test-accessibilite/serveurAccessibilite.ts';

export default defineConfig({
  testDir: './test-accessibilite',
  globalSetup: './test-accessibilite/globalSetup.ts',
  globalTeardown: './test-accessibilite/globalTeardown.ts',
  forbidOnly: enCI,
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  webServer: {
    cwd: '..',
    command: enCI ? demarreLeServeur : [construisLeSite, demarreLeServeur].join(' && '),
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !enCI,
    env: {
      PORT: `${PORT}`,
      URL_BASE_MSC: `http://localhost:${PORT}`,
      NODE_ENV: 'test-accessibilite',
      SECRET_JWT: 'secret-jwt-des-tests-d-accessibilite',
      SECRET_COOKIE: 'secret-cookie-des-tests-d-accessibilite',
      BASE_DONNEES_JOURNAL_EN_MEMOIRE: 'true',
      FEATURE_FLAG_OBSERVATOIRE: 'true',
      CACHE_CONTROL_FICHIERS_STATIQUES: 'public, max-age=0',
    },
    stdout: 'pipe',
    stderr: 'pipe',
    timeout: 300_000,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1550, height: 900 },
      },
    },
  ],
});
