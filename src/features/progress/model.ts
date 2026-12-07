import type { Dataset } from '../../schemas/dataset'
import type { Collected } from './store'

export function getProgress(dataset: Dataset, collected: Collected) {
  const counts = new Map(
    dataset.categories
      .filter(({ trackable }) => trackable !== false)
      .map((category) => [category.id, { category, total: 0, collected: 0 }]),
  )
  let collectedTotal = 0
  let total = 0
  for (const item of dataset.collectibles) {
    const done = Number(Object.hasOwn(collected, item.id))
    const count = counts.get(item.categoryId)
    if (count) {
      total++
      collectedTotal += done
      count.total++
      count.collected += done
    }
  }
  return {
    total,
    collected: collectedTotal,
    categories: [...counts.values()].sort(
      (a, b) => a.category.sortOrder - b.category.sortOrder,
    ),
  }
}
