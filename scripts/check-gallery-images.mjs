import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8')

const imageData = JSON.parse(read('src/data/image-data.json'))
const galleryFiles = [
  { file: 'src/data/gallery.ts', label: 'bakery gallery' },
  { file: 'src/data/rice-gallery.ts', label: 'rice gallery' },
]

const failures = []
const summary = []

for (const { file, label } of galleryFiles) {
  const text = read(file)
  const keys = [...text.matchAll(/image:\s*'([^']+)'/g)].map((match) => match[1])
  const uniqueKeys = [...new Set(keys)]
  summary.push(`${label}: ${keys.length} entries (${uniqueKeys.length} unique keys)`)

  for (const key of keys) {
    if (key.toLowerCase().includes('macadams')) {
      failures.push(`${file}: entry references removed branded image key "${key}"`)
      continue
    }
    const record = imageData[key]
    if (!record || !Array.isArray(record.variants) || record.variants.length === 0) {
      failures.push(`${file}: no image-data.json entry or variants for "${key}"`)
      continue
    }
    for (const variant of record.variants) {
      const src = variant.src
      if (!src.startsWith('/images/opt/')) {
        failures.push(`${file}: variant for "${key}" is not an optimized image: ${src}`)
        continue
      }
      const absolute = path.join(root, 'public', '.' + src)
      if (!fs.existsSync(absolute)) {
        failures.push(`${file}: missing variant file for "${key}": ${src}`)
      }
    }
  }

  if (file === 'src/data/gallery.ts') {
    const cleanOvenCount = keys.filter((key) => key === 'production/stainless-steel-rotary-oven').length
    if (cleanOvenCount !== 1) {
      failures.push(
        `${file}: expected production/stainless-steel-rotary-oven exactly once, found ${cleanOvenCount}`,
      )
    }
  }
}

if (failures.length > 0) {
  console.error('Gallery image check failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}

console.log(`Gallery image check passed: ${summary.join('; ')}; every entry has image-data variants present in public/images/opt.`)
