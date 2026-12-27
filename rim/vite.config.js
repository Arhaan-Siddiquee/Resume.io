import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'blake3-wasm/browser.js': fileURLToPath(
        new URL('./src/optional-hash.js', import.meta.url),
      ),
    },
    dedupe: ['@siglum/filesystem'],
  },
  define: { global: 'globalThis' },
  build: { target: 'esnext' },
})
