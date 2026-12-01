/// <reference types="vitest/config" />
import { readFileSync } from 'node:fs'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
}

export default defineConfig({
  // Publication sur GitHub Pages : https://<compte>.github.io/verbaria/
  base: '/verbaria/',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    svelte(),
    VitePWA({
      // Jamais de rechargement automatique : l'élève accepte la mise à jour.
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html'
      },
      manifest: {
        name: 'Verbaria',
        short_name: 'Verbaria',
        description: 'Vocabulaire espagnol et italien, du A1 au C1, depuis le français',
        lang: 'fr',
        start_url: '/verbaria/',
        scope: '/verbaria/',
        theme_color: '#0E1A33',
        background_color: '#0E1A33',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      }
    })
  ],
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    setupFiles: ['tests/unit/setup.ts'],
    // Fuseau fixe : la frontière de 4 h et les changements d'heure sont testés à Paris.
    env: { TZ: 'Europe/Paris' }
  }
})
