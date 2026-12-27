import { sentryVitePlugin } from "@sentry/vite-plugin";
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(), 
    ...(process.env.SENTRY_ENABLED === "true" ? [sentryVitePlugin({
      org: "timmerdorp",
      project: "timmerdorp-web-app",
      authToken: process.env.SENTRY_AUTH_TOKEN,
    })] : [])
  ],

  // Demo mode swaps the Parse SDK for a fake with invented children, so the
  // app can be shown without a login and without touching real data.
  resolve: mode === 'demo'
    ? { alias: [{ find: /^parse$/, replacement: fileURLToPath(new URL('./src/demo/parse.ts', import.meta.url)) }] }
    : {},

  build: {
    sourcemap: true,
    // Phones from about 2021 on. Newer CSS needs a fallback line above it.
    target: ['chrome87', 'edge88', 'firefox78', 'safari14.1', 'ios14.5'],
  }
}))
