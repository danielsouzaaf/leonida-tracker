import type { Dataset } from '../../schemas/dataset'
import type { Collected } from '../progress/store'

type Collectible = Dataset['collectibles'][number]
export type SortOrder = 'name' | 'region' | 'status'
export type Filters = {
  query: string
  categoryIds: string[] | null
  hideCollected: boolean
  sortBy?: SortOrder
}

const collator = new Intl.Collator('pt-BR', {
  numeric: true,
  sensitivity: 'base',
})

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR')
}

export function getChecklist(
  dataset: Dataset,
  filters: Filters,
  collected: Collected,
) {
  const query = normalize(filters.query.trim())
  const groups = new Map<string, Collectible[]>()
  const categoryNames = new Map(
    dataset.categories.map(({ id, name }) => [id, normalize(name)]),
  )

  const referenceCategories = new Set(
    dataset.categories
      .filter(({ trackable }) => trackable === false)
      .map(({ id }) => id),
  )
  for (const item of dataset.collectibles) {
    if (filters.categoryIds && !filters.categoryIds.includes(item.categoryId))
      continue
    if (
      filters.hideCollected &&
      !referenceCategories.has(item.categoryId) &&
      Object.hasOwn(collected, item.id)
    )
      continue
    if (
      query &&
      !categoryNames.get(item.categoryId)?.includes(query) &&
      ![
        item.name,
        item.region ?? '',
        item.id,
        ...(item.aliases ?? []).flatMap(({ id, name }) => [id, name]),
      ].some((value) => normalize(value).includes(query))
    )
      continue

    const items = groups.get(item.categoryId) ?? []
    items.push(item)
    groups.set(item.categoryId, items)
  }

  function compare(a: Collectible, b: Collectible) {
    if (filters.sortBy === 'region') {
      const byRegion = collator.compare(a.region ?? '', b.region ?? '')
      if (byRegion) return byRegion
    }
    if (filters.sortBy === 'status' && !referenceCategories.has(a.categoryId)) {
      const byStatus =
        Number(Object.hasOwn(collected, a.id)) -
        Number(Object.hasOwn(collected, b.id))
      if (byStatus) return byStatus
    }
    return collator.compare(a.name, b.name)
  }

  return dataset.categories
    .toSorted((a, b) => a.sortOrder - b.sortOrder)
    .flatMap((category) => {
      const items = groups.get(category.id)
      return items ? [{ category, items: items.sort(compare) }] : []
    })
}
