import { readFileSync } from 'node:fs'
import { datasetSchema } from '../src/schemas/dataset.ts'

const fixture = new URL('../tests/fixtures/demo-dataset.json', import.meta.url)
const community = new URL('../src/data/collectibles.json', import.meta.url)
const [, , file, ...extra] = process.argv

function validate(path: string | URL) {
  const data: unknown = JSON.parse(readFileSync(path, 'utf8'))
  const { metadata, collectibles } = datasetSchema.parse(data)
  console.log(
    `${metadata.label} (${metadata.datasetVersion}): ${collectibles.length} itens válidos.`,
  )
  return metadata
}

try {
  if (extra.length)
    throw new Error('Uso: npm run validate:data -- [arquivo.json]')
  if (file) {
    validate(file)
  } else {
    if (!validate(fixture).isDemo) {
      throw new Error('A fixture deve estar identificada como demonstração')
    }

    const metadata = validate(community)
    if (metadata.isDemo || metadata.reviewStatus !== 'community') {
      throw new Error('O mapa em uso deve estar identificado como comunitário')
    }
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
