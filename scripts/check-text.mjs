import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const banned = [
  { term: /\bTODO\b/i, label: 'TODO' },
  { term: /\blorem ipsum\b/i, label: 'lorem ipsum' },
  { term: /\bdemo\b/i, label: 'demo' },
  { term: /\bPEB\b/i, label: 'PEB' },
  { term: /placeholder/i, label: 'placeholder' },
]

const files = []
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue
    const full = path.join(directory, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(ts|tsx|css|html|txt)$/.test(entry.name)) files.push(full)
  }
}
walk(path.join(root, 'src'))
files.push(path.join(root, 'index.html'))

const findings = []
for (const file of files) {
  const content = fs.readFileSync(file, 'utf8')
  content.split('\n').forEach((line, index) => {
    const cleaned = line
      .replace(/placeholder\s*=\s*"[^"]*"/g, '')
      .replace(/placeholder\s*=\s*\{[^}]*\}/g, '')
      .replace(/placeholder:[^\s"']+/g, '')
    for (const rule of banned) {
      if (rule.term.test(cleaned)) {
        findings.push({
          file: path.relative(root, file).replace(/\\/g, '/'),
          line: index + 1,
          label: rule.label,
        })
      }
    }
  })
}

if (findings.length > 0) {
  console.error('Build blocked: banned public-facing text found.')
  for (const finding of findings) {
    console.error(`  ${finding.file}:${finding.line} -> ${finding.label}`)
  }
  process.exit(1)
}

console.log('Text scan passed: no banned public-facing strings.')
