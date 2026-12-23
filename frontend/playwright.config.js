import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from '@playwright/test'

/*
 * Browser tests: a robot uses DAISELLE in Microsoft Edge the way a reader
 * would. They start their own server with an empty database of their own
 * (backend/e2e.sqlite3), so real accounts and reviews are never touched.
 *
 *   npm run test:e2e
 */
const here = path.dirname(fileURLToPath(import.meta.url))
const backend = path.join(here, '..', 'backend')
const python = process.platform === 'win32' ? '.venv\\Scripts\\python.exe' : '.venv/bin/python'
export const API_PORT = 8001
export const WEB_PORT = 4174
export const MAIL_DIR = path.join(backend, 'e2e-mail')

export default defineConfig({
  testDir: './e2e',
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 1, // the tests share one server
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    channel: 'msedge', // the Edge already on this computer: nothing to download
    viewport: { width: 1280, height: 900 },
    trace: 'retain-on-failure',
  },
  webServer: [
    {
      name: 'API',
      cwd: backend,
      command: [
        `${python} manage.py migrate --noinput`,
        `${python} manage.py flush --noinput`,
        `${python} manage.py runserver 127.0.0.1:${API_PORT} --noreload`,
      ].join(' && '),
      url: `http://127.0.0.1:${API_PORT}/api/health/`,
      env: {
        DJANGO_DEBUG: 'true',
        DATABASE_URL: 'sqlite:///e2e.sqlite3',
        CORS_ALLOWED_ORIGINS: `http://localhost:${WEB_PORT}`,
        FRONTEND_URL: `http://localhost:${WEB_PORT}`,
        EMAIL_FILE_PATH: MAIL_DIR,
        DJANGO_RELAX_THROTTLES: 'true',
        TMDB_TOKEN: '',
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      // a separate copy of the site on its own port, so it may run next to `npm start`
      name: 'Website',
      command: `npx vite build --outDir e2e-dist --emptyOutDir && npx vite preview --outDir e2e-dist --port ${WEB_PORT} --strictPort --bypass-lock`,
      url: `http://localhost:${WEB_PORT}`,
      env: { VITE_API_URL: `http://127.0.0.1:${API_PORT}/api` },
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
})
