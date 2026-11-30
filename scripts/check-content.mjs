import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8')

const businessText = read('src/data/businesses.ts')
const blocks = businessText.split(/\n  \{\n/).slice(1)
const productText = read('src/data/products.ts')
const riceText = read('src/data/rice-products.ts')

function field(block, key) {
  return new RegExp(`${key}: '([^']*)'`).exec(block)?.[1] ?? null
}

const nullLines = (text) =>
  text
    .split('\n')
    .map((line, index) => ({ line: line.trim(), number: index + 1 }))
    .filter((entry) => /:\s*null\b/.test(entry.line))

const priceOnRequest = productText
  .split(/\n  \{\n/)
  .slice(1)
  .filter((block) => /price:\s*0\b/.test(block))
  .map((block) => field(block, 'name') ?? 'Unnamed product')

const riceEntries = riceText
  .split(/\n  \{\n/)
  .slice(1)
  .filter((block) => /id:/.test(block))
const unconfirmedRice = riceEntries.filter((block) => !/confirmed:\s*true\b/.test(block))

let missing = 0
console.log('Gezeora content readiness report')
console.log('================================')

for (const block of blocks) {
  const name = field(block, 'name') ?? 'Unnamed business'
  const slug = field(block, 'slug') ?? 'unknown'
  const nulls = nullLines(block)
  missing += nulls.length
  console.log(`\n${name} (${slug})`)
  if (nulls.length === 0) {
    console.log('  No null fields.')
  } else {
    for (const entry of nulls) console.log(`  NULL line ${entry.number}: ${entry.line}`)
  }
  if (slug === 'big-dad-bakery-warri') {
    console.log(`  Price on request (products.ts): ${priceOnRequest.length}`)
    for (const name of priceOnRequest) console.log(`    - ${name}`)
    missing += priceOnRequest.length
  }
  if (slug === 'rice-wholesale-warri') {
    console.log(`  Rice products: ${riceEntries.length} total, ${riceEntries.length - unconfirmedRice.length} confirmed`)
    for (const block of unconfirmedRice) {
      console.log(`    - UNCONFIRMED: ${field(block, 'name') ?? 'Unnamed rice product'}`)
    }
    if (riceEntries.length === 0) {
      console.log('    - No rice products published. The quote form covers this honestly.')
    }
    missing += unconfirmedRice.length
  }
}

console.log(`\nTotal items needing real client information: ${missing}`)
