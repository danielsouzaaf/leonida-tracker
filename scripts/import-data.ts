import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { importOpenGta6Map } from '../src/features/dataset/open-gta6-map.ts'

const [, , revision, directory, ...categoryKeys] = process.argv

try {
  if (!revision || !directory || !categoryKeys.length) {
    throw new Error(
      'Uso: npm run --silent import:data -- <SHA> <diretório-fonte> [--catalog | --all | <categoria> [...categorias]]',
    )
  }

  function read(name: string): unknown {
    return JSON.parse(readFileSync(join(directory, `${name}.json`), 'utf8'))
  }

  const catalog = categoryKeys.length === 1 && categoryKeys[0] === '--catalog'
  const { dataset, duplicates } = importOpenGta6Map({
    revision,
    categories: read('categories'),
    locations: read('locations'),
    removed: read('removed'),
    ...(catalog ? { places: read('places') } : {}),
    categoryKeys: catalog
      ? 'catalog'
      : categoryKeys.length === 1 && categoryKeys[0] === '--all'
        ? 'all'
        : categoryKeys,
  })

  console.error(
    `Candidato: ${dataset.collectibles.length} registros; ${duplicates.length} pares para revisão.`,
  )
  for (const [first, second] of duplicates)
    console.error(`Possível duplicata: ${first} / ${second}`)
  console.log(JSON.stringify(dataset, null, 2))
} catch (error) {
  console.error(error instanceof Error ? error.message : error)
  process.exitCode = 1
}
