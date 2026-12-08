import { defineConfig, devices } from '@playwright/test';

const PORT = 3333;

// En CI, le site est construit par les étapes précédentes du workflow, sans nix.
const enCI = !!process.env.CI;
const construisLeSite = [
  'pnpm --filter @anssi-portail/svelte build',
  "nix-shell --run 'bundle exec --gemfile=./front/Gemfile jekyll build -s ./front -d ./front/_site'",
];
const demarreLeServeur =
  'TSX_TSCONFIG_PATH=back/tsconfig.json node --conditions=anssi-portail:source --import tsx back/test-accessibilite/serveurAccessibilite.ts';

export default defineConfig({
  testDir: './test-accessibilite',
  globalSetup: './test-accessibilite/globalSetup.ts',
  globalTeardown: './test-accessibilite/globalTeardown.ts',
  forbidOnly: enCI,
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Fait passer les requêtes pour du HTTPS derrière un proxy, pour que le serveur pose le cookie de session.
    extraHTTPHeaders: { 'X-Forwarded-Proto': 'https' },
  },
  webServer: {
    // Lancé depuis la racine du dépôt, comme le vrai serveur, pour servir le site Jekyll construit.
    // En local, Jekyll vient de la toolchain nix : on passe par nix-shell pour que les tests se lancent depuis n'importe quel shell.
    cwd: '..',
    command: enCI ? demarreLeServeur : [...construisLeSite, demarreLeServeur].join(' && '),
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !enCI,
    env: {
      PORT: `${PORT}`,
      URL_BASE_MSC: `http://localhost:${PORT}`,
      NODE_ENV: 'test-accessibilite',
      JEKYLL_ENV: 'production',
      SECRET_JWT: 'secret-jwt-des-tests-d-accessibilite',
      SECRET_COOKIE: 'secret-cookie-des-tests-d-accessibilite',
      BASE_DONNEES_JOURNAL_EN_MEMOIRE: 'true',
      FEATURE_FLAG_OBSERVATOIRE: 'true',
      CACHE_CONTROL_FICHIERS_STATIQUES: 'public, max-age=0',
      // Adresses fictives des documents de guides : le dépôt passe par le faux Cellar des tests, sans réseau.
      CELLAR_BASE_URL: 'https://cellar.invalid/',
      CELLAR_BUCKET_GESTION_GUIDES: 'gestion-guides',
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
