
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'https://unifit-api.duckdns.org',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})
