import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  build: {
    minify: 'esbuild'
  },
  resolve: {
    alias: {
      recharts: fileURLToPath(new URL('./src/lib/recharts-lite.jsx', import.meta.url)),
      'react-leaflet': fileURLToPath(new URL('./src/lib/react-leaflet-lite.jsx', import.meta.url)),
      'lucide-react': fileURLToPath(new URL('./src/lib/lucide-lite.jsx', import.meta.url))
    }
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8787'
    }
  }
});
