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
const PHOTO_DETAILS = {
  1: {
    name: 'Bakery loading yard',
    alt: 'Gezeora bakery loading yard with workers handling bread crates beside delivery vans',
    focalPoint: '50% 38%',
  },
  2: {
    name: 'Rice depot exterior',
    alt: 'Gezeora rice depot exterior with yellow security gates and stacked rice sacks',
    focalPoint: '50% 40%',
  },
  3: {
    name: 'Bakery courtyard',
    alt: 'Gezeora bakery premises exterior with orange gates and a covered entrance courtyard',
    focalPoint: '50% 30%',
  },
  4: {
    name: 'Rice depot frontage',
    alt: 'Gezeora rice depot frontage with yellow storage gates, upper balcony and stacked rice sacks',
    focalPoint: '50% 40%',
  },
}

const photoNumber = (name) => {
  const match = path.basename(name, path.extname(name)).match(/^(\d+)/)
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER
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
    .sort((a, b) => photoNumber(a) - photoNumber(b) || a.localeCompare(b))

  await rm(outDir, { recursive: true, force: true })
  await mkdir(outDir, { recursive: true })

  const photos = []
  const used = new Map()

  for (const file of files) {
    const source = path.join(sourceDir, file)
    const meta = await sharp(source).metadata()
    if (!meta.width || !meta.height) continue

    const stemNumber = path.basename(file, path.extname(file)).match(/^(\d+)/)?.[1]
    const details = stemNumber ? PHOTO_DETAILS[Number(stemNumber)] : undefined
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
      name: details?.name ?? `Gezeora premises exterior ${stemNumber ?? base}`,
      src: largest.src,
      srcSet: variants.map((variant) => `${variant.src} ${variant.w}w`).join(', '),
      width: meta.width,
      height: meta.height,
      alt: details?.alt ?? 'Gezeora premises exterior view',
      ...(details?.focalPoint ? { focalPoint: details.focalPoint } : {}),
    })
  }

  await writeFile(dataOut, `${JSON.stringify(photos, null, 2)}\n`)
  console.log(`Office gallery written: ${photos.length} photos from ${files.length} source files.`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
