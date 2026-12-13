import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import vercel from './vercel.json' with { type: 'json' };

// Same security headers as production, so `npm run preview` catches CSP breakage locally.
const securityHeaders = Object.fromEntries(vercel.headers[0].headers.map((h) => [h.key, h.value]));

// For GitHub Pages set BASE=/repo-name/ at build time.
const base = process.env.BASE ?? '/';

export default defineConfig({
  base,
  preview: { headers: securityHeaders },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/apple-touch-icon.png', 'icons/favicon.svg'],
      manifest: {
        name: 'דברי – תקשורת בכתב ובקול',
        short_name: 'דברי',
        description: 'כותבים, מראים, משמיעים. תקשורת מהירה בעברית למי שלא מדבר.',
        lang: 'he',
        dir: 'rtl',
        display: 'standalone',
        orientation: 'any',
        start_url: base,
        scope: base,
        background_color: '#0e0f13',
        theme_color: '#0e0f13',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // The social share image is only for link-preview crawlers; don't download it to every phone.
        globIgnores: ['og-image.png'],
        navigateFallback: 'index.html',
      },
    }),
  ],
});
