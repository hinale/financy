import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const SOURCE_DIRECTORY = fileURLToPath(new URL('./src', import.meta.url))
const DEV_SERVER_PORT = 5173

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
})
