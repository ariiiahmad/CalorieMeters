import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'CalorieMeters',
        short_name: 'CalorieMeters',
        description: 'Hitung kalori dan gizi makanan dari foto',
        theme_color: '#16a34a',
        background_color: '#ffffff',
        display: 'standalone',
        lang: 'id',
        icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }],
      },
    }),
  ],
  server: { proxy: { '/api': 'http://localhost:8787' } },
});
