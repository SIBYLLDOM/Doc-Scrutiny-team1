import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Same stack as the live portal (React 19 + Vite + Tailwind v4).
// /api is proxied to the starter backend (backend/, port 5050) - the portal does the same with its own backend.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:5050', changeOrigin: false } },
  },
})
