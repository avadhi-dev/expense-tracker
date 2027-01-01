import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
        proxy: {
      '/expenses': 'http://localhost:3000',
      '/groups': 'http://localhost:3000',
      '/budget': 'http://localhost:3000',
      '/signup': 'http://localhost:3000',
      '/login': 'http://localhost:3000',
      "/profile": "http://localhost:3000",
      "/insights": "http://localhost:3000",
    },
  },
})
