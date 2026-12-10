import { defineConfig } from '@playwright/test';

const sizes = [[1920, 1080], [1440, 900], [1024, 768], [768, 1024], [390, 844]];
const url = process.env.REVIEW_URL || 'http://127.0.0.1:4198';
const batch = process.env.REVIEW_BATCH || 'local';
if (!/^[a-zA-Z0-9_-]+$/.test(batch)) throw new Error('REVIEW_BATCH must be a simple directory name');

export default defineConfig({
  testDir: './scenarios',
  outputDir: '../.tmp/visual-review/' + batch + '/results',
  snapshotPathTemplate: '../.tmp/visual-review/' + batch + '/before/{projectName}/{testFilePath}/{arg}{ext}',
  updateSnapshots: 'none',
  workers: 1,
  timeout: 120_000,
  use: {
    baseURL: url,
    channel: process.env.REVIEW_CHANNEL || undefined,
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
    trace: 'retain-on-failure',
  },
  projects: sizes.map(([width, height]) => ({
    name: width + 'x' + height,
    use: { viewport: { width, height }, hasTouch: width <= 768 },
  })),
  webServer: process.env.REVIEW_URL ? undefined : {
    command: 'node node_modules/vite/bin/vite.js --config vite.config.js --host 127.0.0.1 --port 4198 --strictPort',
    cwd: '..',
    url,
    env: { SANDBOX_URL: 'visual-review' },
    reuseExistingServer: false,
    timeout: 90_000,
  },
});


