import type { Dataset } from '../../schemas/dataset'
import type { Collected } from './store'

export function getProgress(dataset: Dataset, collected: Collected) {
  const counts = new Map(
    dataset.categories.map((category) => [
      category.id,
      { category, total: 0, collected: 0 },
    ]),
  )
  let collectedTotal = 0
  for (const item of dataset.collectibles) {
    const done = Number(Object.hasOwn(collected, item.id))
    collectedTotal += done
    const count = counts.get(item.categoryId)
    if (count) {
      count.total++
      count.collected += done
    }
  }
  return {
    total: dataset.collectibles.length,
    collected: collectedTotal,
    categories: [...counts.values()].sort(
      (a, b) => a.category.sortOrder - b.category.sortOrder,
    ),
  }
}
