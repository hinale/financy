import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const SOURCE_DIRECTORY = fileURLToPath(new URL('./src', import.meta.url))
const DEV_SERVER_PORT = 5173

const VENDOR_CHUNKS = {
  react: ['react', 'react-dom', 'react-router-dom'],
  apollo: ['@apollo/client', 'graphql', 'rxjs'],
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': SOURCE_DIRECTORY,
    },
  },
  server: {
    port: DEV_SERVER_PORT,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: VENDOR_CHUNKS,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
})
