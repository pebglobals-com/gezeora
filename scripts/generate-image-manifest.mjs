import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const imagesDir = path.join(root, 'public', 'images')
const output = path.join(root, 'src', 'data', 'business-photos.json')
const reserved = new Set(['favicon', 'gallery', 'hero', 'logo', 'og', 'opt', 'placeholders', 'products', 'production', 'rice-depot-warri', 'unsorted'])
const extensions = /\.(png|jpe?g|webp|avif)$/i

const manifest = {}

if (fs.existsSync(imagesDir)) {
  for (const entry of fs.readdirSync(imagesDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || reserved.has(entry.name)) continue
    const folder = path.join(imagesDir, entry.name)
    const photos = fs
      .readdirSync(folder)
      .filter((file) => extensions.test(file))
      .sort((a, b) => a.localeCompare(b))
      .map((file) => `/images/${entry.name}/${file}`)
    manifest[entry.name] = photos
  }
}

fs.writeFileSync(output, `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`Business photo manifest written: ${Object.keys(manifest).length} folders`)
