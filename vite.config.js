import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In development the API runs separately (npm run dev starts both).
    proxy: { '/api': 'http://localhost:3001' },
  },
})
