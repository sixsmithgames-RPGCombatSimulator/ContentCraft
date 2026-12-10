/**
 * © 2025 Sixsmith Games. All rights reserved.
 * This software and associated documentation files are proprietary and confidential.
 */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(async () => ({
  plugins: [
    react(),
    process.env.GMC_CLOUDFLARE_BUILD === '1' && (await import('@cloudflare/vite-plugin')).cloudflare(),
  ],
  define: {
    'import.meta.env.VITE_LOCAL_MODE': JSON.stringify(process.env.LOCAL_MODE === 'true' ? 'true' : ''),
  },
  build: {
    sourcemap: false,
    minify: 'esbuild',
  },
  server: {
    fs: {
      allow: ['..'],
    },
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      }
    }
  }
}))
