import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { VitePWA } from 'vite-plugin-pwa'

const pwa = VitePWA({
  registerType: 'autoUpdate',
  // también en `npm run dev`, así se puede instalar desde el link del túnel
  devOptions: { enabled: true, type: 'module' },
  includeAssets: ['favicon.svg', 'favicon-32.png', 'apple-touch-icon-180x180.png', 'og-image.jpg'],
  manifest: {
    id: '/',
    name: 'Frío — control del aire',
    short_name: 'Frío',
    description: 'Controlá el aire acondicionado desde el celular con un ESP32: temperatura, modos, horarios y consumo.',
    lang: 'es-AR',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#F6F5F1',
    theme_color: '#F6F5F1',
    categories: ['utilities', 'lifestyle'],
    icons: [
      { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
      { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    screenshots: [
      { src: 'screenshot-control.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Control de temperatura' },
      { src: 'screenshot-horarios.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Horarios programados' },
      { src: 'screenshot-consumo.png', sizes: '780x1688', type: 'image/png', form_factor: 'narrow', label: 'Consumo estimado' },
    ],
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,svg,png,jpg,woff2}'],
    globIgnores: ['**/screenshot-*.png', '**/og-image.jpg', 'landing/**'],
    // la landing (/landing/) es una página aparte: el service worker no la reemplaza por la app
    navigateFallbackDenylist: [/^\/landing/],
    runtimeCaching: [
      {
        // fuentes de Google: se guardan para que la app funcione sin conexión
        urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
        handler: 'StaleWhileRevalidate',
        options: { cacheName: 'google-fonts', expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 } },
      },
    ],
  },
})

/** URL pública por defecto (se pisa con VITE_SITE_URL en un archivo .env). */
const DEFAULT_SITE_URL = 'https://controlaire.lucianodelapena.com'

/** Completa la URL absoluta de la imagen para compartir en index.html. */
const siteUrl = (url: string): Plugin => ({
  name: 'site-url',
  transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%VITE_SITE_URL%', url.replace(/\/$/, '')) },
})

// `npm run build:single` genera un único index.html (sin PWA: un archivo suelto no puede tener service worker)
export default defineConfig(({ mode }) => {
  const url = loadEnv(mode, process.cwd()).VITE_SITE_URL || DEFAULT_SITE_URL
  return {
  plugins: [react(), tailwindcss(), siteUrl(url), ...(mode === 'single' ? [viteSingleFile()] : [pwa])],
  build: mode === 'single' ? { outDir: 'dist-single' } : undefined,
  // permite abrir el servidor de desarrollo desde un túnel (devtunnels, ngrok…)
  server: { allowedHosts: true },
  }
})
