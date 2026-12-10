import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const banned = [
  { term: /\bTODO\b/i, label: 'TODO' },
  { term: /\blorem ipsum\b/i, label: 'lorem ipsum' },
  { term: /\bdemo\b/i, label: 'demo' },
  { term: /\bPEB\b/i, label: 'PEB' },
  { term: /placeholder/i, label: 'placeholder' },
]

const oldDigits = String.fromCharCode(56, 49, 51, 56, 48, 57, 49, 50, 52, 48)
const oldPhone = new RegExp(`(?:\\+?234\\D*)?(?:0\\D*)?${oldDigits.split('').join('\\D*')}`, 'i')
const binaryExtensions = new Set([
  '.png', '.jpg', '.jpeg', '.webp', '.gif', '.ico', '.avif',
  '.woff', '.woff2', '.ttf', '.otf', '.mp4', '.webm', '.pdf', '.zip',
])

const publicFiles = []
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue
    const full = path.join(directory, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(ts|tsx|css|html|txt)$/.test(entry.name)) publicFiles.push(full)
  }
}
walk(path.join(root, 'src'))
publicFiles.push(path.join(root, 'index.html'))

const findings = []
const allowedStockLines = new Set(['// STOCK PLACEHOLDER - replace with real photo'])
for (const file of publicFiles) {
  const relative = path.relative(root, file).replace(/\\/g, '/')
  const content = fs.readFileSync(file, 'utf8')
  content.split('\n').forEach((line, index) => {
    const cleaned = line
      .replace(/placeholder\s*=\s*"[^"]*"/g, '')
      .replace(/placeholder\s*=\s*\{[^}]*\}/g, '')
      .replace(/placeholder:[^\s"']+/g, '')
    const allowed =
      relative === 'src/data/stock-photos.ts' &&
      (allowedStockLines.has(line.trim()) || line.includes('/images/placeholders/'))
    for (const rule of banned) {
      if (rule.term.test(cleaned) && !allowed) {
        findings.push({
          file: relative,
          line: index + 1,
          label: rule.label,
        })
      }
    }
  })
}

const tracked = execFileSync('git', ['ls-files', '-z'], {
  cwd: root,
  encoding: 'utf8',
})
  .split('\0')
  .filter(Boolean)

for (const relative of tracked) {
  const absolute = path.join(root, relative)
  if (binaryExtensions.has(path.extname(relative).toLowerCase())) continue
  if (!fs.existsSync(absolute)) continue
  const content = fs.readFileSync(absolute, 'utf8')
  if (content.includes('\0')) continue
  content.split('\n').forEach((line, index) => {
    if (oldPhone.test(line)) {
      findings.push({
        file: relative.replace(/\\/g, '/'),
        line: index + 1,
        label: 'old group phone number',
      })
    }
  })
}

if (findings.length > 0) {
  console.error('Build blocked: banned public-facing text or old group phone number found.')
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} -> ${finding.label}`)
  }
  process.exit(1)
}

console.log('Text scan passed: no banned public-facing strings or old group phone number.')
