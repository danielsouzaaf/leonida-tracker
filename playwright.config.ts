import { defineConfig, devices } from '@playwright/test'

import { basePath } from './scripts/base-path.ts'

const baseURL = `http://127.0.0.1:4173${basePath}`

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command:
      'npm run build && npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})
