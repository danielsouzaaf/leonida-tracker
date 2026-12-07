import { readFileSync } from 'node:fs'
import { datasetSchema } from '../src/schemas/dataset.ts'

const fixture = new URL('../tests/fixtures/demo-dataset.json', import.meta.url)
const [, , file, ...extra] = process.argv

try {
  if (extra.length)
    throw new Error('Uso: npm run validate:data -- [arquivo.json]')
  const data: unknown = JSON.parse(readFileSync(file ?? fixture, 'utf8'))
  const { metadata, collectibles } = datasetSchema.parse(data)
  if (!file && !metadata.isDemo)
    throw new Error('A fixture deve estar identificada como demonstração')
  console.log(
    `${metadata.label} (${metadata.datasetVersion}): ${collectibles.length} itens válidos.`,
  )
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
