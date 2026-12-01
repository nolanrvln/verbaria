// Génère les icônes PNG de l'app (Android/desktop exigent du PNG) à partir de public/favicon.svg.
// Usage : node scripts/make-icons.mjs
import sharp from 'sharp'
import { readFileSync } from 'node:fs'

const svg = readFileSync('public/favicon.svg')

for (const size of [192, 512]) {
  await sharp(svg, { density: 300 }).resize(size, size).png().toFile(`public/icon-${size}.png`)
}
// Icône « maskable » : Android la découpe en cercle/forme, il faut une marge de sécurité (~20 %)
const inner = await sharp(svg, { density: 300 }).resize(400, 400).png().toBuffer()
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#0E1A33' } })
  .composite([{ input: inner, top: 56, left: 56 }]).png().toFile('public/icon-maskable-512.png')
await sharp(svg, { density: 300 }).resize(180, 180).png().toFile('public/apple-touch-icon.png')
console.log('Icônes générées')
