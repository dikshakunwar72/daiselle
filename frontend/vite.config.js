/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    // prepare the files every visit needs as soon as `npm run dev` starts,
    // instead of one by one while the first page waits
    warmup: {
      clientFiles: ['./src/main.jsx', './src/router/index.jsx', './src/pages/Home/**/*.jsx', './src/components/**/*.jsx'],
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // the libraries every page uses, in their own file so browsers keep them
            // cached when only DAISELLE's own code changes
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler|cookie|set-cookie-parser)[\\/]/ },
            { name: 'libs', test: /node_modules[\\/](axios|zustand)[\\/]/ },
          ],
        },
      },
    },
  },
})
