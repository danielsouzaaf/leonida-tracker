import { readFileSync } from 'node:fs'
import { datasetSchema } from '../src/schemas/dataset.ts'

const fixture = new URL('../tests/fixtures/demo-dataset.json', import.meta.url)

try {
  const data: unknown = JSON.parse(readFileSync(fixture, 'utf8'))
  const { metadata, collectibles } = datasetSchema.parse(data)
  if (!metadata.isDemo)
    throw new Error('A fixture deve estar identificada como demonstração')
  console.log(
    `${metadata.label} (${metadata.datasetVersion}): ${collectibles.length} itens válidos.`,
  )
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
