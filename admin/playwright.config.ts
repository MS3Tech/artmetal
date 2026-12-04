import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  timeout: 30_000,
  use: { baseURL: 'http://127.0.0.1:4210', trace: 'on-first-retry' },
  /* testa o build: no dev do Vite o CSS entra por JS e a medição pode pegar a página sem estilo */
  webServer: { command: 'npm run build && npm run preview', url: 'http://127.0.0.1:4210', reuseExistingServer: !process.env['CI'], timeout: 120_000 },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'phone', use: { ...devices['Pixel 7'] } },
    { name: 'reduced', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' } },
  ],
});
