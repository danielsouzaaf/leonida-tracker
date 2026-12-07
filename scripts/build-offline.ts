import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const directory = new URL('../dist/', import.meta.url)
const worker = readFileSync(
  new URL('../src/pwa/worker.js', import.meta.url),
  'utf8',
)
const target = "/* precache */ { version: '', files: [] }"
if (!worker.includes(target)) throw new Error('Marcador de precache ausente')

const outputPath = fileURLToPath(directory)
const files = readdirSync(directory, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
  .map((entry) =>
    relative(outputPath, resolve(entry.parentPath, entry.name))
      .split(sep)
      .join('/'),
  )
  .sort()
const digest = createHash('sha256').update(worker)
for (const file of files) {
  digest.update(file).update(readFileSync(new URL(file, directory)))
}

const manifest = { version: digest.digest('hex').slice(0, 16), files }
writeFileSync(
  new URL('sw.js', directory),
  worker.replace(target, JSON.stringify(manifest)),
)
