import { defineConfig } from '@playwright/test'
const url = 'http://127.0.0.1:4321/HHSTU-INF/'
export default defineConfig({
  testDir: 'tests',
  use: { baseURL: url, channel: process.platform === 'win32' ? 'msedge' : undefined },
  globalSetup: './tests/preview.mjs',
})
