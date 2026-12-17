import sharp from 'sharp'
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourceDir = path.join(root, 'office')
const outDir = path.join(root, 'public', 'office')
const dataOut = path.join(root, 'src', 'data', 'office-photos.json')

const WIDTHS = [640, 1200, 1600]
const HERO_MIN_WIDTH = 1200
const IMAGE_RE = /\.(png|jpe?g|webp|avif)$/i
const FOCAL_POINTS = {
  'Modern Commercial Compound Street Scene.png': '50% 56%',
  'Modern Office Building with Sandbag Guard Post.png': '50% 56%',
  'Modern Office Building with Sandbag Sentry Post.png': '50% 56%',
  'Restored Grey-Blue Building Facade.png': '50% 56%',
}

const slugify = (name) =>
  name
    .replace(IMAGE_RE, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'office'

async function main() {
  await mkdir(sourceDir, { recursive: true })

  const files = (await readdir(sourceDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && IMAGE_RE.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

  await rm(outDir, { recursive: true, force: true })
  await mkdir(outDir, { recursive: true })

  const photos = []
  const used = new Map()

  for (const file of files) {
    const source = path.join(sourceDir, file)
    const meta = await sharp(source).metadata()
    if (!meta.width || !meta.height) continue

    const base = slugify(file)
    const seen = used.get(base) ?? 0
    used.set(base, seen + 1)
    const stem = seen === 0 ? base : `${base}-${seen + 1}`

    const targets = [...new Set([...WIDTHS, meta.width].filter((width) => width <= meta.width))].sort(
      (a, b) => a - b,
    )

    const variants = []
    for (const width of targets) {
      const height = Math.round((meta.height * width) / meta.width)
      const filename = `${stem}-${width}.webp`
      await sharp(source)
        .resize({ width, withoutEnlargement: true })
        .webp({
          quality: width >= HERO_MIN_WIDTH ? 88 : 80,
          smartSubsample: width >= HERO_MIN_WIDTH,
          effort: 4,
        })
        .toFile(path.join(outDir, filename))
      variants.push({ w: width, h: height, src: `/office/${filename}` })
    }

    const largest = variants[variants.length - 1]
    if (!largest) continue

    photos.push({
      name: file.replace(IMAGE_RE, ''),
      src: largest.src,
      srcSet: variants.map((variant) => `${variant.src} ${variant.w}w`).join(', '),
      width: meta.width,
      height: meta.height,
      alt: 'Gezeora office exterior',
      ...(FOCAL_POINTS[file] ? { focalPoint: FOCAL_POINTS[file] } : {}),
    })
  }

  await writeFile(dataOut, `${JSON.stringify(photos, null, 2)}\n`)
  console.log(`Office gallery written: ${photos.length} photos from ${files.length} source files.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
