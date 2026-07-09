import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      // Auth + write operations go through the BFF (RoyalVillaWeb), which
      // holds the JWT in a secure httpOnly cookie and forwards it to the API.
      '/bff': {
        // RoyalVillaWeb (the BFF) — see its launchSettings.json for the port.
        target: 'https://localhost:7272',
        changeOrigin: true,
        secure: false,
      },
      // Public read-only calls go straight to the API.
      '/api': {
        // RoyalVilla_API — see its launchSettings.json for the port.
        target: 'https://localhost:7171',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
