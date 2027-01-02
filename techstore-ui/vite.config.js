import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      useCredentials: true,
      includeAssets: ['favicon.ico', 'icons/*.png'],
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api/],
        runtimeCaching: [
          {
            // Pages HTML navigables — StaleWhileRevalidate : sert le cache instantanément,
            // met à jour en arrière-plan. L'utilisateur voit la page même hors ligne.
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'dakora-pages-cache',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // API GET publiques (produits, catégories, réglages) — StaleWhileRevalidate
            // Sert le cache immédiatement (même si le backend Render dort),
            // puis met à jour en arrière-plan. Les données restent disponibles entre les visites.
            urlPattern: ({ url, request }) =>
              request.method === 'GET' &&
              (url.hostname.includes('onrender.com') || url.hostname === 'localhost') &&
              !url.pathname.includes('/cart') &&
              !url.pathname.includes('/admin') &&
              !url.pathname.includes('/auth'),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'dakora-api-cache',
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 7 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Images Cloudinary — CacheFirst 60 jours (stocké en mémoire téléphone)
            urlPattern: /^https:\/\/res\.cloudinary\.com/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'dakora-cloudinary-cache',
              expiration: { maxEntries: 500, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Images locales & assets — CacheFirst 60 jours (stocké en mémoire téléphone)
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp|ico)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'dakora-assets-cache',
              expiration: { maxEntries: 400, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            // Google Fonts — cache-first 1 an
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'dakora-fonts-cache',
              expiration: { maxEntries: 15, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        skipWaiting: true,
        clientsClaim: true,
      },
      manifest: {
        name: "DAKORA BUSINESS - Équipements & Machines Agricoles",
        short_name: 'DAKORA BUSINESS',
        description: "DAKORA BUSINESS - Motopompes, motoculteurs, systèmes d'irrigation, groupes électrogènes, énergie solaire et machines agricoles.",
        theme_color: '#4f46e5',
        background_color: '#0b0e14',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/',
        lang: 'fr',
        categories: ['shopping', 'business'],
        icons: [
          { src: '/icons/icon-16x16.png',           sizes: '16x16',   type: 'image/png' },
          { src: '/icons/icon-32x32.png',           sizes: '32x32',   type: 'image/png' },
          { src: '/icons/icon-192x192.png',         sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512x512.png',         sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/maskable-icon-512x512.png',sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          {
            name: 'Catalogue',
            short_name: 'Catalogue',
            url: '/catalog',
            icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
          },
          {
            name: 'Mon Panier',
            short_name: 'Panier',
            url: '/cart',
            icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
          },
        ],
      },
    }),
  ],

  build: {
    // ── OPTIMISATION DU BUNDLE ────────────────────────────────────────────
    // Note: Vite 8 uses rolldown/oxc by default – no esbuild needed
    sourcemap: false,
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // ── CHUNK SPLITTING INTELLIGENT ───────────────────────────────────
        // Sépare le code en petits morceaux chargés à la demande
        manualChunks(id) {
          // Vendor React (critique – chargé en premier)
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          // Vendor router
          if (id.includes('react-router')) {
            return 'vendor-router';
          }
          // Vendor UI (charts, icons, etc.)
          if (id.includes('recharts') || id.includes('lucide-react')) {
            return 'vendor-ui';
          }
          // Vendor HTTP
          if (id.includes('axios')) {
            return 'vendor-http';
          }
          // Vendor formulaires
          if (id.includes('react-hook-form') || id.includes('react-hot-toast') || id.includes('react-select')) {
            return 'vendor-forms';
          }
          // Pages auth
          if (id.includes('/pages/auth/')) {
            return 'chunk-auth';
          }
        },
      },
    },
  },

  // Optimiser les dépendances pour le développement
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'axios'],
  },
})
