import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';

const PORTA = process.env.TEST_PORT || '3100';
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORTA}`;
// Na nuvem do Claude o Chromium fica em /opt/pw-browsers; no seu computador use o que o `npx playwright install` baixou.
const executablePath = process.env.CHROMIUM_PATH || undefined;
const launchOptions = { executablePath, slowMo: Number(process.env.SLOWMO || 0) };

const comum = { steps: 'features/steps/*.js' };

export default defineConfig({
  testDir: '.',
  reporter: [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'resultado-bdd.json' }]],
  fullyParallel: true,
  use: { baseURL: BASE_URL, trace: 'retain-on-failure', screenshot: 'only-on-failure', video: process.env.VIDEO ? 'retain-on-failure' : 'off' },
  // Sobe o servidor só se BASE_URL não foi informado (ex.: para testar o ambiente publicado).
  webServer: process.env.BASE_URL
    ? undefined
    : { command: 'node src/servidor.js', url: BASE_URL, env: { PORT: PORTA }, reuseExistingServer: !process.env.CI },
  projects: [
    { ...defineBddProject({ name: 'api', features: 'features/api/*.feature', ...comum }), use: { baseURL: BASE_URL } },
    {
      ...defineBddProject({ name: 'web', features: 'features/web/*.feature', ...comum }),
      use: { ...devices['Desktop Chrome'], launchOptions },
    },
    {
      // Celular simulado (tela, toque e user-agent). App nativo com Appium: ver issue do backlog.
      ...defineBddProject({ name: 'mobile', features: 'features/mobile/*.feature', ...comum }),
      use: { ...devices['Pixel 7'], launchOptions },
    },
  ],
});
