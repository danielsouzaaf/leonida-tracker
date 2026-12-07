import { z } from 'zod'
import { datasetSchema } from '../../schemas/dataset.ts'
import type { Dataset } from '../../schemas/dataset.ts'

const namespace = 'open-gta6-map'
const repository = 'https://github.com/fbritoferreira/gta6'
const revisionSchema = z
  .string()
  .regex(/^[a-f0-9]{40}$/, 'Informe o SHA completo da revisão')
const sourceId = z.string().regex(/^[a-z0-9][a-z0-9_-]*$/i)
const colour = z.string().regex(/^#[0-9a-f]{6}$/i)
const sourceCategories = z.object({
  kinds: z.array(
    z.object({
      key: sourceId,
      name: z.string().trim().min(1),
      colour,
      group: z.string(),
      pinnable: z.boolean(),
    }),
  ),
})
const sourceLocations = z.array(
  z.object({
    id: sourceId,
    kind: sourceId,
    x: z.number(),
    y: z.number(),
    name: z.string().trim().min(1),
    area: z.string().trim().nullish(),
  }),
)
const sourcePlaces = sourceLocations.element
  .extend({ same_as: sourceId.optional() })
  .array()
const removedLocations = z.array(z.object({ id: sourceId }))

type Input = {
  revision: string
  categories: unknown
  locations: unknown
  removed: unknown
  categoryKeys: string[] | 'all' | 'catalog'
  places?: unknown
}

function requireUnique(values: string[], label: string) {
  const ids = new Set<string>()
  for (const value of values) {
    if (ids.has(value)) throw new Error(`${label} duplicado: ${value}`)
    ids.add(value)
  }
  return ids
}

function findPossibleDuplicates(items: Dataset['collectibles']) {
  const byPoint = new Map<string, string[]>()
  const byName = new Map<string, Dataset['collectibles']>()
  const pairs = new Map<string, [string, string]>()

  function report(first: string, second: string) {
    const pair: [string, string] = [first, second]
    pairs.set(JSON.stringify(pair), pair)
  }

  for (const item of items) {
    if (item.categoryId === `${namespace}:meteorite`) continue

    const { x, y } = item.coordinates
    const pointKey = JSON.stringify([item.categoryId, x, y])
    const nameKey = JSON.stringify([
      item.categoryId,
      item.name.normalize('NFKC').toLowerCase(),
    ])
    const samePointIds = byPoint.get(pointKey) ?? []
    const sameNameItems = byName.get(nameKey) ?? []

    for (const id of samePointIds) report(id, item.id)
    for (const previous of sameNameItems) {
      if (
        Math.hypot(previous.coordinates.x - x, previous.coordinates.y - y) <= 1
      ) {
        report(previous.id, item.id)
      }
    }

    samePointIds.push(item.id)
    sameNameItems.push(item)
    byPoint.set(pointKey, samePointIds)
    byName.set(nameKey, sameNameItems)
  }
  return [...pairs.values()]
}

export function importOpenGta6Map(input: Input) {
  const revision = revisionSchema.parse(input.revision)
  const { kinds } = sourceCategories.parse(input.categories)
  const locations = sourceLocations.parse(input.locations)
  const allGroups = input.categoryKeys === 'catalog'
  const places = allGroups ? sourcePlaces.parse(input.places) : []
  const rows = [...locations, ...places]
  const removed = new Set(
    removedLocations.parse(input.removed).map(({ id }) => id),
  )
  const declared = requireUnique(
    kinds.map(({ key }) => key),
    'ID de categoria',
  )
  requireUnique(
    rows.map(({ id }) => id),
    'ID de local',
  )
  const eligible = allGroups
    ? kinds
    : kinds.filter(
        ({ group, pinnable }) => group === 'Collectibles' && pinnable,
      )
  const sourceKinds = new Set(locations.map(({ kind }) => kind))
  const categoryKeys =
    input.categoryKeys === 'catalog'
      ? kinds.map(({ key }) => key)
      : input.categoryKeys === 'all'
        ? eligible
            .filter(({ key }) => sourceKinds.has(key))
            .map(({ key }) => key)
        : input.categoryKeys
  const keys = z.array(sourceId).min(1).parse(categoryKeys).sort()
  const selected = requireUnique(keys, 'Categoria selecionada')
  const categories = eligible.filter(({ key }) => selected.has(key))
  if (categories.length !== selected.size) {
    throw new Error(
      'Selecione apenas categorias de colecionáveis marcáveis declaradas na fonte.',
    )
  }

  const locationIds = new Set(locations.map(({ id }) => id))
  const aliases = new Map<string, { id: string; name: string }[]>()
  const aliasIds = new Set<string>()
  for (const { id, name, same_as } of places) {
    if (!same_as) continue
    if (!locationIds.has(same_as))
      throw new Error(`Destino do alias desconhecido: ${id} → ${same_as}`)
    const entries = aliases.get(same_as) ?? []
    entries.push({ id, name })
    aliases.set(same_as, entries)
    aliasIds.add(id)
  }

  const populated = new Set<string>()
  const collectibles = rows.flatMap(({ id, kind, name, x, y, area }) => {
    if (!declared.has(kind))
      throw new Error(`Categoria de origem desconhecida: ${kind}`)
    if (removed.has(id))
      throw new Error(`ID removido ainda presente na origem: ${id}`)
    if (!selected.has(kind) || aliasIds.has(id)) return []

    populated.add(kind)
    return [
      {
        id: `${namespace}:${id}`,
        categoryId: `${namespace}:${kind}`,
        name,
        ...(area ? { region: area } : {}),
        coordinates: { x, y },
        sourceId: id,
        ...(aliases.has(id) ? { aliases: aliases.get(id) } : {}),
        sourceUrl: `https://fbritoferreira.github.io/gta6/?id=${encodeURIComponent(id)}`,
      },
    ]
  })
  if (!allGroups && populated.size !== selected.size) {
    throw new Error(
      `Categorias selecionadas sem locais: ${keys.filter((key) => !populated.has(key)).join(', ')}`,
    )
  }

  const dataset = datasetSchema.parse({
    metadata: {
      datasetVersion: `${namespace}:${revision}:${allGroups ? 'catalog' : keys.join(',')}`,
      isDemo: false,
      label: 'Dados de origem em revisão',
      reviewStatus: 'candidate',
      source: {
        name: 'Open GTA 6 Map',
        url: `${repository}/tree/${revision}/public/data`,
        revision,
        license: 'CC BY 4.0',
        licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
        attribution: 'Dados do Open GTA 6 Map (fbritoferreira), CC BY 4.0',
        changes: allGroups
          ? 'Categorias e campos normalizados. Aliases explícitos vinculados aos IDs de origem. Coordenadas preservadas. Mídia omitida.'
          : 'Seleção de categorias e normalização dos campos e IDs. Coordenadas preservadas. Mídia omitida.',
      },
    },
    map: {
      width: 1024,
      height: 1024,
      minZoom: -2,
      maxZoom: 5,
      coordinateSystem: 'open-gta6-map-top-left',
    },
    categories: categories.map(
      ({ key, name, colour: color, group, pinnable }, sortOrder) => ({
        id: `${namespace}:${key}`,
        name: allGroups && key === 'gang' ? 'Operações ilegais' : name,
        ...(allGroups ? { group, trackable: pinnable } : {}),
        color,
        icon: 'circle',
        sortOrder,
      }),
    ),
    collectibles: collectibles.sort((a, b) => a.id.localeCompare(b.id, 'en')),
  })

  return { dataset, duplicates: findPossibleDuplicates(dataset.collectibles) }
}
