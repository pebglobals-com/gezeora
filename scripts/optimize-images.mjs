import sharp from 'sharp'
import { readdir, mkdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const imagesDir = path.join(root, 'public', 'images')
const optDir = path.join(imagesDir, 'opt')
const dataOut = path.join(root, 'src', 'data', 'image-data.json')

const WIDTHS = [480, 960, 1600]
const SKIP_DIRS = new Set(['opt', 'og', 'favicon', 'unsorted'])
const IMAGE_RE = /\.(png|jpe?g|webp)$/i

async function walk(dir, relBase = '') {
  const entries = await readdir(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue
      files.push(...(await walk(path.join(dir, entry.name), rel)))
    } else if (IMAGE_RE.test(entry.name)) {
      files.push({ abs: path.join(dir, entry.name), rel })
    }
  }
  return files
}

function keyFor(rel) {
  return rel.replace(IMAGE_RE, '')
}

async function main() {
  const files = await walk(imagesDir)
  const data = {}

  await rm(optDir, { recursive: true, force: true })

  for (const file of files) {
    const key = keyFor(file.rel)
    const meta = await sharp(file.abs).metadata()
    if (!meta.width || !meta.height) continue

    const targets = [...new Set([...WIDTHS, meta.width].filter((w) => w <= meta.width))].sort(
      (a, b) => a - b,
    )

    const variants = []
    for (const w of targets) {
      const h = Math.round((meta.height * w) / meta.width)
      const outPath = path.join(optDir, path.dirname(key), `${path.basename(key)}-${w}.webp`)
      await mkdir(path.dirname(outPath), { recursive: true })
      await sharp(file.abs)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toFile(outPath)
      variants.push({
        w,
        h,
        src: `/images/opt/${key}-${w}.webp`,
      })
    }

    data[key] = { width: meta.width, height: meta.height, variants }
  }

  const sorted = Object.fromEntries(Object.keys(data).sort().map((k) => [k, data[k]]))
  await mkdir(path.dirname(dataOut), { recursive: true })
  await writeFile(dataOut, `${JSON.stringify(sorted, null, 2)}\n`)

  await mkdir(path.join(imagesDir, 'og'), { recursive: true })
  await sharp(path.join(imagesDir, 'hero', 'bread-brand-collection-banner.png'))
    .resize(1200, 630, { fit: 'cover', position: 'centre' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(imagesDir, 'og', 'gezeora-home.jpg'))

  const faviconDir = path.join(imagesDir, 'favicon')
  await mkdir(faviconDir, { recursive: true })
  const mark = await sharp(path.join(imagesDir, 'logo', 'gezeora-logo-primary.png'))
    .extract({ left: 1760, top: 120, width: 412, height: 480 })
    .resize(512, 512, { fit: 'contain', background: '#ffffff' })
    .png()
    .toBuffer()
  await writeFile(path.join(faviconDir, 'gezeora-mark-512.png'), mark)
  await sharp(mark).resize(180, 180).png().toFile(path.join(faviconDir, 'apple-touch-icon.png'))
  await sharp(mark).resize(32, 32).png().toFile(path.join(faviconDir, 'favicon-32.png'))
  await sharp(mark).resize(16, 16).png().toFile(path.join(faviconDir, 'favicon-16.png'))

  console.log(`Optimized ${files.length} images into ${Object.keys(data).length} entries.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
